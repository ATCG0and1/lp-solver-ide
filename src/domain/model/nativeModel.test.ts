import { describe, expect, it } from 'vitest';
import { compileCurrentLingoSource } from '../lingo/currentLingoSource';

describe('native solve model contract', () => {
  it('emits a native model and marks plain LP models as builtin-compatible', () => {
    const result = compileCurrentLingoSource(`
MODEL:
MAX = 3 * X1 + 2 * X2;
X1 + X2 <= 4;
X1 >= 0;
X2 >= 0;
END
`);

    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error('expected compile success');

    expect(result.nativeModel.variables.map((v) => v.kind)).toEqual(['continuous', 'continuous']);
    expect(result.compatibility.builtinSimplex).toBe(true);
    expect(result.compatibility.highs).toBe(true);
  });
});
