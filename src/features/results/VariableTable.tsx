import * as Tooltip from '@radix-ui/react-tooltip';
import Fraction from 'fraction.js';
import { Info } from 'lucide-react';
import type { SolverResult } from '../../domain/model/types';
import { useSettingsStore } from '../../stores/settingsStore';
import { formatValue } from './formatResultSummary';

interface VariableTableProps {
  result: SolverResult | null;
}

export function VariableTable({ result }: VariableTableProps) {
  const displayMode = useSettingsStore((state) => state.displayMode);
  const setDisplayMode = useSettingsStore((state) => state.setDisplayMode);
  const showAllVariables = useSettingsStore((state) => state.showAllVariables);
  const toggleShowAllVariables = useSettingsStore((state) => state.toggleShowAllVariables);

  const variableNames = result?.variableNames ?? Object.keys(result?.solution ?? {});
  const entries = variableNames
    .map((variableName) => ({
      variableName,
      value: result?.solution?.[variableName] ?? new Fraction(0),
      reducedCost: result?.reducedCosts?.[variableName] ?? new Fraction(0),
    }))
    .filter(({ value }) => (showAllVariables ? true : new Fraction(value).compare(0) !== 0));

  return (
    <section className="sidebar-section result-section">
      <div className="section-header">
        <p className="section-label">变量</p>
        <div className="result-section-tools">
          <button className="ghost-button ghost-button-inline result-toggle-button" onClick={toggleShowAllVariables} type="button">
            {showAllVariables ? '隐藏零值' : '显示全部'}
          </button>
          <div className="segmented-control">
            <button
              className={`segmented-button ${displayMode === 'fraction' ? 'is-active' : ''}`}
              onClick={() => setDisplayMode('fraction')}
              type="button"
            >
              分数
            </button>
            <button
              className={`segmented-button ${displayMode === 'decimal' ? 'is-active' : ''}`}
              onClick={() => setDisplayMode('decimal')}
              type="button"
            >
              小数
            </button>
          </div>
        </div>
      </div>

      {entries.length > 0 ? (
        <table className="result-table result-table-code">
          <thead>
            <tr>
              <th>变量</th>
              <th className="table-cell-number">值</th>
              <th className="table-cell-number">
                <span className="header-with-hint">
                  检验数
                  <Tooltip.Provider delayDuration={120}>
                    <Tooltip.Root>
                      <Tooltip.Trigger asChild>
                        <button className="metric-hint-trigger" title="检验数说明" type="button">
                          <Info size={12} />
                        </button>
                      </Tooltip.Trigger>
                      <Tooltip.Portal>
                        <Tooltip.Content className="teaching-tooltip" side="top" sideOffset={6}>
                          检验数表示某个当前为 0 的变量若被强制进入解中，目标函数会变差多少。
                          <Tooltip.Arrow className="teaching-tooltip-arrow" />
                        </Tooltip.Content>
                      </Tooltip.Portal>
                    </Tooltip.Root>
                  </Tooltip.Provider>
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map(({ variableName, value, reducedCost }) => (
              <tr key={variableName}>
                <td>{variableName}</td>
                <td className="mono table-cell-number">{formatValue(value, displayMode)}</td>
                <td className="mono table-cell-number">{formatValue(reducedCost, displayMode)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="empty-copy">暂无变量结果。</p>
      )}
    </section>
  );
}
