import { useRunStore } from '../stores/runStore';
import { useWorkspaceStore } from '../stores/workspaceStore';

function formatSolveStatus(status: string) {
  return status === 'IDLE' ? 'Solver Idle' : `Solver ${status}`;
}

export function StatusBar() {
  const currentFileName = useWorkspaceStore((state) => state.currentFileName);
  const currentFilePath = useWorkspaceStore((state) => state.currentFilePath);
  const isDirty = useWorkspaceStore((state) => state.isDirty);
  const solveStatus = useRunStore((state) => state.solveStatus);

  return (
    <footer className="status-bar">
      <span>{currentFileName}</span>
      <span>{isDirty ? 'Modified' : 'Clean'}</span>
      <span>{formatSolveStatus(solveStatus)}</span>
      <span>{currentFilePath ?? 'Unsaved workspace'}</span>
      <span>Vars 2</span>
      <span>Constraints 3</span>
    </footer>
  );
}
