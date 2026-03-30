import { TableProperties } from 'lucide-react';
import { useRunStore } from '../../stores/runStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { MathFormula } from '../math/MathText';
import { MATH_NOTATION } from '../math/mathNotation';
import { MathValue } from '../math/mathValue';
import { MathSymbolLabel } from '../math/symbolMath';
import { PanelEmptyState } from '../shared/PanelEmptyState';
import { formatValue } from '../results/formatResultSummary';
import { clampStepIndex } from './historyNavigation';
import { hasRenderableHistorySnapshot } from './historySnapshotGuard';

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

  return (
    <div className="tableau-shell">
      <table className="tableau-table textbook-tableau mono">
        <thead>
          <tr>
            <th className="tableau-cell tableau-cell-header tableau-cell-meta" colSpan={3}>
              <MathFormula className="tableau-math-label" formula={MATH_NOTATION.cj} />
            </th>
            {snapshot.objectiveCoefficients.map((value, columnIndex) => (
              <th
                key={`cj-${snapshot.columnLabels[columnIndex]}`}
                className="tableau-cell tableau-cell-header"
              >
                <MathValue className="math-value" value={formatValue(value, displayMode)} />
              </th>
            ))}
            <th aria-hidden="true" className="tableau-cell tableau-cell-header tableau-cell-theta">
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
            <th className="tableau-cell tableau-cell-header">
              <MathFormula className="tableau-math-label" formula={MATH_NOTATION.rhs} />
            </th>
            {snapshot.columnLabels.map((label, columnIndex) => (
              <th
                key={`${label}-${columnIndex}`}
                className="tableau-cell tableau-cell-header"
              >
                <MathSymbolLabel className="symbol-math-label" label={label} />
              </th>
            ))}
            <th className="tableau-cell tableau-cell-header tableau-cell-theta">
              <MathFormula className="tableau-math-label" formula={MATH_NOTATION.theta} />
            </th>
          </tr>
        </thead>
        <tbody>
          {bodyRows.map((row, rowIndex) => (
            <tr key={`${snapshot.rowLabels[rowIndex]}-${rowIndex}`}>
              <td
                className="tableau-cell"
              >
                <MathValue
                  className="math-value"
                  value={formatValue(snapshot.basisCostValues[rowIndex], displayMode)}
                />
              </td>
              <th
                className="tableau-cell tableau-row-label"
              >
                <MathSymbolLabel className="symbol-math-label" label={snapshot.rowLabels[rowIndex]} />
              </th>
              <td className="tableau-cell">
                <MathValue className="math-value" value={formatValue(snapshot.rhsValues[rowIndex], displayMode)} />
              </td>
              {row.slice(0, -1).map((cell, columnIndex) => (
                <td
                  key={`${rowIndex}-${columnIndex}`}
                  className={`tableau-cell ${rowIndex === snapshot.pivotRow && columnIndex === snapshot.pivotCol ? 'is-pivot-focus' : ''}`}
                >
                  <MathValue className="math-value" value={formatValue(cell, displayMode)} />
                </td>
              ))}
              <td
                className="tableau-cell tableau-cell-theta"
              >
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
          ))}
          <tr className="tableau-summary-row">
            <th className="tableau-cell tableau-row-label tableau-cell-meta" colSpan={2}>
              <MathSymbolLabel className="tableau-math-label" label={snapshot.objectiveRowLabel} />
            </th>
            <td className="tableau-cell">
              <MathValue className="math-value" value={formatValue(snapshot.objectiveValue, displayMode)} />
            </td>
            {snapshot.sigmaValues.map((value, columnIndex) => (
              <td
                key={`sigma-${snapshot.columnLabels[columnIndex]}`}
                className="tableau-cell tableau-cell-sigma"
              >
                <MathValue className="math-value" value={formatValue(value, displayMode)} />
              </td>
            ))}
            <td className="tableau-cell tableau-cell-theta">
              <MathValue className="math-value" value="--" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
