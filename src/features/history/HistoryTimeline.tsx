import { useRunStore } from '../../stores/runStore';
import { clampStepIndex } from './historyNavigation';

export function HistoryTimeline() {
  const result = useRunStore((state) => state.result);
  const currentStep = useRunStore((state) => state.currentStep);
  const setCurrentStep = useRunStore((state) => state.setCurrentStep);
  const history = result?.history ?? [];
  const maxStepIndex = history.length - 1;
  const selectedStep = clampStepIndex(currentStep, maxStepIndex);

  if (history.length === 0) {
    return <p className="empty-copy">History appears after a successful solve.</p>;
  }

  return (
    <div className="history-sidebar">
      <div className="history-controls">
        <button
          className="ghost-button"
          disabled={selectedStep <= 0}
          onClick={() => setCurrentStep(clampStepIndex(selectedStep - 1, maxStepIndex))}
          type="button"
        >
          Previous
        </button>
        <button
          className="ghost-button"
          disabled={selectedStep >= maxStepIndex}
          onClick={() => setCurrentStep(clampStepIndex(selectedStep + 1, maxStepIndex))}
          type="button"
        >
          Next
        </button>
      </div>

      <div className="history-list">
        {history.map((snapshot, index) => (
          <button
            key={`${snapshot.step}-${snapshot.description}`}
            className={`history-step ${index === selectedStep ? 'is-active' : ''}`}
            onClick={() => setCurrentStep(index)}
            type="button"
          >
            <strong>Step {snapshot.step}</strong>
            <span>
              Phase {snapshot.phase} · {snapshot.status}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
