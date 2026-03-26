import type Fraction from 'fraction.js';

export interface RecentFileEntry {
  path: string;
  name: string;
}

export type DisplayMode = 'fraction' | 'decimal';

export type BottomPanelTab = 'problems' | 'run-log' | 'tableau' | 'history';

export type SolverStatus =
  | 'IDLE'
  | 'RUNNING'
  | 'OPTIMAL'
  | 'INFEASIBLE'
  | 'UNBOUNDED'
  | 'PARSE_ERROR'
  | 'SOLVER_ERROR';

export interface ParseIssue {
  line: number;
  column?: number;
  message: string;
}

export interface InternalLPModel {
  name?: string;
  objectiveSense: 'max' | 'min';
  variableNames: string[];
  c: Fraction[];
  A: Fraction[][];
  b: Fraction[];
  constraintTypes: ('<=' | '>=' | '=')[];
  nonNegative: boolean[];
}

export interface TableauSnapshot {
  step: number;
  phase: 1 | 2;
  status: 'RUNNING' | 'OPTIMAL' | 'INFEASIBLE' | 'UNBOUNDED';
  tableau: Fraction[][];
  basisCols: number[];
  enteringVar: number;
  leavingVar: number;
  pivotRow: number;
  pivotCol: number;
  columnLabels: string[];
  rowLabels: string[];
  description: string;
}

export interface SolverResult {
  status: Exclude<SolverStatus, 'IDLE' | 'RUNNING'>;
  objectiveValue?: Fraction;
  solution?: Record<string, Fraction>;
  slackValues?: Record<string, Fraction>;
  history: TableauSnapshot[];
  logs: string[];
  parseErrors?: ParseIssue[];
}
