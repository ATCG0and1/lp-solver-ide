import { useRunStore } from '../../stores/runStore';

export function ProblemsPanel() {
  const problems = useRunStore((state) => state.problems);

  if (problems.length === 0) {
    return <div className="terminal-line">No problems detected.</div>;
  }

  return (
    <div className="panel-body panel-body-compact">
      {problems.map((problem, index) => (
        <div key={`${problem.line}-${problem.column ?? 0}-${index}`} className="problem-item">
          <strong>
            Line {problem.line}
            {typeof problem.column === 'number' ? `, column ${problem.column}` : ''}
          </strong>
          <span>{problem.message}</span>
        </div>
      ))}
    </div>
  );
}
