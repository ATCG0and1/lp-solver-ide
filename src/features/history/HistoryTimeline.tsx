import { useRunStore } from '../../stores/runStore';
import { PanelEmptyState } from '../shared/PanelEmptyState';
import { Rows3 } from 'lucide-react';
import { clampStepIndex } from './historyNavigation';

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
  const maxStepIndex = history.length - 1;
  const selectedStep = clampStepIndex(currentStep, maxStepIndex);

  if (history.length === 0) {
    return (
      <PanelEmptyState
        compact
        description="成功求解后，这里会列出每一步迭代和当前阶段。"
        icon={Rows3}
        title="暂无历史步骤"
      />
    );
  }

  return (
    <div className="history-toolbar">
      <div className="history-controls">
        <button
          className="ghost-button"
          disabled={selectedStep <= 0}
          onClick={() => setCurrentStep(clampStepIndex(selectedStep - 1, maxStepIndex))}
          type="button"
        >
          上一步
        </button>
        <select
          className="history-select"
          onChange={(event) => setCurrentStep(Number(event.target.value))}
          value={selectedStep}
        >
          {history.map((snapshot, index) => (
            <option key={`${snapshot.step}-${index}`} value={index}>
              步骤 {snapshot.step} · 第 {snapshot.phase} 阶段 ·{' '}
              {getSnapshotStatusLabel(snapshot.status)}
            </option>
          ))}
        </select>
        <button
          className="ghost-button"
          disabled={selectedStep >= maxStepIndex}
          onClick={() => setCurrentStep(clampStepIndex(selectedStep + 1, maxStepIndex))}
          type="button"
        >
          下一步
        </button>
      </div>
    </div>
  );
}
