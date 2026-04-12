import { beforeEach, describe, expect, it } from 'vitest';
import { analyzeLpSource, resetLpSourceAnalysisCache } from './lpSymbolAnalysis';

const SOURCE_A = `MODEL:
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

const SOURCE_B = `MODEL:
SETS:
  PLANTS /NORTH, SOUTH/: COST, Y;
ENDSETS
DATA:
  COST = 5 8;
  CAP = 12;
ENDDATA
MIN = @SUM(PLANTS(I): COST(I) * Y(I));
@SUM(PLANTS(I): Y(I)) <= CAP;
@FOR(PLANTS(I): Y(I) >= 0);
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

describe('lpSymbolAnalysis cache', () => {
  beforeEach(() => {
    resetLpSourceAnalysisCache();
  });

  it('reuses the previous analysis object for the same source', () => {
    const first = analyzeLpSource(SOURCE_A);
    const second = analyzeLpSource(SOURCE_A);

    expect(second).toBe(first);
  });

  it('invalidates the cache when the source changes', () => {
    const first = analyzeLpSource(SOURCE_A);
    const second = analyzeLpSource(SOURCE_B);

    expect(second).not.toBe(first);
    expect(second.symbolTable.get('PLANTS')).toBeDefined();
    expect(second.symbolTable.get('Y')).toBeDefined();
  });

  it('counts expanded LINGO variables and skips nonnegative rows in editor stats', () => {
    const analysis = analyzeLpSource(SOURCE_A);

    expect(analysis.diagnostics).toEqual([]);
    expect(analysis.variableCount).toBe(2);
    expect(analysis.constraintCount).toBe(1);
  });

  it('counts scalar LINGO variables without turning direct nonnegative bounds into constraints', () => {
    const analysis = analyzeLpSource(`MODEL:
MAX = 3 * X1 + 2 * X2;
X1 + X2 <= 4;
X1 >= 0;
X2 >= 0;
END`);

    expect(analysis.diagnostics).toEqual([]);
    expect(analysis.variableCount).toBe(2);
    expect(analysis.constraintCount).toBe(1);
  });

  it('tracks 2d attributes and iterators in editor symbol analysis', () => {
    const analysis = analyzeLpSource(TRANSPORT_SOURCE);

    expect(analysis.diagnostics).toEqual([]);
    expect(analysis.symbolTable.get('ROUTES')).toBeDefined();
    expect(analysis.symbolTable.get('X')?.indexSet).toBe('WH × ST');
    expect(analysis.variableCount).toBe(4);
  });
});
