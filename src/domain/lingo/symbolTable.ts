import type { NativeVariableDomainSpec } from '../model/nativeModel';
import type { ExternalDataRequest } from '../model/externalData';
import type {
  DataAssignment,
  PrimitiveSetDefinition,
  ProductSetDefinition,
  Program,
  SetDefinition,
} from './ast';
import type { SourceSpan } from './tokenTypes';

export interface PrimitiveSetSymbol {
  kind: 'primitive';
  name: string;
  members: string[];
  attributes: string[];
  declaration: PrimitiveSetDefinition;
}

export interface ProductSetSymbol {
  kind: 'product';
  name: string;
  parentSets: string[];
  attributes: string[];
  declaration: ProductSetDefinition;
}

export type SetSymbol = PrimitiveSetSymbol | ProductSetSymbol;

export interface DataSymbol {
  target: string;
  values: string[];
  declaration: DataAssignment;
}

export interface DecisionVariableSymbol {
  name: string;
  span: SourceSpan;
}

export interface SymbolTable {
  program: Program;
  sets: Map<string, SetSymbol>;
  attributeToSet: Map<string, string>;
  dataAssignments: Map<string, DataSymbol>;
  scalarParameters: Set<string>;
  scalarDecisionVariables: Map<string, DecisionVariableSymbol>;
  indexedDecisionTargets: Map<string, DecisionVariableSymbol>;
  variableDomains: Map<string, NativeVariableDomainSpec>;
  externalDataRequests: ExternalDataRequest[];
}

export function buildSetSymbol(definition: SetDefinition): SetSymbol {
  if (definition.type === 'PrimitiveSetDefinition') {
    return {
      kind: 'primitive',
      name: definition.name,
      members: definition.members,
      attributes: definition.attributes,
      declaration: definition,
    };
  }

  return {
    kind: 'product',
    name: definition.name,
    parentSets: definition.parentSets,
    attributes: definition.attributes,
    declaration: definition,
  };
}

export function getDimensionSetNames(setSymbol: SetSymbol) {
  return setSymbol.kind === 'primitive' ? [setSymbol.name] : setSymbol.parentSets;
}

export function getSetArity(setSymbol: SetSymbol) {
  return getDimensionSetNames(setSymbol).length;
}

export function expandSetTuples(
  setSymbol: SetSymbol,
  sets: ReadonlyMap<string, SetSymbol>,
): string[][] {
  if (setSymbol.kind === 'primitive') {
    return setSymbol.members.map((member) => [member]);
  }

  const dimensionMembers = setSymbol.parentSets.map((parentSetName) => {
    const parentSet = sets.get(parentSetName);
    if (!parentSet || parentSet.kind !== 'primitive') {
      throw new Error(`乘积集合 "${setSymbol.name}" 依赖未声明的一维集合 "${parentSetName}"。`);
    }

    return parentSet.members;
  });

  return cartesianProduct(dimensionMembers);
}

export function formatTupleVariableName(target: string, tuple: string[]) {
  return `${target}(${tuple.join(',')})`;
}

export function getTupleLinearIndex(
  tuple: string[],
  setSymbol: SetSymbol,
  sets: ReadonlyMap<string, SetSymbol>,
) {
  const dimensionSetNames = getDimensionSetNames(setSymbol);
  if (tuple.length !== dimensionSetNames.length) {
    throw new Error(`属性 "${setSymbol.name}" 的索引维度不匹配。`);
  }

  let index = 0;
  for (let dimension = 0; dimension < dimensionSetNames.length; dimension += 1) {
    const dimensionSetName = dimensionSetNames[dimension];
    const dimensionSet = sets.get(dimensionSetName);
    if (!dimensionSet || dimensionSet.kind !== 'primitive') {
      throw new Error(`乘积集合 "${setSymbol.name}" 依赖未声明的一维集合 "${dimensionSetName}"。`);
    }

    const memberIndex = dimensionSet.members.indexOf(tuple[dimension] ?? '');
    if (memberIndex < 0) {
      throw new Error(`集合 "${dimensionSetName}" 中不存在成员 "${tuple[dimension]}"。`);
    }

    index *= dimensionSet.members.length;
    index += memberIndex;
  }

  return index;
}

function cartesianProduct(dimensions: string[][]): string[][] {
  if (dimensions.length === 0) {
    return [[]];
  }

  return dimensions.reduce<string[][]>(
    (accumulator, members) =>
      accumulator.flatMap((prefix) => members.map((member) => [...prefix, member])),
    [[]],
  );
}
