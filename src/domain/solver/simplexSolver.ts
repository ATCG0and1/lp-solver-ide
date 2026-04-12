import Fraction from 'fraction.js';
import type {
  ConstraintSummary,
  InternalLPModel,
  SolveInfo,
  SolverResult,
  TableauSnapshot,
} from '../model/types';
import { normalizeLpModel } from './normalizeLpModel';
import {
  buildInfeasibleAnalysisReport,
  buildOptimalAnalysisReport,
  buildUnboundedAnalysisReport,
} from './solverAnalysis';

function cloneFraction(value: Fraction) {
  return new Fraction(value);
}

function cloneTableau(tableau: Fraction[][]) {
  return tableau.map((row) => row.map(cloneFraction));
}

function cloneOptionalFraction(value: Fraction | null) {
  return value ? cloneFraction(value) : null;
}

function transposeMatrix(matrix: Fraction[][]) {
  if (matrix.length === 0) {
    return [];
  }

  return matrix[0].map((_, columnIndex) =>
    matrix.map((row) => cloneFraction(row[columnIndex])),
  );
}

function isZero(value: Fraction) {
  return value.compare(0) === 0;
}

function isNegative(value: Fraction) {
  return value.compare(0) < 0;
}

function isPositive(value: Fraction) {
  return value.compare(0) > 0;
}

function countNonZeroMatrixEntries(matrix: Fraction[][]) {
  return matrix.reduce(
    (count, row) => count + row.reduce((rowCount, value) => rowCount + (isZero(value) ? 0 : 1), 0),
    0,
  );
}

function addScaledRow(target: Fraction[], source: Fraction[], factor: Fraction) {
  for (let index = 0; index < target.length; index += 1) {
    target[index] = target[index].add(source[index].mul(factor));
  }
}

function subtractScaledRow(target: Fraction[], source: Fraction[], factor: Fraction) {
  for (let index = 0; index < target.length; index += 1) {
    target[index] = target[index].sub(source[index].mul(factor));
  }
}

function buildObjectiveRow(
  objectiveCoefficients: Fraction[],
  basisCols: number[],
  constraintRows: Fraction[][],
) {
  const objectiveRow = objectiveCoefficients.map((coefficient) => coefficient.neg());
  objectiveRow.push(new Fraction(0));

  basisCols.forEach((basicColumn, rowIndex) => {
    const basisCoefficient = objectiveCoefficients[basicColumn] ?? new Fraction(0);
    if (!isZero(basisCoefficient)) {
      addScaledRow(objectiveRow, constraintRows[rowIndex], basisCoefficient);
    }
  });

  return objectiveRow;
}

function buildThetaValues(tableau: Fraction[][], enteringColumn: number) {
  return tableau.slice(0, -1).map((row) => {
    if (enteringColumn < 0) {
      return null;
    }

    const coefficient = row[enteringColumn];
    if (!isPositive(coefficient)) {
      return null;
    }

    return row[row.length - 1].div(coefficient);
  });
}

function createSnapshot(
  tableau: Fraction[][],
  basisCols: number[],
  columnLabels: string[],
  objectiveCoefficients: Fraction[],
  phase: 1 | 2,
  status: TableauSnapshot['status'],
  step: number,
  description: string,
  enteringVar = -1,
  leavingVar = -1,
  pivotRow = -1,
  pivotCol = -1,
  thetaValues: Array<Fraction | null> = [],
): TableauSnapshot {
  const rowLabels = basisCols.map((columnIndex) => columnLabels[columnIndex] ?? `row-${columnIndex}`);
  const objectiveRow = tableau[tableau.length - 1];
  const rhsValues = tableau.slice(0, -1).map((row) => cloneFraction(row[row.length - 1]));

  return {
    step,
    phase,
    status,
    tableau: cloneTableau(tableau),
    basisCols: [...basisCols],
    enteringVar,
    leavingVar,
    pivotRow,
    pivotCol,
    columnLabels: [...columnLabels],
    rowLabels,
    objectiveCoefficients: objectiveCoefficients.map(cloneFraction),
    basisCostValues: basisCols.map((columnIndex) =>
      cloneFraction(objectiveCoefficients[columnIndex] ?? new Fraction(0)),
    ),
    rhsValues,
    sigmaValues: objectiveRow.slice(0, -1).map(cloneFraction),
    thetaValues:
      thetaValues.length > 0
        ? thetaValues.map(cloneOptionalFraction)
        : rhsValues.map(() => null),
    objectiveValue: cloneFraction(objectiveRow[objectiveRow.length - 1]),
    objectiveRowLabel: 'σj',
    description,
  };
}

function chooseEnteringColumn(objectiveRow: Fraction[]) {
  let enteringColumn = -1;

  for (let index = 0; index < objectiveRow.length - 1; index += 1) {
    if (isNegative(objectiveRow[index])) {
      if (
        enteringColumn === -1 ||
        objectiveRow[index].compare(objectiveRow[enteringColumn]) < 0
      ) {
        enteringColumn = index;
      }
    }
  }

  return enteringColumn;
}

function choosePivotRow(tableau: Fraction[][], enteringColumn: number) {
  let pivotRow = -1;
  let bestRatio: Fraction | null = null;

  for (let rowIndex = 0; rowIndex < tableau.length - 1; rowIndex += 1) {
    const coefficient = tableau[rowIndex][enteringColumn];
    if (!isPositive(coefficient)) {
      continue;
    }

    const ratio = tableau[rowIndex][tableau[rowIndex].length - 1].div(coefficient);
    if (bestRatio === null || ratio.compare(bestRatio) < 0) {
      bestRatio = ratio;
      pivotRow = rowIndex;
    }
  }

  return pivotRow;
}

function pivotTableau(
  tableau: Fraction[][],
  basisCols: number[],
  pivotRow: number,
  pivotCol: number,
) {
  const pivotValue = tableau[pivotRow][pivotCol];
  tableau[pivotRow] = tableau[pivotRow].map((value) => value.div(pivotValue));

  for (let rowIndex = 0; rowIndex < tableau.length; rowIndex += 1) {
    if (rowIndex === pivotRow) {
      continue;
    }

    const factor = tableau[rowIndex][pivotCol];
    if (!isZero(factor)) {
      subtractScaledRow(tableau[rowIndex], tableau[pivotRow], factor);
    }
  }

  basisCols[pivotRow] = pivotCol;
}

function removeRows(tableau: Fraction[][], basisCols: number[], rowsToRemove: number[]) {
  rowsToRemove
    .sort((left, right) => right - left)
    .forEach((rowIndex) => {
      tableau.splice(rowIndex, 1);
      basisCols.splice(rowIndex, 1);
    });
}

function removeColumns(
  tableau: Fraction[][],
  basisCols: number[],
  columnLabels: string[],
  columnsToRemove: number[],
) {
  columnsToRemove
    .sort((left, right) => right - left)
    .forEach((columnIndex) => {
      tableau.forEach((row) => row.splice(columnIndex, 1));
      columnLabels.splice(columnIndex, 1);

      for (let basisIndex = 0; basisIndex < basisCols.length; basisIndex += 1) {
        if (basisCols[basisIndex] > columnIndex) {
          basisCols[basisIndex] -= 1;
        }
      }
    });
}

function removeMatrixRows(matrix: Fraction[][], rowsToRemove: number[]) {
  rowsToRemove
    .sort((left, right) => right - left)
    .forEach((rowIndex) => {
      matrix.splice(rowIndex, 1);
    });
}

function removeMatrixColumns(matrix: Fraction[][], columnsToRemove: number[]) {
  columnsToRemove
    .sort((left, right) => right - left)
    .forEach((columnIndex) => {
      matrix.forEach((row) => row.splice(columnIndex, 1));
    });
}

function solveSquareSystem(matrix: Fraction[][], rightHandSide: Fraction[]) {
  const size = matrix.length;
  const augmented = matrix.map((row, rowIndex) => [
    ...row.map(cloneFraction),
    cloneFraction(rightHandSide[rowIndex]),
  ]);

  for (let pivotIndex = 0; pivotIndex < size; pivotIndex += 1) {
    let pivotRow = pivotIndex;
    while (pivotRow < size && isZero(augmented[pivotRow][pivotIndex])) {
      pivotRow += 1;
    }

    if (pivotRow >= size) {
      throw new Error('Singular basis while solving dual prices.');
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
      if (!isZero(factor)) {
        subtractScaledRow(augmented[rowIndex], augmented[pivotIndex], factor);
      }
    }
  }

  return augmented.map((row) => row[size]);
}

function phaseStatusFromResult(status: SolverResult['status']) {
  if (status === 'OPTIMAL') {
    return 'OPTIMAL' as const;
  }

  if (status === 'UNBOUNDED') {
    return 'UNBOUNDED' as const;
  }

  return 'INFEASIBLE' as const;
}

function extractSolution(
  tableau: Fraction[][],
  basisCols: number[],
  columnLabels: string[],
  originalVariableNames: string[],
) {
  const values = new Map<string, Fraction>();
  columnLabels.forEach((label) => values.set(label, new Fraction(0)));

  for (let rowIndex = 0; rowIndex < basisCols.length; rowIndex += 1) {
    values.set(columnLabels[basisCols[rowIndex]], cloneFraction(tableau[rowIndex][tableau[rowIndex].length - 1]));
  }

  const solution = Object.fromEntries(
    originalVariableNames.map((variableName) => [
      variableName,
      values.get(variableName) ?? new Fraction(0),
    ]),
  );

  const slackValues = Object.fromEntries(
    columnLabels
      .filter((label) => !originalVariableNames.includes(label) && !label.startsWith('a'))
      .map((label) => [label, values.get(label) ?? new Fraction(0)]),
  );

  return { solution, slackValues };
}

function extractReducedCosts(
  objectiveRow: Fraction[],
  columnLabels: string[],
  variableNames: string[],
  objectiveMultiplier: 1 | -1,
) {
  return Object.fromEntries(
    variableNames.map((variableName) => {
      const columnIndex = columnLabels.indexOf(variableName);
      const reducedCost =
        columnIndex >= 0
          ? objectiveRow[columnIndex].mul(-objectiveMultiplier)
          : new Fraction(0);

      return [variableName, reducedCost];
    }),
  );
}

function extractShadowPrices(
  model: InternalLPModel,
  structuralRows: Fraction[][],
  basisCols: number[],
  rowOrigins: number[],
  phaseTwoCoefficients: Fraction[],
  objectiveMultiplier: 1 | -1,
  rowMultipliers: Array<1 | -1>,
) {
  const zeroEntries = Object.fromEntries(
    model.constraintLabels.map((label) => [label, new Fraction(0)]),
  );

  if (structuralRows.length === 0) {
    return zeroEntries;
  }

  const basisMatrix = structuralRows.map((row) =>
    basisCols.map((columnIndex) => cloneFraction(row[columnIndex])),
  );
  const basisCosts = basisCols.map((columnIndex) =>
    cloneFraction(phaseTwoCoefficients[columnIndex] ?? new Fraction(0)),
  );
  const transformedDual = solveSquareSystem(transposeMatrix(basisMatrix), basisCosts);

  transformedDual.forEach((dualValue, rowIndex) => {
    const originalConstraintIndex = rowOrigins[rowIndex];
    zeroEntries[model.constraintLabels[originalConstraintIndex]] = dualValue.mul(
      objectiveMultiplier * rowMultipliers[originalConstraintIndex],
    );
  });

  return zeroEntries;
}

function buildConstraintSummaries(
  model: InternalLPModel,
  solution: Record<string, Fraction>,
  shadowPrices: Record<string, Fraction>,
) {
  return model.constraintLabels.map((label, index) => {
    const leftHandSide = model.A[index].reduce((sum, coefficient, variableIndex) => {
      const variableName = model.variableNames[variableIndex];
      return sum.add(new Fraction(coefficient).mul(solution[variableName] ?? new Fraction(0)));
    }, new Fraction(0));
    const rightHandSide = new Fraction(model.b[index]);
    const relation = model.constraintTypes[index];

    let activityValue = new Fraction(0);
    let status: ConstraintSummary['status'] = 'binding';

    if (relation === '<=') {
      activityValue = rightHandSide.sub(leftHandSide);
      status = isZero(activityValue) ? 'binding' : 'slack';
    } else if (relation === '>=') {
      activityValue = leftHandSide.sub(rightHandSide);
      status = isZero(activityValue) ? 'binding' : 'surplus';
    }

    return {
      label,
      relation,
      activityValue,
      shadowPrice: shadowPrices[label] ?? new Fraction(0),
      status,
    } satisfies ConstraintSummary;
  });
}

function buildSolveInfo(
  model: InternalLPModel,
  history: TableauSnapshot[],
  basisCols: number[],
  columnLabels: string[],
  tableau: Fraction[][],
  artificialCount: number,
): SolveInfo {
  const iterationCount = history.filter(
    (snapshot) => snapshot.enteringVar >= 0 && snapshot.leavingVar >= 0 && snapshot.pivotRow >= 0,
  ).length;
  const slackOrSurplusCount = columnLabels.filter(
    (label) => label.startsWith('s') || label.startsWith('e'),
  ).length;

  return {
    solverName: '内置单纯形求解器',
    methodName: artificialCount > 0 ? '两阶段单纯形法' : '单纯形法',
    usedPhaseOne: artificialCount > 0,
    phaseCount: artificialCount > 0 ? 2 : 1,
    iterationCount,
    tableauCount: history.length,
    decisionVariableCount: model.variableNames.length,
    constraintCount: model.constraintLabels.length,
    expandedVariableCount: columnLabels.length,
    slackOrSurplusCount,
    artificialVariableCount: artificialCount,
    matrixNonZeroCount: countNonZeroMatrixEntries(model.A),
    basisCount: basisCols.length,
    tableauRowCount: tableau.length,
    tableauColumnCount: tableau[0]?.length ?? 0,
  };
}

interface SimplexContext {
  history: TableauSnapshot[];
  logs: string[];
  nextStep: () => number;
}

function runSimplex(
  tableau: Fraction[][],
  basisCols: number[],
  columnLabels: string[],
  objectiveCoefficients: Fraction[],
  phase: 1 | 2,
  context: SimplexContext,
  description: string,
) {
  context.history.push(
    createSnapshot(
      tableau,
      basisCols,
      columnLabels,
      objectiveCoefficients,
      phase,
      'RUNNING',
      context.nextStep(),
      description,
    ),
  );

  while (true) {
    const objectiveRow = tableau[tableau.length - 1];
    const enteringColumn = chooseEnteringColumn(objectiveRow);

    if (enteringColumn === -1) {
      context.history.push(
        createSnapshot(
          tableau,
          basisCols,
          columnLabels,
          objectiveCoefficients,
          phase,
          'OPTIMAL',
          context.nextStep(),
          phase === 1 ? '第一阶段目标值已满足。' : '已到达最优单纯形表。',
        ),
      );
      return { status: 'OPTIMAL' as const, tableau, basisCols, columnLabels };
    }

    const pivotRow = choosePivotRow(tableau, enteringColumn);
    if (pivotRow === -1) {
      const thetaValues = buildThetaValues(tableau, enteringColumn);
      context.history.push(
        createSnapshot(
          tableau,
          basisCols,
          columnLabels,
          objectiveCoefficients,
          phase,
          'UNBOUNDED',
          context.nextStep(),
          `${columnLabels[enteringColumn]} 可无限增大，模型无界。`,
          enteringColumn,
          -1,
          -1,
          enteringColumn,
          thetaValues,
        ),
      );
      return { status: 'UNBOUNDED' as const, tableau, basisCols, columnLabels };
    }

    const leavingColumn = basisCols[pivotRow];
    const thetaValues = buildThetaValues(tableau, enteringColumn);
    context.logs.push(
      `第 ${phase} 阶段：${columnLabels[enteringColumn]} 入基，${columnLabels[leavingColumn]} 出基。`,
    );

    pivotTableau(tableau, basisCols, pivotRow, enteringColumn);
    context.history.push(
      createSnapshot(
        tableau,
        basisCols,
        columnLabels,
        objectiveCoefficients,
        phase,
        'RUNNING',
        context.nextStep(),
        `${columnLabels[enteringColumn]} 入基，${columnLabels[leavingColumn]} 出基。`,
        enteringColumn,
        leavingColumn,
        pivotRow,
        enteringColumn,
        thetaValues,
      ),
    );
  }
}

export function solveLp(model: InternalLPModel): SolverResult {
  const normalized = normalizeLpModel(model);
  const history: TableauSnapshot[] = [];
  const logs: string[] = [];
  let step = 0;
  const nextStep = () => step++;

  const columnLabels = [...normalized.columnLabels];
  const basisCols = [...normalized.basisCols];
  const tableau = normalized.constraintRows.map((row) => row.map(cloneFraction));
  const structuralRows = normalized.structuralRows.map((row) => row.map(cloneFraction));
  const rowOrigins = model.constraintLabels.map((_, index) => index);
  const context: SimplexContext = { history, logs, nextStep };

  const phaseOneCoefficients = columnLabels.map((_, columnIndex) =>
    normalized.artificialCols.includes(columnIndex) ? new Fraction(-1) : new Fraction(0),
  );
  const phaseTwoCoefficientByLabel = new Map(
    normalized.columnLabels.map((label, index) => [label, normalized.objectiveCoefficients[index]]),
  );
  const hasPhaseOne = normalized.artificialCols.length > 0;

  if (hasPhaseOne) {
    tableau.push(buildObjectiveRow(phaseOneCoefficients, basisCols, tableau));
    const phaseOneResult = runSimplex(
      tableau,
      basisCols,
      columnLabels,
      phaseOneCoefficients,
      1,
      context,
      '第一阶段初始单纯形表。',
    );

    if (phaseOneResult.status !== 'OPTIMAL') {
      return {
        status: 'SOLVER_ERROR',
        modelName: model.name,
        objectiveSense: model.objectiveSense,
        solveInfo: buildSolveInfo(
          model,
          history,
          basisCols,
          columnLabels,
          tableau,
          normalized.artificialCols.length,
        ),
        variableNames: model.variableNames,
        constraintLabels: model.constraintLabels,
        history,
        logs,
      };
    }

    const phaseOneObjective = tableau[tableau.length - 1][tableau[tableau.length - 1].length - 1];
    if (isNegative(phaseOneObjective)) {
      const artificialSet = new Set(normalized.artificialCols);
      const blockingArtificialVariables = basisCols
        .map((columnIndex, rowIndex) => {
          if (!artificialSet.has(columnIndex)) {
            return null;
          }

          const rhsValue = tableau[rowIndex]?.[tableau[rowIndex].length - 1] ?? new Fraction(0);
          return isPositive(rhsValue) ? columnLabels[columnIndex] : null;
        })
        .filter((label): label is string => Boolean(label));
      const affectedConstraintLabels = basisCols
        .map((columnIndex, rowIndex) => {
          if (!artificialSet.has(columnIndex)) {
            return null;
          }

          const rhsValue = tableau[rowIndex]?.[tableau[rowIndex].length - 1] ?? new Fraction(0);
          if (!isPositive(rhsValue)) {
            return null;
          }

          const originalConstraintIndex = rowOrigins[rowIndex];
          return model.constraintLabels[originalConstraintIndex] ?? null;
        })
        .filter((label): label is string => Boolean(label));
      const analysisReport = buildInfeasibleAnalysisReport(
        [
          '第一阶段人工目标值未归零',
          blockingArtificialVariables.length > 0
            ? '至少一条人工变量仍被迫保留在可行基中'
            : '当前模型未能构造可行基',
          ...(blockingArtificialVariables.length > 0
            ? [`涉及人工变量：${blockingArtificialVariables.join(', ')}`]
            : []),
          ...(affectedConstraintLabels.length > 0
            ? [`疑似冲突约束：${affectedConstraintLabels.join(', ')}`]
            : []),
        ],
        blockingArtificialVariables,
        phaseOneObjective,
      );
      history.push(
        createSnapshot(
          tableau,
          basisCols,
          columnLabels,
          phaseOneCoefficients,
          1,
          'INFEASIBLE',
          nextStep(),
          '第一阶段人工目标值未归零，模型不可行。',
        ),
      );
      return {
        status: 'INFEASIBLE',
        modelName: model.name,
        objectiveSense: model.objectiveSense,
        solveInfo: buildSolveInfo(
          model,
          history,
          basisCols,
          columnLabels,
          tableau,
          normalized.artificialCols.length,
        ),
        variableNames: model.variableNames,
        constraintLabels: model.constraintLabels,
        analysisReport,
        history,
        logs,
      };
    }

    const artificialSet = new Set(normalized.artificialCols);
    const redundantRows: number[] = [];

    for (let rowIndex = 0; rowIndex < basisCols.length; rowIndex += 1) {
      if (!artificialSet.has(basisCols[rowIndex])) {
        continue;
      }

      const replacementColumn = columnLabels.findIndex(
        (_, columnIndex) => !artificialSet.has(columnIndex) && !isZero(tableau[rowIndex][columnIndex]),
      );

      if (replacementColumn >= 0) {
        const leavingColumn = basisCols[rowIndex];
        pivotTableau(tableau, basisCols, rowIndex, replacementColumn);
        history.push(
          createSnapshot(
            tableau,
            basisCols,
            columnLabels,
            phaseOneCoefficients,
            1,
            'RUNNING',
            nextStep(),
            `为移除 ${columnLabels[leavingColumn]}，将 ${columnLabels[replacementColumn]} 换入基。`,
            replacementColumn,
            leavingColumn,
            rowIndex,
            replacementColumn,
          ),
        );
      } else if (isZero(tableau[rowIndex][tableau[rowIndex].length - 1])) {
        redundantRows.push(rowIndex);
      }
    }

    removeRows(tableau, basisCols, redundantRows);
    removeMatrixRows(structuralRows, redundantRows);
    redundantRows
      .sort((left, right) => right - left)
      .forEach((rowIndex) => {
        rowOrigins.splice(rowIndex, 1);
      });
    removeColumns(tableau, basisCols, columnLabels, normalized.artificialCols);
    removeMatrixColumns(structuralRows, normalized.artificialCols);
  }

  const phaseTwoCoefficients = columnLabels.map(
    (label) => phaseTwoCoefficientByLabel.get(label) ?? new Fraction(0),
  );

  if (hasPhaseOne) {
    const constraintRows = tableau.slice(0, Math.max(0, tableau.length - 1));
    tableau[tableau.length - 1] = buildObjectiveRow(
      phaseTwoCoefficients,
      basisCols,
      constraintRows,
    );
  } else {
    tableau.push(buildObjectiveRow(phaseTwoCoefficients, basisCols, tableau));
  }

  const phaseTwoResult = runSimplex(
    tableau,
    basisCols,
    columnLabels,
    phaseTwoCoefficients,
    2,
    context,
    normalized.artificialCols.length > 0
      ? '第二阶段初始单纯形表。'
      : '初始单纯形表。',
  );

  if (phaseTwoResult.status === 'UNBOUNDED') {
    const finalSnapshot = history.at(-1);
    const suspectVariable =
      finalSnapshot && finalSnapshot.enteringVar >= 0
        ? columnLabels[finalSnapshot.enteringVar]
        : undefined;
    const affectedConstraintLabels = rowOrigins
      .map((originalConstraintIndex, rowIndex) => {
        const thetaValue = finalSnapshot?.thetaValues[rowIndex] ?? null;
        return thetaValue === null ? model.constraintLabels[originalConstraintIndex] : null;
      })
      .filter((label): label is string => Boolean(label));
    const analysisReport = buildUnboundedAnalysisReport(
      [
        '没有正的检验比，当前入基列无法确定离基行',
        suspectVariable
          ? `${suspectVariable} 对应列可持续改进目标值，但不会触发任何离基变量。`
          : '当前入基列可持续改进目标值，但不会触发任何离基变量。',
        ...(affectedConstraintLabels.length > 0
          ? [`受影响约束：${affectedConstraintLabels.join(', ')}`]
          : []),
      ],
      suspectVariable,
      affectedConstraintLabels,
    );
    return {
      status: 'UNBOUNDED',
      modelName: model.name,
      objectiveSense: model.objectiveSense,
      solveInfo: buildSolveInfo(
        model,
        history,
        basisCols,
        columnLabels,
        tableau,
        normalized.artificialCols.length,
      ),
      variableNames: model.variableNames,
      constraintLabels: model.constraintLabels,
      analysisReport,
      history,
      logs,
    };
  }

  const objectiveValue = tableau[tableau.length - 1][tableau[tableau.length - 1].length - 1];
  const reducedCosts = extractReducedCosts(
    tableau[tableau.length - 1],
    columnLabels,
    model.variableNames,
    normalized.objectiveMultiplier,
  );
  const shadowPrices = extractShadowPrices(
    model,
    structuralRows,
    basisCols,
    rowOrigins,
    phaseTwoCoefficients,
    normalized.objectiveMultiplier,
    normalized.rowMultipliers,
  );
  const adjustedObjectiveValue =
    normalized.objectiveMultiplier === 1 ? objectiveValue : objectiveValue.neg();
  const { solution, slackValues } = extractSolution(
    tableau,
    basisCols,
    columnLabels,
    model.variableNames,
  );
  const constraintSummaries = buildConstraintSummaries(model, solution, shadowPrices);
  const solveInfo = buildSolveInfo(
    model,
    history,
    basisCols,
    columnLabels,
    tableau,
    normalized.artificialCols.length,
  );
  const finalBasisLabels = basisCols.map((columnIndex) => columnLabels[columnIndex]);
  const analysisReport = buildOptimalAnalysisReport({
    model,
    finalBasisLabels,
    basisColumnIndices: basisCols,
    columnLabels,
    objectiveRowValues: tableau[tableau.length - 1].slice(0, -1),
    rhsValues: tableau.slice(0, -1).map((row) => cloneFraction(row[row.length - 1])),
    structuralRows,
    objectiveMultiplier: normalized.objectiveMultiplier,
    rowOrigins,
    rowMultipliers: normalized.rowMultipliers,
    solution,
    reducedCosts,
    shadowPrices,
    constraintSummaries,
  });

  return {
    status: 'OPTIMAL',
    modelName: model.name,
    objectiveSense: model.objectiveSense,
    solveInfo,
    variableNames: model.variableNames,
    constraintLabels: model.constraintLabels,
    objectiveValue: adjustedObjectiveValue,
    solution,
    reducedCosts,
    shadowPrices,
    slackValues,
    constraintSummaries,
    analysisReport,
    history,
    logs,
  };
}
