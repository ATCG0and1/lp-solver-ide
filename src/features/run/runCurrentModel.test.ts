import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  resetInvokeTauriTestState,
  setInvokeMock,
  setTauriAvailabilityOverride,
} from '../../infrastructure/tauri/invokeTauri';
import { runCurrentModel } from './runCurrentModel';

describe('runCurrentModel', () => {
  afterEach(() => {
    resetInvokeTauriTestState();
  });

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

  it('keeps plain continuous LP models on the builtin simplex path', async () => {
    const invoke = vi.fn();
    setInvokeMock(invoke);

    const result = await runCurrentModel(`
MODEL:
MAX = 3 * X1 + 2 * X2;
X1 + X2 <= 4;
X1 >= 0;
X2 >= 0;
END
`);

    expect(result.status).toBe('OPTIMAL');
    expect(result.solveInfo?.methodName).toBe('单纯形法');
    expect(invoke).not.toHaveBeenCalled();
  });

  it('routes native-only models to highs', async () => {
    const invoke = vi.fn().mockResolvedValue({
      status: 'OPTIMAL',
      objectiveValue: 7,
      variableValues: [
        { name: 'X1', value: 5 },
        { name: 'X2', value: 2 },
      ],
      reducedCosts: [],
      rowValues: [],
      rowDuals: [],
      logs: ['HiGHS model status: Optimal'],
      solverName: 'HiGHS',
    });
    setTauriAvailabilityOverride(true);
    setInvokeMock(invoke);

    const result = await runCurrentModel(`
MODEL:
MAX = X1 + X2;
X1 + X2 <= 5;
@GIN(X1);
@FREE(X2);
END
`);

    expect(result.status).toBe('OPTIMAL');
    expect(result.solveInfo?.solverName).toBe('HiGHS');
    expect(invoke).toHaveBeenCalledWith(
      'solve_with_highs',
      expect.objectContaining({
        request: expect.objectContaining({
          wantDuals: true,
          model: expect.objectContaining({
            objectiveSense: 'max',
            variables: expect.arrayContaining([
              expect.objectContaining({ name: 'X1', kind: 'integer' }),
              expect.objectContaining({ name: 'X2', kind: 'continuous', lowerBound: null }),
            ]),
          }),
        }),
      }),
    );
  });

  it('solves continuous 2d transportation models on the builtin simplex path', async () => {
    const invoke = vi.fn();
    setInvokeMock(invoke);

    const result = await runCurrentModel(`
MODEL:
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
END
    `);

    expect(result.status).toBe('OPTIMAL');
    expect(result.solveInfo?.methodName).toContain('单纯形法');
    expect(result.variableNames).toEqual(['X(A,1)', 'X(A,2)', 'X(B,1)', 'X(B,2)']);
    expect(invoke).not.toHaveBeenCalled();
  });

  it('returns a clear message when a native-only model is run without tauri', async () => {
    setTauriAvailabilityOverride(false);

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
      expect.arrayContaining(['该模型需要 HiGHS 原生求解器；请在桌面版 Tauri 环境中运行。']),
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
