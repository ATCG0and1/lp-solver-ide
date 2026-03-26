import Fraction from 'fraction.js';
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

  const entries = Object.entries(result?.solution ?? {}).filter(([, value]) =>
    showAllVariables ? true : new Fraction(value).compare(0) !== 0,
  );

  return (
    <section className="sidebar-section">
      <div className="section-header">
        <p className="section-label">Variables</p>
        <div className="segmented-control">
          <button
            className={`segmented-button ${displayMode === 'fraction' ? 'is-active' : ''}`}
            onClick={() => setDisplayMode('fraction')}
            type="button"
          >
            Fraction
          </button>
          <button
            className={`segmented-button ${displayMode === 'decimal' ? 'is-active' : ''}`}
            onClick={() => setDisplayMode('decimal')}
            type="button"
          >
            Decimal
          </button>
        </div>
      </div>

      <button className="ghost-button ghost-button-inline" onClick={toggleShowAllVariables} type="button">
        {showAllVariables ? 'Hide Zero Variables' : 'Show All Variables'}
      </button>

      {entries.length > 0 ? (
        <div className="data-table">
          {entries.map(([name, value]) => (
            <div key={name} className="data-row">
              <span>{name}</span>
              <span className="mono">{formatValue(value, displayMode)}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty-copy">No variable values to display yet.</p>
      )}
    </section>
  );
}
