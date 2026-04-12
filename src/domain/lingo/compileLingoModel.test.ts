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

  it('parses and validates a transportation-style 2d product set', () => {
    const result = compileCurrentLingoSource(`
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

    expect(result.ok).toBe(true);
  });

  it('flattens a 2d transportation model into a stable legacy LP', () => {
    const result = compileCurrentLingoSource(`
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
    if (!result.ok) {
      throw new Error('expected compile to succeed');
    }

    expect(result.model.variableNames).toEqual(['X(A,1)', 'X(A,2)', 'X(B,1)', 'X(B,2)']);
    expect(result.model.constraintLabels).toEqual(['WH[A]', 'WH[B]', 'ST[1]', 'ST[2]']);
  });

  it('accepts a continuous assignment-style product-set model sample', () => {
    const result = compileCurrentLingoSource(`
MODEL:
SETS:
  WORKERS /A, B/;
  TASKS /1, 2/;
  ASSIGN(WORKERS, TASKS): COST, X;
ENDSETS

DATA:
  COST = 9 2 6 4;
ENDDATA

MIN = @SUM(ASSIGN(I, J): COST(I, J) * X(I, J));
@FOR(WORKERS(I): @SUM(TASKS(J): X(I, J)) = 1);
@FOR(TASKS(J): @SUM(WORKERS(I): X(I, J)) = 1);
@FOR(ASSIGN(I, J): X(I, J) >= 0);
END
`);

    expect(result.ok).toBe(true);
  });

  it('expands numeric SETS member ranges into primitive members', () => {
    const result = compileCurrentLingoSource(`
MODEL:
SETS:
  TASKS /1..3/: COST, X;
ENDSETS

DATA:
  COST = 4 5 6;
ENDDATA

MIN = @SUM(TASKS(I): COST(I) * X(I));
@SUM(TASKS(I): X(I)) <= 12;
@FOR(TASKS(I): X(I) >= 0);
END
`);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error('expected numeric range model to compile');
    }

    expect(result.model.variableNames).toEqual(['X(1)', 'X(2)', 'X(3)']);
    expect(result.model.c.map((item) => item.toFraction(true))).toEqual(['4', '5', '6']);
  });

  it('expands single-letter SETS member ranges into primitive members', () => {
    const result = compileCurrentLingoSource(`
MODEL:
SETS:
  PRODUCTS /A..C/: PROFIT, X;
ENDSETS

DATA:
  PROFIT = 7 8 9;
ENDDATA

MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
@SUM(PRODUCTS(I): X(I)) <= 20;
@FOR(PRODUCTS(I): X(I) >= 0);
END
`);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      throw new Error('expected letter range model to compile');
    }

    expect(result.model.variableNames).toEqual(['X(A)', 'X(B)', 'X(C)']);
    expect(result.model.c.map((item) => item.toFraction(true))).toEqual(['7', '8', '9']);
  });
});
