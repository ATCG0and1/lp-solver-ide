import { describe, expect, it } from 'vitest';
import { parseLpDsl } from '../parser/parseLpDsl';
import { solveLp } from './simplexSolver';

describe('solveLp', () => {
  it('solves a standard maximization problem', () => {
    const model = parseLpDsl(`
max: 3x1 + 2x2
st:
c1: x1 + x2 <= 4
c2: 2x1 + x2 <= 5
nonnegative: all
`);

    const result = solveLp(model);
    expect(result.status).toBe('OPTIMAL');
    expect(result.history.length).toBeGreaterThan(0);
  });

  it('detects infeasible problems', () => {
    const model = parseLpDsl(`
max: x1
st:
c1: x1 <= 1
c2: x1 >= 3
nonnegative: all
`);

    const result = solveLp(model);
    expect(result.status).toBe('INFEASIBLE');
  });
});
