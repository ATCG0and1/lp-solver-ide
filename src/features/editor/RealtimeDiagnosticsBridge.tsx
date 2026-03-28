import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useRealtimeDiagnostics } from './useRealtimeDiagnostics';

export function RealtimeDiagnosticsBridge() {
  const source = useWorkspaceStore((state) => state.editorContent);
  useRealtimeDiagnostics(source);
  return null;
}
