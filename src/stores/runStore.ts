import { create } from 'zustand';
import type { SolverResult, SolverStatus } from '../domain/model/types';

interface RunState {
  solveStatus: SolverStatus;
  result: SolverResult | null;
  currentStep: number;
  setSolveStatus: (solveStatus: SolverStatus) => void;
  setResult: (result: SolverResult | null) => void;
  setCurrentStep: (currentStep: number) => void;
}

export const useRunStore = create<RunState>((set) => ({
  solveStatus: 'IDLE',
  result: null,
  currentStep: 0,
  setSolveStatus: (solveStatus) => set({ solveStatus }),
  setResult: (result) =>
    set({
      result,
      solveStatus: result?.status ?? 'IDLE',
      currentStep: 0,
    }),
  setCurrentStep: (currentStep) => set({ currentStep }),
}));
