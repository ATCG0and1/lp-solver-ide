import { describe, expect, it } from 'vitest';
import { getHoverInfoAtPosition } from './lpHover';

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

const TRANSPORT_SOURCE = `MODEL:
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
END`;

describe('lpHover helpers', () => {
  it('returns symbol kind, declaration line and index-set info for indexed parameters', () => {
    const hover = getHoverInfoAtPosition(LINGO_SOURCE, 9, 26);

    expect(hover).toMatchObject({
      name: 'PROFIT',
      kind: 'param',
      declarationLine: 3,
      indexSet: 'PRODUCTS',
    });
  });

  it('returns null when the current word is not a declared symbol', () => {
    expect(getHoverInfoAtPosition(LINGO_SOURCE, 1, 1)).toBeNull();
  });

  it('returns 2d index-set info for product-set variables', () => {
    const hover = getHoverInfoAtPosition(TRANSPORT_SOURCE, 12, 39);

    expect(hover?.indexSet).toBe('WH × ST');
  });
});
