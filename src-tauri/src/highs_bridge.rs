use crate::highs_solver::solve_request;
use crate::highs_types::{NativeSolveRequest, NativeSolveResponse};

pub fn solve_native_highs(request: NativeSolveRequest) -> Result<NativeSolveResponse, String> {
    solve_request(request)
}

#[tauri::command]
pub fn solve_with_highs(request: NativeSolveRequest) -> Result<NativeSolveResponse, String> {
    solve_native_highs(request)
}
