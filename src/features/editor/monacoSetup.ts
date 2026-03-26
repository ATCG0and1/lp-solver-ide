import { loader, type Monaco } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import { registerLpLanguage } from './lpLanguage';

let configured = false;

export function configureMonaco() {
  if (configured) {
    return;
  }

  loader.config({ monaco });
  configured = true;
}

export function setupMonaco(monacoInstance: Monaco) {
  registerLpLanguage(monacoInstance);
}
