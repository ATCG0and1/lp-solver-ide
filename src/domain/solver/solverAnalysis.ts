import Fraction from 'fraction.js';
import type {
  ConstraintSummary,
  InternalLPModel,
  InfeasibleAnalysisReport,
  OptimalAnalysisReport,
  ReducedCostClass,
  UnboundedAnalysisReport,
} from '../model/types';

interface BuildOptimalAnalysisReportInput {
  model: InternalLPModel;
  finalBasisLabels: string[];
  basisColumnIndices: number[];
  columnLabels: string[];
  objectiveRowValues: Fraction[];
  rhsValues: Fraction[];
  structuralRows: Fraction[][];
  objectiveMultiplier: 1 | -1;
  rowOrigins: number[];
  rowMultipliers: Array<1 | -1>;
  solution: Record<string, Fraction>;
  reducedCosts: Record<string, Fraction>;
  shadowPrices: Record<string, Fraction>;
  constraintSummaries: ConstraintSummary[];
}

function cloneFraction(value: Fraction | null | undefined) {
  return value ? new Fraction(value) : null;
}

function classifyReducedCost(
  basisStatus: 'basic' | 'nonbasic',
  reducedCost: Fraction,
): ReducedCostClass {
  if (basisStatus === 'basic') {
    return 'basic-zero';
  }

  if (reducedCost.compare(0) === 0) {
    return 'nonbasic-zero';
  }

  return reducedCost.compare(0) > 0 ? 'nonbasic-positive' : 'nonbasic-negative';
}

function isZero(value: Fraction) {
  return value.compare(0) === 0;
}

function invertSquareMatrix(matrix: Fraction[][]) {
  if (matrix.length === 0) {
    return [];
  }

  const size = matrix.length;
  const augmented = matrix.map((row, rowIndex) => [
    ...row.map((value) => new Fraction(value)),
    ...Array.from({ length: size }, (_, columnIndex) =>
      new Fraction(rowIndex === columnIndex ? 1 : 0),
    ),
  ]);

  for (let pivotIndex = 0; pivotIndex < size; pivotIndex += 1) {
    let pivotRow = pivotIndex;
    while (pivotRow < size && isZero(augmented[pivotRow][pivotIndex])) {
      pivotRow += 1;
    }

    if (pivotRow >= size) {
      throw new Error('Singular basis while building analysis report.');
    }

    if (pivotRow !== pivotIndex) {
      [augmented[pivotIndex], augmented[pivotRow]] = [augmented[pivotRow], augmented[pivotIndex]];
    }

    const pivotValue = augmented[pivotIndex][pivotIndex];
    augmented[pivotIndex] = augmented[pivotIndex].map((value) => value.div(pivotValue));

    for (let rowIndex = 0; rowIndex < size; rowIndex += 1) {
      if (rowIndex === pivotIndex) {
        continue;
      }

      const factor = augmented[rowIndex][pivotIndex];
      if (isZero(factor)) {
        continue;
      }

      for (let columnIndex = 0; columnIndex < augmented[rowIndex].length; columnIndex += 1) {
        augmented[rowIndex][columnIndex] = augmented[rowIndex][columnIndex].sub(
          augmented[pivotIndex][columnIndex].mul(factor),
        );
      }
    }
  }

  return augmented.map((row) => row.slice(size).map((value) => new Fraction(value)));
}

function multiplyMatrixVector(matrix: Fraction[][], vector: Fraction[]) {
  return matrix.map((row) =>
    row.reduce((sum, value, columnIndex) => sum.add(value.mul(vector[columnIndex] ?? new Fraction(0))), new Fraction(0)),
  );
}

interface DeltaBounds {
  lower: Fraction | null;
  upper: Fraction | null;
}

function toAllowableRange(bounds: DeltaBounds) {
  return {
    increase: bounds.upper ? new Fraction(bounds.upper) : null,
    decrease: bounds.lower ? bounds.lower.neg() : null,
  };
}

function tightenLower(current: Fraction | null, candidate: Fraction) {
  if (current === null || candidate.compare(current) > 0) {
    return new Fraction(candidate);
  }

  return current;
}

function tightenUpper(current: Fraction | null, candidate: Fraction) {
  if (current === null || candidate.compare(current) < 0) {
    return new Fraction(candidate);
  }

  return current;
}

function swapRange(range: { increase: Fraction | null; decrease: Fraction | null }) {
  return {
    increase: cloneFraction(range.decrease),
    decrease: cloneFraction(range.increase),
  };
}

function buildObjectiveRangeForNonbasic(normalizedReducedCost: Fraction) {
  return {
    increase: normalizedReducedCost.neg(),
    decrease: null,
  };
}

function buildObjectiveRangeForBasic(
  basicRowIndex: number,
  transformedNonbasicColumns: Array<{ index: number; values: Fraction[]; reducedCost: Fraction }>,
) {
  const bounds: DeltaBounds = {
    lower: null,
    upper: null,
  };

  transformedNonbasicColumns.forEach(({ values, reducedCost }) => {
    const influence = values[basicRowIndex] ?? new Fraction(0);
    if (isZero(influence)) {
      return;
    }

    const candidate = reducedCost.div(influence);
    if (influence.compare(0) > 0) {
      bounds.lower = tightenLower(bounds.lower, candidate);
      return;
    }

    bounds.upper = tightenUpper(bounds.upper, candidate);
  });

  return toAllowableRange(bounds);
}

function buildRhsRange(
  rhsValues: Fraction[],
  direction: Fraction[],
) {
  const bounds: DeltaBounds = {
    lower: null,
    upper: null,
  };

  direction.forEach((directionValue, rowIndex) => {
    if (isZero(directionValue)) {
      return;
    }

    const candidate = rhsValues[rowIndex].neg().div(directionValue);
    if (directionValue.compare(0) > 0) {
      bounds.lower = tightenLower(bounds.lower, candidate);
      return;
    }

    bounds.upper = tightenUpper(bounds.upper, candidate);
  });

  return toAllowableRange(bounds);
}

export function buildOptimalAnalysisReport({
  model,
  finalBasisLabels,
  basisColumnIndices,
  columnLabels,
  objectiveRowValues,
  rhsValues,
  structuralRows,
  objectiveMultiplier,
  rowOrigins,
  rowMultipliers,
  solution,
  reducedCosts,
  shadowPrices,
  constraintSummaries,
}: BuildOptimalAnalysisReportInput): OptimalAnalysisReport {
  const orderedFinalBasisLabels = [...new Set(finalBasisLabels)].sort((left, right) => {
    const leftIndex = columnLabels.indexOf(left);
    const rightIndex = columnLabels.indexOf(right);
    if (leftIndex >= 0 && rightIndex >= 0 && leftIndex !== rightIndex) {
      return leftIndex - rightIndex;
    }

    return left.localeCompare(right);
  });
  const finalBasisSet = new Set(orderedFinalBasisLabels);
  const basisColumnSet = new Set(basisColumnIndices);
  const normalizedReducedCostByColumn = columnLabels.map((_, index) =>
    new Fraction(objectiveRowValues[index] ?? 0).neg(),
  );
  const basisMatrix = structuralRows.map((row) =>
    basisColumnIndices.map((columnIndex) => new Fraction(row[columnIndex] ?? 0)),
  );
  const basisInverse = invertSquareMatrix(basisMatrix);
  const transformedNonbasicColumns = columnLabels
    .map((_, columnIndex) => columnIndex)
    .filter((columnIndex) => !basisColumnSet.has(columnIndex))
    .map((columnIndex) => ({
      index: columnIndex,
      values: multiplyMatrixVector(
        basisInverse,
        structuralRows.map((row) => new Fraction(row[columnIndex] ?? 0)),
      ),
      reducedCost: normalizedReducedCostByColumn[columnIndex] ?? new Fraction(0),
    }));
  const rhsRangeByOriginalIndex = new Map<
    number,
    { increase: Fraction | null; decrease: Fraction | null }
  >();

  rowOrigins.forEach((originalConstraintIndex, rowIndex) => {
    const normalizedRange = buildRhsRange(
      rhsValues.map((value) => new Fraction(value)),
      basisInverse.map((basisRow) => new Fraction(basisRow[rowIndex] ?? 0)),
    );
    rhsRangeByOriginalIndex.set(
      originalConstraintIndex,
      rowMultipliers[originalConstraintIndex] === -1 ? swapRange(normalizedRange) : normalizedRange,
    );
  });

  const bottleneckConstraintLabels = constraintSummaries
    .filter((summary) => summary.status === 'binding')
    .sort((left, right) => {
      const byMagnitude = right.shadowPrice.abs().compare(left.shadowPrice.abs());
      if (byMagnitude !== 0) {
        return byMagnitude;
      }

      return model.constraintLabels.indexOf(left.label) - model.constraintLabels.indexOf(right.label);
    })
    .map((summary) => summary.label);
  const hasAlternateOptima = model.variableNames.some((name) => {
    const columnIndex = columnLabels.indexOf(name);
    return columnIndex >= 0 && !basisColumnSet.has(columnIndex) && isZero(normalizedReducedCostByColumn[columnIndex]);
  });
  const isDegenerate = basisColumnIndices.some((_, rowIndex) => isZero(rhsValues[rowIndex] ?? new Fraction(0)));

  const variableRows = model.variableNames.map((name) => {
    const basisStatus: 'basic' | 'nonbasic' = finalBasisSet.has(name) ? 'basic' : 'nonbasic';
    const columnIndex = columnLabels.indexOf(name);
    const normalizedReducedCost =
      columnIndex >= 0 ? normalizedReducedCostByColumn[columnIndex] ?? new Fraction(0) : new Fraction(0);
    const reducedCost = cloneFraction(reducedCosts[name]) ?? new Fraction(0);
    const normalizedObjectiveRange =
      basisStatus === 'basic'
        ? buildObjectiveRangeForBasic(
            basisColumnIndices.findIndex((basisColumnIndex) => basisColumnIndex === columnIndex),
            transformedNonbasicColumns,
          )
        : buildObjectiveRangeForNonbasic(normalizedReducedCost);
    const objectiveRange =
      objectiveMultiplier === 1 ? normalizedObjectiveRange : swapRange(normalizedObjectiveRange);

    return {
      name,
      value: cloneFraction(solution[name]) ?? new Fraction(0),
      reducedCost,
      basisStatus,
      reducedCostClass: classifyReducedCost(basisStatus, normalizedReducedCost),
      allowableObjectiveIncrease: cloneFraction(objectiveRange.increase),
      allowableObjectiveDecrease: cloneFraction(objectiveRange.decrease),
    };
  });

  const constraintRows = constraintSummaries.map((summary) => ({
    ...(() => {
      const rhsRange = rhsRangeByOriginalIndex.get(
        model.constraintLabels.findIndex((label) => label === summary.label),
      );

      return {
        allowableRhsIncrease: cloneFraction(rhsRange?.increase),
        allowableRhsDecrease: cloneFraction(rhsRange?.decrease),
      };
    })(),
    label: summary.label,
    relation: summary.relation,
    activityValue: cloneFraction(summary.activityValue) ?? new Fraction(0),
    shadowPrice: cloneFraction(shadowPrices[summary.label] ?? summary.shadowPrice) ?? new Fraction(0),
    status: summary.status,
  }));

  const summaryLines: string[] = [];
  if (orderedFinalBasisLabels.length > 0) {
    summaryLines.push(`最终基变量：${orderedFinalBasisLabels.join(', ')}`);
  }
  if (bottleneckConstraintLabels.length > 0) {
    summaryLines.push(`瓶颈约束：${bottleneckConstraintLabels.join(', ')}`);
  }
  if (hasAlternateOptima) {
    summaryLines.push('存在多重最优候选。');
  }
  if (isDegenerate) {
    summaryLines.push('检测到退化基。');
  }

  return {
    kind: 'optimal',
    summaryLines,
    finalBasisLabels: orderedFinalBasisLabels,
    variableRows,
    constraintRows,
    highlights: {
      bottleneckConstraintLabels,
      hasAlternateOptima,
      isDegenerate,
    },
  };
}

export function buildInfeasibleAnalysisReport(
  summaryLines: string[],
  blockingArtificialVariables: string[] = [],
  phaseOneObjectiveValue?: Fraction,
): InfeasibleAnalysisReport {
  return {
    kind: 'infeasible',
    summaryLines,
    phaseOneObjectiveValue: phaseOneObjectiveValue ? new Fraction(phaseOneObjectiveValue) : undefined,
    blockingArtificialVariables: [...blockingArtificialVariables],
  };
}

export function buildUnboundedAnalysisReport(
  summaryLines: string[],
  suspectVariable?: string,
  affectedConstraintLabels: string[] = [],
): UnboundedAnalysisReport {
  return {
    kind: 'unbounded',
    summaryLines,
    suspectVariable,
    affectedConstraintLabels: [...affectedConstraintLabels],
  };
}
