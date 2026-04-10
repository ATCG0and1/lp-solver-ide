import { TableProperties } from 'lucide-react';
import { useRunStore } from '../../stores/runStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { MathFormula } from '../math/MathText';
import { MATH_NOTATION } from '../math/mathNotation';
import { MathValue } from '../math/mathValue';
import { MathSymbolLabel } from '../math/symbolMath';
import { formatValue } from '../results/formatResultSummary';
import { PanelEmptyState } from '../shared/PanelEmptyState';
import { clampStepIndex } from './historyNavigation';
import { hasRenderableHistorySnapshot } from './historySnapshotGuard';

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function getTableauSigmaToneClass(value: number) {
  if (value > 0) {
    return 'tableau-value-positive';
  }

  if (value < 0) {
    return 'tableau-value-negative';
  }

  return 'tableau-value-neutral';
}

export function TableauView() {
  const result = useRunStore((state) => state.result);
  const currentStep = useRunStore((state) => state.currentStep);
  const displayMode = useSettingsStore((state) => state.displayMode);
  const history = result?.history ?? [];

  if (history.length === 0) {
    return (
      <PanelEmptyState
        compact
        description="求解成功后，这里会显示每个阶段的单纯形表。"
        icon={TableProperties}
        title="暂无单纯形表"
      />
    );
  }

  const safeStepIndex = clampStepIndex(currentStep, history.length - 1);
  const snapshot = history[safeStepIndex];

  if (!hasRenderableHistorySnapshot(snapshot)) {
    return (
      <PanelEmptyState
        compact
        description="求解成功后，这里会显示每个阶段的单纯形表。"
        icon={TableProperties}
        title="暂无单纯形表"
      />
    );
  }

  const bodyRows = snapshot.tableau.slice(0, -1);
  const isLastStep = safeStepIndex >= history.length - 1;
  const nextSnapshot = history[Math.min(safeStepIndex + 1, Math.max(0, history.length - 1))];
  const highlightRow =
    !isLastStep && hasRenderableHistorySnapshot(nextSnapshot) ? nextSnapshot.pivotRow : -1;
  const highlightCol =
    !isLastStep && hasRenderableHistorySnapshot(nextSnapshot) ? nextSnapshot.pivotCol : -1;

  return (
    <div className="tableau-shell">
      <table className="tableau-table textbook-tableau">
        <thead>
          <tr>
            <th className="tableau-cell tableau-cell-header tableau-heading-label" colSpan={3}>
              <MathFormula className="tableau-math-label" formula={MATH_NOTATION.cj} />
            </th>
            {snapshot.objectiveCoefficients.map((value, columnIndex) => (
              <th
                className="tableau-cell tableau-cell-header"
                key={`cj-${snapshot.columnLabels[columnIndex]}`}
              >
                <MathValue className="math-value" value={formatValue(value, displayMode)} />
              </th>
            ))}
            <th aria-hidden="true" className="tableau-cell tableau-cell-header">
              <span aria-hidden="true">&nbsp;</span>
            </th>
          </tr>
          <tr>
            <th className="tableau-cell tableau-cell-header">
              <MathFormula className="tableau-math-label" formula={MATH_NOTATION.cb} />
            </th>
            <th className="tableau-cell tableau-cell-header">
              <MathFormula className="tableau-math-label" formula={MATH_NOTATION.xb} />
            </th>
            <th className="tableau-cell tableau-cell-header tableau-cell-divider">
              <MathFormula className="tableau-math-label" formula={MATH_NOTATION.rhs} />
            </th>
            {snapshot.columnLabels.map((label, columnIndex) => (
              <th
                className={joinClasses(
                  'tableau-cell tableau-cell-header',
                  columnIndex === highlightCol && 'tableau-cell-highlight',
                )}
                key={`${label}-${columnIndex}`}
              >
                <MathSymbolLabel className="symbol-math-label tableau-math-label" label={label} />
              </th>
            ))}
            <th className="tableau-cell tableau-cell-header tableau-cell-theta">
              <MathFormula className="tableau-math-label" formula={MATH_NOTATION.theta} />
            </th>
          </tr>
        </thead>
        <tbody>
          {bodyRows.map((row, rowIndex) => {
            const isHighlightRow = rowIndex === highlightRow;

            return (
              <tr className={joinClasses(isHighlightRow && 'tableau-row-highlight')} key={`${snapshot.rowLabels[rowIndex]}-${rowIndex}`}>
                <td className="tableau-cell tableau-cell-meta">
                  <MathValue
                    className="math-value"
                    value={formatValue(snapshot.basisCostValues[rowIndex], displayMode)}
                  />
                </td>
                <th className="tableau-cell tableau-row-label">
                  <MathSymbolLabel
                    className="symbol-math-label tableau-math-label"
                    label={snapshot.rowLabels[rowIndex]}
                  />
                </th>
                <td className="tableau-cell tableau-cell-meta tableau-cell-divider">
                  <MathValue
                    className="math-value"
                    value={formatValue(snapshot.rhsValues[rowIndex], displayMode)}
                  />
                </td>
                {row.slice(0, -1).map((cell, columnIndex) => {
                  const isHighlightCol = columnIndex === highlightCol;
                  const isPivot = isHighlightRow && isHighlightCol;

                  return (
                    <td
                      className={joinClasses(
                        'tableau-cell',
                        isHighlightCol && 'tableau-cell-highlight',
                        isPivot && 'is-pivot-focus',
                      )}
                      key={`${rowIndex}-${columnIndex}`}
                    >
                      <MathValue className="math-value" value={formatValue(cell, displayMode)} />
                    </td>
                  );
                })}
                <td className="tableau-cell tableau-cell-theta">
                  <MathValue
                    className="math-value"
                    value={
                      snapshot.thetaValues[rowIndex] !== null &&
                      snapshot.thetaValues[rowIndex] !== undefined
                        ? formatValue(snapshot.thetaValues[rowIndex], displayMode)
                        : '--'
                    }
                  />
                </td>
              </tr>
            );
          })}
          <tr className="tableau-summary-row">
            <th className="tableau-cell tableau-row-label tableau-summary-label" colSpan={2}>
              <MathSymbolLabel
                className="symbol-math-label tableau-math-label"
                label={snapshot.objectiveRowLabel}
              />
            </th>
            <td className="tableau-cell tableau-cell-meta tableau-cell-divider">
              <MathValue className="math-value" value={formatValue(snapshot.objectiveValue, displayMode)} />
            </td>
            {snapshot.sigmaValues.map((value, columnIndex) => {
              const numericValue = Number(value);

              return (
                <td
                  className={joinClasses(
                    'tableau-cell tableau-cell-sigma',
                    getTableauSigmaToneClass(numericValue),
                    columnIndex === highlightCol && 'tableau-cell-highlight',
                  )}
                  key={`sigma-${snapshot.columnLabels[columnIndex]}`}
                >
                  <MathValue className="math-value" value={formatValue(value, displayMode)} />
                </td>
              );
            })}
            <td className="tableau-cell tableau-cell-theta tableau-cell-faded">
              <MathValue className="math-value" value="--" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
