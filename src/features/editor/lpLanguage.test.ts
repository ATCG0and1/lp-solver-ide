import { describe, expect, it } from 'vitest';
import { LP_COMMENT_PATTERN, LP_KEYWORDS, LP_KEYWORD_PATTERN } from './lpLanguage';

describe('lpLanguage LINGO-LP keywords', () => {
  it('includes current-phase LINGO-LP keywords', () => {
    expect(LP_KEYWORDS).toEqual(
      expect.arrayContaining([
        'MODEL',
        'SETS',
        'DATA',
        'ENDSETS',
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
      ]),
    );
  });

  it('matches LINGO-LP keywords for highlighting', () => {
    expect(LP_KEYWORD_PATTERN.test('MODEL')).toBe(true);
    expect(LP_KEYWORD_PATTERN.test('@SUM')).toBe(true);
    expect(LP_KEYWORD_PATTERN.test('ENDDATA')).toBe(true);
    expect(LP_KEYWORD_PATTERN.test('MAX')).toBe(true);
    expect(LP_KEYWORD_PATTERN.test('@BIN')).toBe(true);
    expect(LP_KEYWORD_PATTERN.test('@GIN')).toBe(true);
    expect(LP_KEYWORD_PATTERN.test('@FREE')).toBe(true);
    expect(LP_KEYWORD_PATTERN.test('@BND')).toBe(true);
  });

  it('matches supported line comment prefixes for highlighting', () => {
    expect(LP_COMMENT_PATTERN.test('! classic comment')).toBe(true);
    expect(LP_COMMENT_PATTERN.test('// modern comment')).toBe(true);
    expect(LP_COMMENT_PATTERN.test('# shell-like comment')).toBe(true);
  });
});
