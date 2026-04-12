import { describe, expect, it } from 'vitest';
import { getCompletionEntries } from './lpCompletion';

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

describe('lpCompletion helpers', () => {
  it('returns only sets inside @SUM / @FOR set contexts', () => {
    const sumContextLabels = getCompletionEntries(LINGO_SOURCE, 'MAX = @SUM(').map(
      (entry) => entry.label,
    );
    const forContextLabels = getCompletionEntries(LINGO_SOURCE, '@FOR(').map(
      (entry) => entry.label,
    );

    expect(sumContextLabels).toEqual(expect.arrayContaining(['PRODUCTS']));
    expect(sumContextLabels).not.toEqual(expect.arrayContaining(['PROFIT', 'X', 'CAP']));
    expect(forContextLabels).toEqual(expect.arrayContaining(['PRODUCTS']));
  });

  it('keeps expression completions focused on usable math symbols', () => {
    const labels = getCompletionEntries(LINGO_SOURCE, 'MAX = ').map((entry) => entry.label);

    expect(labels).toEqual(expect.arrayContaining(['PROFIT', 'X', 'CAP', '@SUM']));
    expect(labels).not.toEqual(expect.arrayContaining(['PRODUCTS']));
  });

  it('includes 2d product-set symbols in set and expression contexts', () => {
    const setLabels = getCompletionEntries(TRANSPORT_SOURCE, '@FOR(').map((entry) => entry.label);
    const expressionLabels = getCompletionEntries(
      TRANSPORT_SOURCE,
      'MIN = @SUM(ROUTES(I, J): ',
    ).map((entry) => entry.label);

    expect(setLabels).toEqual(expect.arrayContaining(['WH', 'ST', 'ROUTES']));
    expect(expressionLabels).toEqual(expect.arrayContaining(['COST', 'X']));
  });
});
