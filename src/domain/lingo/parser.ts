import type { Diagnostic } from '../model/types';
import type {
  ConstraintStatement,
  DataAssignment,
  Expression,
  ForStatement,
  ObjectiveStatement,
  Program,
  SetDefinition,
} from './ast';
import type { BinaryExpr, IdentifierExpr, NumberLiteral, ReferenceExpr, SumExpr, UnaryExpr } from './ast';
import type { SourceSpan, Token, TokenType } from './tokenTypes';

export interface ParserResult {
  program: Program | null;
  diagnostics: Diagnostic[];
}

export function parseTokens(tokens: Token[]): ParserResult {
  const parser = new LingoParser(tokens);
  return parser.parse();
}

class LingoParser {
  private readonly tokens: Token[];

  private readonly diagnostics: Diagnostic[] = [];

  private current = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  parse(): ParserResult {
    const program = this.parseProgram();

    return {
      program,
      diagnostics: this.diagnostics,
    };
  }

  private parseProgram(): Program | null {
    if (!this.match('MODEL')) {
      this.addDiagnosticAtCurrent('模型必须以 "MODEL:" 开始。');
      return null;
    }

    const modelToken = this.previous();
    this.consume('COLON', 'MODEL 后缺少 ":"。');

    const setDefinitions: SetDefinition[] = [];
    const dataAssignments: DataAssignment[] = [];
    const statements: Program['statements'] = [];

    while (!this.check('END') && !this.isAtEnd()) {
      if (this.match('SETS')) {
        this.consume('COLON', 'SETS 后缺少 ":"。');
        setDefinitions.push(...this.parseSetSection());
        continue;
      }

      if (this.match('DATA')) {
        this.consume('COLON', 'DATA 后缺少 ":"。');
        dataAssignments.push(...this.parseDataSection());
        continue;
      }

      const statement = this.parseStatement();
      if (statement) {
        statements.push(statement);
      } else {
        this.synchronizeStatement();
      }
    }

    const endToken = this.consume('END', '模型缺少 END。') ?? this.peek();

    return {
      type: 'Program',
      setDefinitions,
      dataAssignments,
      statements,
      span: mergeSpans(modelToken.span, endToken.span),
    };
  }

  private parseSetSection() {
    const definitions: SetDefinition[] = [];

    while (!this.check('ENDSETS') && !this.isAtEnd()) {
      const definition = this.parseSetDefinition();
      if (definition) {
        definitions.push(definition);
      } else {
        this.synchronizeTo('SEMICOLON', 'ENDSETS');
        this.match('SEMICOLON');
      }
    }

    this.consume('ENDSETS', 'SETS 区块缺少 ENDSETS。');
    return definitions;
  }

  private parseSetDefinition(): SetDefinition | null {
    const nameToken = this.consume('IDENTIFIER', '集合定义缺少名称。');
    if (!nameToken) {
      return null;
    }

    let kind: SetDefinition['kind'] = 'primitive';
    let members: string[] = [];
    let memberSpans: Record<string, SourceSpan> = {};
    let parentSetNames: string[] = [];
    let parentSetSpans: Record<string, SourceSpan> = {};

    if (this.match('LPAREN')) {
      kind = 'product';
      const parentSetTokens = this.parseIdentifierTokens('RPAREN', 'product set 父集合列表不能为空。');
      parentSetNames = parentSetTokens.map((token) => token.lexeme);
      parentSetSpans = Object.fromEntries(parentSetTokens.map((token) => [token.lexeme, token.span]));
      this.consume('RPAREN', 'product set 父集合列表缺少结束 ")"。');
    } else {
      this.consume('SLASH', '集合定义缺少 "/"。');
      const memberEntries = this.parseSetMembers('SLASH', '集合成员列表不能为空。');
      members = memberEntries.map((entry) => entry.value);
      memberSpans = Object.fromEntries(memberEntries.map((entry) => [entry.value, entry.span]));
      this.consume('SLASH', '集合成员列表缺少结束 "/"。');
    }

    const attributeTokens: Token[] = [];
    if (this.match('COLON')) {
      attributeTokens.push(
        ...this.parseIdentifierTokens('SEMICOLON', '集合属性列表不能为空。'),
      );
    }

    const semicolon = this.consume('SEMICOLON', '集合定义缺少 ";"。');

    return {
      type: 'SetDefinition',
      kind,
      name: nameToken.lexeme,
      members,
      parentSetNames,
      attributes: attributeTokens.map((token) => token.lexeme),
      nameSpan: nameToken.span,
      memberSpans,
      parentSetSpans,
      attributeSpans: Object.fromEntries(
        attributeTokens.map((token) => [token.lexeme, token.span]),
      ),
      span: mergeSpans(nameToken.span, (semicolon ?? nameToken).span),
    };
  }

  private parseDataSection() {
    const assignments: DataAssignment[] = [];

    while (!this.check('ENDDATA') && !this.isAtEnd()) {
      const assignment = this.parseDataAssignment();
      if (assignment) {
        assignments.push(assignment);
      } else {
        this.synchronizeTo('SEMICOLON', 'ENDDATA');
        this.match('SEMICOLON');
      }
    }

    this.consume('ENDDATA', 'DATA 区块缺少 ENDDATA。');
    return assignments;
  }

  private parseDataAssignment(): DataAssignment | null {
    const target = this.consume('IDENTIFIER', '数据赋值缺少目标名称。');
    if (!target) {
      return null;
    }

    this.consume('EQUAL', '数据赋值缺少 "="。');

    const values: NumberLiteral[] = [];
    while (!this.check('SEMICOLON') && !this.isAtEnd()) {
      const value = this.parseSignedNumberLiteral();
      if (!value) {
        this.addDiagnosticAtCurrent('数据区仅支持数字常量。');
        return null;
      }

      values.push(value);
      this.match('COMMA');
    }

    if (values.length === 0) {
      this.addDiagnosticAtCurrent('数据赋值至少需要一个数字。');
      return null;
    }

    const semicolon = this.consume('SEMICOLON', '数据赋值缺少 ";"。');
    return {
      type: 'DataAssignment',
      target: target.lexeme,
      targetSpan: target.span,
      values,
      span: mergeSpans(target.span, (semicolon ?? target).span),
    };
  }

  private parseStatement() {
    if (this.match('MAX')) {
      return this.parseObjective('max', this.previous());
    }

    if (this.match('MIN')) {
      return this.parseObjective('min', this.previous());
    }

    if (this.check('ATWORD') && this.peek().lexeme.toUpperCase() === '@FOR') {
      return this.parseForStatement();
    }

    return this.parseConstraintStatement(true);
  }

  private parseObjective(sense: 'max' | 'min', token: Token): ObjectiveStatement | null {
    this.consume('EQUAL', `${token.lexeme.toUpperCase()} 后缺少 "="。`);
    const expression = this.parseExpression();
    if (!expression) {
      return null;
    }

    const semicolon = this.consume('SEMICOLON', '目标函数缺少 ";"。');
    return {
      type: 'ObjectiveStatement',
      sense,
      expression,
      span: mergeSpans(token.span, (semicolon ?? token).span),
    };
  }

  private parseForStatement(): ForStatement | null {
    const atWord = this.advance();
    this.consume('LPAREN', '@FOR 后缺少 "("。');
    const setName = this.consume('IDENTIFIER', '@FOR 缺少集合名称。');
    this.consume('LPAREN', '集合迭代器缺少 "("。');
    const iteratorTokens = this.parseIdentifierTokens('RPAREN', '集合迭代器缺少名称。');
    this.consume('RPAREN', '集合迭代器缺少 ")"。');
    this.consume('COLON', '@FOR 条件缺少 ":"。');

    const body = this.parseConstraintStatement(false);
    this.consume('RPAREN', '@FOR 缺少结束 ")"。');
    const semicolon = this.consume('SEMICOLON', '@FOR 语句缺少 ";"。');

    if (!setName || iteratorTokens.length === 0 || !body) {
      return null;
    }

    return {
      type: 'ForStatement',
      setName: setName.lexeme,
      iterator: iteratorTokens[0].lexeme,
      iterators: iteratorTokens.map((token) => token.lexeme),
      setSpan: setName.span,
      iteratorSpan: iteratorTokens[0].span,
      iteratorSpans: iteratorTokens.map((token) => token.span),
      body,
      span: mergeSpans(atWord.span, (semicolon ?? atWord).span),
    };
  }

  private parseConstraintStatement(expectSemicolon: boolean): ConstraintStatement | null {
    const statementStart = this.peek();
    let label: string | undefined;
    let labelSpan: SourceSpan | undefined;

    if (this.check('IDENTIFIER') && this.checkNext('COLON')) {
      const labelToken = this.advance();
      label = labelToken.lexeme;
      labelSpan = labelToken.span;
      this.advance();
    }

    const left = this.parseExpression();
    if (!left) {
      return null;
    }

    const relationToken = this.advanceIfRelation();
    if (!relationToken) {
      this.addDiagnosticAtCurrent('约束缺少 <=、>= 或 =。');
      return null;
    }

    const right = this.parseExpression();
    if (!right) {
      return null;
    }

    const semicolon = expectSemicolon
      ? this.consume('SEMICOLON', '约束语句缺少 ";"。')
      : null;

    return {
      type: 'ConstraintStatement',
      label,
      labelSpan,
      left,
      relation: relationToken.type === 'LE' ? '<=' : relationToken.type === 'GE' ? '>=' : '=',
      right,
      span: mergeSpans(statementStart.span, (semicolon ?? right).span),
    };
  }

  private parseExpression(): Expression | null {
    return this.parseAdditive();
  }

  private parseAdditive(): Expression | null {
    let expression = this.parseMultiplicative();
    if (!expression) {
      return null;
    }

    while (this.match('PLUS') || this.match('MINUS')) {
      const operatorToken = this.previous();
      const right = this.parseMultiplicative();
      if (!right) {
        return expression;
      }

      const binaryExpr: BinaryExpr = {
        type: 'BinaryExpr',
        operator: operatorToken.type === 'PLUS' ? '+' : '-',
        left: expression,
        right,
        span: mergeSpans(expression.span, right.span),
      };
      expression = binaryExpr;
    }

    return expression;
  }

  private parseMultiplicative(): Expression | null {
    let expression = this.parseUnary();
    if (!expression) {
      return null;
    }

    while (this.match('STAR')) {
      const right = this.parseUnary();
      if (!right) {
        return expression;
      }

      expression = {
        type: 'BinaryExpr',
        operator: '*',
        left: expression,
        right,
        span: mergeSpans(expression.span, right.span),
      } satisfies BinaryExpr;
    }

    return expression;
  }

  private parseUnary(): Expression | null {
    if (this.match('PLUS') || this.match('MINUS')) {
      const operator = this.previous();
      const argument = this.parseUnary();
      if (!argument) {
        return null;
      }

      return {
        type: 'UnaryExpr',
        operator: operator.type === 'PLUS' ? '+' : '-',
        argument,
        span: mergeSpans(operator.span, argument.span),
      } satisfies UnaryExpr;
    }

    return this.parsePrimary();
  }

  private parsePrimary(): Expression | null {
    if (this.match('NUMBER')) {
      const token = this.previous();
      return {
        type: 'NumberLiteral',
        value: token.lexeme,
        span: token.span,
      } satisfies NumberLiteral;
    }

    if (this.match('IDENTIFIER')) {
      const token = this.previous();
      if (!this.match('LPAREN')) {
        return {
          type: 'IdentifierExpr',
          name: token.lexeme,
          span: token.span,
        } satisfies IdentifierExpr;
      }

      const args: Expression[] = [];
      if (!this.check('RPAREN')) {
        do {
          const argument = this.parseExpression();
          if (!argument) {
            break;
          }
          args.push(argument);
        } while (this.match('COMMA'));
      }

      const closing = this.consume('RPAREN', '索引引用缺少 ")"。') ?? token;
      return {
        type: 'ReferenceExpr',
        target: token.lexeme,
        targetSpan: token.span,
        args,
        span: mergeSpans(token.span, closing.span),
      } satisfies ReferenceExpr;
    }

    if (this.match('LPAREN')) {
      const open = this.previous();
      const expression = this.parseExpression();
      const close = this.consume('RPAREN', '表达式缺少 ")"。');
      if (!expression) {
        return null;
      }

      if (close) {
        expression.span = mergeSpans(open.span, close.span);
      }
      return expression;
    }

    if (this.check('ATWORD')) {
      if (this.peek().lexeme.toUpperCase() === '@SUM') {
        return this.parseSumExpression();
      }

      const token = this.advance();
      this.addDiagnosticAtSpan(
        token.span,
        `当前仅支持标准 LP 子集，不支持 "${token.lexeme.toUpperCase()}"。`,
      );
      return null;
    }

    this.addDiagnosticAtCurrent('缺少表达式。');
    return null;
  }

  private parseSumExpression(): SumExpr | null {
    const sumToken = this.advance();
    this.consume('LPAREN', '@SUM 后缺少 "("。');
    const setName = this.consume('IDENTIFIER', '@SUM 缺少集合名称。');
    this.consume('LPAREN', '@SUM 迭代器缺少 "("。');
    const iteratorTokens = this.parseIdentifierTokens('RPAREN', '@SUM 迭代器缺少名称。');
    this.consume('RPAREN', '@SUM 迭代器缺少 ")"。');
    this.consume('COLON', '@SUM 缺少 ":"。');
    const body = this.parseExpression();
    const closing = this.consume('RPAREN', '@SUM 缺少结束 ")"。');

    if (!setName || iteratorTokens.length === 0 || !body) {
      return null;
    }

    return {
      type: 'SumExpr',
      setName: setName.lexeme,
      iterator: iteratorTokens[0].lexeme,
      iterators: iteratorTokens.map((token) => token.lexeme),
      setSpan: setName.span,
      iteratorSpan: iteratorTokens[0].span,
      iteratorSpans: iteratorTokens.map((token) => token.span),
      body,
      span: mergeSpans(sumToken.span, (closing ?? setName).span),
    };
  }

  private parseSignedNumberLiteral() {
    let sign = '';
    let signToken: Token | null = null;

    if (this.match('PLUS') || this.match('MINUS')) {
      signToken = this.previous();
      sign = signToken.type === 'MINUS' ? '-' : '';
    }

    if (!this.match('NUMBER')) {
      if (signToken) {
        this.current -= 1;
      }
      return null;
    }

    const numberToken = this.previous();
    return {
      type: 'NumberLiteral',
      value: `${sign}${numberToken.lexeme}`,
      span: signToken ? mergeSpans(signToken.span, numberToken.span) : numberToken.span,
    } satisfies NumberLiteral;
  }

  private parseIdentifierTokens(until: TokenType, emptyMessage: string) {
    const identifiers: Token[] = [];

    while (!this.check(until) && !this.isAtEnd()) {
      const token = this.consume('IDENTIFIER', emptyMessage);
      if (!token) {
        break;
      }

      identifiers.push(token);
      if (!this.match('COMMA')) {
        break;
      }
    }

    if (identifiers.length === 0) {
      this.addDiagnosticAtCurrent(emptyMessage);
    }

    return identifiers;
  }

  private parseSetMembers(until: TokenType, emptyMessage: string) {
    const members: Array<{ value: string; span: SourceSpan }> = [];

    while (!this.check(until) && !this.isAtEnd()) {
      const startToken = this.consumeSetMemberToken(emptyMessage);
      if (!startToken) {
        break;
      }

      if (this.match('DOT_DOT')) {
        const endToken = this.consumeSetMemberToken('集合范围缺少结束成员。');
        if (!endToken) {
          break;
        }

        members.push(...this.expandSetMemberRange(startToken, endToken));
      } else {
        members.push({
          value: startToken.lexeme,
          span: startToken.span,
        });
      }

      if (!this.match('COMMA')) {
        break;
      }
    }

    if (members.length === 0) {
      this.addDiagnosticAtCurrent(emptyMessage);
    }

    return members;
  }

  private consumeSetMemberToken(message: string) {
    if (this.check('IDENTIFIER') || this.check('NUMBER')) {
      return this.advance();
    }

    this.addDiagnosticAtCurrent(message);
    return null;
  }

  private advanceIfRelation() {
    if (this.match('LE') || this.match('GE') || this.match('EQUAL')) {
      return this.previous();
    }

    return null;
  }

  private synchronizeStatement() {
    this.synchronizeTo('SEMICOLON', 'END', 'ENDSETS', 'ENDDATA');
    this.match('SEMICOLON');
  }

  private synchronizeTo(...tokenTypes: TokenType[]) {
    while (!this.isAtEnd()) {
      if (tokenTypes.includes(this.peek().type)) {
        return;
      }

      this.advance();
    }
  }

  private consume(type: TokenType, message: string) {
    if (this.check(type)) {
      return this.advance();
    }

    this.addDiagnosticAtCurrent(message);
    return null;
  }

  private match(type: TokenType) {
    if (!this.check(type)) {
      return false;
    }

    this.advance();
    return true;
  }

  private check(type: TokenType) {
    if (this.isAtEnd()) {
      return type === 'EOF';
    }

    return this.peek().type === type;
  }

  private checkNext(type: TokenType) {
    if (this.current + 1 >= this.tokens.length) {
      return false;
    }

    return this.tokens[this.current + 1]?.type === type;
  }

  private advance() {
    if (!this.isAtEnd()) {
      this.current += 1;
    }

    return this.previous();
  }

  private previous() {
    return this.tokens[this.current - 1];
  }

  private peek() {
    return this.tokens[this.current];
  }

  private isAtEnd() {
    return this.peek().type === 'EOF';
  }

  private addDiagnosticAtCurrent(message: string) {
    this.addDiagnosticAtSpan(this.peek().span, message);
  }

  private addDiagnosticAtSpan(span: SourceSpan, message: string) {
    this.diagnostics.push({
      message,
      startLine: span.startLine,
      startColumn: span.startColumn,
      endLine: span.endLine,
      endColumn: span.endColumn,
      severity: 'error',
      source: 'parser',
    });
  }

  private expandSetMemberRange(startToken: Token, endToken: Token) {
    const rangeSpan = mergeSpans(startToken.span, endToken.span);
    const numericRange = expandNumericMemberRange(startToken.lexeme, endToken.lexeme);
    if (numericRange) {
      return numericRange.map((value) => ({ value, span: rangeSpan }));
    }

    const letterRange = expandLetterMemberRange(startToken.lexeme, endToken.lexeme);
    if (letterRange) {
      return letterRange.map((value) => ({ value, span: rangeSpan }));
    }

    this.addDiagnosticAtSpan(rangeSpan, '集合范围语法仅支持整数区间或单字母区间。');
    return [{ value: startToken.lexeme, span: startToken.span }];
  }
}

function mergeSpans(left: SourceSpan, right: SourceSpan): SourceSpan {
  return {
    startLine: left.startLine,
    startColumn: left.startColumn,
    endLine: right.endLine,
    endColumn: right.endColumn,
  };
}

function expandNumericMemberRange(start: string, end: string) {
  if (!/^\d+$/.test(start) || !/^\d+$/.test(end)) {
    return null;
  }

  const startValue = Number(start);
  const endValue = Number(end);
  const step = startValue <= endValue ? 1 : -1;
  const values: string[] = [];

  for (let current = startValue; step > 0 ? current <= endValue : current >= endValue; current += step) {
    values.push(String(current));
  }

  return values;
}

function expandLetterMemberRange(start: string, end: string) {
  if (!/^[A-Za-z]$/.test(start) || !/^[A-Za-z]$/.test(end)) {
    return null;
  }

  const startCode = start.charCodeAt(0);
  const endCode = end.charCodeAt(0);
  const bothUppercase = start === start.toUpperCase() && end === end.toUpperCase();
  const bothLowercase = start === start.toLowerCase() && end === end.toLowerCase();
  if (!bothUppercase && !bothLowercase) {
    return null;
  }

  const step = startCode <= endCode ? 1 : -1;
  const values: string[] = [];

  for (let current = startCode; step > 0 ? current <= endCode : current >= endCode; current += step) {
    values.push(String.fromCharCode(current));
  }

  return values;
}
