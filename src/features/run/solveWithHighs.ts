import Fraction from 'fraction.js';

import type { NativeSolveModel } from '../../domain/model/nativeModel';
import type { ConstraintSummary, SolverResult, SolverStatus } from '../../domain/model/types';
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
  const solution = toFractionMap(response.variableValues);
  const reducedCosts = toFractionMap(response.reducedCosts);
  const shadowPrices = toFractionMap(response.rowDuals);
  const slackValues = buildSlackValues(nativeModel, response.rowValues);
  const constraintSummaries = buildConstraintSummaries(nativeModel, response.rowValues, response.rowDuals);
  const logs = response.logs.length > 0 ? [...response.logs] : [`HiGHS 返回状态：${response.status}`];

  if (response.status === 'UNBOUNDED_OR_INFEASIBLE') {
    logs.push('HiGHS 返回 UnboundedOrInfeasible；当前前端暂以求解错误展示，请进一步检查模型可行性。');
  }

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
    solution,
    reducedCosts,
    shadowPrices,
    slackValues,
    constraintSummaries,
    history: [],
    logs,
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

function buildSlackValues(nativeModel: NativeSolveModel, rowValues: NativeNamedValue[]) {
  if (nativeModel.constraints.length === 0) {
    return undefined;
  }

  return Object.fromEntries(
    nativeModel.constraints.map((constraint) => [
      constraint.label,
      computeSlackOrSurplus(constraint.relation, new Fraction(findNamedValue(rowValues, constraint.label) ?? 0), new Fraction(constraint.rhs)),
    ]),
  );
}

function buildConstraintSummaries(
  nativeModel: NativeSolveModel,
  rowValues: NativeNamedValue[],
  rowDuals: NativeNamedValue[],
): ConstraintSummary[] | undefined {
  if (nativeModel.constraints.length === 0) {
    return undefined;
  }

  return nativeModel.constraints.map((constraint) => {
    const activity = new Fraction(findNamedValue(rowValues, constraint.label) ?? 0);
    const shadowPrice = new Fraction(findNamedValue(rowDuals, constraint.label) ?? 0);
    const slackOrSurplus = computeSlackOrSurplus(
      constraint.relation,
      activity,
      new Fraction(constraint.rhs),
    );

    return {
      label: constraint.label,
      relation: constraint.relation,
      activityValue: slackOrSurplus,
      shadowPrice,
      status: getConstraintStatus(constraint.relation, slackOrSurplus),
    };
  });
}

function computeSlackOrSurplus(relation: '<=' | '>=' | '=', activity: Fraction, rhs: Fraction) {
  if (relation === '<=') {
    return rhs.sub(activity);
  }

  if (relation === '>=') {
    return activity.sub(rhs);
  }

  return new Fraction(0);
}

function getConstraintStatus(relation: '<=' | '>=' | '=', slackOrSurplus: Fraction) {
  if (slackOrSurplus.compare(0) === 0) {
    return 'binding' as const;
  }

  return relation === '>=' ? ('surplus' as const) : ('slack' as const);
}

function findNamedValue(values: NativeNamedValue[], name: string) {
  return values.find((entry) => entry.name === name)?.value;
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
