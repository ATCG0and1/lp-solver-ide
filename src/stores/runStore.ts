import { create } from 'zustand';
import type { ParseIssue, SolverResult, SolverStatus } from '../domain/model/types';

interface RunState {
  solveStatus: SolverStatus;
  result: SolverResult | null;
  currentStep: number;
  problems: ParseIssue[];
  runLogs: string[];
  startRun: () => void;
  setSolveStatus: (solveStatus: SolverStatus) => void;
  setResult: (result: SolverResult | null) => void;
  setCurrentStep: (currentStep: number) => void;
}

export const useRunStore = create<RunState>((set) => ({
  solveStatus: 'IDLE',
  result: null,
  currentStep: 0,
  problems: [],
  runLogs: [],
  startRun: () =>
    set({
      solveStatus: 'RUNNING',
      result: null,
      currentStep: 0,
      problems: [],
      runLogs: ['Running current model...'],
    }),
  setSolveStatus: (solveStatus) => set({ solveStatus }),
  setResult: (result) =>
    set({
      result,
      solveStatus: result?.status ?? 'IDLE',
      currentStep: result?.history.length ? result.history.length - 1 : 0,
      problems: result?.parseErrors ?? [],
      runLogs: result?.logs ?? [],
    }),
  setCurrentStep: (currentStep) => set({ currentStep }),
}));
