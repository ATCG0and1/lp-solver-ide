import { useMemo, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import type { ParseIssue } from '../../domain/model/types';
import { useRunStore } from '../../stores/runStore';
import { getProblemKey } from '../../stores/runStore';
import { PanelEmptyState } from '../shared/PanelEmptyState';

type ProblemFilterKey = 'all' | 'lexer' | 'parser' | 'semantic' | 'runtime';

interface ProblemFilterItem {
  key: ProblemFilterKey;
  label: string;
  count: number;
}

function getProblemSourceKey(problem: ParseIssue): Exclude<ProblemFilterKey, 'all'> {
  return problem.source ?? 'runtime';
}

function getProblemSourceLabel(problem: ParseIssue) {
  return getProblemSourceKey(problem) === 'lexer'
    ? '词法'
    : getProblemSourceKey(problem) === 'parser'
      ? '语法'
      : getProblemSourceKey(problem) === 'semantic'
        ? '语义'
        : '运行';
}

function buildProblemFilterItems(problems: ParseIssue[]): ProblemFilterItem[] {
  const counts: Record<Exclude<ProblemFilterKey, 'all'>, number> = {
    lexer: 0,
    parser: 0,
    semantic: 0,
    runtime: 0,
  };

  problems.forEach((problem) => {
    counts[getProblemSourceKey(problem)] += 1;
  });

  return [
    { key: 'all', label: '全部', count: problems.length },
    { key: 'lexer', label: '词法', count: counts.lexer },
    { key: 'parser', label: '语法', count: counts.parser },
    { key: 'semantic', label: '语义', count: counts.semantic },
    { key: 'runtime', label: '运行', count: counts.runtime },
  ];
}

function filterProblems(problems: ParseIssue[], filterKey: ProblemFilterKey) {
  if (filterKey === 'all') {
    return problems;
  }

  return problems.filter((problem) => getProblemSourceKey(problem) === filterKey);
}

export function ProblemsPanel() {
  const problems = useRunStore((state) => state.problems);
  const selectedProblemKey = useRunStore((state) => state.selectedProblemKey);
  const focusProblem = useRunStore((state) => state.focusProblem);
  const [activeFilter, setActiveFilter] = useState<ProblemFilterKey>('all');
  const filterItems = useMemo(() => buildProblemFilterItems(problems), [problems]);
  const visibleProblems = useMemo(
    () => filterProblems(problems, activeFilter),
    [activeFilter, problems],
  );

  if (problems.length === 0) {
    return (
      <div className="panel-body panel-body-compact">
        <PanelEmptyState
          compact
          description="当前模型没有诊断问题。继续编辑或运行模型时，这里会自动更新。"
          icon={CircleAlert}
          title="未发现问题。"
        />
      </div>
    );
  }

  return (
    <div className="panel-body panel-body-compact">
      <div className="problem-toolbar">
        <div aria-label="问题来源筛选" className="problem-filter-list" role="toolbar">
          {filterItems.map((item) => (
            <button
              key={item.key}
              aria-pressed={activeFilter === item.key}
              className={`problem-filter-chip ${activeFilter === item.key ? 'is-active' : ''}`}
              onClick={() => setActiveFilter(item.key)}
              type="button"
            >
              {item.label} {item.count}
            </button>
          ))}
        </div>
        <span className="problem-summary">共 {problems.length} 项</span>
      </div>

      {visibleProblems.length === 0 ? (
        <PanelEmptyState
          compact
          description="切换到其它筛选标签，或继续编辑以生成新的诊断。"
          icon={CircleAlert}
          title="当前筛选下未发现问题。"
        />
      ) : (
        visibleProblems.map((problem, index) => (
          <button
            key={`${problem.line}-${problem.column ?? 0}-${index}`}
            className={`problem-item ${
              selectedProblemKey === getProblemKey(problem) ? 'is-selected' : ''
            }`}
            onClick={() => focusProblem(problem)}
            type="button"
          >
            <strong>
              第 {problem.line} 行
              {typeof problem.column === 'number' ? `，第 ${problem.column} 列` : ''}
            </strong>
            <span className="problem-item-source">{getProblemSourceLabel(problem)}</span>
            <span>{problem.message}</span>
          </button>
        ))
      )}
    </div>
  );
}
