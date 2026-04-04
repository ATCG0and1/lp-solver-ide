import type Fraction from 'fraction.js';
import type { ConstraintRelation, InternalLPModel } from './types';

export type NativeVariableKind = 'continuous' | 'integer' | 'binary';

export interface NativeVariableSpec {
  name: string;
  kind: NativeVariableKind;
  lowerBound: string | null;
  upperBound: string | null;
}

export type NativeVariableDomainSpec = Omit<NativeVariableSpec, 'name'>;

export interface NativeConstraintCoefficient {
  column: number;
  value: string;
}

export interface NativeConstraintSpec {
  label: string;
  relation: ConstraintRelation;
  rhs: string;
  coefficients: NativeConstraintCoefficient[];
}

export interface NativeSolveModel {
  name?: string;
  objectiveSense: 'max' | 'min';
  objective: string[];
  variables: NativeVariableSpec[];
  constraints: NativeConstraintSpec[];
}

export interface SolverCompatibility {
  builtinSimplex: boolean;
  highs: boolean;
  reason?: string;
}

export function buildNativeModelFromInternalModel(
  model: InternalLPModel,
  variableDomains?: ReadonlyMap<string, NativeVariableDomainSpec>,
): NativeSolveModel {
  return {
    name: model.name,
    objectiveSense: model.objectiveSense,
    objective: model.c.map(fractionToString),
    variables: model.variableNames.map((name) => {
      const domain = variableDomains?.get(name);
      return {
        name,
        kind: domain?.kind ?? 'continuous',
        lowerBound: domain ? domain.lowerBound : '0',
        upperBound: domain ? domain.upperBound : null,
      };
    }),
    constraints: model.constraintLabels.map((label, rowIndex) => ({
      label,
      relation: model.constraintTypes[rowIndex],
      rhs: fractionToString(model.b[rowIndex]),
      coefficients: model.A[rowIndex]
        ?.map((value, column) => ({ column, value }))
        .filter((entry) => entry.value.compare(0) !== 0)
        .map((entry) => ({
          column: entry.column,
          value: fractionToString(entry.value),
        })) ?? [],
    })),
  };
}

function fractionToString(value: Fraction) {
  return value.toFraction(true);
}
