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

  it('suggests native variable-domain directives in statement context', () => {
    const labels = getCompletionEntries(LINGO_SOURCE, '@').map((entry) => entry.label);

    expect(labels).toEqual(expect.arrayContaining(['@BIN', '@GIN', '@FREE', '@BND']));
  });

  it('suggests product sets and 2d attributes in transportation contexts', () => {
    const setLabels = getCompletionEntries(TRANSPORTATION_SOURCE, 'MIN = @SUM(').map(
      (entry) => entry.label,
    );
    const expressionLabels = getCompletionEntries(
      TRANSPORTATION_SOURCE,
      'MIN = @SUM(ROUTES(I, J): ',
    ).map((entry) => entry.label);

    expect(setLabels).toEqual(expect.arrayContaining(['ROUTES']));
    expect(expressionLabels).toEqual(expect.arrayContaining(['COST', 'X']));
  });
});
