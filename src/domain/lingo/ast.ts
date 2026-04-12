import type { SourceSpan } from './tokenTypes';

export interface Program {
  type: 'Program';
  setDefinitions: SetDefinition[];
  dataAssignments: DataAssignment[];
  statements: Statement[];
  span: SourceSpan;
}

export interface SetDefinition {
  type: 'SetDefinition';
  kind: 'primitive' | 'product';
  name: string;
  members: string[];
  parentSetNames: string[];
  attributes: string[];
  nameSpan: SourceSpan;
  memberSpans: Record<string, SourceSpan>;
  parentSetSpans: Record<string, SourceSpan>;
  attributeSpans: Record<string, SourceSpan>;
  span: SourceSpan;
}

export interface DataAssignment {
  type: 'DataAssignment';
  target: string;
  targetSpan: SourceSpan;
  values: NumberLiteral[];
  span: SourceSpan;
}

export type Statement = ObjectiveStatement | ConstraintStatement | ForStatement;

export interface ObjectiveStatement {
  type: 'ObjectiveStatement';
  sense: 'max' | 'min';
  expression: Expression;
  span: SourceSpan;
}

export interface ConstraintStatement {
  type: 'ConstraintStatement';
  label?: string;
  labelSpan?: SourceSpan;
  left: Expression;
  relation: '<=' | '>=' | '=';
  right: Expression;
  span: SourceSpan;
}

export interface ForStatement {
  type: 'ForStatement';
  setName: string;
  iterator: string;
  iterators: string[];
  setSpan: SourceSpan;
  iteratorSpan: SourceSpan;
  iteratorSpans: SourceSpan[];
  body: ConstraintStatement;
  span: SourceSpan;
}

export type Expression =
  | NumberLiteral
  | IdentifierExpr
  | ReferenceExpr
  | UnaryExpr
  | BinaryExpr
  | SumExpr;

export interface NumberLiteral {
  type: 'NumberLiteral';
  value: string;
  span: SourceSpan;
}

export interface IdentifierExpr {
  type: 'IdentifierExpr';
  name: string;
  span: SourceSpan;
}

export interface ReferenceExpr {
  type: 'ReferenceExpr';
  target: string;
  targetSpan: SourceSpan;
  args: Expression[];
  span: SourceSpan;
}

export interface UnaryExpr {
  type: 'UnaryExpr';
  operator: '+' | '-';
  argument: Expression;
  span: SourceSpan;
}

export interface BinaryExpr {
  type: 'BinaryExpr';
  operator: '+' | '-' | '*';
  left: Expression;
  right: Expression;
  span: SourceSpan;
}

export interface SumExpr {
  type: 'SumExpr';
  setName: string;
  iterator: string;
  iterators: string[];
  setSpan: SourceSpan;
  iteratorSpan: SourceSpan;
  iteratorSpans: SourceSpan[];
  body: Expression;
  span: SourceSpan;
}
