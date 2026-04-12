import Fraction from 'fraction.js';
import { describe, expect, it } from 'vitest';
import { compileCurrentLingoSource } from '../lingo/currentLingoSource';
import { solveLp } from './simplexSolver';

function asFractionString(value: Fraction | null | undefined) {
  return value?.toFraction();
}

describe('solveLp sensitivity outputs', () => {
  it('returns reduced costs and shadow prices for a maximization model', () => {
    const compileResult = compileCurrentLingoSource(`
MODEL:
MAX = 5 * X1 + 4 * X2 + X3;

R1: 6 * X1 + 4 * X2 + X3 <= 24;
R2: X1 + 2 * X2 + X3 <= 6;

X1 >= 0;
X2 >= 0;
X3 >= 0;
END
`);
    if (!compileResult.ok) {
      throw new Error(`expected LINGO-LP compile to succeed: ${compileResult.diagnostics[0]?.message}`);
    }
    const model = compileResult.model;

    const result = solveLp(model);

    expect(result.status).toBe('OPTIMAL');
    expect(asFractionString(result.solution?.X1)).toBe('3');
    expect(asFractionString(result.solution?.X2)).toBe('3/2');
    expect(asFractionString(result.solution?.X3)).toBe('0');
    expect(asFractionString(result.reducedCosts?.X1)).toBe('0');
    expect(asFractionString(result.reducedCosts?.X2)).toBe('0');
    expect(asFractionString(result.reducedCosts?.X3)).toBe('-1/4');
    expect(asFractionString(result.shadowPrices?.R1)).toBe('3/4');
    expect(asFractionString(result.shadowPrices?.R2)).toBe('1/2');
    expect(result.constraintSummaries?.map((summary) => summary.label)).toEqual(['R1', 'R2']);
    expect(result.analysisReport?.kind).toBe('optimal');
    expect(
      asFractionString(
        result.analysisReport?.kind === 'optimal'
          ? result.analysisReport.variableRows.find((row) => row.name === 'X3')
              ?.allowableObjectiveIncrease
          : undefined,
      ),
    ).toBe('1/4');
    expect(result.analysisReport?.summaryLines).toEqual(
      expect.arrayContaining(['最终基变量：X1, X2', '瓶颈约束：R1, R2']),
    );
  });

  it('restores shadow price signs for minimization models', () => {
    const compileResult = compileCurrentLingoSource(`
MODEL:
MIN = 4 * X1 + 6 * X2;

C1: 3 * X1 + 2 * X2 >= 12;
C2: X1 + 4 * X2 >= 8;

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
    expect(asFractionString(result.shadowPrices?.C1)).toBe('1');
    expect(asFractionString(result.shadowPrices?.C2)).toBe('1');
    expect(result.constraintSummaries?.every((summary) => summary.status === 'binding')).toBe(true);
    expect(result.analysisReport?.kind).toBe('optimal');
    expect(result.analysisReport?.kind === 'optimal' ? result.analysisReport.constraintRows.length : 0).toBe(2);
  });
});
