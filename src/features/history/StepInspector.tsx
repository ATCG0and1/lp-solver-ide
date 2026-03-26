import { useRunStore } from '../../stores/runStore';
import { clampStepIndex } from './historyNavigation';

export function StepInspector() {
  const result = useRunStore((state) => state.result);
  const currentStep = useRunStore((state) => state.currentStep);
  const history = result?.history ?? [];

  if (history.length === 0) {
    return <p className="empty-copy">Select a run to inspect solver steps.</p>;
  }

  const snapshot = history[clampStepIndex(currentStep, history.length - 1)];
  const basis = snapshot.basisCols.map((columnIndex) => snapshot.columnLabels[columnIndex]);
  const entering =
    snapshot.enteringVar >= 0 ? snapshot.columnLabels[snapshot.enteringVar] : 'None';
  const leaving =
    snapshot.leavingVar >= 0 ? snapshot.columnLabels[snapshot.leavingVar] : 'None';

  return (
    <div className="panel-body panel-body-compact">
      <div className="problem-item">
        <strong>{snapshot.description}</strong>
        <span>
          Phase {snapshot.phase} · {snapshot.status}
        </span>
      </div>
      <div className="inspector-grid">
        <div className="data-row">
          <span>Entering</span>
          <span className="mono">{entering}</span>
        </div>
        <div className="data-row">
          <span>Leaving</span>
          <span className="mono">{leaving}</span>
        </div>
        <div className="data-row">
          <span>Pivot</span>
          <span className="mono">
            {snapshot.pivotRow >= 0 ? `r${snapshot.pivotRow + 1}` : '--'} /{' '}
            {snapshot.pivotCol >= 0 ? snapshot.columnLabels[snapshot.pivotCol] : '--'}
          </span>
        </div>
      </div>
      <section className="sidebar-section">
        <p className="section-label">Basis</p>
        {basis.length > 0 ? (
          <ul className="nav-list">
            {basis.map((basisName) => (
              <li key={basisName} className="nav-item nav-item-compact">
                <span className="nav-item-title">{basisName}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-copy">No basis information available.</p>
        )}
      </section>
    </div>
  );
}
