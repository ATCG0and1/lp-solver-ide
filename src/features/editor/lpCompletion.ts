import type { Monaco } from '@monaco-editor/react';
import type { editor as MonacoEditor, IPosition } from 'monaco-editor';
import type { SymbolKind } from './lpSymbolAnalysis';
import { LP_KEYWORDS, LP_LANGUAGE_ID } from './lpLanguage';
import { analyzeLpSource, formatSymbolKind } from './lpSymbolAnalysis';

let completionRegistered = false;

export interface CompletionEntry {
  label: string;
  kind: 'keyword' | 'set' | 'param' | 'var';
  detail: string;
  sortText: string;
}

type CompletionContext = 'general' | 'set-only' | 'expression';

export function registerLpCompletion(monaco: Monaco) {
  if (completionRegistered) {
    return;
  }

  completionRegistered = true;

  monaco.languages.registerCompletionItemProvider(LP_LANGUAGE_ID, {
    triggerCharacters: [' ', '(', ':', '='],
    provideCompletionItems(model: MonacoEditor.ITextModel, position: IPosition) {
      const entries = getCompletionEntries(
        model.getValue(),
        model.getValueInRange({
          startLineNumber: position.lineNumber,
          startColumn: 1,
          endLineNumber: position.lineNumber,
          endColumn: position.column,
        }),
      );
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      return {
        suggestions: entries.map((entry) => ({
          label: entry.label,
          kind: mapCompletionItemKind(monaco, entry.kind),
          detail: entry.detail,
          insertText: entry.label,
          range,
          sortText: entry.sortText,
        })),
      };
    },
  });
}

export function getCompletionEntries(source: string, linePrefix: string): CompletionEntry[] {
  const analysis = analyzeLpSource(source);
  const context = detectCompletionContext(linePrefix);
  const entries: CompletionEntry[] = [];
  const seen = new Set<string>();

  const addEntry = (entry: CompletionEntry) => {
    if (seen.has(entry.label)) {
      return;
    }

    seen.add(entry.label);
    entries.push(entry);
  };

  const keywordPool =
    context === 'expression'
      ? ['@SUM']
      : context === 'set-only'
        ? []
        : LP_KEYWORDS;

  keywordPool.forEach((keyword) => {
    addEntry({
      label: keyword,
      kind: 'keyword',
      detail: '关键字',
      sortText: `0-${keyword}`,
    });
  });

  analysis.symbolTable.forEach((symbol) => {
    if (!isCompletableSymbol(symbol.kind, context)) {
      return;
    }

    addEntry({
      label: symbol.name,
      kind: toCompletionEntryKind(symbol.kind),
      detail: `${formatSymbolKind(symbol.kind)}，定义于第 ${symbol.declarationSpan.startLine} 行`,
      sortText: `1-${symbol.name}`,
    });
  });

  return entries;
}

function detectCompletionContext(linePrefix: string): CompletionContext {
  if (/@(?:SUM|FOR)\(\s*[A-Za-z_0-9]*$/i.test(linePrefix)) {
    return 'set-only';
  }

  if (/^\s*@?$/.test(linePrefix)) {
    return 'general';
  }

  if (
    /(?:=|:|<=|>=|\+|-|\*|\()\s*[A-Za-z_0-9@]*$/i.test(linePrefix)
  ) {
    return 'expression';
  }

  return 'general';
}

function isCompletableSymbol(kind: SymbolKind, context: CompletionContext) {
  if (context === 'set-only') {
    return kind === 'set';
  }

  if (context === 'expression') {
    return kind === 'param' || kind === 'var';
  }

  return kind === 'set' || kind === 'param' || kind === 'var';
}

function toCompletionEntryKind(kind: SymbolKind): CompletionEntry['kind'] {
  if (kind === 'set' || kind === 'param' || kind === 'var') {
    return kind;
  }

  return 'keyword';
}

function mapCompletionItemKind(monaco: Monaco, kind: CompletionEntry['kind']) {
  if (kind === 'set') {
    return monaco.languages.CompletionItemKind.Enum;
  }

  if (kind === 'param') {
    return monaco.languages.CompletionItemKind.Constant;
  }

  if (kind === 'var') {
    return monaco.languages.CompletionItemKind.Variable;
  }

  return monaco.languages.CompletionItemKind.Keyword;
}
