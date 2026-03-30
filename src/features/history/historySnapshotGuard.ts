import type { TableauSnapshot } from '../../domain/model/types';

export interface HistoryEntry {
  historyIndex: number;
  snapshot: TableauSnapshot;
}

function isObjectLike(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isIndexInRange(index: number, length: number) {
  return Number.isInteger(index) && index >= 0 && index < length;
}

function isOptionalIndexInRange(index: number, length: number) {
  return index < 0 || isIndexInRange(index, length);
}

export function getPresentHistoryEntries(
  history: Array<TableauSnapshot | undefined | null>,
): HistoryEntry[] {
  return history.flatMap((snapshot, historyIndex) =>
    isObjectLike(snapshot) ? [{ historyIndex, snapshot: snapshot as TableauSnapshot }] : [],
  );
}

export function hasRenderableHistorySnapshot(
  snapshot: TableauSnapshot | undefined | null,
): snapshot is TableauSnapshot {
  if (!isObjectLike(snapshot)) {
    return false;
  }

  const {
    tableau,
    basisCols,
    columnLabels,
    rowLabels,
    objectiveCoefficients,
    basisCostValues,
    rhsValues,
    sigmaValues,
    thetaValues,
    enteringVar,
    leavingVar,
    pivotRow,
    pivotCol,
  } = snapshot;

  if (
    !Array.isArray(tableau) ||
    tableau.length === 0 ||
    !tableau.every((row) => Array.isArray(row) && row.length > 0) ||
    !Array.isArray(basisCols) ||
    !Array.isArray(columnLabels) ||
    !Array.isArray(rowLabels) ||
    !Array.isArray(objectiveCoefficients) ||
    !Array.isArray(basisCostValues) ||
    !Array.isArray(rhsValues) ||
    !Array.isArray(sigmaValues) ||
    !Array.isArray(thetaValues)
  ) {
    return false;
  }

  const bodyRowCount = Math.max(0, tableau.length - 1);
  if (
    rowLabels.length < bodyRowCount ||
    basisCostValues.length < bodyRowCount ||
    rhsValues.length < bodyRowCount ||
    thetaValues.length < bodyRowCount ||
    objectiveCoefficients.length !== columnLabels.length ||
    sigmaValues.length !== columnLabels.length
  ) {
    return false;
  }

  return (
    basisCols.every((basisCol) => isIndexInRange(basisCol, columnLabels.length)) &&
    isOptionalIndexInRange(enteringVar, columnLabels.length) &&
    isOptionalIndexInRange(leavingVar, columnLabels.length) &&
    isOptionalIndexInRange(pivotCol, columnLabels.length) &&
    isOptionalIndexInRange(pivotRow, bodyRowCount)
  );
}
