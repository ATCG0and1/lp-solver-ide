import Fraction from 'fraction.js';
import type { InternalLPModel } from '../model/types';
import type { NormalizedLpModel } from './solverTypes';

function flipConstraint(relation: InternalLPModel['constraintTypes'][number]) {
  if (relation === '<=') {
    return '>=' as const;
  }

  if (relation === '>=') {
    return '<=' as const;
  }

  return '=' as const;
}

export function normalizeLpModel(model: InternalLPModel): NormalizedLpModel {
  const objectiveMultiplier = model.objectiveSense === 'max' ? 1 : -1;
  const columnLabels = [...model.variableNames];
  const objectiveCoefficients = model.c.map((coefficient) =>
    objectiveMultiplier === 1 ? new Fraction(coefficient) : new Fraction(coefficient).neg(),
  );
  const constraintRows: Fraction[][] = [];
  const basisCols: number[] = [];
  const artificialCols: number[] = [];
  const rowMultipliers: Array<1 | -1> = [];

  const appendColumn = (label: string) => {
    columnLabels.push(label);
    objectiveCoefficients.push(new Fraction(0));
    constraintRows.forEach((row) => row.splice(row.length - 1, 0, new Fraction(0)));
    return columnLabels.length - 1;
  };

  for (let index = 0; index < model.A.length; index += 1) {
    let relation = model.constraintTypes[index];
    let rightHandSide = new Fraction(model.b[index]);
    const row = model.A[index].map((coefficient) => new Fraction(coefficient));
    let rowMultiplier: 1 | -1 = 1;

    while (row.length < columnLabels.length) {
      row.push(new Fraction(0));
    }

    if (rightHandSide.compare(0) < 0) {
      relation = flipConstraint(relation);
      rightHandSide = rightHandSide.neg();
      rowMultiplier = -1;
      for (let columnIndex = 0; columnIndex < row.length; columnIndex += 1) {
        row[columnIndex] = row[columnIndex].neg();
      }
    }

    let basicColumn = -1;

    if (relation === '<=') {
      const slackColumn = appendColumn(`s${index + 1}`);
      while (row.length < columnLabels.length) {
        row.push(new Fraction(0));
      }
      row[slackColumn] = new Fraction(1);
      basicColumn = slackColumn;
    } else if (relation === '>=') {
      const surplusColumn = appendColumn(`e${index + 1}`);
      while (row.length < columnLabels.length) {
        row.push(new Fraction(0));
      }
      row[surplusColumn] = new Fraction(-1);

      const artificialColumn = appendColumn(`a${index + 1}`);
      while (row.length < columnLabels.length) {
        row.push(new Fraction(0));
      }
      row[artificialColumn] = new Fraction(1);
      artificialCols.push(artificialColumn);
      basicColumn = artificialColumn;
    } else {
      const artificialColumn = appendColumn(`a${index + 1}`);
      while (row.length < columnLabels.length) {
        row.push(new Fraction(0));
      }
      row[artificialColumn] = new Fraction(1);
      artificialCols.push(artificialColumn);
      basicColumn = artificialColumn;
    }

    while (row.length < columnLabels.length) {
      row.push(new Fraction(0));
    }

    row.push(rightHandSide);
    constraintRows.push(row);
    basisCols.push(basicColumn);
    rowMultipliers.push(rowMultiplier);
  }

  const structuralRows = constraintRows.map((row) =>
    row.slice(0, -1).map((value) => new Fraction(value)),
  );

  return {
    model,
    originalVariableCount: model.variableNames.length,
    objectiveMultiplier,
    objectiveCoefficients,
    columnLabels,
    constraintRows,
    structuralRows,
    basisCols,
    artificialCols,
    rowMultipliers,
  };
}
