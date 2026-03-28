import type { Monaco } from '@monaco-editor/react';
import type { editor as MonacoEditor, IPosition } from 'monaco-editor';
import { LP_LANGUAGE_ID } from './lpLanguage';
import {
  getReferenceSpansForSymbol,
  getSymbolAtPosition,
} from './lpSymbolAnalysis';

let referencesRegistered = false;

export { getReferenceSpansAtPosition } from './lpSymbolAnalysis';

export function registerLpReferences(monaco: Monaco) {
  if (referencesRegistered) {
    return;
  }

  referencesRegistered = true;

  monaco.languages.registerDocumentHighlightProvider(LP_LANGUAGE_ID, {
    provideDocumentHighlights(model: MonacoEditor.ITextModel, position: IPosition) {
      const source = model.getValue();
      const symbol = getSymbolAtPosition(source, position.lineNumber, position.column);
      if (!symbol) {
        return [];
      }

      return getReferenceSpansForSymbol(symbol).map((span) => ({
          range: new monaco.Range(
            span.startLine,
            span.startColumn,
            span.endLine,
            span.endColumn,
          ),
          kind:
            span.startLine === symbol.declarationSpan.startLine &&
            span.startColumn === symbol.declarationSpan.startColumn
              ? monaco.languages.DocumentHighlightKind.Write
              : monaco.languages.DocumentHighlightKind.Text,
        }),
      );
    },
  });
}
