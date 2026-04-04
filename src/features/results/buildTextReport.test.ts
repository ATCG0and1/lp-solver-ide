import Fraction from 'fraction.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { compileCurrentLingoSource } from '../../domain/lingo/currentLingoSource';
import { solveWithHighs } from '../run/solveWithHighs';
import {
  resetInvokeTauriTestState,
  setInvokeMock,
  setTauriAvailabilityOverride,
} from '../../infrastructure/tauri/invokeTauri';
import { buildTextReport } from './buildTextReport';

describe('buildTextReport', () => {
  afterEach(() => {
    resetInvokeTauriTestState();
  });

  it('renders a Chinese LP report with reduced costs and shadow prices', () => {
    const report = buildTextReport(
      {
        status: 'OPTIMAL',
        modelName: 'PricingDemo',
        objectiveValue: new Fraction(21),
        solveInfo: {
          solverName: '内置单纯形求解器',
          methodName: '单纯形法',
          usedPhaseOne: false,
          phaseCount: 1,
          compileTimeMs: 1.4,
          solveTimeMs: 2.1,
          totalTimeMs: 3.5,
          iterationCount: 2,
          tableauCount: 4,
          decisionVariableCount: 3,
          constraintCount: 2,
          expandedVariableCount: 5,
          slackOrSurplusCount: 2,
          artificialVariableCount: 0,
          matrixNonZeroCount: 5,
          basisCount: 2,
          tableauRowCount: 3,
          tableauColumnCount: 6,
        },
        solution: {
          x1: new Fraction(3),
          x2: new Fraction(3, 2),
          x3: new Fraction(0),
        },
        reducedCosts: {
          x1: new Fraction(0),
          x2: new Fraction(0),
          x3: new Fraction(-1, 4),
        },
        shadowPrices: {
          r1: new Fraction(3, 4),
          r2: new Fraction(1, 2),
        },
        constraintSummaries: [
          {
            label: 'r1',
            relation: '<=',
            activityValue: new Fraction(0),
            shadowPrice: new Fraction(3, 4),
            status: 'binding',
          },
          {
            label: 'r2',
            relation: '<=',
            activityValue: new Fraction(0),
            shadowPrice: new Fraction(1, 2),
            status: 'binding',
          },
        ],
        history: [],
        logs: [],
      } as never,
      'fraction',
    );

    expect(report).toContain('模型名称：PricingDemo');
    expect(report).toContain('求解状态：最优');
    expect(report).toContain('求解器\t内置单纯形求解器');
    expect(report).toContain('算法\t单纯形法');
    expect(report).toContain('变量\t值\t检验数');
    expect(report).toContain('x3\t0\t-1/4');
    expect(report).toContain('约束\t类型\t松弛/剩余\t影子价格\t状态');
    expect(report).toContain('r1\t<=\t0\t3/4\t绑定');
  });

  it('renders HiGHS-native results with reduced costs and shadow prices', async () => {
    const compileResult = compileCurrentLingoSource(`
MODEL:
MAX = 5 * X1 + 4 * X2 + X3;

R1: 6 * X1 + 4 * X2 + X3 <= 24;
R2: X1 + 2 * X2 + X3 <= 6;

X1 >= 0;
X2 >= 0;
X3 >= 0;
END
`);
    if (!compileResult.ok) {
      throw new Error(`expected LINGO-LP compile to succeed: ${compileResult.diagnostics[0]?.message}`);
    }

    setTauriAvailabilityOverride(true);
    setInvokeMock(
      vi.fn().mockResolvedValue({
        status: 'OPTIMAL',
        objectiveValue: 21,
        variableValues: [
          { name: 'X1', value: 3 },
          { name: 'X2', value: 1.5 },
          { name: 'X3', value: 0 },
        ],
        reducedCosts: [
          { name: 'X1', value: 0 },
          { name: 'X2', value: 0 },
          { name: 'X3', value: -0.25 },
        ],
        rowValues: [
          { name: 'R1', value: 24 },
          { name: 'R2', value: 6 },
        ],
        rowDuals: [
          { name: 'R1', value: 0.75 },
          { name: 'R2', value: 0.5 },
        ],
        logs: ['HiGHS model status: Optimal'],
        solverName: 'HiGHS',
      }),
    );

    const result = await solveWithHighs(compileResult.nativeModel);
    const report = buildTextReport(result, 'fraction');

    expect(report).toContain('求解器\tHiGHS');
    expect(report).toContain('算法\tNative LP/MIP solve');
    expect(report).toContain('变量\t值\t检验数');
    expect(report).toContain('X3\t0\t-1/4');
    expect(report).toContain('约束\t类型\t松弛/剩余\t影子价格\t状态');
    expect(report).toContain('R1\t<=\t0\t3/4\t绑定');
  });
});
