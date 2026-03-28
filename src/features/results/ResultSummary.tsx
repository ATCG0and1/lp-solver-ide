import type { SolverResult } from '../../domain/model/types';
import { useSettingsStore } from '../../stores/settingsStore';
import { formatObjectiveValue } from './formatResultSummary';
import { formatDurationMs } from './formatSolveInfo';
import { MetricGlyph } from './MetricGlyph';

function getStatusLabel(status: string) {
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
      return status;
  }
}

function getStatusTone(status: string) {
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

export function ResultSummary({ result }: { result: SolverResult | null }) {
  const displayMode = useSettingsStore((state) => state.displayMode);
  const statusLabel = getStatusLabel(result?.status ?? 'IDLE');
  const statusTone = getStatusTone(result?.status ?? 'IDLE');
  const variableCount = result?.variableNames?.length ?? Object.keys(result?.solution ?? {}).length;
  const constraintCount =
    result?.constraintLabels?.length ?? result?.constraintSummaries?.length ?? 0;
  const totalTime = formatDurationMs(result?.solveInfo?.totalTimeMs);
  const iterationCount = result?.solveInfo?.iterationCount ?? 0;

  return (
    <section className="summary-section result-overview">
      <div className="section-header">
        <p className="section-label">求解摘要</p>
        <span className={`status-pill ${statusTone}`}>{statusLabel}</span>
      </div>
      <div className="result-overview-grid">
        <div className="result-metric-card result-metric-card-wide">
          <span className="result-metric-head">
            <MetricGlyph kind="model" />
            <span className="result-metric-label">模型</span>
          </span>
          <span className="result-metric-value">{result?.modelName ?? '未命名模型'}</span>
        </div>
        <div className="result-metric-card">
          <span className="result-metric-head">
            <MetricGlyph kind="objective" />
            <span className="result-metric-label">目标值</span>
          </span>
          <span className="result-metric-value mono">
            {formatObjectiveValue(result?.objectiveValue, displayMode)}
          </span>
        </div>
        <div className="result-metric-card">
          <span className="result-metric-head">
            <MetricGlyph kind="variables" />
            <span className="result-metric-label">变量数</span>
          </span>
          <span className="result-metric-value mono">{variableCount}</span>
        </div>
        <div className="result-metric-card">
          <span className="result-metric-head">
            <MetricGlyph kind="constraints" />
            <span className="result-metric-label">约束数</span>
          </span>
          <span className="result-metric-value mono">{constraintCount}</span>
        </div>
        <div className="result-metric-card">
          <span className="result-metric-head">
            <MetricGlyph kind="time" />
            <span className="result-metric-label">总耗时</span>
          </span>
          <span className="result-metric-value mono">{totalTime}</span>
        </div>
        <div className="result-metric-card">
          <span className="result-metric-head">
            <MetricGlyph kind="iterations" />
            <span className="result-metric-label">迭代次数</span>
          </span>
          <span className="result-metric-value mono">{iterationCount}</span>
        </div>
      </div>
    </section>
  );
}
