import { describe, expect, it } from 'vitest';
import { parseLpDsl } from './parseLpDsl';

describe('parseLpDsl', () => {
  it('parses a valid maximization model', () => {
    const model = parseLpDsl(`
model Demo
max: 3x1 + 2x2
st:
c1: x1 + x2 <= 4
c2: 2x1 + x2 <= 5
nonnegative: all
`);

    expect(model.objectiveSense).toBe('max');
    expect(model.variableNames).toEqual(['x1', 'x2']);
    expect(model.A).toHaveLength(2);
  });

  it('reports the line number for malformed constraints', () => {
    expect(() =>
      parseLpDsl(`
max: 3x1 + 2x2
st:
c1 x1 + x2 <= 4
nonnegative: all
`),
    ).toThrowError(/line 3/i);
  });
});
