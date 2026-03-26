import Fraction from 'fraction.js';
import type { InternalLPModel, SolverResult, TableauSnapshot } from '../model/types';
import { normalizeLpModel } from './normalizeLpModel';

function cloneFraction(value: Fraction) {
  return new Fraction(value);
}

function cloneTableau(tableau: Fraction[][]) {
  return tableau.map((row) => row.map(cloneFraction));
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

function createSnapshot(
  tableau: Fraction[][],
  basisCols: number[],
  columnLabels: string[],
  phase: 1 | 2,
  status: TableauSnapshot['status'],
  step: number,
  description: string,
  enteringVar = -1,
  leavingVar = -1,
  pivotRow = -1,
  pivotCol = -1,
): TableauSnapshot {
  const rowLabels = [
    ...basisCols.map((columnIndex) => columnLabels[columnIndex] ?? `row-${columnIndex}`),
    phase === 1 ? 'Phase I' : 'Objective',
  ];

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
    columnLabels: [...columnLabels, 'RHS'],
    rowLabels,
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

interface SimplexContext {
  history: TableauSnapshot[];
  logs: string[];
  nextStep: () => number;
}

function runSimplex(
  tableau: Fraction[][],
  basisCols: number[],
  columnLabels: string[],
  phase: 1 | 2,
  context: SimplexContext,
  description: string,
) {
  context.history.push(
    createSnapshot(
      tableau,
      basisCols,
      columnLabels,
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
          phase,
          'OPTIMAL',
          context.nextStep(),
          phase === 1 ? 'Phase I objective satisfied.' : 'Optimal tableau reached.',
        ),
      );
      return { status: 'OPTIMAL' as const, tableau, basisCols, columnLabels };
    }

    const pivotRow = choosePivotRow(tableau, enteringColumn);
    if (pivotRow === -1) {
      context.history.push(
        createSnapshot(
          tableau,
          basisCols,
          columnLabels,
          phase,
          'UNBOUNDED',
          context.nextStep(),
          `${columnLabels[enteringColumn]} can increase without bound.`,
          enteringColumn,
          -1,
          -1,
          enteringColumn,
        ),
      );
      return { status: 'UNBOUNDED' as const, tableau, basisCols, columnLabels };
    }

    const leavingColumn = basisCols[pivotRow];
    context.logs.push(
      `Phase ${phase}: ${columnLabels[enteringColumn]} enters, ${columnLabels[leavingColumn]} leaves.`,
    );

    pivotTableau(tableau, basisCols, pivotRow, enteringColumn);
    context.history.push(
      createSnapshot(
        tableau,
        basisCols,
        columnLabels,
        phase,
        'RUNNING',
        context.nextStep(),
        `Pivot ${columnLabels[enteringColumn]} enters, ${columnLabels[leavingColumn]} leaves.`,
        enteringColumn,
        leavingColumn,
        pivotRow,
        enteringColumn,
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
      1,
      context,
      'Initial Phase I tableau.',
    );

    if (phaseOneResult.status !== 'OPTIMAL') {
      return {
        status: 'SOLVER_ERROR',
        history,
        logs,
      };
    }

    const phaseOneObjective = tableau[tableau.length - 1][tableau[tableau.length - 1].length - 1];
    if (isNegative(phaseOneObjective)) {
      history.push(
        createSnapshot(
          tableau,
          basisCols,
          columnLabels,
          1,
          'INFEASIBLE',
          nextStep(),
          'Phase I ended with a positive artificial objective, so the model is infeasible.',
        ),
      );
      return {
        status: 'INFEASIBLE',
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
            1,
            'RUNNING',
            nextStep(),
            `Pivot ${columnLabels[replacementColumn]} enters to remove ${columnLabels[leavingColumn]}.`,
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
    removeColumns(tableau, basisCols, columnLabels, normalized.artificialCols);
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
    2,
    context,
    normalized.artificialCols.length > 0
      ? 'Initial Phase II tableau.'
      : 'Initial simplex tableau.',
  );

  if (phaseTwoResult.status === 'UNBOUNDED') {
    return {
      status: 'UNBOUNDED',
      history,
      logs,
    };
  }

  const objectiveValue = tableau[tableau.length - 1][tableau[tableau.length - 1].length - 1];
  const adjustedObjectiveValue =
    normalized.objectiveMultiplier === 1 ? objectiveValue : objectiveValue.neg();
  const { solution, slackValues } = extractSolution(
    tableau,
    basisCols,
    columnLabels,
    model.variableNames,
  );

  return {
    status: 'OPTIMAL',
    objectiveValue: adjustedObjectiveValue,
    solution,
    slackValues,
    history,
    logs,
  };
}
