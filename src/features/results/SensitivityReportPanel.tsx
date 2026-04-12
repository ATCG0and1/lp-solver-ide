import type Fraction from 'fraction.js';
import type { BasisStatus, ConstraintSummaryStatus, SolverResult } from '../../domain/model/types';
import { useSettingsStore } from '../../stores/settingsStore';
import { MathValue } from '../math/mathValue';
import { MathSymbolLabel } from '../math/symbolMath';
import { formatValue } from './formatResultSummary';

interface SensitivityReportPanelProps {
  result: SolverResult | null;
}

function formatBasisStatus(status: BasisStatus) {
  return status === 'basic' ? '基变量' : '非基变量';
}

function formatConstraintStatus(status: ConstraintSummaryStatus) {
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

function formatRangeValue(value: Fraction | null, displayMode: 'fraction' | 'decimal') {
  if (value === null) {
    return '∞';
  }

  return formatValue(value, displayMode);
}

export function SensitivityReportPanel({ result }: SensitivityReportPanelProps) {
  const displayMode = useSettingsStore((state) => state.displayMode);
  const report = result?.analysisReport;

  if (!report || report.kind !== 'optimal') {
    return null;
  }

  return (
    <section className="sidebar-section result-section">
      <div className="section-header">
        <p className="section-label">灵敏度报告</p>
      </div>

      <div className="section-header">
        <p className="section-label">变量灵敏度</p>
      </div>
      <div className="result-table-shell">
        <table className="result-table result-table-code">
          <thead>
            <tr>
              <th className="result-table-label">变量</th>
              <th className="table-cell-center">基状态</th>
              <th className="table-cell-number">值</th>
              <th className="table-cell-number">检验数</th>
              <th className="table-cell-number">允许增量</th>
              <th className="table-cell-number">允许减量</th>
            </tr>
          </thead>
          <tbody>
            {report.variableRows.map((row) => (
              <tr key={row.name}>
                <td className="result-table-label">
                  <MathSymbolLabel className="symbol-math-label" label={row.name} />
                </td>
                <td className="table-cell-center">{formatBasisStatus(row.basisStatus)}</td>
                <td className="table-cell-number">
                  <MathValue className="math-value" value={formatValue(row.value, displayMode)} />
                </td>
                <td className="table-cell-number">
                  <MathValue className="math-value" value={formatValue(row.reducedCost, displayMode)} />
                </td>
                <td className="table-cell-number">
                  <MathValue
                    className="math-value"
                    value={formatRangeValue(row.allowableObjectiveIncrease, displayMode)}
                  />
                </td>
                <td className="table-cell-number">
                  <MathValue
                    className="math-value"
                    value={formatRangeValue(row.allowableObjectiveDecrease, displayMode)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-header">
        <p className="section-label">约束灵敏度</p>
      </div>
      <div className="result-table-shell">
        <table className="result-table result-table-code">
          <thead>
            <tr>
              <th className="result-table-label">约束</th>
              <th className="table-cell-center">状态</th>
              <th className="table-cell-number">影子价格</th>
              <th className="table-cell-number">允许增量</th>
              <th className="table-cell-number">允许减量</th>
            </tr>
          </thead>
          <tbody>
            {report.constraintRows.map((row) => (
              <tr key={row.label}>
                <td className="result-table-label">
                  <MathSymbolLabel className="symbol-math-label" label={row.label} />
                </td>
                <td className="table-cell-center">{formatConstraintStatus(row.status)}</td>
                <td className="table-cell-number">
                  <MathValue className="math-value" value={formatValue(row.shadowPrice, displayMode)} />
                </td>
                <td className="table-cell-number">
                  <MathValue
                    className="math-value"
                    value={formatRangeValue(row.allowableRhsIncrease, displayMode)}
                  />
                </td>
                <td className="table-cell-number">
                  <MathValue
                    className="math-value"
                    value={formatRangeValue(row.allowableRhsDecrease, displayMode)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
