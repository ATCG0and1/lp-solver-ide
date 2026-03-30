import { useRunStore } from '../../stores/runStore';
import { PanelEmptyState } from '../shared/PanelEmptyState';
import { Rows3 } from 'lucide-react';
import { clampStepIndex } from './historyNavigation';
import { getPresentHistoryEntries } from './historySnapshotGuard';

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

export function HistoryTimeline() {
  const result = useRunStore((state) => state.result);
  const currentStep = useRunStore((state) => state.currentStep);
  const setCurrentStep = useRunStore((state) => state.setCurrentStep);
  const history = result?.history ?? [];
  const historyEntries = getPresentHistoryEntries(history);

  if (historyEntries.length === 0) {
    return (
      <PanelEmptyState
        compact
        description="成功求解后，这里会列出每一步迭代和当前阶段。"
        icon={Rows3}
        title="暂无历史步骤"
      />
    );
  }

  const fallbackEntryIndex = clampStepIndex(currentStep, historyEntries.length - 1);
  const selectedEntry =
    historyEntries.find((entry) => entry.historyIndex === currentStep) ??
    historyEntries[fallbackEntryIndex];
  const selectedEntryIndex = historyEntries.findIndex(
    (entry) => entry.historyIndex === selectedEntry.historyIndex,
  );
  const maxEntryIndex = historyEntries.length - 1;

  return (
    <div className="history-toolbar">
      <div className="history-controls">
        <button
          className="ghost-button"
          disabled={selectedEntryIndex <= 0}
          onClick={() =>
            setCurrentStep(historyEntries[Math.max(0, selectedEntryIndex - 1)].historyIndex)
          }
          type="button"
        >
          上一步
        </button>
        <select
          className="history-select"
          onChange={(event) => setCurrentStep(Number(event.target.value))}
          value={selectedEntry.historyIndex}
        >
          {historyEntries.map(({ historyIndex, snapshot }) => (
            <option key={`${snapshot.step}-${historyIndex}`} value={historyIndex}>
              步骤 {snapshot.step} · 第 {snapshot.phase} 阶段 ·{' '}
              {getSnapshotStatusLabel(snapshot.status)}
            </option>
          ))}
        </select>
        <button
          className="ghost-button"
          disabled={selectedEntryIndex >= maxEntryIndex}
          onClick={() =>
            setCurrentStep(historyEntries[Math.min(maxEntryIndex, selectedEntryIndex + 1)].historyIndex)
          }
          type="button"
        >
          下一步
        </button>
      </div>
    </div>
  );
}
