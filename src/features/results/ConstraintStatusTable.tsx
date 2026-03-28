import * as Tooltip from '@radix-ui/react-tooltip';
import { Info } from 'lucide-react';
import type { SolverResult } from '../../domain/model/types';
import { useSettingsStore } from '../../stores/settingsStore';
import { formatValue } from './formatResultSummary';

interface ConstraintStatusTableProps {
  result: SolverResult | null;
}

function getConstraintStatus(status: 'binding' | 'slack' | 'surplus') {
  switch (status) {
    case 'binding':
      return '绑定';
    case 'slack':
      return '松弛';
    case 'surplus':
      return '剩余';
    default:
      return status;
  }
}

export function ConstraintStatusTable({ result }: ConstraintStatusTableProps) {
  const displayMode = useSettingsStore((state) => state.displayMode);
  const entries = result?.constraintSummaries ?? [];

  return (
    <section className="sidebar-section result-section">
      <div className="section-header">
        <p className="section-label">约束</p>
      </div>
      {entries.length > 0 ? (
        <table className="result-table result-table-code">
          <thead>
            <tr>
              <th>约束</th>
              <th className="table-cell-center">类型</th>
              <th className="table-cell-number">松弛/剩余</th>
              <th className="table-cell-number">
                <span className="header-with-hint">
                  影子价格
                  <Tooltip.Provider delayDuration={120}>
                    <Tooltip.Root>
                      <Tooltip.Trigger asChild>
                        <button className="metric-hint-trigger" title="影子价格说明" type="button">
                          <Info size={12} />
                        </button>
                      </Tooltip.Trigger>
                      <Tooltip.Portal>
                        <Tooltip.Content className="teaching-tooltip" side="top" sideOffset={6}>
                          影子价格表示该约束右端项每增加 1 个单位时，目标函数最优值的变化量。
                          <Tooltip.Arrow className="teaching-tooltip-arrow" />
                        </Tooltip.Content>
                      </Tooltip.Portal>
                    </Tooltip.Root>
                  </Tooltip.Provider>
                </span>
              </th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.label}>
                <td>{entry.label}</td>
                <td className="table-cell-center">{entry.relation}</td>
                <td className="mono table-cell-number">{formatValue(entry.activityValue, displayMode)}</td>
                <td className="mono table-cell-number">{formatValue(entry.shadowPrice, displayMode)}</td>
                <td>{getConstraintStatus(entry.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="empty-copy">暂无约束结果。</p>
      )}
    </section>
  );
}
