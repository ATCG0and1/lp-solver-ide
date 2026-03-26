import { create } from 'zustand';
import type { DisplayMode } from '../domain/model/types';

interface SettingsState {
  displayMode: DisplayMode;
  showAllVariables: boolean;
  setDisplayMode: (displayMode: DisplayMode) => void;
  toggleShowAllVariables: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  displayMode: 'fraction',
  showAllVariables: false,
  setDisplayMode: (displayMode) => set({ displayMode }),
  toggleShowAllVariables: () =>
    set((state) => ({ showAllVariables: !state.showAllVariables })),
}));
