import { useRunStore } from '../../stores/runStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { formatObjectiveValue } from './formatResultSummary';

export function ResultSummary() {
  const result = useRunStore((state) => state.result);
  const solveStatus = useRunStore((state) => state.solveStatus);
  const displayMode = useSettingsStore((state) => state.displayMode);

  return (
    <section className="result-grid">
      <article className="summary-card">
        <span className="summary-label">Status</span>
        <strong>{solveStatus}</strong>
      </article>
      <article className="summary-card">
        <span className="summary-label">Objective</span>
        <strong>{formatObjectiveValue(result?.objectiveValue, displayMode)}</strong>
      </article>
    </section>
  );
}
