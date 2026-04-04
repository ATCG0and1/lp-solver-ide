import Fraction from 'fraction.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { compileCurrentLingoSource } from '../lingo/currentLingoSource';
import { solveWithHighs } from '../../features/run/solveWithHighs';
import {
  resetInvokeTauriTestState,
  setInvokeMock,
  setTauriAvailabilityOverride,
} from '../../infrastructure/tauri/invokeTauri';
import { solveLp } from './simplexSolver';

function asFractionString(value: Fraction | undefined) {
  return value?.toFraction();
}

describe('solveLp sensitivity outputs', () => {
  afterEach(() => {
    resetInvokeTauriTestState();
  });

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
    if (!model) {
      throw new Error('expected legacy simplex model for sensitivity maximization case');
    }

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
  });

  it('maps highs reduced costs and shadow prices into the ui contract for maximization models', async () => {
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

    setTauriAvailabilityOverride(true);
    setInvokeMock(
      vi.fn().mockResolvedValue({
        status: 'OPTIMAL',
        objectiveValue: 21,
        variableValues: [
          { name: 'X1', value: 3 },
          { name: 'X2', value: 1.5 },
          { name: 'X3', value: 0 },
        ],
        reducedCosts: [
          { name: 'X1', value: 0 },
          { name: 'X2', value: 0 },
          { name: 'X3', value: -0.25 },
        ],
        rowValues: [
          { name: 'R1', value: 24 },
          { name: 'R2', value: 6 },
        ],
        rowDuals: [
          { name: 'R1', value: 0.75 },
          { name: 'R2', value: 0.5 },
        ],
        logs: ['HiGHS model status: Optimal'],
        solverName: 'HiGHS',
      }),
    );

    const result = await solveWithHighs(compileResult.nativeModel);

    expect(result.status).toBe('OPTIMAL');
    expect(result.solveInfo?.solverName).toBe('HiGHS');
    expect(asFractionString(result.reducedCosts?.X1)).toBe('0');
    expect(asFractionString(result.reducedCosts?.X2)).toBe('0');
    expect(asFractionString(result.reducedCosts?.X3)).toBe('-1/4');
    expect(asFractionString(result.shadowPrices?.R1)).toBe('3/4');
    expect(asFractionString(result.shadowPrices?.R2)).toBe('1/2');
    expect(asFractionString(result.slackValues?.R1)).toBe('0');
    expect(asFractionString(result.slackValues?.R2)).toBe('0');
    expect(result.constraintSummaries?.map((summary) => summary.label)).toEqual(['R1', 'R2']);
    expect(result.constraintSummaries?.every((summary) => summary.status === 'binding')).toBe(true);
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
    if (!model) {
      throw new Error('expected legacy simplex model for sensitivity minimization case');
    }

    const result = solveLp(model);

    expect(result.status).toBe('OPTIMAL');
    expect(asFractionString(result.shadowPrices?.C1)).toBe('1');
    expect(asFractionString(result.shadowPrices?.C2)).toBe('1');
    expect(result.constraintSummaries?.every((summary) => summary.status === 'binding')).toBe(true);
  });

  it('keeps highs row dual signs aligned for minimization models', async () => {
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

    setTauriAvailabilityOverride(true);
    setInvokeMock(
      vi.fn().mockResolvedValue({
        status: 'OPTIMAL',
        objectiveValue: 20,
        variableValues: [
          { name: 'X1', value: 3.2 },
          { name: 'X2', value: 1.2 },
        ],
        reducedCosts: [
          { name: 'X1', value: 0 },
          { name: 'X2', value: 0 },
        ],
        rowValues: [
          { name: 'C1', value: 12 },
          { name: 'C2', value: 8 },
        ],
        rowDuals: [
          { name: 'C1', value: 1 },
          { name: 'C2', value: 1 },
        ],
        logs: ['HiGHS model status: Optimal'],
        solverName: 'HiGHS',
      }),
    );

    const result = await solveWithHighs(compileResult.nativeModel);

    expect(result.status).toBe('OPTIMAL');
    expect(asFractionString(result.shadowPrices?.C1)).toBe('1');
    expect(asFractionString(result.shadowPrices?.C2)).toBe('1');
    expect(result.constraintSummaries?.every((summary) => summary.status === 'binding')).toBe(true);
  });
});
