import { describe, expect, it } from 'vitest';
import { runCurrentModel } from './runCurrentModel';

describe('runCurrentModel', () => {
  it('solves a valid LINGO-LP model through the compile pipeline', async () => {
    const result = await runCurrentModel(`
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

    expect(result.status).toBe('OPTIMAL');
    expect(result.variableNames).toEqual(['X(A)', 'X(B)']);
    expect(result.logs[0]).toBe('LINGO-LP 编译完成。');
    expect(result.solveInfo?.methodName).toBe('单纯形法');
    expect(result.solveInfo?.totalTimeMs).toBeGreaterThanOrEqual(0);
  });

  it('returns parse issues for invalid LINGO-LP source', async () => {
    const result = await runCurrentModel(`
MODEL:
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
END
`);

    expect(result.status).toBe('PARSE_ERROR');
    expect(result.parseErrors?.map((issue) => issue.message)).toEqual(
      expect.arrayContaining(['未声明集合 "PRODUCTS"。']),
    );
    expect(result.solveInfo?.methodName).toBe('LINGO-LP 编译诊断');
  });

  it('rejects non-LINGO source with a clear product-boundary message', async () => {
    const result = await runCurrentModel(`
max: 60x1 + 40x2
st:
c1: x1 + x2 <= 6
`);

    expect(result.status).toBe('PARSE_ERROR');
    expect(result.parseErrors?.map((issue) => issue.message)).toEqual(
      expect.arrayContaining([
        '当前主工作台仅支持 LINGO-LP 子集，请使用 "MODEL: ... END" 语法。',
      ]),
    );
  });

  it('returns structured infeasible and unbounded diagnostics from the solve path', async () => {
    const infeasible = await runCurrentModel(`
MODEL:
MAX = X1;

X1 <= 1;
X1 >= 3;

X1 >= 0;
END
`);
    const unbounded = await runCurrentModel(`
MODEL:
MAX = X1 + X2;

R1: X1 - X2 <= 1;

X1 >= 0;
X2 >= 0;
END
`);

    expect(infeasible.status).toBe('INFEASIBLE');
    expect(infeasible.analysisReport?.kind).toBe('infeasible');
    expect(unbounded.status).toBe('UNBOUNDED');
    expect(unbounded.analysisReport?.kind).toBe('unbounded');
  });

  it('solves the continuous 2d transportation model through the current compile pipeline', async () => {
    const result = await runCurrentModel(`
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

    expect(result.status).toBe('OPTIMAL');
    expect(result.solveInfo?.solverName).toBe('内置单纯形求解器');
    expect(result.analysisReport?.kind).toBe('optimal');
  });
});
