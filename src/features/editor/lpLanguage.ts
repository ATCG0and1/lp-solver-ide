import type { Monaco } from '@monaco-editor/react';

export const LP_LANGUAGE_ID = 'lpdsl';

let languageRegistered = false;

export function registerLpLanguage(monaco: Monaco) {
  if (languageRegistered) {
    return;
  }

  languageRegistered = true;

  monaco.languages.register({ id: LP_LANGUAGE_ID });
  monaco.languages.setLanguageConfiguration(LP_LANGUAGE_ID, {
    comments: {
      lineComment: '#',
    },
    brackets: [
      ['(', ')'],
      ['[', ']'],
    ],
    autoClosingPairs: [
      { open: '(', close: ')' },
      { open: '[', close: ']' },
    ],
  });

  monaco.languages.setMonarchTokensProvider(LP_LANGUAGE_ID, {
    tokenizer: {
      root: [
        [/#.*$/, 'comment'],
        [/\/\/.*$/, 'comment'],
        [/\b(model|max|min|st|nonnegative|all)\b/, 'keyword'],
        [/(<=|>=|=|\+|-)/, 'operator'],
        [/\d+(?:\/\d+)?(?:\.\d+)?/, 'number'],
        [/[a-zA-Z_]\w*(?=\s*:)/, 'type.identifier'],
        [/[a-zA-Z_]\w*/, 'identifier'],
        [/[:]/, 'delimiter'],
      ],
    },
  });
}
