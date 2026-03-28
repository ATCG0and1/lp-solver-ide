import type { ReactNode } from 'react';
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
  return <span className={`flex items-center px-1.5 py-0.5 ${className ?? ''}`.trim()}>{children}</span>;
}

function getStatusItemTone(status: string) {
  switch (status) {
    case 'OPTIMAL':
      return 'text-green-400 bg-green-500/10 rounded';
    case 'RUNNING':
      return 'text-blue-400 bg-blue-500/10 rounded';
    case 'PARSE_ERROR':
    case 'SOLVER_ERROR':
    case 'INFEASIBLE':
    case 'UNBOUNDED':
      return 'text-red-400 bg-red-500/10 rounded';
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
    <footer className="flex items-center justify-between px-2 h-6 bg-[#141414] border-t border-[#2C2C2C] text-xs text-neutral-400 select-none">
      <div className="flex items-center gap-1">
        <StatusItem className="text-neutral-200 font-medium">{currentFileName}</StatusItem>
        <StatusItem className={isDirty ? 'text-yellow-500' : 'text-neutral-500'}>
          {isDirty ? '未保存' : '已保存'}
        </StatusItem>
        <StatusItem>语法: {formatMode()}</StatusItem>
      </div>
      <div className="flex items-center gap-2">
        <StatusItem>变量: {variableCount ?? '--'}</StatusItem>
        <StatusItem>约束: {constraintCount ?? '--'}</StatusItem>
        <StatusItem className={problemCount > 0 ? 'text-red-400 bg-red-500/10 rounded' : 'text-neutral-500'}>
          问题: {problemCount}
        </StatusItem>
        <StatusItem className={getStatusItemTone(solveStatus)}>
          <span className="text-neutral-500 mr-1">状态: </span>
          <span className="font-medium">{formatSolveStatus(solveStatus)}</span>
        </StatusItem>
        <StatusItem>耗时: {solveDuration}</StatusItem>
        <StatusItem>{displayMode === 'fraction' ? '分数显示' : '小数显示'}</StatusItem>
      </div>
    </footer>
  );
}
