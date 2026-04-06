import { describe, expect, it } from 'vitest';
import { findDefinitionAtPosition } from './lpDefinition';

const LINGO_SOURCE = `MODEL:
SETS:
  PRODUCTS /A, B/: PROFIT, X;
ENDSETS
DATA:
  PROFIT = 60 40;
  CAP = 10;
ENDDATA
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
@SUM(PRODUCTS(I): X(I)) <= CAP;
@FOR(PRODUCTS(I): X(I) >= 0);
END`;

const TRANSPORTATION_SOURCE = `MODEL:
SETS:
  WH /A, B/: SUPPLY;
  ST /1, 2/: DEMAND;
  ROUTES(WH, ST): COST, X;
ENDSETS
DATA:
  SUPPLY = 20 30;
  DEMAND = 25 25;
  COST = 2 3 4 1;
ENDDATA
MIN = @SUM(ROUTES(I, J): COST(I, J) * X(I, J));
@FOR(WH(I): @SUM(ST(J): X(I, J)) = SUPPLY(I));
@FOR(ST(J): @SUM(WH(I): X(I, J)) = DEMAND(J));
@FOR(ROUTES(I, J): X(I, J) >= 0);
END`;

describe('lpDefinition', () => {
  it('resolves same-file definitions for declared sets', () => {
    const definition = findDefinitionAtPosition(LINGO_SOURCE, 9, 13);

    expect(definition).toMatchObject({
      name: 'PRODUCTS',
      line: 3,
    });
  });

  it('returns null when the symbol under cursor has no declaration', () => {
    const source = `MODEL:
MAX = @SUM(MISSING(I): X(I));
END`;

    expect(findDefinitionAtPosition(source, 2, 13)).toBeNull();
  });

  it('resolves indexed variable usages back to the set attribute declaration', () => {
    const definition = findDefinitionAtPosition(LINGO_SOURCE, 9, 37);

    expect(definition).toMatchObject({
      name: 'X',
      line: 3,
    });
  });

  it('resolves 2d transportation variable usages back to the product-set declaration', () => {
    const definition = findDefinitionAtPosition(TRANSPORTATION_SOURCE, 12, 39);

    expect(definition).toMatchObject({
      name: 'X',
      line: 5,
    });
  });
});
