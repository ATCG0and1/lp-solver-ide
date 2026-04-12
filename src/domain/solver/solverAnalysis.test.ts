import type Fraction from 'fraction.js';
import { describe, expect, it } from 'vitest';
import { compileCurrentLingoSource } from '../lingo/currentLingoSource';
import { normalizeLpModel } from './normalizeLpModel';
import {
  buildInfeasibleAnalysisReport,
  buildOptimalAnalysisReport,
  buildUnboundedAnalysisReport,
} from './solverAnalysis';
import { solveLp } from './simplexSolver';

function asFractionString(value: Fraction | null | undefined) {
  return value?.toFraction();
}

function createOptimalFixture() {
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
    throw new Error(`expected compile to succeed: ${compileResult.diagnostics[0]?.message}`);
  }

  const normalized = normalizeLpModel(compileResult.model);
  const result = solveLp(compileResult.model);
  if (result.status !== 'OPTIMAL' || !result.solution || !result.reducedCosts || !result.shadowPrices || !result.constraintSummaries) {
    throw new Error('expected optimal solve with sensitivity details');
  }

  const finalSnapshot = result.history.at(-1);
  if (!finalSnapshot) {
    throw new Error('expected a final simplex snapshot');
  }

  return {
    model: compileResult.model,
    finalBasisLabels: finalSnapshot.rowLabels,
    basisColumnIndices: finalSnapshot.basisCols,
    columnLabels: finalSnapshot.columnLabels,
    objectiveRowValues: finalSnapshot.sigmaValues,
    rhsValues: finalSnapshot.rhsValues,
    structuralRows: normalized.structuralRows,
    objectiveMultiplier: normalized.objectiveMultiplier,
    rowOrigins: compileResult.model.constraintLabels.map((_, index) => index),
    rowMultipliers: normalized.rowMultipliers,
    solution: result.solution,
    reducedCosts: result.reducedCosts,
    shadowPrices: result.shadowPrices,
    constraintSummaries: result.constraintSummaries,
  };
}

describe('solverAnalysis', () => {
  it('builds basis-oriented analysis rows for an optimal solve', () => {
    const report = buildOptimalAnalysisReport(createOptimalFixture());

    expect(report.kind).toBe('optimal');
    expect(report.finalBasisLabels).toEqual(['X1', 'X2']);
    expect(report.variableRows.find((row) => row.name === 'X1')?.basisStatus).toBe('basic');
    expect(report.constraintRows.find((row) => row.label === 'R1')?.status).toBe('binding');
  });

  it('computes objective coefficient and rhs sensitivity ranges from the final basis', () => {
    const report = buildOptimalAnalysisReport(createOptimalFixture());

    expect(report.highlights.isDegenerate).toBe(false);
    expect(report.highlights.hasAlternateOptima).toBe(false);
    expect(report.variableRows.find((row) => row.name === 'X3')?.reducedCostClass).toBe(
      'nonbasic-negative',
    );
    expect(
      asFractionString(
        report.variableRows.find((row) => row.name === 'X3')?.allowableObjectiveIncrease,
      ),
    ).toBe('1/4');
    expect(report.constraintRows.find((row) => row.label === 'R1')?.allowableRhsIncrease).toBeDefined();
    expect(report.summaryLines).toEqual(
      expect.arrayContaining(['最终基变量：X1, X2', '瓶颈约束：R1, R2']),
    );
  });

  it('builds structured exceptional reports', () => {
    const infeasible = buildInfeasibleAnalysisReport(
      ['第一阶段人工目标值未归零', '至少一条人工变量仍被迫保留在可行基中'],
      ['a1'],
    );
    const unbounded = buildUnboundedAnalysisReport(
      ['没有正的检验比，当前入基列无法确定离基行'],
      'X2',
      ['R1'],
    );

    expect(infeasible.kind).toBe('infeasible');
    expect(infeasible.blockingArtificialVariables).toEqual(['a1']);
    expect(unbounded.kind).toBe('unbounded');
    expect(unbounded.suspectVariable).toBe('X2');
  });
});
