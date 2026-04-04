use crate::highs_mapper::{build_response, build_row_problem, parse_sense};
use crate::highs_types::{NativeSolveRequest, NativeSolveResponse};

pub(crate) fn solve_request(request: NativeSolveRequest) -> Result<NativeSolveResponse, String> {
    let sense = parse_sense(&request.model.objective_sense)?;
    let prepared = build_row_problem(&request.model)?;
    let mut model = prepared
        .problem
        .try_optimise(sense)
        .map_err(|error| format!("failed to create HiGHS model: {error:?}"))?;
    model.make_quiet();
    let solved = model
        .try_solve()
        .map_err(|error| format!("failed to solve with HiGHS: {error:?}"))?;

    Ok(build_response(&request.model, request.want_duals, &solved))
}
