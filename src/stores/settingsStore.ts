import { create } from 'zustand';
import {
  APP_THEME_STORAGE_KEY,
  DEFAULT_APP_THEME_ID,
  isAppThemeId,
  type AppThemeId,
} from '../app/themeCatalog';
import type { DisplayMode } from '../domain/model/types';

interface SettingsState {
  displayMode: DisplayMode;
  themeId: AppThemeId;
  showAllVariables: boolean;
  setDisplayMode: (displayMode: DisplayMode) => void;
  setThemeId: (themeId: AppThemeId) => void;
  toggleDisplayMode: () => void;
  toggleShowAllVariables: () => void;
}

function loadStoredThemeId(): AppThemeId {
  if (typeof window === 'undefined') {
    return DEFAULT_APP_THEME_ID;
  }

  try {
    const rawThemeId = window.localStorage.getItem(APP_THEME_STORAGE_KEY);
    return rawThemeId && isAppThemeId(rawThemeId) ? rawThemeId : DEFAULT_APP_THEME_ID;
  } catch {
    return DEFAULT_APP_THEME_ID;
  }
}

function persistThemeId(themeId: AppThemeId) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(APP_THEME_STORAGE_KEY, themeId);
}

export const useSettingsStore = create<SettingsState>((set) => ({
  displayMode: 'fraction',
  themeId: loadStoredThemeId(),
  showAllVariables: false,
  setDisplayMode: (displayMode) => set({ displayMode }),
  setThemeId: (themeId) => {
    persistThemeId(themeId);
    set({ themeId });
  },
  toggleDisplayMode: () =>
    set((state) => ({
      displayMode: state.displayMode === 'fraction' ? 'decimal' : 'fraction',
    })),
  toggleShowAllVariables: () =>
    set((state) => ({ showAllVariables: !state.showAllVariables })),
}));
