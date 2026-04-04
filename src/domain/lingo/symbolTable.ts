import type { NativeVariableDomainSpec } from '../model/nativeModel';
import type { DataAssignment, Program, SetDefinition } from './ast';
import type { SourceSpan } from './tokenTypes';

export interface SetSymbol {
  name: string;
  members: string[];
  attributes: string[];
  declaration: SetDefinition;
}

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
}
