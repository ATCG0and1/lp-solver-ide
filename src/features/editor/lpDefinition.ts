import type { Monaco } from '@monaco-editor/react';
import type { editor as MonacoEditor, IPosition, languages } from 'monaco-editor';
import { LP_LANGUAGE_ID } from './lpLanguage';
import { getSymbolAtPosition } from './lpSymbolAnalysis';

interface DefinitionInfo {
  name: string;
  line: number;
  column: number;
  endLine: number;
  endColumn: number;
}

let definitionRegistered = false;

export function registerLpDefinition(monaco: Monaco) {
  if (definitionRegistered) {
    return;
  }

  definitionRegistered = true;

  monaco.languages.registerDefinitionProvider(LP_LANGUAGE_ID, {
    provideDefinition(model: MonacoEditor.ITextModel, position: IPosition) {
      const source = model.getValue();
      const definition = findDefinitionAtPosition(source, position.lineNumber, position.column);

      if (!definition) {
        return null;
      }

      return {
        uri: model.uri,
        range: new monaco.Range(
          definition.line,
          definition.column,
          definition.endLine,
          definition.endColumn,
        ),
      } satisfies languages.Location;
    },
  });
}

export function findDefinitionAtPosition(
  source: string,
  lineNumber: number,
  column: number,
): DefinitionInfo | null {
  const symbol = getSymbolAtPosition(source, lineNumber, column);
  if (!symbol) {
    return null;
  }

  return {
    name: symbol.name,
    line: symbol.declarationSpan.startLine,
    column: symbol.declarationSpan.startColumn,
    endLine: symbol.declarationSpan.endLine,
    endColumn: symbol.declarationSpan.endColumn,
  };
}
