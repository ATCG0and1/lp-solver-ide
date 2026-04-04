use std::ops::Bound::{Included, Unbounded};
use std::ops::Bound;

use highs::{HighsModelStatus, RowProblem, Sense, SolvedModel};

use crate::highs_types::{
    NamedValue, NativeConstraintSpec, NativeSolveModel, NativeSolveResponse, NativeVariableSpec,
};

pub(crate) struct PreparedHighsModel {
    pub problem: RowProblem,
}

pub(crate) fn build_row_problem(model: &NativeSolveModel) -> Result<PreparedHighsModel, String> {
    if model.objective.len() != model.variables.len() {
        return Err(format!(
            "objective length {} does not match variable count {}",
            model.objective.len(),
            model.variables.len()
        ));
    }

    let mut problem = RowProblem::new();
    let mut columns = Vec::with_capacity(model.variables.len());

    for (index, variable) in model.variables.iter().enumerate() {
        let coefficient = parse_numeric(&model.objective[index])?;
        let bounds = variable_bounds(variable)?;
        let column = match variable.kind.as_str() {
            "continuous" => problem.add_column(coefficient, bounds),
            "integer" => problem.add_integer_column(coefficient, bounds),
            "binary" => problem.add_integer_column(coefficient, (Included(0.0), Included(1.0))),
            other => return Err(format!("unsupported variable kind: {other}")),
        };
        columns.push(column);
    }

    for constraint in &model.constraints {
        let bounds = constraint_bounds(constraint)?;
        let mut row_factors = Vec::with_capacity(constraint.coefficients.len());

        for coefficient in &constraint.coefficients {
            let column = columns
                .get(coefficient.column)
                .copied()
                .ok_or_else(|| format!("constraint {} references missing column {}", constraint.label, coefficient.column))?;
            row_factors.push((column, parse_numeric(&coefficient.value)?));
        }

        problem.add_row(bounds, row_factors);
    }

    Ok(PreparedHighsModel {
        problem,
    })
}

pub(crate) fn parse_sense(objective_sense: &str) -> Result<Sense, String> {
    match objective_sense {
        "max" => Ok(Sense::Maximise),
        "min" => Ok(Sense::Minimise),
        other => Err(format!("unsupported objective sense: {other}")),
    }
}

pub(crate) fn build_response(
    model: &NativeSolveModel,
    want_duals: bool,
    solved: &SolvedModel,
) -> NativeSolveResponse {
    let solution = solved.get_solution();
    let status = solved.status();
    let variable_values = named_values(
        model.variables.iter().map(|variable| variable.name.as_str()),
        solution.columns(),
    );
    let row_values = named_values(
        model.constraints.iter().map(|constraint| constraint.label.as_str()),
        solution.rows(),
    );
    let reduced_costs = if want_duals {
        named_values(
            model.variables.iter().map(|variable| variable.name.as_str()),
            solution.dual_columns(),
        )
    } else {
        Vec::new()
    };
    let row_duals = if want_duals {
        named_values(
            model.constraints.iter().map(|constraint| constraint.label.as_str()),
            solution.dual_rows(),
        )
    } else {
        Vec::new()
    };

    NativeSolveResponse {
        status: status_to_string(status).to_string(),
        objective_value: matches!(status, HighsModelStatus::Optimal).then(|| solved.objective_value()),
        variable_values,
        reduced_costs,
        row_values,
        row_duals,
        logs: vec![
            format!("HiGHS model status: {status:?}"),
            format!(
                "HiGHS primal solution status: {:?}",
                solved.primal_solution_status()
            ),
        ],
        solver_name: "HiGHS".into(),
    }
}

fn named_values<'a>(
    names: impl IntoIterator<Item = &'a str>,
    values: &[f64],
) -> Vec<NamedValue> {
    names
        .into_iter()
        .zip(values.iter().copied())
        .map(|(name, value)| NamedValue {
            name: name.to_string(),
            value,
        })
        .collect()
}

fn variable_bounds(variable: &NativeVariableSpec) -> Result<(Bound<f64>, Bound<f64>), String> {
    let lower = if variable.kind == "binary" {
        Some(0.0)
    } else {
        parse_optional_numeric(variable.lower_bound.as_deref())?
    };
    let upper = if variable.kind == "binary" {
        Some(1.0)
    } else {
        parse_optional_numeric(variable.upper_bound.as_deref())?
    };

    if let (Some(lower), Some(upper)) = (lower, upper) {
        if lower > upper {
            return Err(format!(
                "invalid bounds for {}: lower bound {lower} exceeds upper bound {upper}",
                variable.name
            ));
        }
    }

    Ok((to_bound(lower), to_bound(upper)))
}

fn constraint_bounds(constraint: &NativeConstraintSpec) -> Result<(Bound<f64>, Bound<f64>), String> {
    let rhs = parse_numeric(&constraint.rhs)?;
    match constraint.relation.as_str() {
        "<=" => Ok((Unbounded, Included(rhs))),
        ">=" => Ok((Included(rhs), Unbounded)),
        "=" => Ok((Included(rhs), Included(rhs))),
        other => Err(format!(
            "unsupported constraint relation {} on {}",
            other, constraint.label
        )),
    }
}

fn to_bound(value: Option<f64>) -> Bound<f64> {
    match value {
        Some(value) => Included(value),
        None => Unbounded,
    }
}

fn parse_optional_numeric(value: Option<&str>) -> Result<Option<f64>, String> {
    value.map(parse_numeric).transpose()
}

pub(crate) fn parse_numeric(value: &str) -> Result<f64, String> {
    let trimmed = value.trim();
    if trimmed.is_empty() {
        return Err("numeric field cannot be empty".into());
    }

    if let Ok(parsed) = trimmed.parse::<f64>() {
        return Ok(parsed);
    }

    if let Some((numerator, denominator)) = trimmed.split_once('/') {
        let numerator = numerator
            .trim()
            .parse::<f64>()
            .map_err(|error| format!("invalid rational numerator {trimmed}: {error}"))?;
        let denominator = denominator
            .trim()
            .parse::<f64>()
            .map_err(|error| format!("invalid rational denominator {trimmed}: {error}"))?;
        if denominator == 0.0 {
            return Err(format!("invalid rational value {trimmed}: denominator cannot be zero"));
        }
        return Ok(numerator / denominator);
    }

    Err(format!("unsupported numeric literal: {trimmed}"))
}

fn status_to_string(status: HighsModelStatus) -> &'static str {
    match status {
        HighsModelStatus::Optimal => "OPTIMAL",
        HighsModelStatus::Infeasible => "INFEASIBLE",
        HighsModelStatus::Unbounded => "UNBOUNDED",
        HighsModelStatus::UnboundedOrInfeasible => "UNBOUNDED_OR_INFEASIBLE",
        _ => "SOLVER_ERROR",
    }
}
