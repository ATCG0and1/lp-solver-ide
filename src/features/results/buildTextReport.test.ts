import Fraction from 'fraction.js';
import { describe, expect, it } from 'vitest';
import { buildTextReport } from './buildTextReport';

describe('buildTextReport', () => {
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
        analysisReport: {
          kind: 'optimal',
          summaryLines: ['最终基变量：x1, x2', '瓶颈约束：r1, r2'],
          finalBasisLabels: ['x1', 'x2'],
          highlights: {
            bottleneckConstraintLabels: ['r1', 'r2'],
            hasAlternateOptima: false,
            isDegenerate: false,
          },
          variableRows: [
            {
              name: 'x1',
              value: new Fraction(3),
              reducedCost: new Fraction(0),
              basisStatus: 'basic',
              reducedCostClass: 'basic-zero',
              allowableObjectiveIncrease: new Fraction(1),
              allowableObjectiveDecrease: new Fraction(2),
            },
            {
              name: 'x2',
              value: new Fraction(3, 2),
              reducedCost: new Fraction(0),
              basisStatus: 'basic',
              reducedCostClass: 'basic-zero',
              allowableObjectiveIncrease: new Fraction(3),
              allowableObjectiveDecrease: new Fraction(1),
            },
            {
              name: 'x3',
              value: new Fraction(0),
              reducedCost: new Fraction(-1, 4),
              basisStatus: 'nonbasic',
              reducedCostClass: 'nonbasic-negative',
              allowableObjectiveIncrease: new Fraction(1, 4),
              allowableObjectiveDecrease: null,
            },
          ],
          constraintRows: [
            {
              label: 'r1',
              relation: '<=',
              activityValue: new Fraction(0),
              shadowPrice: new Fraction(3, 4),
              status: 'binding',
              allowableRhsIncrease: new Fraction(12),
              allowableRhsDecrease: new Fraction(6),
            },
            {
              label: 'r2',
              relation: '<=',
              activityValue: new Fraction(0),
              shadowPrice: new Fraction(1, 2),
              status: 'binding',
              allowableRhsIncrease: new Fraction(3),
              allowableRhsDecrease: new Fraction(2),
            },
          ],
        },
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
    expect(report).toContain('分析摘要');
    expect(report).toContain('变量灵敏度');
    expect(report).toContain('约束灵敏度');
  });
});
