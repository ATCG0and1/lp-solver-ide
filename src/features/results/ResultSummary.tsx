import type { SolverResult } from '../../domain/model/types';
import { useSettingsStore } from '../../stores/settingsStore';
import { formatObjectiveValue } from './formatResultSummary';
import { formatDurationMs } from './formatSolveInfo';
import { MetricGlyph } from './MetricGlyph';
import { getResultStatusLabel, getResultStatusTone } from './resultStatus';

export function ResultSummary({ result }: { result: SolverResult | null }) {
  const displayMode = useSettingsStore((state) => state.displayMode);
  const statusLabel = getResultStatusLabel(result?.status);
  const statusTone = getResultStatusTone(result?.status);
  const variableCount = result?.variableNames?.length ?? Object.keys(result?.solution ?? {}).length;
  const constraintCount =
    result?.constraintLabels?.length ?? result?.constraintSummaries?.length ?? 0;
  const totalTime = formatDurationMs(result?.solveInfo?.totalTimeMs);
  const iterationCount = result?.solveInfo?.iterationCount ?? 0;
  const tableauCount = result?.solveInfo?.tableauCount ?? 0;
  const solverName = result?.solveInfo?.solverName ?? '等待运行';
  const methodName = result?.solveInfo?.methodName ?? '求解器待激活';
  const objectiveDirection = result?.objectiveSense === 'min' ? 'MIN' : 'MAX';
  const objectiveValue = formatObjectiveValue(result?.objectiveValue, displayMode);

  return (
    <section className="summary-section result-overview">
      <div className="section-header">
        <div>
          <p className="section-label">求解摘要</p>
          <p className="result-section-copy">目标值、模型规模与本次求解路线。</p>
        </div>
        <span className={`status-pill ${statusTone}`}>{statusLabel}</span>
      </div>
      <div className="result-overview-grid">
        <article className="result-metric-card result-metric-card-wide result-hero-card">
          <div className="result-hero-head">
            <span className="result-metric-head">
              <MetricGlyph kind="model" />
              <span className="result-metric-label">模型</span>
            </span>
            <span className="solver-method-pill">{solverName}</span>
          </div>
          <div className="result-hero-main">
            <div className="result-hero-copy">
              <span className="result-hero-kicker mono">{objectiveDirection}</span>
              <span className="result-hero-value mono">{objectiveValue}</span>
              <span className="result-metric-value">{result?.modelName ?? '未命名模型'}</span>
            </div>
            <div className="result-hero-meta">
              <span className="result-hero-meta-item">
                <MetricGlyph kind="method" />
                {methodName}
              </span>
              <span className="result-hero-meta-item mono">
                <MetricGlyph kind="time" />
                {totalTime}
              </span>
              <span className="result-hero-meta-item mono">
                <MetricGlyph kind="tableau" />
                {tableauCount} 个快照
              </span>
            </div>
          </div>
        </article>
        <div className="result-metric-card">
          <span className="result-metric-head">
            <MetricGlyph kind="objective" />
            <span className="result-metric-label">目标值</span>
          </span>
          <span className="result-metric-value mono">{objectiveValue}</span>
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
        <div className="result-metric-card">
          <span className="result-metric-head">
            <MetricGlyph kind="tableau" />
            <span className="result-metric-label">表快照</span>
          </span>
          <span className="result-metric-value mono">{tableauCount}</span>
        </div>
      </div>
    </section>
  );
}
