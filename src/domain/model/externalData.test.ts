import { describe, expect, it } from 'vitest';
import {
  buildExternalDataPlaceholderValues,
  describeResolvedExternalDataShape,
  validateResolvedExternalDataValue,
  type ExternalDataRequest,
} from './externalData';

describe('external data contracts', () => {
  const scalarRequest: ExternalDataRequest = {
    target: 'CAP',
    source: {
      kind: 'excel',
      path: 'data/cap.xlsx',
      locator: 'Sheet1!B2',
    },
    shape: {
      kind: 'scalar',
    },
  };

  const vectorRequest: ExternalDataRequest = {
    target: 'SUPPLY',
    source: {
      kind: 'excel',
      path: 'data/transport.xlsx',
      locator: 'Supply!B2:B3',
    },
    shape: {
      kind: 'vector',
      setName: 'WH',
      length: 2,
    },
  };

  const matrixRequest: ExternalDataRequest = {
    target: 'COST',
    source: {
      kind: 'sqlite',
      path: 'data/transport.db',
      locator: 'SELECT cost FROM costs ORDER BY i, j',
    },
    shape: {
      kind: 'matrix',
      rowSetName: 'WH',
      rowCount: 2,
      columnSetName: 'ST',
      columnCount: 2,
    },
  };

  it('builds placeholder values matching scalar, vector, and matrix target shapes', () => {
    expect(buildExternalDataPlaceholderValues(scalarRequest.shape)).toEqual(['0']);
    expect(buildExternalDataPlaceholderValues(vectorRequest.shape)).toEqual(['0', '0']);
    expect(buildExternalDataPlaceholderValues(matrixRequest.shape)).toEqual(['0', '0', '0', '0']);
  });

  it('describes resolved value shapes for future hydration diagnostics', () => {
    expect(describeResolvedExternalDataShape({ kind: 'scalar', value: '8' })).toBe('scalar');
    expect(describeResolvedExternalDataShape({ kind: 'vector', values: ['1', '2'] })).toBe(
      'vector(2)',
    );
    expect(
      describeResolvedExternalDataShape({
        kind: 'matrix',
        values: [
          ['1', '2'],
          ['3', '4'],
        ],
      }),
    ).toBe('matrix(2x2)');
  });

  it('reports shape mismatch diagnostics for scalar/vector/matrix requests', () => {
    expect(
      validateResolvedExternalDataValue(vectorRequest, { kind: 'scalar', value: '8' }),
    ).toBe('外部数据 "SUPPLY" 需要 vector(2)，但收到 scalar。');

    expect(
      validateResolvedExternalDataValue(matrixRequest, { kind: 'vector', values: ['1', '2', '3'] }),
    ).toBe('外部数据 "COST" 需要 matrix(2x2)，但收到 vector(3)。');

    expect(
      validateResolvedExternalDataValue(matrixRequest, {
        kind: 'matrix',
        values: [['1', '2', '3']],
      }),
    ).toBe('外部数据 "COST" 需要 matrix(2x2)，但收到 matrix(1x3)。');
  });

  it('accepts matching resolved values with no diagnostic', () => {
    expect(validateResolvedExternalDataValue(scalarRequest, { kind: 'scalar', value: '8' })).toBeNull();
    expect(
      validateResolvedExternalDataValue(vectorRequest, { kind: 'vector', values: ['20', '30'] }),
    ).toBeNull();
    expect(
      validateResolvedExternalDataValue(matrixRequest, {
        kind: 'matrix',
        values: [
          ['2', '3'],
          ['4', '1'],
        ],
      }),
    ).toBeNull();
  });
});
