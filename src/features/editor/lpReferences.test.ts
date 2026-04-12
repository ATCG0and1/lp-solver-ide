import { describe, expect, it } from 'vitest';
import { getReferenceSpansAtPosition } from './lpReferences';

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

describe('lpReferences helpers', () => {
  it('returns declaration plus real references for the set under cursor', () => {
    const references = getReferenceSpansAtPosition(LINGO_SOURCE, 9, 13);

    expect(references.map((span) => span.startLine)).toEqual([3, 9, 10, 11]);
  });

  it('returns an empty list when the current word has no symbol definition', () => {
    const source = `MODEL:
MAX = @SUM(MISSING(I): X(I));
END`;

    expect(getReferenceSpansAtPosition(source, 2, 13)).toEqual([]);
  });

  it('returns declaration plus 2d references for product-set variables', () => {
    const references = getReferenceSpansAtPosition(TRANSPORT_SOURCE, 12, 39);

    expect(references.map((span) => span.startLine)).toEqual([5, 12, 13, 14, 15]);
  });
});
