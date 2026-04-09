import type { SolverStatus } from '../../domain/model/types';

export function getResultStatusLabel(status: SolverStatus | undefined) {
  switch (status) {
    case 'IDLE':
      return '空闲';
    case 'RUNNING':
      return '求解中';
    case 'OPTIMAL':
      return '最优';
    case 'INFEASIBLE':
      return '不可行';
    case 'UNBOUNDED':
      return '无界';
    case 'PARSE_ERROR':
      return '解析错误';
    case 'SOLVER_ERROR':
      return '求解错误';
    default:
      return status ?? '空闲';
  }
}

export function getResultStatusTone(status: SolverStatus | undefined) {
  switch (status) {
    case 'OPTIMAL':
      return 'is-success';
    case 'RUNNING':
      return 'is-running';
    case 'PARSE_ERROR':
    case 'SOLVER_ERROR':
    case 'INFEASIBLE':
    case 'UNBOUNDED':
      return 'is-danger';
    default:
      return 'is-idle';
  }
}
