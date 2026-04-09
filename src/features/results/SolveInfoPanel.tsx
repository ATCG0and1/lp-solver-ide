import type { SolverResult } from '../../domain/model/types';
import { MetricGlyph } from './MetricGlyph';
import { formatBytes, formatDurationMs, formatTableauSize } from './formatSolveInfo';

interface SolveInfoPanelProps {
  result: SolverResult | null;
}

export function SolveInfoPanel({ result }: SolveInfoPanelProps) {
  const info = result?.solveInfo;

  if (!info) {
    return null;
  }

  const items = [
    {
      key: 'method',
      icon: 'method' as const,
      label: '算法',
      value: info.methodName,
    },
    {
      key: 'time-total',
      icon: 'time' as const,
      label: '总耗时',
      value: formatDurationMs(info.totalTimeMs),
      mono: true,
    },
    {
      key: 'time-compile',
      icon: 'time' as const,
      label: '编译',
      value: formatDurationMs(info.compileTimeMs),
      mono: true,
    },
    {
      key: 'time-solve',
      icon: 'time' as const,
      label: '求解',
      value: formatDurationMs(info.solveTimeMs),
      mono: true,
    },
    {
      key: 'phases',
      icon: 'method' as const,
      label: '阶段',
      value: `${info.phaseCount}`,
      mono: true,
    },
    {
      key: 'iterations',
      icon: 'iterations' as const,
      label: '迭代',
      value: `${info.iterationCount}`,
      mono: true,
    },
    {
      key: 'tableau-count',
      icon: 'tableau' as const,
      label: '表快照',
      value: `${info.tableauCount}`,
      mono: true,
    },
    {
      key: 'basis',
      icon: 'constraints' as const,
      label: '基变量',
      value: `${info.basisCount}`,
      mono: true,
    },
    {
      key: 'expanded',
      icon: 'variables' as const,
      label: '展开列',
      value: `${info.expandedVariableCount}`,
      mono: true,
    },
    {
      key: 'nonzero',
      icon: 'matrix' as const,
      label: '非零系数',
      value: `${info.matrixNonZeroCount}`,
      mono: true,
    },
    {
      key: 'tableau-size',
      icon: 'tableau' as const,
      label: '表规模',
      value: formatTableauSize(info),
      mono: true,
    },
    {
      key: 'heap',
      icon: 'memory' as const,
      label: '堆变化',
      value: formatBytes(info.heapDeltaBytes),
      mono: true,
    },
  ];

  return (
    <section className="sidebar-section result-section">
      <div className="section-header">
        <div>
          <p className="section-label">求解信息</p>
          <p className="result-section-copy">编译、求解与 tableau 尺度的运行剖面。</p>
        </div>
        <span className="solver-method-pill">{info.solverName}</span>
      </div>
      <div className="solver-info-grid">
        {items.map((item) => (
          <article className="solver-info-row" key={item.key}>
            <span className="solver-info-key">
              <MetricGlyph kind={item.icon} />
              {item.label}
            </span>
            <span className={`solver-info-value ${item.mono ? 'mono' : ''}`.trim()}>{item.value}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
