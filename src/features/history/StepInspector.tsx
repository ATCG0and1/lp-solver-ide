import { useRunStore } from '../../stores/runStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { clampStepIndex } from './historyNavigation';
import { formatValue } from '../results/formatResultSummary';

function getSnapshotStatusLabel(status: string) {
  switch (status) {
    case 'RUNNING':
      return '运行中';
    case 'OPTIMAL':
      return '最优';
    case 'INFEASIBLE':
      return '不可行';
    case 'UNBOUNDED':
      return '无界';
    default:
      return status;
  }
}

export function StepInspector() {
  const result = useRunStore((state) => state.result);
  const currentStep = useRunStore((state) => state.currentStep);
  const displayMode = useSettingsStore((state) => state.displayMode);
  const history = result?.history ?? [];

  if (history.length === 0) {
    return <p className="empty-copy">请选择一次求解以查看步骤详情。</p>;
  }

  const snapshot = history[clampStepIndex(currentStep, history.length - 1)];
  const basis = snapshot.basisCols.map((columnIndex) => snapshot.columnLabels[columnIndex]);
  const entering =
    snapshot.enteringVar >= 0 ? snapshot.columnLabels[snapshot.enteringVar] : '无';
  const leaving =
    snapshot.leavingVar >= 0 ? snapshot.columnLabels[snapshot.leavingVar] : '无';
  const pivotValue =
    snapshot.pivotRow >= 0 && snapshot.pivotCol >= 0
      ? snapshot.tableau[snapshot.pivotRow]?.[snapshot.pivotCol] ?? null
      : null;
  const thetaValue =
    snapshot.pivotRow >= 0 ? snapshot.thetaValues[snapshot.pivotRow] ?? null : null;

  return (
    <section className="step-inspector">
      <div className="step-inspector-head">
        <div className="step-inspector-heading">
          <strong className="step-inspector-title">{snapshot.description}</strong>
          <span className="step-status-badge">{getSnapshotStatusLabel(snapshot.status)}</span>
        </div>
        <span className="step-inspector-meta">第 {snapshot.phase} 阶段</span>
      </div>
      <div className="step-metric-grid">
        <div className={`step-metric-card ${snapshot.enteringVar >= 0 ? 'is-cool' : ''}`}>
          <span className="step-metric-label">入基变量</span>
          <span className="step-metric-value mono">{entering}</span>
        </div>
        <div className={`step-metric-card ${snapshot.leavingVar >= 0 ? 'is-warm' : ''}`}>
          <span className="step-metric-label">出基变量</span>
          <span className="step-metric-value mono">{leaving}</span>
        </div>
        <div className={`step-metric-card ${snapshot.pivotCol >= 0 ? 'is-cool' : ''}`}>
          <span className="step-metric-label">枢轴位置</span>
          <span className="step-metric-value mono">
            {snapshot.pivotRow >= 0 ? `r${snapshot.pivotRow + 1}` : '--'} /{' '}
            {snapshot.pivotCol >= 0 ? snapshot.columnLabels[snapshot.pivotCol] : '--'}
          </span>
        </div>
        <div className={`step-metric-card ${pivotValue !== null ? 'is-cool' : ''}`}>
          <span className="step-metric-label">主元</span>
          <span className="step-metric-value mono">
            {pivotValue !== null ? formatValue(pivotValue, displayMode) : '--'}
          </span>
        </div>
        <div className={`step-metric-card ${thetaValue !== null ? 'is-warm' : ''}`}>
          <span className="step-metric-label">检验比 θ</span>
          <span className="step-metric-value mono">
            {thetaValue !== null ? formatValue(thetaValue, displayMode) : '--'}
          </span>
        </div>
      </div>
      <section className="step-basis-panel">
        <p className="section-label">当前基变量</p>
        {basis.length > 0 ? (
          <div className="basis-pill-list">
            {basis.map((basisName) => (
              <span key={basisName} className="basis-pill">
                {basisName}
              </span>
            ))}
          </div>
        ) : (
          <p className="empty-copy">暂无基变量信息。</p>
        )}
      </section>
    </section>
  );
}
