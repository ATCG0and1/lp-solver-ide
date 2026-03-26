import type { SolverResult } from '../../domain/model/types';
import { parseLpDsl } from '../../domain/parser/parseLpDsl';
import { LpParseError } from '../../domain/parser/parseErrors';
import { solveLp } from '../../domain/solver/simplexSolver';

export async function runCurrentModel(source: string): Promise<SolverResult> {
  try {
    const model = parseLpDsl(source);
    const result = solveLp(model);

    return {
      ...result,
      logs: ['Parser completed successfully.', ...result.logs],
    };
  } catch (error) {
    if (error instanceof LpParseError) {
      return {
        status: 'PARSE_ERROR',
        history: [],
        logs: error.issues.map(
          (issue) =>
            `Parse error on line ${issue.line}${
              typeof issue.column === 'number' ? `, column ${issue.column}` : ''
            }: ${issue.message}`,
        ),
        parseErrors: error.issues,
      };
    }

    return {
      status: 'SOLVER_ERROR',
      history: [],
      logs: [
        error instanceof Error
          ? `Solver error: ${error.message}`
          : 'Solver error: Unknown failure.',
      ],
    };
  }
}
