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
});
