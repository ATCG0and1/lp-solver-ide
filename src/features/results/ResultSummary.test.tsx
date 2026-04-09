import Fraction from 'fraction.js';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SolverResult } from '../../domain/model/types';
import { ResultSummary } from './ResultSummary';

describe('ResultSummary', () => {
  it('renders the premium result hero and key metrics', () => {
    const result: SolverResult = {
      status: 'OPTIMAL',
      modelName: 'ProductionPlan',
      objectiveSense: 'max',
      objectiveValue: new Fraction(21),
      variableNames: ['X1', 'X2'],
      constraintLabels: ['R1', 'R2'],
      solution: {
        X1: new Fraction(3),
        X2: new Fraction(3, 2),
      },
      reducedCosts: {
        X1: new Fraction(0),
        X2: new Fraction(0),
      },
      constraintSummaries: [],
      history: [],
      logs: [],
      solveInfo: {
        solverName: 'HiGHS',
        methodName: 'Native LP solve',
        usedPhaseOne: false,
        phaseCount: 1,
        totalTimeMs: 3.5,
        compileTimeMs: 1.2,
        solveTimeMs: 2.3,
        iterationCount: 4,
        tableauCount: 6,
        decisionVariableCount: 2,
        constraintCount: 2,
        expandedVariableCount: 4,
        slackOrSurplusCount: 2,
        artificialVariableCount: 0,
        matrixNonZeroCount: 5,
        basisCount: 2,
        tableauRowCount: 3,
        tableauColumnCount: 6,
      },
    };

    const markup = renderToStaticMarkup(<ResultSummary result={result} />);

    expect(markup).toContain('result-hero-card');
    expect(markup).toContain('result-hero-value');
    expect(markup).toContain('ProductionPlan');
    expect(markup).toContain('HiGHS');
    expect(markup).toContain('result-hero-meta-item');
    expect(markup).toContain('result-metric-card');
  });
});
