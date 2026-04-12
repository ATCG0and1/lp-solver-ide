import type Fraction from 'fraction.js';

export interface RecentFileEntry {
  path: string;
  name: string;
}

export type DisplayMode = 'fraction' | 'decimal';
export type ConstraintRelation = '<=' | '>=' | '=';
export type ConstraintSummaryStatus = 'binding' | 'slack' | 'surplus';
export type BasisStatus = 'basic' | 'nonbasic';
export type ReducedCostClass =
  | 'basic-zero'
  | 'nonbasic-zero'
  | 'nonbasic-positive'
  | 'nonbasic-negative';

export type BottomPanelTab = 'problems' | 'output' | 'tableau';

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
  endLine?: number;
  endColumn?: number;
  severity?: 'error' | 'warning';
  source?: 'lexer' | 'parser' | 'semantic' | 'runtime';
  message: string;
}

export interface Diagnostic {
  message: string;
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
  severity: 'error' | 'warning';
  source: 'lexer' | 'parser' | 'semantic' | 'runtime';
}

export interface EditorCompileSnapshot {
  source: string;
  mode: 'LINGO';
  variableCount: number | null;
  constraintCount: number | null;
  problemCount: number;
  problems: ParseIssue[];
}

export interface InternalLPModel {
  name?: string;
  objectiveSense: 'max' | 'min';
  variableNames: string[];
  constraintLabels: string[];
  c: Fraction[];
  A: Fraction[][];
  b: Fraction[];
  constraintTypes: ConstraintRelation[];
  nonNegative: boolean[];
}

export interface ConstraintSummary {
  label: string;
  relation: ConstraintRelation;
  activityValue: Fraction;
  shadowPrice: Fraction;
  status: ConstraintSummaryStatus;
}

export interface OptimalVariableAnalysisRow {
  name: string;
  value: Fraction;
  reducedCost: Fraction;
  basisStatus: BasisStatus;
  reducedCostClass: ReducedCostClass;
  allowableObjectiveIncrease: Fraction | null;
  allowableObjectiveDecrease: Fraction | null;
}

export interface OptimalConstraintAnalysisRow {
  label: string;
  relation: ConstraintRelation;
  activityValue: Fraction;
  shadowPrice: Fraction;
  status: ConstraintSummaryStatus;
  allowableRhsIncrease: Fraction | null;
  allowableRhsDecrease: Fraction | null;
}

export interface OptimalAnalysisHighlights {
  bottleneckConstraintLabels: string[];
  hasAlternateOptima: boolean;
  isDegenerate: boolean;
}

export interface OptimalAnalysisReport {
  kind: 'optimal';
  summaryLines: string[];
  finalBasisLabels: string[];
  variableRows: OptimalVariableAnalysisRow[];
  constraintRows: OptimalConstraintAnalysisRow[];
  highlights: OptimalAnalysisHighlights;
}

export interface InfeasibleAnalysisReport {
  kind: 'infeasible';
  summaryLines: string[];
  phaseOneObjectiveValue?: Fraction;
  blockingArtificialVariables: string[];
}

export interface UnboundedAnalysisReport {
  kind: 'unbounded';
  summaryLines: string[];
  suspectVariable?: string;
  affectedConstraintLabels: string[];
}

export type SolverAnalysisReport =
  | OptimalAnalysisReport
  | InfeasibleAnalysisReport
  | UnboundedAnalysisReport;

export interface SolveInfo {
  solverName: string;
  methodName: string;
  usedPhaseOne: boolean;
  phaseCount: number;
  compileTimeMs?: number;
  solveTimeMs?: number;
  totalTimeMs?: number;
  heapDeltaBytes?: number;
  iterationCount: number;
  tableauCount: number;
  decisionVariableCount: number;
  constraintCount: number;
  expandedVariableCount: number;
  slackOrSurplusCount: number;
  artificialVariableCount: number;
  matrixNonZeroCount: number;
  basisCount: number;
  tableauRowCount: number;
  tableauColumnCount: number;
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
  objectiveCoefficients: Fraction[];
  basisCostValues: Fraction[];
  rhsValues: Fraction[];
  sigmaValues: Fraction[];
  thetaValues: Array<Fraction | null>;
  objectiveValue: Fraction;
  objectiveRowLabel: string;
  description: string;
}

export interface SolverResult {
  status: Exclude<SolverStatus, 'IDLE' | 'RUNNING'>;
  modelName?: string;
  objectiveSense?: 'max' | 'min';
  solveInfo?: SolveInfo;
  variableNames?: string[];
  constraintLabels?: string[];
  objectiveValue?: Fraction;
  solution?: Record<string, Fraction>;
  reducedCosts?: Record<string, Fraction>;
  shadowPrices?: Record<string, Fraction>;
  slackValues?: Record<string, Fraction>;
  constraintSummaries?: ConstraintSummary[];
  analysisReport?: SolverAnalysisReport;
  history: TableauSnapshot[];
  logs: string[];
  parseErrors?: ParseIssue[];
}
