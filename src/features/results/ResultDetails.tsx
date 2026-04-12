import { AnalysisHighlightsPanel } from './AnalysisHighlightsPanel';
import type { SolverResult } from '../../domain/model/types';
import { ConstraintStatusTable } from './ConstraintStatusTable';
import { ResultSummary } from './ResultSummary';
import { SensitivityReportPanel } from './SensitivityReportPanel';
import { SolveInfoPanel } from './SolveInfoPanel';
import { VariableTable } from './VariableTable';

export function ResultDetails({ result }: { result: SolverResult | null }) {
  return (
    <>
      <ResultSummary result={result} />
      <SolveInfoPanel result={result} />
      <AnalysisHighlightsPanel result={result} />
      <SensitivityReportPanel result={result} />
      <VariableTable result={result} />
      <ConstraintStatusTable result={result} />
    </>
  );
}
