import { create } from 'zustand';
import type { BottomPanelTab } from '../domain/model/types';

interface LayoutState {
  bottomPanelTab: BottomPanelTab;
  setBottomPanelTab: (tab: BottomPanelTab) => void;
}

export const useLayoutStore = create<LayoutState>((set) => ({
  bottomPanelTab: 'problems',
  setBottomPanelTab: (bottomPanelTab) => set({ bottomPanelTab }),
}));
