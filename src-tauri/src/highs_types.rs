use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NativeSolveRequest {
    pub model: NativeSolveModel,
    #[serde(default)]
    pub want_duals: bool,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NativeSolveModel {
    pub name: Option<String>,
    pub objective_sense: String,
    pub objective: Vec<String>,
    pub variables: Vec<NativeVariableSpec>,
    pub constraints: Vec<NativeConstraintSpec>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NativeVariableSpec {
    pub name: String,
    pub kind: String,
    pub lower_bound: Option<String>,
    pub upper_bound: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NativeConstraintCoefficient {
    pub column: usize,
    pub value: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NativeConstraintSpec {
    pub label: String,
    pub relation: String,
    pub rhs: String,
    pub coefficients: Vec<NativeConstraintCoefficient>,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct NamedValue {
    pub name: String,
    pub value: f64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct NativeSolveResponse {
    pub status: String,
    pub objective_value: Option<f64>,
    pub variable_values: Vec<NamedValue>,
    pub reduced_costs: Vec<NamedValue>,
    pub row_values: Vec<NamedValue>,
    pub row_duals: Vec<NamedValue>,
    pub logs: Vec<String>,
    pub solver_name: String,
}
