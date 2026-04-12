import Fraction from 'fraction.js';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ResultDetails } from './ResultDetails';

describe('ResultDetails', () => {
  it('renders analysis highlights and sensitivity sections without changing the shell structure', () => {
    const markup = renderToStaticMarkup(
      <ResultDetails
        result={
          {
            status: 'OPTIMAL',
            solveInfo: {
              solverName: '内置单纯形求解器',
              methodName: '单纯形法',
              usedPhaseOne: false,
              phaseCount: 1,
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
            variableNames: ['X1', 'X2', 'X3'],
            constraintLabels: ['R1', 'R2'],
            solution: {
              X1: new Fraction(3),
              X2: new Fraction(3, 2),
              X3: new Fraction(0),
            },
            reducedCosts: {
              X1: new Fraction(0),
              X2: new Fraction(0),
              X3: new Fraction(-1, 4),
            },
            constraintSummaries: [
              {
                label: 'R1',
                relation: '<=',
                activityValue: new Fraction(0),
                shadowPrice: new Fraction(3, 4),
                status: 'binding',
              },
              {
                label: 'R2',
                relation: '<=',
                activityValue: new Fraction(0),
                shadowPrice: new Fraction(1, 2),
                status: 'binding',
              },
            ],
            analysisReport: {
              kind: 'optimal',
              summaryLines: ['最终基变量：X1, X2', '瓶颈约束：R1, R2'],
              finalBasisLabels: ['X1', 'X2'],
              highlights: {
                bottleneckConstraintLabels: ['R1', 'R2'],
                hasAlternateOptima: false,
                isDegenerate: false,
              },
              variableRows: [
                {
                  name: 'X1',
                  value: new Fraction(3),
                  reducedCost: new Fraction(0),
                  basisStatus: 'basic',
                  reducedCostClass: 'basic-zero',
                  allowableObjectiveIncrease: new Fraction(1),
                  allowableObjectiveDecrease: new Fraction(2),
                },
                {
                  name: 'X2',
                  value: new Fraction(3, 2),
                  reducedCost: new Fraction(0),
                  basisStatus: 'basic',
                  reducedCostClass: 'basic-zero',
                  allowableObjectiveIncrease: new Fraction(3),
                  allowableObjectiveDecrease: new Fraction(1),
                },
                {
                  name: 'X3',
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
                  label: 'R1',
                  relation: '<=',
                  activityValue: new Fraction(0),
                  shadowPrice: new Fraction(3, 4),
                  status: 'binding',
                  allowableRhsIncrease: new Fraction(12),
                  allowableRhsDecrease: new Fraction(6),
                },
                {
                  label: 'R2',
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
          } as never
        }
      />,
    );

    expect(markup).toContain('分析摘要');
    expect(markup).toContain('灵敏度报告');
    expect(markup).toContain('最终基变量');
    expect(markup).toContain('允许增量');
    expect(markup).not.toContain('class="new-layout-root"');
  });
});
