import { describe, expect, it } from 'vitest';
import { compileCurrentLingoSource } from '../lingo/currentLingoSource';
import { solveLp } from './simplexSolver';

describe('solveLp', () => {
  it('solves a standard maximization problem', () => {
    const compileResult = compileCurrentLingoSource(`
MODEL:
MAX = 3 * X1 + 2 * X2;

X1 + X2 <= 4;
2 * X1 + X2 <= 5;

X1 >= 0;
X2 >= 0;
END
`);
    if (!compileResult.ok) {
      throw new Error(`expected LINGO-LP compile to succeed: ${compileResult.diagnostics[0]?.message}`);
    }
    const model = compileResult.model;

    const result = solveLp(model);
    expect(result.status).toBe('OPTIMAL');
    expect(result.history.length).toBeGreaterThan(0);
    expect(result.analysisReport?.kind).toBe('optimal');

    const finalSnapshot = result.history.at(-1);
    expect(finalSnapshot?.objectiveRowLabel).toBe('σj');
    expect(finalSnapshot?.objectiveCoefficients.length).toBe(finalSnapshot?.columnLabels.length);
    expect(finalSnapshot?.sigmaValues.length).toBe(finalSnapshot?.columnLabels.length);
    expect(finalSnapshot?.rhsValues.length).toBe(finalSnapshot?.rowLabels.length);
    expect(result.analysisReport?.summaryLines).toEqual(
      expect.arrayContaining(['最终基变量：X1, X2', '瓶颈约束：R1, R2']),
    );

    const pivotSnapshot = result.history.find(
      (snapshot) => snapshot.enteringVar >= 0 && snapshot.pivotRow >= 0,
    );
    expect(pivotSnapshot?.thetaValues[pivotSnapshot.pivotRow]).not.toBeNull();
  });

  it('detects infeasible problems', () => {
    const compileResult = compileCurrentLingoSource(`
MODEL:
MAX = X1;

X1 <= 1;
X1 >= 3;

X1 >= 0;
END
`);
    if (!compileResult.ok) {
      throw new Error(`expected LINGO-LP compile to succeed: ${compileResult.diagnostics[0]?.message}`);
    }
    const model = compileResult.model;

    const result = solveLp(model);
    expect(result.status).toBe('INFEASIBLE');
    expect(result.analysisReport?.kind).toBe('infeasible');
    expect(result.analysisReport?.summaryLines).toEqual(
      expect.arrayContaining([
        '第一阶段人工目标值未归零',
        '至少一条人工变量仍被迫保留在可行基中',
      ]),
    );
  });

  it('explains unbounded problems from the entering column', () => {
    const compileResult = compileCurrentLingoSource(`
MODEL:
MAX = X1 + X2;

R1: X1 - X2 <= 1;

X1 >= 0;
X2 >= 0;
END
`);
    if (!compileResult.ok) {
      throw new Error(`expected LINGO-LP compile to succeed: ${compileResult.diagnostics[0]?.message}`);
    }

    const result = solveLp(compileResult.model);
    expect(result.status).toBe('UNBOUNDED');
    expect(result.analysisReport?.kind).toBe('unbounded');
    expect(
      result.analysisReport?.kind === 'unbounded'
        ? result.analysisReport.suspectVariable
        : undefined,
    ).toBeDefined();
    expect(
      result.analysisReport?.kind === 'unbounded'
        ? result.analysisReport.summaryLines.some((line) => line.includes('没有正的检验比'))
        : false,
    ).toBe(true);
  });

  it('solves a continuous 2d transportation model through the existing simplex engine', () => {
    const compileResult = compileCurrentLingoSource(`
MODEL:
SETS:
  WH /A, B/: SUPPLY;
  ST /1, 2/: DEMAND;
  ROUTES(WH, ST): COST, X;
ENDSETS
DATA:
  SUPPLY = 30 20;
  DEMAND = 10 40;
  COST = 2 3 4 1;
ENDDATA
MIN = @SUM(ROUTES(I, J): COST(I, J) * X(I, J));
@FOR(WH(I): @SUM(ST(J): X(I, J)) <= SUPPLY(I));
@FOR(ST(J): @SUM(WH(I): X(I, J)) >= DEMAND(J));
@FOR(ROUTES(I, J): X(I, J) >= 0);
END
`);
    if (!compileResult.ok) {
      throw new Error(`expected LINGO-LP compile to succeed: ${compileResult.diagnostics[0]?.message}`);
    }

    const result = solveLp(compileResult.model);

    expect(result.status).toBe('OPTIMAL');
    expect(result.analysisReport?.kind).toBe('optimal');
  });
});
