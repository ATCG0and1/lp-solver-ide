import { create } from 'zustand';
import type { DisplayMode } from '../domain/model/types';

interface SettingsState {
  displayMode: DisplayMode;
  showAllVariables: boolean;
  setDisplayMode: (displayMode: DisplayMode) => void;
  toggleDisplayMode: () => void;
  toggleShowAllVariables: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  displayMode: 'fraction',
  showAllVariables: false,
  setDisplayMode: (displayMode) => set({ displayMode }),
  toggleDisplayMode: () =>
    set((state) => ({
      displayMode: state.displayMode === 'fraction' ? 'decimal' : 'fraction',
    })),
  toggleShowAllVariables: () =>
    set((state) => ({ showAllVariables: !state.showAllVariables })),
}));
