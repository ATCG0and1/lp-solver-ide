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

#[test]
fn highs_mip_domains_solves_mip_with_integer_variable() {
    let request = NativeSolveRequest {
        model: NativeSolveModel {
            name: Some("integer-mip".into()),
            objective_sense: "max".into(),
            objective: vec!["1".into(), "2".into()],
            variables: vec![
                NativeVariableSpec {
                    name: "X".into(),
                    kind: "continuous".into(),
                    lower_bound: Some("0".into()),
                    upper_bound: None,
                },
                NativeVariableSpec {
                    name: "Y".into(),
                    kind: "integer".into(),
                    lower_bound: Some("0".into()),
                    upper_bound: None,
                },
            ],
            constraints: vec![
                NativeConstraintSpec {
                    label: "C1".into(),
                    relation: "<=".into(),
                    rhs: "3.5".into(),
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
                    relation: ">=".into(),
                    rhs: "1".into(),
                    coefficients: vec![
                        NativeConstraintCoefficient {
                            column: 0,
                            value: "1".into(),
                        },
                        NativeConstraintCoefficient {
                            column: 1,
                            value: "-1".into(),
                        },
                    ],
                },
            ],
        },
        want_duals: false,
    };

    let response = solve_native_highs(request).expect("solve should succeed");

    assert_eq!(response.status, "OPTIMAL");
    assert_eq!(response.solver_name, "HiGHS");
    assert_close(response.objective_value.expect("objective"), 4.5);
    assert_close(find_value(&response.variable_values, "X"), 2.5);
    assert_close(find_value(&response.variable_values, "Y"), 1.0);
}

#[test]
fn highs_mip_domains_solves_model_with_free_variable_and_explicit_bounds() {
    let request = NativeSolveRequest {
        model: NativeSolveModel {
            name: Some("free-and-bounded".into()),
            objective_sense: "max".into(),
            objective: vec!["1".into(), "0.1".into()],
            variables: vec![
                NativeVariableSpec {
                    name: "X".into(),
                    kind: "continuous".into(),
                    lower_bound: None,
                    upper_bound: None,
                },
                NativeVariableSpec {
                    name: "Y".into(),
                    kind: "continuous".into(),
                    lower_bound: Some("-2".into()),
                    upper_bound: Some("2".into()),
                },
            ],
            constraints: vec![
                NativeConstraintSpec {
                    label: "C1".into(),
                    relation: "<=".into(),
                    rhs: "1".into(),
                    coefficients: vec![
                        NativeConstraintCoefficient {
                            column: 0,
                            value: "1".into(),
                        },
                        NativeConstraintCoefficient {
                            column: 1,
                            value: "-1".into(),
                        },
                    ],
                },
                NativeConstraintSpec {
                    label: "C2".into(),
                    relation: "<=".into(),
                    rhs: "3".into(),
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
            ],
        },
        want_duals: true,
    };

    let response = solve_native_highs(request).expect("solve should succeed");

    assert_eq!(response.status, "OPTIMAL");
    assert_eq!(response.solver_name, "HiGHS");
    assert_close(response.objective_value.expect("objective"), 2.1);
    assert_close(find_value(&response.variable_values, "X"), 2.0);
    assert_close(find_value(&response.variable_values, "Y"), 1.0);
}
