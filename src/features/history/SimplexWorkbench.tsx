import { TableProperties } from 'lucide-react';
import { useRunStore } from '../../stores/runStore';
import { PanelEmptyState } from '../shared/PanelEmptyState';
import { HistoryTimeline } from './HistoryTimeline';
import { StepInspector } from './StepInspector';
import { TableauView } from './TableauView';

const EMPTY_HISTORY: [] = [];

export function SimplexWorkbench() {
  const history = useRunStore((state) => state.result?.history ?? EMPTY_HISTORY);

  if (history.length === 0) {
    return (
      <div className="panel-body panel-body-compact simplex-workspace">
        <PanelEmptyState
          compact
          description="运行模型后在这里查看单纯形迭代、主元与检验比。"
          icon={TableProperties}
          title="单纯形工作台"
        />
      </div>
    );
  }

  return (
    <div className="panel-body panel-body-compact simplex-workspace">
      <HistoryTimeline />
      <StepInspector />
      <TableauView />
    </div>
  );
}
