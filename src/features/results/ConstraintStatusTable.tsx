import Fraction from 'fraction.js';
import type { SolverResult } from '../../domain/model/types';
import { useSettingsStore } from '../../stores/settingsStore';
import { formatValue } from './formatResultSummary';

interface ConstraintStatusTableProps {
  result: SolverResult | null;
}

function getConstraintStatus(name: string, value: Fraction) {
  if (value.compare(0) === 0) {
    return 'Binding';
  }

  return name.startsWith('e') ? 'Excess' : 'Slack';
}

export function ConstraintStatusTable({ result }: ConstraintStatusTableProps) {
  const displayMode = useSettingsStore((state) => state.displayMode);
  const entries = Object.entries(result?.slackValues ?? {}).map(([name, value]) => [
    name,
    new Fraction(value),
  ] as const);

  return (
    <section className="sidebar-section">
      <p className="section-label">Constraints</p>
      {entries.length > 0 ? (
        <ul className="nav-list">
          {entries.map(([name, value]) => (
            <li key={name} className="nav-item nav-item-compact">
              <span className="nav-item-title">{getConstraintStatus(name, value)}</span>
              <span className="nav-item-meta">
                {name} = {formatValue(value, displayMode)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-copy">Constraint activity appears after a successful solve.</p>
      )}
    </section>
  );
}
