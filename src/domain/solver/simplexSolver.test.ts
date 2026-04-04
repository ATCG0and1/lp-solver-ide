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
    if (!model) {
      throw new Error('expected legacy simplex model for standard LP');
    }

    const result = solveLp(model);
    expect(result.status).toBe('OPTIMAL');
    expect(result.history.length).toBeGreaterThan(0);

    const finalSnapshot = result.history.at(-1);
    expect(finalSnapshot?.objectiveRowLabel).toBe('σj');
    expect(finalSnapshot?.objectiveCoefficients.length).toBe(finalSnapshot?.columnLabels.length);
    expect(finalSnapshot?.sigmaValues.length).toBe(finalSnapshot?.columnLabels.length);
    expect(finalSnapshot?.rhsValues.length).toBe(finalSnapshot?.rowLabels.length);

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
    if (!model) {
      throw new Error('expected legacy simplex model for infeasible LP');
    }

    const result = solveLp(model);
    expect(result.status).toBe('INFEASIBLE');
  });
});
