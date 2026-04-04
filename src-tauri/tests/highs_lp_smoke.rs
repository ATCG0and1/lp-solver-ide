use app_lib::highs_bridge::solve_native_highs;
use app_lib::highs_types::{
    NamedValue, NativeConstraintCoefficient, NativeConstraintSpec, NativeSolveModel,
    NativeSolveRequest, NativeVariableSpec,
};

fn assert_close(actual: f64, expected: f64) {
    let delta = (actual - expected).abs();
    assert!(
        delta < 1e-6,
        "expected {expected}, got {actual}, delta {delta}"
    );
}

fn find_value(values: &[NamedValue], name: &str) -> f64 {
    values
        .iter()
        .find(|entry| entry.name == name)
        .unwrap_or_else(|| panic!("missing value for {name}"))
        .value
}

fn sample_lp_request() -> NativeSolveRequest {
    NativeSolveRequest {
        model: NativeSolveModel {
            name: Some("basic-lp".into()),
            objective_sense: "max".into(),
            objective: vec!["3".into(), "2".into()],
            variables: vec![
                NativeVariableSpec {
                    name: "X1".into(),
                    kind: "continuous".into(),
                    lower_bound: Some("0".into()),
                    upper_bound: None,
                },
                NativeVariableSpec {
                    name: "X2".into(),
                    kind: "continuous".into(),
                    lower_bound: Some("0".into()),
                    upper_bound: None,
                },
            ],
            constraints: vec![
                NativeConstraintSpec {
                    label: "C1".into(),
                    relation: "<=".into(),
                    rhs: "4".into(),
                    coefficients: vec![
                        NativeConstraintCoefficient {
                            column: 0,
                            value: "1".into(),
                        },
                        NativeConstraintCoefficient {
                            column: 1,
                            value: "1".into(),
                        },
                    ],
                },
                NativeConstraintSpec {
                    label: "C2".into(),
                    relation: "<=".into(),
                    rhs: "2".into(),
                    coefficients: vec![NativeConstraintCoefficient {
                        column: 0,
                        value: "1".into(),
                    }],
                },
                NativeConstraintSpec {
                    label: "C3".into(),
                    relation: "<=".into(),
                    rhs: "3".into(),
                    coefficients: vec![NativeConstraintCoefficient {
                        column: 1,
                        value: "1".into(),
                    }],
                },
            ],
        },
        want_duals: true,
    }
}

#[test]
fn highs_lp_smoke_solves_basic_lp() {
    let response = solve_native_highs(sample_lp_request()).expect("solve should succeed");

    assert_eq!(response.status, "OPTIMAL");
    assert_eq!(response.solver_name, "HiGHS");
    assert_close(response.objective_value.expect("objective"), 10.0);
    assert_close(find_value(&response.variable_values, "X1"), 2.0);
    assert_close(find_value(&response.variable_values, "X2"), 2.0);
}
