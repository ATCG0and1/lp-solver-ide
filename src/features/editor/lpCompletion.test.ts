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
});
