export type TokenType =
  | 'MODEL'
  | 'SETS'
  | 'ENDSETS'
  | 'DATA'
  | 'ENDDATA'
  | 'END'
  | 'MAX'
  | 'MIN'
  | 'ATWORD'
  | 'IDENTIFIER'
  | 'NUMBER'
  | 'STRING'
  | 'COLON'
  | 'SEMICOLON'
  | 'COMMA'
  | 'LPAREN'
  | 'RPAREN'
  | 'SLASH'
  | 'PLUS'
  | 'MINUS'
  | 'STAR'
  | 'EQUAL'
  | 'LE'
  | 'GE'
  | 'EOF';

export interface SourceSpan {
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
}

export interface Token {
  type: TokenType;
  lexeme: string;
  span: SourceSpan;
}

export const KEYWORDS: Record<string, TokenType> = {
  MODEL: 'MODEL',
  SETS: 'SETS',
  ENDSETS: 'ENDSETS',
  DATA: 'DATA',
  ENDDATA: 'ENDDATA',
  END: 'END',
  MAX: 'MAX',
  MIN: 'MIN',
};
