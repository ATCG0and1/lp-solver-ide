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
    if (!result.model) {
      throw new Error('expected legacy simplex model for minimal LP');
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
    if (!result.model) {
      throw new Error('expected legacy simplex model for set/data LP');
    }

    expect(result.mode).toBe('lingo');
    expect(result.model.variableNames).toEqual(['X(A)', 'X(B)']);
    expect(result.model.constraintLabels).toEqual(['R1']);
    expect(result.model.c.map((item) => item.toFraction(true))).toEqual(['60', '40']);
  });

  it('accepts binary, integer, free, and bounded variable directives', () => {
    const result = compileCurrentLingoSource(`
MODEL:
MAX = X1 + X2 + X3 + X4;
X1 + X2 + X3 + X4 <= 10;
@BIN(X1);
@GIN(X2);
@FREE(X3);
@BND(-5, X4, 8);
END
`);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error('expected directive-enabled compile to succeed');
    }

    expect(result.nativeModel.variables).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'X1', kind: 'binary', lowerBound: '0', upperBound: '1' }),
        expect.objectContaining({ name: 'X2', kind: 'integer', lowerBound: '0', upperBound: null }),
        expect.objectContaining({ name: 'X3', kind: 'continuous', lowerBound: null, upperBound: null }),
        expect.objectContaining({ name: 'X4', kind: 'continuous', lowerBound: '-5', upperBound: '8' }),
      ]),
    );
  });

  it('expands variable directives inside @FOR', () => {
    const result = compileCurrentLingoSource(`
MODEL:
SETS:
  PRODUCTS /A, B/: PROFIT, X;
ENDSETS

DATA:
  PROFIT = 5 6;
ENDDATA

MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
@SUM(PRODUCTS(I): X(I)) <= 5;
@FOR(PRODUCTS(I): @BIN(X(I)));
END
`);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error('expected @FOR directive compile to succeed');
    }

    expect(result.nativeModel.variables).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'X(A)', kind: 'binary', lowerBound: '0', upperBound: '1' }),
        expect.objectContaining({ name: 'X(B)', kind: 'binary', lowerBound: '0', upperBound: '1' }),
      ]),
    );
  });

  it('rejects conflicting duplicate directives', () => {
    const result = compileCurrentLingoSource(`
MODEL:
MAX = X1;
X1 <= 1;
@BIN(X1);
@GIN(X1);
END
`);

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error('expected conflicting directives to fail');
    }

    expect(result.diagnostics.map((diagnostic) => diagnostic.message)).toEqual(
      expect.arrayContaining(['变量 "X1" 的类型声明冲突。']),
    );
  });

  it('rejects invalid bound ranges', () => {
    const result = compileCurrentLingoSource(`
MODEL:
MAX = X1;
X1 <= 5;
@BND(8, X1, -5);
END
`);

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error('expected invalid bounds to fail');
    }

    expect(result.diagnostics.map((diagnostic) => diagnostic.message)).toEqual(
      expect.arrayContaining(['变量 "X1" 的下界不能大于上界。']),
    );
  });

  it('rejects non-scalar domain directives outside @FOR expansion', () => {
    const result = compileCurrentLingoSource(`
MODEL:
SETS:
  PRODUCTS /A, B/: PROFIT, X;
ENDSETS

DATA:
  PROFIT = 5 6;
ENDDATA

MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
@SUM(PRODUCTS(I): X(I)) <= 5;
@BIN(X);
END
`);

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error('expected non-scalar directive to fail');
    }

    expect(result.diagnostics.map((diagnostic) => diagnostic.message)).toEqual(
      expect.arrayContaining(['变量域指令中的 "X" 必须通过索引或 @FOR 展开到标量变量。']),
    );
  });

  it('rejects directives on unknown variables', () => {
    const result = compileCurrentLingoSource(`
MODEL:
MAX = X1;
X1 <= 5;
@GIN(X2);
END
`);

    expect(result.ok).toBe(false);
    if (result.ok) {
      throw new Error('expected unknown directive target to fail');
    }

    expect(result.diagnostics.map((diagnostic) => diagnostic.message)).toEqual(
      expect.arrayContaining(['变量域指令引用了未声明的决策变量 "X2"。']),
    );
  });

  it('marks integer/free/bounded models as native-only', () => {
    const result = compileCurrentLingoSource(`
MODEL:
MAX = X1 + X2;
X1 + X2 <= 5;
@GIN(X1);
@FREE(X2);
END
`);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error('expected native-only compile to succeed');
    }

    expect(result.compatibility.builtinSimplex).toBe(false);
    expect(result.model).toBeUndefined();
    expect(result.nativeModel.variables.map((v) => v.kind)).toEqual(['integer', 'continuous']);
    expect(result.nativeModel.variables.map((v) => v.lowerBound)).toEqual(['0', null]);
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
    if (!result.model) {
      throw new Error('expected legacy simplex model for commented LP');
    }

    expect(result.model.variableNames).toEqual(['X1', 'X2']);
    expect(result.model.constraintLabels).toEqual(['R1', 'R2']);
  });
});
