import * as Tooltip from '@radix-ui/react-tooltip';
import Fraction from 'fraction.js';
import type { SolverResult } from '../../domain/model/types';
import { useSettingsStore } from '../../stores/settingsStore';
import { MathText } from '../math/MathText';
import { MATH_NOTATION } from '../math/mathNotation';
import { MathValue } from '../math/mathValue';
import { WorkbenchIcon } from '../shared/WorkbenchIcon';
import { MathSymbolLabel } from '../math/symbolMath';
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
        <div>
          <p className="section-label">变量</p>
          <p className="result-section-copy">决策变量取值与检验数，默认折叠零值列。</p>
        </div>
        <div className="result-section-tools">
          <span className="result-count-pill mono">
            {entries.length}/{variableNames.length}
          </span>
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
        <div className="result-table-shell">
          <table className="result-table result-table-code">
            <thead>
              <tr>
                <th className="result-table-label">变量</th>
                <th className="table-cell-number">值</th>
                <th aria-label="检验数" className="table-cell-number" title="检验数">
                  <span className="header-with-hint">
                    <MathText value={`$${MATH_NOTATION.reducedCost}$`} />
                    <Tooltip.Provider delayDuration={120}>
                      <Tooltip.Root>
                        <Tooltip.Trigger asChild>
                          <button className="metric-hint-trigger" title="检验数说明" type="button">
                            <WorkbenchIcon name="hint" size="xs" />
                          </button>
                        </Tooltip.Trigger>
                        <Tooltip.Portal>
                          <Tooltip.Content className="teaching-tooltip" side="top" sideOffset={6}>
                            <MathText
                              value={`检验数 $${MATH_NOTATION.reducedCost}$ 表示某个当前为 0 的变量若被强制进入解中，目标函数会变差多少。`}
                            />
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
                <tr
                  className={new Fraction(value).compare(0) !== 0 ? 'result-row-emphasis' : ''}
                  key={variableName}
                >
                  <td className="result-table-label">
                    <MathSymbolLabel className="symbol-math-label" label={variableName} />
                  </td>
                  <td className="table-cell-number">
                    <MathValue className="math-value" value={formatValue(value, displayMode)} />
                  </td>
                  <td className="table-cell-number">
                    <MathValue className="math-value" value={formatValue(reducedCost, displayMode)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="empty-copy">暂无变量结果。</p>
      )}
    </section>
  );
}
