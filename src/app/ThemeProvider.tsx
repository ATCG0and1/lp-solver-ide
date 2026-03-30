import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { getThemeDefinition } from './themeCatalog';
import { useSettingsStore } from '../stores/settingsStore';
import { applyThemeToRoot } from '../stores/themeEngine';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const themeId = useSettingsStore((state) => state.themeId);
  const themeDefinition = getThemeDefinition(themeId);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    applyThemeToRoot(document.documentElement, themeDefinition);
  }, [themeDefinition]);

  return <>{children}</>;
}
