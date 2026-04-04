import type { Monaco } from '@monaco-editor/react';

export const LP_LANGUAGE_ID = 'lpdsl';
export const LP_KEYWORDS = [
  'MODEL',
  'SETS',
  'ENDSETS',
  'DATA',
  'ENDDATA',
  'END',
  'MAX',
  'MIN',
  '@SUM',
  '@FOR',
  '@BIN',
  '@GIN',
  '@FREE',
  '@BND',
] as const;
export const LP_KEYWORD_PATTERN =
  /\b(MODEL|SETS|ENDSETS|DATA|ENDDATA|END|MAX|MIN)\b|@(?:SUM|FOR|BIN|GIN|FREE|BND)\b/i;
export const LP_COMMENT_PATTERN = /(?:!|\/\/|#).*$/;

let languageRegistered = false;

export function registerLpLanguage(monaco: Monaco) {
  if (languageRegistered) {
    return;
  }

  languageRegistered = true;

  monaco.languages.register({ id: LP_LANGUAGE_ID });
  monaco.languages.setLanguageConfiguration(LP_LANGUAGE_ID, {
    comments: {
      lineComment: '//',
    },
    brackets: [['(', ')']],
    autoClosingPairs: [{ open: '(', close: ')' }],
  });

  monaco.languages.setMonarchTokensProvider(LP_LANGUAGE_ID, {
    tokenizer: {
      root: [
        [LP_COMMENT_PATTERN, 'comment'],
        [/@(?:SUM|FOR|BIN|GIN|FREE|BND)\b/i, 'keyword'],
        [LP_KEYWORD_PATTERN, 'keyword'],
        [/(<=|>=|=|\+|-|\*)/, 'operator'],
        [/[\(\),\/;]/, 'delimiter.bracket'],
        [/\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?/, 'number'],
        [/[A-Za-z_]\w*(?=\s*:)/, 'type.identifier'],
        [/[A-Za-z_]\w*/, 'identifier'],
        [/[:]/, 'delimiter'],
      ],
    },
  });
}
