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

  it('returns a solver error instead of forcing native-only models through builtin simplex', async () => {
    const result = await runCurrentModel(`
MODEL:
MAX = X1 + X2;
X1 + X2 <= 5;
@GIN(X1);
@FREE(X2);
END
`);

    expect(result.status).toBe('SOLVER_ERROR');
    expect(result.logs).toEqual(
      expect.arrayContaining(['当前模型包含整数变量或非常规边界；内置单纯形仅支持标准连续 LP。']),
    );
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
});
