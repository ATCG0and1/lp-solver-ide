export type ExternalDataSource =
  | {
      kind: 'excel';
      path: string;
      locator: string;
    }
  | {
      kind: 'sqlite';
      path: string;
      locator: string;
    };

export type ExternalDataTargetShape =
  | {
      kind: 'scalar';
    }
  | {
      kind: 'vector';
      setName: string;
      length: number;
    }
  | {
      kind: 'matrix';
      rowSetName: string;
      rowCount: number;
      columnSetName: string;
      columnCount: number;
    };

export interface ExternalDataRequest {
  target: string;
  source: ExternalDataSource;
  shape: ExternalDataTargetShape;
}

export type ResolvedExternalDataValue =
  | {
      kind: 'scalar';
      value: string;
    }
  | {
      kind: 'vector';
      values: string[];
    }
  | {
      kind: 'matrix';
      values: string[][];
    };

export function buildExternalDataPlaceholderValues(shape: ExternalDataTargetShape) {
  if (shape.kind === 'scalar') {
    return ['0'];
  }

  if (shape.kind === 'vector') {
    return Array.from({ length: shape.length }, () => '0');
  }

  return Array.from({ length: shape.rowCount * shape.columnCount }, () => '0');
}

export function describeResolvedExternalDataShape(value: ResolvedExternalDataValue) {
  if (value.kind === 'scalar') {
    return 'scalar';
  }

  if (value.kind === 'vector') {
    return `vector(${value.values.length})`;
  }

  const rowCount = value.values.length;
  const columnCount = rowCount > 0 ? value.values[0]?.length ?? 0 : 0;
  return `matrix(${rowCount}x${columnCount})`;
}

export function validateResolvedExternalDataValue(
  request: ExternalDataRequest,
  value: ResolvedExternalDataValue,
) {
  if (request.shape.kind === 'scalar') {
    return value.kind === 'scalar'
      ? null
      : `外部数据 "${request.target}" 需要 scalar，但收到 ${describeResolvedExternalDataShape(value)}。`;
  }

  if (request.shape.kind === 'vector') {
    if (value.kind !== 'vector') {
      return `外部数据 "${request.target}" 需要 vector(${request.shape.length})，但收到 ${describeResolvedExternalDataShape(value)}。`;
    }

    return value.values.length === request.shape.length
      ? null
      : `外部数据 "${request.target}" 需要 vector(${request.shape.length})，但收到 vector(${value.values.length})。`;
  }

  if (value.kind !== 'matrix') {
    return `外部数据 "${request.target}" 需要 matrix(${request.shape.rowCount}x${request.shape.columnCount})，但收到 ${describeResolvedExternalDataShape(value)}。`;
  }

  const rowCount = value.values.length;
  const columnCount = rowCount > 0 ? value.values[0]?.length ?? 0 : 0;
  return rowCount === request.shape.rowCount && columnCount === request.shape.columnCount
    ? null
    : `外部数据 "${request.target}" 需要 matrix(${request.shape.rowCount}x${request.shape.columnCount})，但收到 matrix(${rowCount}x${columnCount})。`;
}
