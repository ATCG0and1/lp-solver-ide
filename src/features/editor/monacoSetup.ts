import { loader, type Monaco } from '@monaco-editor/react';
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import 'monaco-editor/esm/vs/editor/contrib/contextmenu/browser/contextmenu.js';
import 'monaco-editor/esm/vs/editor/contrib/gotoSymbol/browser/goToCommands.js';
import 'monaco-editor/esm/vs/editor/contrib/gotoSymbol/browser/link/goToDefinitionAtPosition.js';
import 'monaco-editor/esm/vs/editor/contrib/hover/browser/hoverContribution.js';
import 'monaco-editor/esm/vs/editor/contrib/suggest/browser/suggestController.js';
import 'monaco-editor/esm/vs/editor/contrib/wordHighlighter/browser/wordHighlighter.js';
import { registerLpCompletion } from './lpCompletion';
import { registerLpDefinition } from './lpDefinition';
import { registerLpHover } from './lpHover';
import { registerLpLanguage } from './lpLanguage';
import { registerLpReferences } from './lpReferences';
import { getMonacoWorkerKind } from './monacoRuntimePolicy';
import type { AppThemeDefinition } from '../../app/themeCatalog';
import { getMonacoThemeName } from '../../app/themeCatalog';

let configured = false;
let setupCompleted = false;

export function configureMonaco() {
  if (configured) {
    return;
  }

  loader.config({ monaco });
  self.MonacoEnvironment = {
    getWorker(_, label) {
      const workerKind = getMonacoWorkerKind(label);
      if (workerKind === 'editor') {
        return new editorWorker();
      }

      return new editorWorker();
    },
  };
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
