import type { DataAssignment, Program, SetDefinition } from './ast';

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

export interface SymbolTable {
  program: Program;
  sets: Map<string, SetSymbol>;
  attributeToSet: Map<string, string>;
  dataAssignments: Map<string, DataSymbol>;
  scalarParameters: Set<string>;
}
