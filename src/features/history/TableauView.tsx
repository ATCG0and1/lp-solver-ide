import { useRunStore } from '../../stores/runStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { formatValue } from '../results/formatResultSummary';
import { clampStepIndex } from './historyNavigation';

export function TableauView() {
  const result = useRunStore((state) => state.result);
  const currentStep = useRunStore((state) => state.currentStep);
  const displayMode = useSettingsStore((state) => state.displayMode);
  const history = result?.history ?? [];

  if (history.length === 0) {
    return <p className="empty-copy">成功求解后显示单纯形表。</p>;
  }

  const snapshot = history[clampStepIndex(currentStep, history.length - 1)];
  const bodyRows = snapshot.tableau.slice(0, -1);

  return (
    <div className="tableau-shell">
      <table className="tableau-table textbook-tableau mono">
        <thead>
          <tr>
            <th className="tableau-cell tableau-cell-header tableau-cell-meta" colSpan={3}>
              cj
            </th>
            {snapshot.objectiveCoefficients.map((value, columnIndex) => (
              <th
                key={`cj-${snapshot.columnLabels[columnIndex]}`}
                className={`tableau-cell tableau-cell-header ${
                  columnIndex === snapshot.enteringVar ? 'is-entering-col is-pivot-col' : ''
                }`}
              >
                {formatValue(value, displayMode)}
              </th>
            ))}
            <th aria-hidden="true" className="tableau-cell tableau-cell-header tableau-cell-theta">
              &nbsp;
            </th>
          </tr>
          <tr>
            <th className="tableau-cell tableau-cell-header">Cb</th>
            <th className="tableau-cell tableau-cell-header">Xb</th>
            <th className="tableau-cell tableau-cell-header">b</th>
            {snapshot.columnLabels.map((label, columnIndex) => (
              <th
                key={`${label}-${columnIndex}`}
                className={`tableau-cell tableau-cell-header ${
                  columnIndex === snapshot.enteringVar ? 'is-entering-col is-pivot-col' : ''
                }`}
              >
                {label}
              </th>
            ))}
            <th className="tableau-cell tableau-cell-header tableau-cell-theta">θ</th>
          </tr>
        </thead>
        <tbody>
          {bodyRows.map((row, rowIndex) => (
            <tr key={`${snapshot.rowLabels[rowIndex]}-${rowIndex}`}>
              <td
                className={`tableau-cell ${
                  rowIndex === snapshot.pivotRow ? 'is-pivot-row is-leaving-row' : ''
                }`}
              >
                {formatValue(snapshot.basisCostValues[rowIndex], displayMode)}
              </td>
              <th
                className={`tableau-cell tableau-row-label ${
                  rowIndex === snapshot.pivotRow ? 'is-pivot-row is-leaving-row' : ''
                }`}
              >
                {snapshot.rowLabels[rowIndex]}
              </th>
              <td
                className={`tableau-cell ${
                  rowIndex === snapshot.pivotRow ? 'is-pivot-row is-leaving-row' : ''
                }`}
              >
                {formatValue(snapshot.rhsValues[rowIndex], displayMode)}
              </td>
              {row.slice(0, -1).map((cell, columnIndex) => (
                <td
                  key={`${rowIndex}-${columnIndex}`}
                  className={`tableau-cell ${
                    rowIndex === snapshot.pivotRow ? 'is-pivot-row' : ''
                  } ${columnIndex === snapshot.pivotCol ? 'is-pivot-col' : ''} ${
                    rowIndex === snapshot.pivotRow && columnIndex === snapshot.pivotCol
                      ? 'is-pivot'
                      : ''
                  } ${columnIndex === snapshot.enteringVar ? 'is-entering-col' : ''}`}
                >
                  {formatValue(cell, displayMode)}
                </td>
              ))}
              <td
                className={`tableau-cell tableau-cell-theta ${
                  rowIndex === snapshot.pivotRow ? 'is-pivot-row is-leaving-row' : ''
                }`}
              >
                {snapshot.thetaValues[rowIndex] !== null && snapshot.thetaValues[rowIndex] !== undefined
                  ? formatValue(snapshot.thetaValues[rowIndex], displayMode)
                  : '--'}
              </td>
            </tr>
          ))}
          <tr className="tableau-summary-row">
            <th className="tableau-cell tableau-row-label tableau-cell-meta" colSpan={2}>
              {snapshot.objectiveRowLabel}
            </th>
            <td className="tableau-cell">{formatValue(snapshot.objectiveValue, displayMode)}</td>
            {snapshot.sigmaValues.map((value, columnIndex) => (
              <td
                key={`sigma-${snapshot.columnLabels[columnIndex]}`}
                className={`tableau-cell tableau-cell-sigma ${
                  columnIndex === snapshot.enteringVar ? 'is-entering-col is-pivot-col' : ''
                }`}
              >
                {formatValue(value, displayMode)}
              </td>
            ))}
            <td className="tableau-cell tableau-cell-theta">--</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
