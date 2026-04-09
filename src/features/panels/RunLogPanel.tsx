import { Logs } from 'lucide-react';
import { useRunStore } from '../../stores/runStore';
import { PanelEmptyState } from '../shared/PanelEmptyState';

export function RunLogPanel() {
  const runLogs = useRunStore((state) => state.runLogs);

  if (runLogs.length === 0) {
    return (
      <div className="panel-body panel-body-compact">
        <PanelEmptyState
          compact
          description="运行模型后，这里会按时间顺序显示求解日志。"
          icon={Logs}
          title="等待求解输出"
        />
      </div>
    );
  }

  return (
    <div className="panel-body panel-body-compact terminal-panel">
      <div className="terminal-toolbar">
        <span className="problem-summary">求解输出流</span>
        <span className="terminal-toolbar-count mono">{runLogs.length} 行</span>
      </div>
      <div className="terminal-shell">
        {runLogs.map((logLine, index) => (
          <div key={`${logLine}-${index}`} className="terminal-line terminal-line-log">
            <span className="terminal-line-prefix">{String(index + 1).padStart(2, '0')}</span>
            <span className="terminal-line-bullet">&gt;</span>
            <span className="terminal-line-copy">{logLine}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
