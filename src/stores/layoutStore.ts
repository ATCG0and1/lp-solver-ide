import { create } from 'zustand';
import type { BottomPanelTab } from '../domain/model/types';

interface LayoutState {
  isResultPaneVisible: boolean;
  isBottomPaneVisible: boolean;
  bottomPanelTab: BottomPanelTab;
  setBottomPanelTab: (tab: BottomPanelTab) => void;
  showResultPane: () => void;
  hideResultPane: () => void;
  toggleResultPane: () => void;
  showBottomPanel: (tab?: BottomPanelTab) => void;
  hideBottomPanel: () => void;
  toggleBottomPanel: () => void;
}

export const useLayoutStore = create<LayoutState>((set) => ({
  isResultPaneVisible: false,
  isBottomPaneVisible: false,
  bottomPanelTab: 'problems',
  setBottomPanelTab: (bottomPanelTab) => set({ bottomPanelTab, isBottomPaneVisible: true }),
  showResultPane: () => set({ isResultPaneVisible: true }),
  hideResultPane: () => set({ isResultPaneVisible: false }),
  toggleResultPane: () =>
    set((state) => ({ isResultPaneVisible: !state.isResultPaneVisible })),
  showBottomPanel: (bottomPanelTab) =>
    set((state) => ({
      isBottomPaneVisible: true,
      bottomPanelTab: bottomPanelTab ?? state.bottomPanelTab,
    })),
  hideBottomPanel: () => set({ isBottomPaneVisible: false }),
  toggleBottomPanel: () =>
    set((state) => ({ isBottomPaneVisible: !state.isBottomPaneVisible })),
}));
