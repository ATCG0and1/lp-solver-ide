import Fraction from 'fraction.js';

import type { NativeSolveModel } from '../../domain/model/nativeModel';
import type { SolverResult, SolverStatus } from '../../domain/model/types';
import { invokeTauri } from '../../infrastructure/tauri/invokeTauri';

interface NativeNamedValue {
  name: string;
  value: number;
}

interface NativeSolveResponse {
  status: string;
  objectiveValue?: number | null;
  variableValues: NativeNamedValue[];
  reducedCosts: NativeNamedValue[];
  rowValues: NativeNamedValue[];
  rowDuals: NativeNamedValue[];
  logs: string[];
  solverName: string;
}

export async function solveWithHighs(nativeModel: NativeSolveModel): Promise<SolverResult> {
  const response = await invokeTauri<NativeSolveResponse>('solve_with_highs', {
    request: {
      model: nativeModel,
      wantDuals: true,
    },
  });

  return {
    status: normalizeStatus(response.status),
    modelName: nativeModel.name,
    objectiveSense: nativeModel.objectiveSense,
    solveInfo: {
      solverName: response.solverName || 'HiGHS',
      methodName: 'Native LP/MIP solve',
      usedPhaseOne: false,
      phaseCount: 0,
      iterationCount: 0,
      tableauCount: 0,
      decisionVariableCount: nativeModel.variables.length,
      constraintCount: nativeModel.constraints.length,
      expandedVariableCount: nativeModel.variables.length,
      slackOrSurplusCount: nativeModel.constraints.filter((constraint) => constraint.relation !== '=')
        .length,
      artificialVariableCount: 0,
      matrixNonZeroCount: nativeModel.constraints.reduce(
        (count, constraint) => count + constraint.coefficients.length,
        0,
      ),
      basisCount: 0,
      tableauRowCount: 0,
      tableauColumnCount: 0,
    },
    variableNames: nativeModel.variables.map((variable) => variable.name),
    constraintLabels: nativeModel.constraints.map((constraint) => constraint.label),
    objectiveValue:
      typeof response.objectiveValue === 'number' ? new Fraction(response.objectiveValue) : undefined,
    solution: toFractionMap(response.variableValues),
    history: [],
    logs: response.logs.length > 0 ? response.logs : [`HiGHS 返回状态：${response.status}`],
  };
}

function toFractionMap(values: NativeNamedValue[]) {
  if (values.length === 0) {
    return undefined;
  }

  return Object.fromEntries(
    values.map((entry) => [entry.name, new Fraction(entry.value)]),
  );
}

function normalizeStatus(status: string): Exclude<SolverStatus, 'IDLE' | 'RUNNING' | 'PARSE_ERROR'> {
  switch (status) {
    case 'OPTIMAL':
    case 'INFEASIBLE':
    case 'UNBOUNDED':
      return status;
    default:
      return 'SOLVER_ERROR';
  }
}
