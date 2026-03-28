import type { Monaco } from '@monaco-editor/react';
import type { editor as MonacoEditor, IPosition } from 'monaco-editor';
import { LP_LANGUAGE_ID } from './lpLanguage';
import {
  formatSymbolKind,
  getHoverInfoForSymbol,
  getSymbolAtPosition,
} from './lpSymbolAnalysis';

let hoverRegistered = false;

export { getHoverInfoAtPosition } from './lpSymbolAnalysis';

export function registerLpHover(monaco: Monaco) {
  if (hoverRegistered) {
    return;
  }

  hoverRegistered = true;

  monaco.languages.registerHoverProvider(LP_LANGUAGE_ID, {
    provideHover(model: MonacoEditor.ITextModel, position: IPosition) {
      const word = model.getWordAtPosition(position);
      const source = model.getValue();
      const symbol = getSymbolAtPosition(source, position.lineNumber, position.column);
      if (!symbol) {
        return null;
      }

      const hover = getHoverInfoForSymbol(symbol);
      if (!word || !hover) {
        return null;
      }

      return {
        range: new monaco.Range(
          position.lineNumber,
          word.startColumn,
          position.lineNumber,
          word.endColumn,
        ),
        contents: [
          { value: `**${formatSymbolKind(hover.kind)}** \`${hover.name}\`` },
          {
            value:
              hover.indexSet
                ? `定义于第 ${hover.declarationLine} 行，索引集合：\`${hover.indexSet}\``
                : `定义于第 ${hover.declarationLine} 行`,
          },
        ],
      };
    },
  });
}
