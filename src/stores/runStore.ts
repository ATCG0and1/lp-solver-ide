import { create } from 'zustand';
import type {
  EditorCompileSnapshot,
  ParseIssue,
  SolverResult,
  SolverStatus,
} from '../domain/model/types';

interface ProblemNavigationRequest {
  key: string;
  line: number;
  column: number;
  requestedAt: number;
}

interface RunState {
  solveStatus: SolverStatus;
  result: SolverResult | null;
  currentStep: number;
  editorProblems: ParseIssue[];
  editorCompileSnapshot: EditorCompileSnapshot | null;
  runtimeProblems: ParseIssue[];
  problems: ParseIssue[];
  selectedProblemKey: string | null;
  problemNavigationRequest: ProblemNavigationRequest | null;
  runLogs: string[];
  startRun: () => void;
  setSolveStatus: (solveStatus: SolverStatus) => void;
  setResult: (result: SolverResult | null) => void;
  setEditorDiagnostics: (snapshot: EditorCompileSnapshot) => void;
  setEditorProblems: (problems: ParseIssue[]) => void;
  setEditorCompileSnapshot: (snapshot: EditorCompileSnapshot | null) => void;
  setRuntimeProblems: (problems: ParseIssue[]) => void;
  setSelectedProblemKey: (problemKey: string | null) => void;
  focusProblem: (problem: ParseIssue) => void;
  setCurrentStep: (currentStep: number) => void;
}

export function getProblemKey(problem: ParseIssue) {
  return [
    problem.line,
    problem.column ?? 0,
    problem.endLine ?? problem.line,
    problem.endColumn ?? problem.column ?? 0,
    problem.source ?? 'unknown',
    problem.message,
  ].join(':');
}

function mergeProblems(editorProblems: ParseIssue[], runtimeProblems: ParseIssue[]) {
  const seen = new Set<string>();
  return [...editorProblems, ...runtimeProblems].filter((problem) => {
    const key = getProblemKey(problem);

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function applyEditorProblemsState(
  state: Pick<
    RunState,
    | 'solveStatus'
    | 'runtimeProblems'
    | 'selectedProblemKey'
    | 'result'
    | 'runLogs'
    | 'editorCompileSnapshot'
  > & { editorProblems: ParseIssue[] },
  editorProblems: ParseIssue[],
  editorCompileSnapshot: EditorCompileSnapshot | null,
) {
  const shouldRefreshParseErrorState =
    state.solveStatus === 'PARSE_ERROR' &&
    (state.runtimeProblems.length > 0 || state.result === null);
  const runtimeProblems = shouldRefreshParseErrorState ? [] : state.runtimeProblems;
  const problems = mergeProblems(editorProblems, runtimeProblems);
  const selectedProblemKey = problems.some((problem) => getProblemKey(problem) === state.selectedProblemKey)
    ? state.selectedProblemKey
    : null;

  return {
    editorCompileSnapshot,
    editorProblems,
    result: shouldRefreshParseErrorState ? null : state.result,
    solveStatus: shouldRefreshParseErrorState
      ? editorProblems.length > 0
        ? 'PARSE_ERROR'
        : 'IDLE'
      : state.solveStatus,
    runtimeProblems,
    problems,
    selectedProblemKey,
    runLogs: shouldRefreshParseErrorState ? [] : state.runLogs,
  };
}

export const useRunStore = create<RunState>((set) => ({
  solveStatus: 'IDLE',
  result: null,
  currentStep: 0,
  editorProblems: [],
  editorCompileSnapshot: null,
  runtimeProblems: [],
  problems: [],
  selectedProblemKey: null,
  problemNavigationRequest: null,
  runLogs: [],
  startRun: () =>
    set((state) => ({
      solveStatus: 'RUNNING',
      result: null,
      currentStep: 0,
      runtimeProblems: [],
      problems: mergeProblems(state.editorProblems, []),
      selectedProblemKey: null,
      problemNavigationRequest: null,
      runLogs: ['开始求解当前模型...'],
    })),
  setSolveStatus: (solveStatus) => set({ solveStatus }),
  setResult: (result) =>
    set((state) => {
      const runtimeProblems = result?.parseErrors ?? [];

      return {
        result,
        solveStatus: result?.status ?? 'IDLE',
        currentStep: result?.history.length ? result.history.length - 1 : 0,
        runtimeProblems,
        problems: mergeProblems(state.editorProblems, runtimeProblems),
        runLogs: result?.logs ?? [],
      };
    }),
  setEditorDiagnostics: (editorCompileSnapshot) =>
    set((state) =>
      applyEditorProblemsState(
        {
          solveStatus: state.solveStatus,
          runtimeProblems: state.runtimeProblems,
          selectedProblemKey: state.selectedProblemKey,
          result: state.result,
          runLogs: state.runLogs,
          editorProblems: state.editorProblems,
          editorCompileSnapshot: state.editorCompileSnapshot,
        },
        editorCompileSnapshot.problems,
        editorCompileSnapshot,
      ),
    ),
  setEditorProblems: (editorProblems) =>
    set((state) =>
      applyEditorProblemsState(
        {
          solveStatus: state.solveStatus,
          runtimeProblems: state.runtimeProblems,
          selectedProblemKey: state.selectedProblemKey,
          result: state.result,
          runLogs: state.runLogs,
          editorProblems: state.editorProblems,
          editorCompileSnapshot: state.editorCompileSnapshot,
        },
        editorProblems,
        state.editorCompileSnapshot,
      ),
    ),
  setEditorCompileSnapshot: (editorCompileSnapshot) => set({ editorCompileSnapshot }),
  setRuntimeProblems: (runtimeProblems) =>
    set((state) => {
      const problems = mergeProblems(state.editorProblems, runtimeProblems);
      const selectedProblemKey = problems.some((problem) => getProblemKey(problem) === state.selectedProblemKey)
        ? state.selectedProblemKey
        : null;

      return {
        runtimeProblems,
        problems,
        selectedProblemKey,
      };
    }),
  setSelectedProblemKey: (selectedProblemKey) => set({ selectedProblemKey }),
  focusProblem: (problem) =>
    set({
      selectedProblemKey: getProblemKey(problem),
      problemNavigationRequest: {
        key: getProblemKey(problem),
        line: problem.line,
        column: problem.column ?? 1,
        requestedAt: Date.now(),
      },
    }),
  setCurrentStep: (currentStep) => set({ currentStep }),
}));
