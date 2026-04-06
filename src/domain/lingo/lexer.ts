import type { Diagnostic } from '../model/types';
import { KEYWORDS, type SourceSpan, type Token, type TokenType } from './tokenTypes';

export interface LexerResult {
  tokens: Token[];
  diagnostics: Diagnostic[];
}

export function lex(source: string): LexerResult {
  const lexer = new LingoLexer(source);
  return lexer.scan();
}

class LingoLexer {
  private readonly source: string;

  private readonly diagnostics: Diagnostic[] = [];

  private readonly tokens: Token[] = [];

  private current = 0;

  private line = 1;

  private column = 1;

  constructor(source: string) {
    this.source = source;
  }

  scan(): LexerResult {
    while (!this.isAtEnd()) {
      const startLine = this.line;
      const startColumn = this.column;
      const char = this.peek();

      if (isWhitespace(char)) {
        this.advance();
        continue;
      }

      if (isNewline(char)) {
        this.advance();
        continue;
      }

      if (char === '!') {
        this.skipComment({ stopAtSemicolon: true });
        continue;
      }

      if (char === '#') {
        this.skipComment();
        continue;
      }

      if (char === '/' && this.peekNext() === '/') {
        this.skipComment();
        continue;
      }

      if (char === '@') {
        this.scanAtWord(startLine, startColumn);
        continue;
      }

      if (char === '"') {
        this.scanString(startLine, startColumn);
        continue;
      }

      if (isDigit(char)) {
        this.scanNumber(startLine, startColumn);
        continue;
      }

      if (isIdentifierStart(char)) {
        this.scanIdentifier(startLine, startColumn);
        continue;
      }

      switch (char) {
        case ':':
          this.addSingleCharToken('COLON', startLine, startColumn);
          break;
        case ';':
          this.addSingleCharToken('SEMICOLON', startLine, startColumn);
          break;
        case ',':
          this.addSingleCharToken('COMMA', startLine, startColumn);
          break;
        case '(':
          this.addSingleCharToken('LPAREN', startLine, startColumn);
          break;
        case ')':
          this.addSingleCharToken('RPAREN', startLine, startColumn);
          break;
        case '/':
          this.addSingleCharToken('SLASH', startLine, startColumn);
          break;
        case '+':
          this.addSingleCharToken('PLUS', startLine, startColumn);
          break;
        case '-':
          this.addSingleCharToken('MINUS', startLine, startColumn);
          break;
        case '*':
          this.addSingleCharToken('STAR', startLine, startColumn);
          break;
        case '=':
          this.addSingleCharToken('EQUAL', startLine, startColumn);
          break;
        case '<':
          this.scanRelation('LE', startLine, startColumn);
          break;
        case '>':
          this.scanRelation('GE', startLine, startColumn);
          break;
        default:
          this.addDiagnostic(`无法识别字符 "${char}"。`, startLine, startColumn, startLine, startColumn + 1);
          this.advance();
          break;
      }
    }

    const eofSpan = createSpan(this.line, this.column, this.line, this.column);
    this.tokens.push({ type: 'EOF', lexeme: '', span: eofSpan });

    return {
      tokens: this.tokens,
      diagnostics: this.diagnostics,
    };
  }

  private skipComment(options?: { stopAtSemicolon?: boolean }) {
    while (
      !this.isAtEnd() &&
      !isNewline(this.peek()) &&
      (!options?.stopAtSemicolon || this.peek() !== ';')
    ) {
      this.advance();
    }
  }

  private scanAtWord(startLine: number, startColumn: number) {
    this.advance();
    while (isIdentifierPart(this.peek())) {
      this.advance();
    }
    this.pushToken('ATWORD', startLine, startColumn);
  }

  private scanNumber(startLine: number, startColumn: number) {
    while (isDigit(this.peek())) {
      this.advance();
    }

    if (this.peek() === '.' && isDigit(this.peekNext())) {
      this.advance();
      while (isDigit(this.peek())) {
        this.advance();
      }
    }

    if (this.peek() === '/' && isDigit(this.peekNext())) {
      this.advance();
      while (isDigit(this.peek())) {
        this.advance();
      }

      if (this.peek() === '.' && isDigit(this.peekNext())) {
        this.advance();
        while (isDigit(this.peek())) {
          this.advance();
        }
      }
    }

    this.pushToken('NUMBER', startLine, startColumn);
  }

  private scanString(startLine: number, startColumn: number) {
    this.advance();

    while (!this.isAtEnd() && this.peek() !== '"' && !isNewline(this.peek())) {
      this.advance();
    }

    if (this.isAtEnd() || isNewline(this.peek())) {
      this.addDiagnostic('字符串缺少结束双引号。', startLine, startColumn, this.line, this.column);
      return;
    }

    const value = this.source.slice(this.offsetFrom(startLine, startColumn) + 1, this.current);
    this.advance();
    this.tokens.push({
      type: 'STRING',
      lexeme: value,
      span: createSpan(startLine, startColumn, this.line, this.column),
    });
  }

  private scanIdentifier(startLine: number, startColumn: number) {
    while (isIdentifierPart(this.peek())) {
      this.advance();
    }

    const lexeme = this.source.slice(this.offsetFrom(startLine, startColumn), this.current);
    const tokenType = KEYWORDS[lexeme.toUpperCase()] ?? 'IDENTIFIER';
    this.tokens.push({
      type: tokenType,
      lexeme,
      span: createSpan(startLine, startColumn, this.line, this.column),
    });
  }

  private scanRelation(
    type: Extract<TokenType, 'LE' | 'GE'>,
    startLine: number,
    startColumn: number,
  ) {
    this.advance();
    if (this.peek() !== '=') {
      const symbol = type === 'LE' ? '<' : '>';
      this.addDiagnostic(
        `无法识别字符 "${symbol}"。`,
        startLine,
        startColumn,
        startLine,
        startColumn + 1,
      );
      return;
    }

    this.advance();
    this.tokens.push({
      type,
      lexeme: this.source.slice(this.offsetFrom(startLine, startColumn), this.current),
      span: createSpan(startLine, startColumn, this.line, this.column),
    });
  }

  private addSingleCharToken(type: TokenType, startLine: number, startColumn: number) {
    this.advance();
    this.tokens.push({
      type,
      lexeme: this.source.slice(this.offsetFrom(startLine, startColumn), this.current),
      span: createSpan(startLine, startColumn, this.line, this.column),
    });
  }

  private pushToken(type: TokenType, startLine: number, startColumn: number) {
    this.tokens.push({
      type,
      lexeme: this.source.slice(this.offsetFrom(startLine, startColumn), this.current),
      span: createSpan(startLine, startColumn, this.line, this.column),
    });
  }

  private addDiagnostic(
    message: string,
    startLine: number,
    startColumn: number,
    endLine: number,
    endColumn: number,
  ) {
    this.diagnostics.push({
      message,
      startLine,
      startColumn,
      endLine,
      endColumn,
      severity: 'error',
      source: 'lexer',
    });
  }

  private advance() {
    const char = this.source[this.current] ?? '';
    this.current += 1;

    if (char === '\n') {
      this.line += 1;
      this.column = 1;
    } else if (char === '\r') {
      if (this.source[this.current] !== '\n') {
        this.line += 1;
        this.column = 1;
      } else {
        this.column += 1;
      }
    } else {
      this.column += 1;
    }

    return char;
  }

  private peek() {
    return this.source[this.current] ?? '';
  }

  private peekNext() {
    return this.source[this.current + 1] ?? '';
  }

  private isAtEnd() {
    return this.current >= this.source.length;
  }

  private offsetFrom(targetLine: number, targetColumn: number) {
    let line = 1;
    let column = 1;

    for (let index = 0; index < this.source.length; index += 1) {
      if (line === targetLine && column === targetColumn) {
        return index;
      }

      const char = this.source[index];
      if (char === '\n') {
        line += 1;
        column = 1;
      } else {
        column += 1;
      }
    }

    return this.source.length;
  }
}

function createSpan(
  startLine: number,
  startColumn: number,
  endLine: number,
  endColumn: number,
): SourceSpan {
  return {
    startLine,
    startColumn,
    endLine,
    endColumn,
  };
}

function isWhitespace(char: string) {
  return char === ' ' || char === '\t' || char === '\v' || char === '\f';
}

function isNewline(char: string) {
  return char === '\n' || char === '\r';
}

function isDigit(char: string) {
  return char >= '0' && char <= '9';
}

function isIdentifierStart(char: string) {
  return /[A-Za-z_]/.test(char);
}

function isIdentifierPart(char: string) {
  return /[A-Za-z0-9_]/.test(char);
}
