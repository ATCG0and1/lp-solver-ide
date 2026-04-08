import type { ReactNode } from 'react';
import {
  CircleAlert,
  CircleDot,
  Clock3,
  FileCode,
  Hash,
  Save,
  Scale,
  Sigma,
} from 'lucide-react';
import { useRunStore } from '../stores/runStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useWorkspaceStore } from '../stores/workspaceStore';
import { formatDurationMs } from '../features/results/formatSolveInfo';

function formatSolveStatus(status: string) {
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

function formatMode() {
  return 'LINGO-LP';
}

interface StatusItemProps {
  children: ReactNode;
  className?: string;
}

function StatusItem({ children, className }: StatusItemProps) {
  return <span className={`status-item ${className ?? ''}`.trim()}>{children}</span>;
}

function getStatusItemTone(status: string) {
  switch (status) {
    case 'OPTIMAL':
      return 'status-item-success';
    case 'RUNNING':
      return 'status-item-running';
    case 'PARSE_ERROR':
    case 'SOLVER_ERROR':
    case 'INFEASIBLE':
    case 'UNBOUNDED':
      return 'status-item-danger';
    default:
      return '';
  }
}

export function StatusBar() {
  const currentFileName = useWorkspaceStore((state) => state.currentFileName);
  const isDirty = useWorkspaceStore((state) => state.isDirty);
  const solveStatus = useRunStore((state) => state.solveStatus);
  const result = useRunStore((state) => state.result);
  const problemCount = useRunStore((state) => state.problems.length);
  const editorCompileSnapshot = useRunStore((state) => state.editorCompileSnapshot);
  const displayMode = useSettingsStore((state) => state.displayMode);
  const variableCount = editorCompileSnapshot?.variableCount ?? null;
  const constraintCount = editorCompileSnapshot?.constraintCount ?? null;
  const solveDuration = formatDurationMs(result?.solveInfo?.totalTimeMs);

  return (
    <footer className="status-bar">
      <div className="status-group status-group-left">
        <StatusItem className="status-item-strong">
          <FileCode aria-hidden="true" className="status-item-icon" size={12} />
          <span className="status-item-value">{currentFileName}</span>
        </StatusItem>
        <StatusItem className={isDirty ? 'status-item-dirty' : 'status-item-saved'}>
          <Save aria-hidden="true" className="status-item-icon" size={12} />
          <span className="status-item-value">{isDirty ? '未保存' : '已保存'}</span>
        </StatusItem>
        <StatusItem>
          <Sigma aria-hidden="true" className="status-item-icon" size={12} />
          <span className="status-item-label">语法</span>
          <span className="status-item-value">{formatMode()}</span>
        </StatusItem>
      </div>
      <div className="status-group status-group-right">
        <StatusItem>
          <Hash aria-hidden="true" className="status-item-icon" size={12} />
          <span className="status-item-label">变量</span>
          <span className="status-item-value">{variableCount ?? '--'}</span>
        </StatusItem>
        <StatusItem>
          <Scale aria-hidden="true" className="status-item-icon" size={12} />
          <span className="status-item-label">约束</span>
          <span className="status-item-value">{constraintCount ?? '--'}</span>
        </StatusItem>
        <StatusItem className={problemCount > 0 ? 'status-item-danger' : 'status-item-idle'}>
          <CircleAlert aria-hidden="true" className="status-item-icon" size={12} />
          <span className="status-item-label">问题</span>
          <span className="status-item-value">{problemCount}</span>
        </StatusItem>
        <StatusItem className={getStatusItemTone(solveStatus)}>
          <CircleDot aria-hidden="true" className="status-item-icon" size={12} />
          <span className="status-item-value">{`状态: ${formatSolveStatus(solveStatus)}`}</span>
        </StatusItem>
        <StatusItem>
          <Clock3 aria-hidden="true" className="status-item-icon" size={12} />
          <span className="status-item-label">耗时</span>
          <span className="status-item-value">{solveDuration}</span>
        </StatusItem>
        <StatusItem>
          <Sigma aria-hidden="true" className="status-item-icon" size={12} />
          <span className="status-item-value">
            {displayMode === 'fraction' ? '分数显示' : '小数显示'}
          </span>
        </StatusItem>
      </div>
    </footer>
  );
}
