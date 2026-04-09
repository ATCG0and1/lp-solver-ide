import * as Tooltip from '@radix-ui/react-tooltip';
import type { SolverResult } from '../../domain/model/types';
import { useSettingsStore } from '../../stores/settingsStore';
import { MathText } from '../math/MathText';
import { MATH_NOTATION } from '../math/mathNotation';
import { MathValue } from '../math/mathValue';
import { WorkbenchIcon } from '../shared/WorkbenchIcon';
import { MathSymbolLabel } from '../math/symbolMath';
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
        <div>
          <p className="section-label">约束</p>
          <p className="result-section-copy">绑定、松弛/剩余与影子价格的敏感性快照。</p>
        </div>
        <span className="result-count-pill mono">{entries.length}</span>
      </div>
      {entries.length > 0 ? (
        <div className="result-table-shell">
          <table className="result-table result-table-code">
            <thead>
              <tr>
                <th className="result-table-label">约束</th>
                <th className="table-cell-center">关系</th>
                <th className="table-cell-number">松弛/剩余</th>
                <th aria-label="影子价格" className="table-cell-number" title="影子价格">
                  <span className="header-with-hint">
                    <MathText value={`$${MATH_NOTATION.shadowPrice}$`} />
                    <Tooltip.Provider delayDuration={120}>
                      <Tooltip.Root>
                        <Tooltip.Trigger asChild>
                          <button className="metric-hint-trigger" title="影子价格说明" type="button">
                            <WorkbenchIcon name="hint" size="xs" />
                          </button>
                        </Tooltip.Trigger>
                        <Tooltip.Portal>
                          <Tooltip.Content className="teaching-tooltip" side="top" sideOffset={6}>
                            <MathText
                              value={`影子价格 $${MATH_NOTATION.shadowPrice}$ 表示该约束右端项每增加 1 个单位时，目标函数最优值的变化量。`}
                            />
                            <Tooltip.Arrow className="teaching-tooltip-arrow" />
                          </Tooltip.Content>
                        </Tooltip.Portal>
                      </Tooltip.Root>
                    </Tooltip.Provider>
                  </span>
                </th>
                <th className="table-cell-center">状态</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr className={`result-row-status-${entry.status}`} key={entry.label}>
                  <td className="result-table-label">
                    <MathSymbolLabel className="symbol-math-label" label={entry.label} />
                  </td>
                  <td className="table-cell-center">{entry.relation}</td>
                  <td className="table-cell-number">
                    <MathValue className="math-value" value={formatValue(entry.activityValue, displayMode)} />
                  </td>
                  <td className="table-cell-number">
                    <MathValue className="math-value" value={formatValue(entry.shadowPrice, displayMode)} />
                  </td>
                  <td className="table-cell-center">{getConstraintStatus(entry.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty-copy">暂无约束结果。</p>
      )}
    </section>
  );
}
