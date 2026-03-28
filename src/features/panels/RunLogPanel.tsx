import { useRunStore } from '../../stores/runStore';

export function RunLogPanel() {
  const runLogs = useRunStore((state) => state.runLogs);

  if (runLogs.length === 0) {
    return (
      <div className="panel-body panel-body-compact">
        <div className="terminal-line">等待求解输出...</div>
      </div>
    );
  }

  return (
    <div className="panel-body panel-body-compact terminal-panel">
      {runLogs.map((logLine, index) => (
        <div key={`${logLine}-${index}`} className="terminal-line terminal-line-log">
          <span className="terminal-line-prefix">{String(index + 1).padStart(2, '0')}</span>
          {logLine}
        </div>
      ))}
    </div>
  );
}
