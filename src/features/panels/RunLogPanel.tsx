import { useRunStore } from '../../stores/runStore';

export function RunLogPanel() {
  const runLogs = useRunStore((state) => state.runLogs);

  if (runLogs.length === 0) {
    return <div className="terminal-line">No runs yet.</div>;
  }

  return (
    <div className="panel-body panel-body-compact">
      {runLogs.map((logLine, index) => (
        <div key={`${logLine}-${index}`} className="terminal-line">
          {logLine}
        </div>
      ))}
    </div>
  );
}
