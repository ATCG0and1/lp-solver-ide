import { beforeEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SolverResult, TableauSnapshot } from '../../domain/model/types';
import { useRunStore } from '../../stores/runStore';
import { StepInspector } from './StepInspector';
import { getTableauSigmaToneClass, TableauView } from './TableauView';

function createMalformedHistoryResult(): SolverResult {
  return {
    status: 'OPTIMAL',
    history: new Array<TableauSnapshot>(1),
    logs: ['history malformed'],
  };
}

function createIncompleteSnapshotResult(): SolverResult {
  return {
    status: 'OPTIMAL',
    history: [
      {
        step: 0,
        phase: 2,
        status: 'RUNNING',
        tableau: [
          [1, 2, 6],
          [0, 0, 0],
        ] as unknown as TableauSnapshot['tableau'],
        basisCols: [4],
        enteringVar: 3,
        leavingVar: 4,
        pivotRow: 0,
        pivotCol: 3,
        columnLabels: ['X1', 's1'],
        rowLabels: [],
        objectiveCoefficients: [1, 0] as unknown as TableauSnapshot['objectiveCoefficients'],
        basisCostValues: [0] as unknown as TableauSnapshot['basisCostValues'],
        rhsValues: [6] as unknown as TableauSnapshot['rhsValues'],
        sigmaValues: [0, 0] as unknown as TableauSnapshot['sigmaValues'],
        thetaValues: [6] as unknown as TableauSnapshot['thetaValues'],
        objectiveValue: 0 as unknown as TableauSnapshot['objectiveValue'],
        objectiveRowLabel: 'σj',
        description: 'history incomplete',
      },
    ],
    logs: ['history incomplete'],
  };
}

describe('history view resilience', () => {
  beforeEach(() => {
    useRunStore.setState({
      result: null,
      currentStep: 0,
    });
  });

  it('renders an empty tableau state when selected snapshot is missing', () => {
    useRunStore.setState({
      result: createMalformedHistoryResult(),
      currentStep: 0,
    });

    const render = () => renderToStaticMarkup(<TableauView />);

    expect(render).not.toThrow();
    expect(render()).toContain('暂无单纯形表');
  });

  it('renders an empty step inspector state when selected snapshot is missing', () => {
    useRunStore.setState({
      result: createMalformedHistoryResult(),
      currentStep: 0,
    });

    const render = () => renderToStaticMarkup(<StepInspector />);

    expect(render).not.toThrow();
    expect(render()).toContain('暂无步骤详情');
  });

  it('renders an empty tableau state when selected snapshot is incomplete', () => {
    useRunStore.setState({
      result: createIncompleteSnapshotResult(),
      currentStep: 0,
    });

    const render = () => renderToStaticMarkup(<TableauView />);

    expect(render).not.toThrow();
    expect(render()).toContain('暂无单纯形表');
  });

  it('renders an empty step inspector state when selected snapshot is incomplete', () => {
    useRunStore.setState({
      result: createIncompleteSnapshotResult(),
      currentStep: 0,
    });

    const render = () => renderToStaticMarkup(<StepInspector />);

    expect(render).not.toThrow();
    expect(render()).toContain('暂无步骤详情');
  });

  it('maps sigma tones into semantic tableau classes', () => {
    expect(getTableauSigmaToneClass(2)).toBe('tableau-value-positive');
    expect(getTableauSigmaToneClass(-1)).toBe('tableau-value-negative');
    expect(getTableauSigmaToneClass(0)).toBe('tableau-value-neutral');
  });
});
