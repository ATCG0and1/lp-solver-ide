import type { SolverResult } from '../../domain/model/types';

interface AnalysisHighlightsPanelProps {
  result: SolverResult | null;
}

function formatReportKind(kind: NonNullable<SolverResult['analysisReport']>['kind']) {
  switch (kind) {
    case 'optimal':
      return '最优分析';
    case 'infeasible':
      return '不可行诊断';
    case 'unbounded':
      return '无界诊断';
    default:
      return kind;
  }
}

function formatBooleanFlag(value: boolean) {
  return value ? '是' : '否';
}

export function AnalysisHighlightsPanel({ result }: AnalysisHighlightsPanelProps) {
  const report = result?.analysisReport;

  if (!report) {
    return null;
  }

  const items = report.summaryLines.map((line, index) => ({
    key: `summary-${index}`,
    label: index === 0 ? '摘要' : '补充',
    value: line,
    mono: false,
  }));

  if (report.kind === 'optimal') {
    items.push(
      {
        key: 'alternate-optima',
        label: '多重最优',
        value: formatBooleanFlag(report.highlights.hasAlternateOptima),
        mono: false,
      },
      {
        key: 'degenerate',
        label: '退化',
        value: formatBooleanFlag(report.highlights.isDegenerate),
        mono: false,
      },
    );
  }

  if (report.kind === 'infeasible' && report.blockingArtificialVariables.length > 0) {
    items.push({
      key: 'artificials',
      label: '人工变量',
      value: report.blockingArtificialVariables.join(', '),
      mono: true,
    });
  }

  if (report.kind === 'unbounded' && report.suspectVariable) {
    items.push({
      key: 'suspect',
      label: '可疑变量',
      value: report.suspectVariable,
      mono: true,
    });
  }

  return (
    <section className="sidebar-section result-section">
      <div className="section-header">
        <p className="section-label">分析摘要</p>
        <span className="solver-method-pill">{formatReportKind(report.kind)}</span>
      </div>
      {items.length > 0 ? (
        <div className="solver-info-grid">
          {items.map((item) => (
            <div className="solver-info-row" key={item.key}>
              <span className="solver-info-key">{item.label}</span>
              <span className={`solver-info-value ${item.mono ? 'mono' : ''}`.trim()}>{item.value}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty-copy">暂无分析摘要。</p>
      )}
    </section>
  );
}
