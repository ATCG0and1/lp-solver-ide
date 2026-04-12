import { loader, type Monaco } from '@monaco-editor/react';
import { registerLpCompletion } from './lpCompletion';
import { registerLpDefinition } from './lpDefinition';
import { registerLpHover } from './lpHover';
import { registerLpLanguage } from './lpLanguage';
import { registerLpReferences } from './lpReferences';
import type { AppThemeDefinition } from '../../app/themeCatalog';
import { getMonacoThemeName } from '../../app/themeCatalog';

let configured = false;
let setupCompleted = false;
const MONACO_VS_BASE_PATH = '/vendor/monaco/vs';

export function getMonacoVsBasePath() {
  return MONACO_VS_BASE_PATH;
}

export function configureMonaco() {
  if (configured) {
    return;
  }

  loader.config({
    paths: {
      vs: getMonacoVsBasePath(),
    },
  });
  configured = true;
}

export function setupMonaco(monacoInstance: Monaco) {
  if (setupCompleted) {
    return;
  }

  registerLpLanguage(monacoInstance);
  registerLpCompletion(monacoInstance);
  registerLpDefinition(monacoInstance);
  registerLpHover(monacoInstance);
  registerLpReferences(monacoInstance);
  setupCompleted = true;
}

export function syncMonacoTheme(monacoInstance: Monaco, theme: AppThemeDefinition) {
  const themeName = getMonacoThemeName(theme.id);

  monacoInstance.editor.defineTheme(themeName, {
    base: theme.monacoBase,
    inherit: true,
    rules: theme.monacoRules,
    colors: theme.monacoColors,
  });
  monacoInstance.editor.setTheme(themeName);

  return themeName;
}
