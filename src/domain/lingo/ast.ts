import type { ExternalDataSource } from '../model/externalData';
import type { SourceSpan } from './tokenTypes';

export interface Program {
  type: 'Program';
  setDefinitions: SetDefinition[];
  dataAssignments: DataAssignment[];
  statements: Statement[];
  span: SourceSpan;
}

interface BaseSetDefinition {
  name: string;
  attributes: string[];
  nameSpan: SourceSpan;
  attributeSpans: Record<string, SourceSpan>;
  span: SourceSpan;
}

export interface PrimitiveSetDefinition extends BaseSetDefinition {
  type: 'PrimitiveSetDefinition';
  members: string[];
  memberSpans: Record<string, SourceSpan>;
}

export interface ProductSetDefinition extends BaseSetDefinition {
  type: 'ProductSetDefinition';
  parentSets: string[];
  parentSetSpans: Record<string, SourceSpan>;
}

export type SetDefinition = PrimitiveSetDefinition | ProductSetDefinition;

export interface DataAssignment {
  type: 'DataAssignment';
  target: string;
  targetSpan: SourceSpan;
  values: NumberLiteral[];
  externalSource?: ExternalDataSource;
  span: SourceSpan;
}

export type Statement = ObjectiveStatement | ConstraintStatement | ForStatement | VariableDirectiveStatement;
export type ForBodyStatement = ConstraintStatement | VariableDirectiveStatement;
export type VariableDirectiveKind = '@BIN' | '@GIN' | '@FREE' | '@BND';
export type VariableDirectiveTarget = IdentifierExpr | ReferenceExpr;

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
  iterators: string[];
  setSpan: SourceSpan;
  iteratorSpans: SourceSpan[];
  body: ForBodyStatement;
  span: SourceSpan;
}

export interface VariableDirectiveStatement {
  type: 'VariableDirectiveStatement';
  directive: VariableDirectiveKind;
  target: VariableDirectiveTarget;
  lowerBound?: NumberLiteral;
  upperBound?: NumberLiteral;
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
  iterators: string[];
  setSpan: SourceSpan;
  iteratorSpans: SourceSpan[];
  body: Expression;
  span: SourceSpan;
}
