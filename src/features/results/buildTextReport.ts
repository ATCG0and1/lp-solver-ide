import type { SolverResult } from '../../domain/model/types';
import type { DisplayMode } from '../../domain/model/types';
import { formatValue } from './formatResultSummary';
import { formatBytes, formatDurationMs, formatTableauSize } from './formatSolveInfo';

function getStatusLabel(status: SolverResult['status']) {
  switch (status) {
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
      return status;
  }
}

function getConstraintStatusLabel(status: 'binding' | 'slack' | 'surplus') {
  switch (status) {
    case 'binding':
      return '绑定';
    case 'slack':
      return '松弛';
    case 'surplus':
      return '剩余';
    default:
      return status;
  }
}

export function buildTextReport(result: SolverResult, displayMode: DisplayMode) {
  const lines: string[] = [
    '线性规划求解报告',
    '',
    `模型名称：${result.modelName ?? '未命名模型'}`,
    `求解状态：${getStatusLabel(result.status)}`,
    `目标值：${formatValue(result.objectiveValue, displayMode)}`,
    '',
    '求解信息',
    `求解器\t${result.solveInfo?.solverName ?? '--'}`,
    `算法\t${result.solveInfo?.methodName ?? '--'}`,
    `总耗时\t${formatDurationMs(result.solveInfo?.totalTimeMs)}`,
    `编译耗时\t${formatDurationMs(result.solveInfo?.compileTimeMs)}`,
    `求解耗时\t${formatDurationMs(result.solveInfo?.solveTimeMs)}`,
    `迭代次数\t${result.solveInfo?.iterationCount ?? '--'}`,
    `表快照\t${result.solveInfo?.tableauCount ?? '--'}`,
    `表规模\t${formatTableauSize(result.solveInfo)}`,
    `非零系数\t${result.solveInfo?.matrixNonZeroCount ?? '--'}`,
    `堆变化\t${formatBytes(result.solveInfo?.heapDeltaBytes)}`,
    '',
    '变量',
    '变量\t值\t检验数',
  ];

  Object.entries(result.solution ?? {}).forEach(([variableName, value]) => {
    lines.push(
      [
        variableName,
        formatValue(value, displayMode),
        formatValue(result.reducedCosts?.[variableName], displayMode),
      ].join('\t'),
    );
  });

  lines.push('', '约束', '约束\t类型\t松弛/剩余\t影子价格\t状态');

  (result.constraintSummaries ?? []).forEach((summary) => {
    lines.push(
      [
        summary.label,
        summary.relation,
        formatValue(summary.activityValue, displayMode),
        formatValue(summary.shadowPrice, displayMode),
        getConstraintStatusLabel(summary.status),
      ].join('\t'),
    );
  });

  return lines.join('\n');
}
