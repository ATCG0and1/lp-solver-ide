import { describe, expect, it } from 'vitest';
import { compileCurrentLingoSource } from './currentLingoSource';

describe('compileCurrentLingoSource with LINGO-LP subset', () => {
  it('compiles a minimal LINGO-LP model into InternalLPModel', () => {
    const result = compileCurrentLingoSource(`
MODEL:
MAX = 60 * X1 + 40 * X2;

X1 + X2 <= 6;
2 * X1 + X2 <= 9;

X1 >= 0;
X2 >= 0;
END
`);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error('expected LINGO-LP compile to succeed');
    }

    expect(result.mode).toBe('lingo');
    expect(result.model.variableNames).toEqual(['X1', 'X2']);
    expect(result.model.constraintLabels).toEqual(['R1', 'R2']);
    expect(result.model.constraintTypes).toEqual(['<=', '<=']);
  });

  it('compiles a set/data based LINGO-LP model with @SUM and @FOR', () => {
    const result = compileCurrentLingoSource(`
MODEL:
SETS:
  PRODUCTS /A, B/: PROFIT, LABOR, X;
ENDSETS

DATA:
  PROFIT = 60 40;
  LABOR = 1 2;
  LABOR_CAP = 6;
ENDDATA

MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));

@SUM(PRODUCTS(I): LABOR(I) * X(I)) <= LABOR_CAP;
@FOR(PRODUCTS(I): X(I) >= 0);
END
`);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error('expected set/data LINGO-LP compile to succeed');
    }

    expect(result.mode).toBe('lingo');
    expect(result.model.variableNames).toEqual(['X(A)', 'X(B)']);
    expect(result.model.constraintLabels).toEqual(['R1']);
    expect(result.model.c.map((item) => item.toFraction(true))).toEqual(['60', '40']);
  });

  it('returns a clear diagnostic for unsupported integer syntax', () => {
    const result = compileCurrentLingoSource(`
MODEL:
MAX = X1;
@BIN(X1);
END
`);

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error('expected unsupported syntax to fail');
    }

    expect(result.mode).toBe('lingo');
    expect(result.diagnostics.map((diagnostic) => diagnostic.message)).toEqual(
      expect.arrayContaining(['当前仅支持标准 LP 子集，不支持 "@BIN"。']),
    );
  });

  it('accepts modern line comments in LINGO-LP models', () => {
    const result = compileCurrentLingoSource(`
// production planning
MODEL:
# objective
MAX = 60 * X1 + 40 * X2;

! capacity rows
X1 + X2 <= 6;
2 * X1 + X2 <= 9;

X1 >= 0; // nonnegative
X2 >= 0; # nonnegative
END
`);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error(`expected comment-enabled LINGO-LP compile to succeed: ${result.diagnostics[0]?.message}`);
    }

    expect(result.model.variableNames).toEqual(['X1', 'X2']);
    expect(result.model.constraintLabels).toEqual(['R1', 'R2']);
  });
});
