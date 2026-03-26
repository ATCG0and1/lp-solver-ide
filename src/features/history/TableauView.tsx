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
    return <p className="empty-copy">Tableau history appears after a successful solve.</p>;
  }

  const snapshot = history[clampStepIndex(currentStep, history.length - 1)];

  return (
    <div className="tableau-shell">
      <table className="tableau-table">
        <thead>
          <tr>
            <th className="tableau-cell tableau-cell-header">Basis</th>
            {snapshot.columnLabels.map((label, columnIndex) => (
              <th
                key={`${label}-${columnIndex}`}
                className={`tableau-cell tableau-cell-header ${
                  columnIndex === snapshot.pivotCol ? 'is-pivot-col' : ''
                }`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {snapshot.tableau.map((row, rowIndex) => (
            <tr key={`${snapshot.rowLabels[rowIndex]}-${rowIndex}`}>
              <th
                className={`tableau-cell tableau-row-label ${
                  rowIndex === snapshot.pivotRow ? 'is-pivot-row' : ''
                }`}
              >
                {snapshot.rowLabels[rowIndex]}
              </th>
              {row.map((cell, columnIndex) => (
                <td
                  key={`${rowIndex}-${columnIndex}`}
                  className={`tableau-cell ${
                    rowIndex === snapshot.pivotRow ? 'is-pivot-row' : ''
                  } ${columnIndex === snapshot.pivotCol ? 'is-pivot-col' : ''} ${
                    rowIndex === snapshot.pivotRow && columnIndex === snapshot.pivotCol
                      ? 'is-pivot'
                      : ''
                  }`}
                >
                  {formatValue(cell, displayMode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
