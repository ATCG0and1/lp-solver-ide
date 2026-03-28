import { useEffect } from 'react';
import { AppShell } from './app/AppShell';
import { useSettingsStore } from './stores/settingsStore';

export default function App() {
  const themeId = useSettingsStore((state) => state.themeId);

  useEffect(() => {
    document.documentElement.dataset.appTheme = themeId;
  }, [themeId]);

  return <AppShell />;
}
