import type { Diagnostic } from '../../domain/model/types';
import { lex } from '../../domain/lingo/lexer';
import { parseTokens } from '../../domain/lingo/parser';
import { analyzeProgram } from '../../domain/lingo/semantic';
import type {
  ConstraintStatement,
  Expression,
  ForStatement,
  Program,
  ReferenceExpr,
  SumExpr,
} from '../../domain/lingo/ast';
import type { SourceSpan } from '../../domain/lingo/tokenTypes';

export type SymbolKind = 'set' | 'param' | 'var' | 'constraint';

export interface SymbolRecord {
  name: string;
  kind: SymbolKind;
  declarationSpan: SourceSpan;
  references: SourceSpan[];
  indexSet?: string;
}

export interface HoverInfo {
  name: string;
  kind: SymbolKind;
  declarationLine: number;
  indexSet?: string;
}

export interface LpSourceAnalysis {
  diagnostics: Diagnostic[];
  program: Program | null;
  symbolTable: Map<string, SymbolRecord>;
  variableCount: number | null;
  constraintCount: number | null;
}

let cachedSource: string | null = null;
let cachedAnalysis: LpSourceAnalysis | null = null;

export function analyzeLpSource(source: string): LpSourceAnalysis {
  if (cachedSource === source && cachedAnalysis) {
    return cachedAnalysis;
  }

  const lexResult = lex(source);
  const parseResult = parseTokens(lexResult.tokens);
  const diagnostics = [...lexResult.diagnostics, ...parseResult.diagnostics];

  let symbolTable = new Map<string, SymbolRecord>();
  let variableCount: number | null = null;
  let constraintCount: number | null = null;
  if (parseResult.program) {
    const semanticResult = analyzeProgram(parseResult.program);
    diagnostics.push(...semanticResult.diagnostics);
    symbolTable = buildSymbolTable(parseResult.program, semanticResult.symbolTable);
    if (semanticResult.diagnostics.length === 0) {
      const stats = buildEditorStats(parseResult.program, semanticResult.symbolTable, symbolTable);
      variableCount = stats.variableCount;
      constraintCount = stats.constraintCount;
    }
  }

  const analysis = {
    diagnostics,
    program: parseResult.program,
    symbolTable,
    variableCount,
    constraintCount,
  } satisfies LpSourceAnalysis;

  cachedSource = source;
  cachedAnalysis = analysis;
  return analysis;
}

export function resetLpSourceAnalysisCache() {
  cachedSource = null;
  cachedAnalysis = null;
}

export function getWordAtPosition(source: string, lineNumber: number, column: number) {
  const line = getLineAtPosition(source, lineNumber);
  const index = Math.max(0, column - 1);

  let start = index;
  while (start > 0 && /[A-Za-z0-9_]/.test(line[start - 1] ?? '')) {
    start -= 1;
  }

  let end = index;
  while (end < line.length && /[A-Za-z0-9_]/.test(line[end] ?? '')) {
    end += 1;
  }

  const word = line.slice(start, end);
  return word.length > 0 ? word : null;
}

function getLineAtPosition(source: string, lineNumber: number) {
  if (lineNumber <= 1) {
    return readLine(source, 0);
  }

  let currentLine = 1;
  let offset = 0;

  while (offset < source.length && currentLine < lineNumber) {
    const char = source[offset];
    if (char === '\r') {
      if (source[offset + 1] === '\n') {
        offset += 1;
      }
      currentLine += 1;
    } else if (char === '\n') {
      currentLine += 1;
    }

    offset += 1;
  }

  return currentLine === lineNumber ? readLine(source, offset) : '';
}

function readLine(source: string, startOffset: number) {
  let endOffset = startOffset;

  while (endOffset < source.length) {
    const char = source[endOffset];
    if (char === '\r' || char === '\n') {
      break;
    }
    endOffset += 1;
  }

  return source.slice(startOffset, endOffset);
}

export function getSymbolAtPosition(source: string, lineNumber: number, column: number) {
  const word = getWordAtPosition(source, lineNumber, column);
  if (!word) {
    return null;
  }

  const analysis = analyzeLpSource(source);
  return analysis.symbolTable.get(word) ?? null;
}

export function getHoverInfoForSymbol(symbol: SymbolRecord): HoverInfo {
  return {
    name: symbol.name,
    kind: symbol.kind,
    declarationLine: symbol.declarationSpan.startLine,
    indexSet: symbol.indexSet,
  };
}

export function getHoverInfoAtPosition(source: string, lineNumber: number, column: number) {
  const symbol = getSymbolAtPosition(source, lineNumber, column);
  if (!symbol) {
    return null;
  }

  return getHoverInfoForSymbol(symbol);
}

export function getReferenceSpansForSymbol(symbol: SymbolRecord) {
  const spans = [symbol.declarationSpan, ...symbol.references];
  const uniqueSpans = new Map<string, SourceSpan>();

  spans.forEach((span) => {
    uniqueSpans.set(
      [span.startLine, span.startColumn, span.endLine, span.endColumn].join(':'),
      span,
    );
  });

  return [...uniqueSpans.values()].sort((left, right) => {
    if (left.startLine !== right.startLine) {
      return left.startLine - right.startLine;
    }

    return left.startColumn - right.startColumn;
  });
}

export function getReferenceSpansAtPosition(source: string, lineNumber: number, column: number) {
  const symbol = getSymbolAtPosition(source, lineNumber, column);
  if (!symbol) {
    return [];
  }

  return getReferenceSpansForSymbol(symbol);
}

export function formatSymbolKind(kind: SymbolKind) {
  if (kind === 'set') {
    return '集合';
  }

  if (kind === 'param') {
    return '参数';
  }

  if (kind === 'var') {
    return '变量';
  }

  if (kind === 'constraint') {
    return '约束';
  }

  return '符号';
}

function buildSymbolTable(
  program: Program,
  semanticSymbols: ReturnType<typeof analyzeProgram>['symbolTable'],
) {
  const table = new Map<string, SymbolRecord>();

  const ensureSymbol = (
    name: string,
    kind: SymbolKind,
    declarationSpan: SourceSpan,
    indexSet?: string,
  ) => {
    if (!table.has(name)) {
      table.set(name, {
        name,
        kind,
        declarationSpan,
        references: [],
        indexSet,
      });
    }

    return table.get(name)!;
  };

  const addReference = (name: string, span: SourceSpan, fallback?: { kind: SymbolKind }) => {
    const symbol = table.get(name);
    if (symbol) {
      symbol.references.push(span);
      return symbol;
    }

    if (fallback) {
      const created = ensureSymbol(name, fallback.kind, span);
      return created;
    }

    return null;
  };

  for (const setDefinition of program.setDefinitions) {
    ensureSymbol(setDefinition.name, 'set', setDefinition.nameSpan);

    for (const attribute of setDefinition.attributes) {
      const setSymbol = semanticSymbols.sets.get(setDefinition.name);
      ensureSymbol(
        attribute,
        semanticSymbols.dataAssignments.has(attribute) ? 'param' : 'var',
        setDefinition.attributeSpans[attribute],
        setSymbol ? formatIndexSet(setSymbol) : undefined,
      );
    }
  }

  for (const assignment of program.dataAssignments) {
    if (!semanticSymbols.attributeToSet.has(assignment.target)) {
      ensureSymbol(assignment.target, 'param', assignment.targetSpan);
    }
  }

  for (const statement of program.statements) {
    if (statement.type === 'ConstraintStatement' && statement.label && statement.labelSpan) {
      ensureSymbol(statement.label, 'constraint', statement.labelSpan);
    }

    if (statement.type === 'ObjectiveStatement') {
      visitExpression(statement.expression, new Map(), addReference, ensureSymbol, semanticSymbols);
      continue;
    }

    if (statement.type === 'ConstraintStatement') {
      visitConstraint(statement, new Map(), addReference, ensureSymbol, semanticSymbols);
      continue;
    }

    if (statement.type === 'ForStatement') {
      addReference(statement.setName, statement.setSpan);
      const scope = new Map<string, string>();
      const setSymbol = semanticSymbols.sets.get(statement.setName);
      if (setSymbol) {
        getIndexSetNames(setSymbol).forEach((setName, index) => {
          scope.set(statement.iterators[index], setName);
        });
      }
      visitConstraint(statement.body, scope, addReference, ensureSymbol, semanticSymbols);
    }
  }

  return table;
}

function buildEditorStats(
  program: Program,
  semanticSymbols: ReturnType<typeof analyzeProgram>['symbolTable'],
  symbols: Map<string, SymbolRecord>,
) {
  const variableNames = new Set<string>();
  let constraintCount = 0;

  const visitExpressionForVariables = (
    expression: Expression,
    scope: Map<string, string>,
  ) => {
    switch (expression.type) {
      case 'NumberLiteral':
        return;
      case 'IdentifierExpr':
        if (scope.has(expression.name)) {
          return;
        }
        if (semanticSymbols.dataAssignments.has(expression.name) || semanticSymbols.sets.has(expression.name)) {
          return;
        }
        variableNames.add(expression.name);
        return;
      case 'ReferenceExpr': {
        if (expression.args.length === 0) {
          visitExpressionForVariables(
            {
              type: 'IdentifierExpr',
              name: expression.target,
              span: expression.span,
            },
            scope,
          );
          return;
        }

        if (semanticSymbols.dataAssignments.has(expression.target)) {
          return;
        }

        const members = resolveReferenceMembers(expression, scope);
        if (!members) {
          return;
        }

        variableNames.add(`${expression.target}(${members.join(',')})`);
        return;
      }
      case 'UnaryExpr':
        visitExpressionForVariables(expression.argument, scope);
        return;
      case 'BinaryExpr':
        visitExpressionForVariables(expression.left, scope);
        visitExpressionForVariables(expression.right, scope);
        return;
      case 'SumExpr': {
        const setSymbol = semanticSymbols.sets.get(expression.setName);
        if (!setSymbol) {
          return;
        }

        expandIteratorMembers(setSymbol, semanticSymbols, expression.iterators).forEach((iteration) => {
          const nextScope = new Map(scope);
          iteration.bindings.forEach((member, iterator) => {
            nextScope.set(iterator, member);
          });
          visitExpressionForVariables(expression.body, nextScope);
        });
        return;
      }
      default:
        return;
    }
  };

  const countExpandedConstraint = (statement: ConstraintStatement, scope: Map<string, string>) => {
    visitExpressionForVariables(statement.left, scope);
    visitExpressionForVariables(statement.right, scope);

    if (!isDirectNonNegativeConstraint(statement, scope, symbols)) {
      constraintCount += 1;
    }
  };

  program.statements.forEach((statement) => {
    if (statement.type === 'ObjectiveStatement') {
      visitExpressionForVariables(statement.expression, new Map());
      return;
    }

    if (statement.type === 'ConstraintStatement') {
      countExpandedConstraint(statement, new Map());
      return;
    }

    if (statement.type === 'ForStatement') {
      const setSymbol = semanticSymbols.sets.get(statement.setName);
      if (!setSymbol) {
        return;
      }

      expandIteratorMembers(setSymbol, semanticSymbols, statement.iterators).forEach((iteration) => {
        const scope = new Map<string, string>();
        iteration.bindings.forEach((member, iterator) => {
          scope.set(iterator, member);
        });
        countExpandedConstraint(statement.body, scope);
      });
    }
  });

  return {
    variableCount: Array.from(variableNames).length,
    constraintCount,
  };
}

function resolveReferenceMembers(
  expression: ReferenceExpr,
  scope: Map<string, string>,
) {
  return expression.args.map((indexArg) => {
    if (indexArg.type === 'IdentifierExpr') {
      return scope.get(indexArg.name) ?? indexArg.name;
    }

    if (indexArg.type === 'NumberLiteral') {
      return indexArg.value;
    }

    return null;
  }).every((member) => member !== null)
    ? (expression.args.map((indexArg) => {
        if (indexArg.type === 'IdentifierExpr') {
          return scope.get(indexArg.name) ?? indexArg.name;
        }

        return indexArg.type === 'NumberLiteral' ? indexArg.value : '';
      }) as string[])
    : null;
}

function isDirectNonNegativeConstraint(
  statement: ConstraintStatement,
  scope: Map<string, string>,
  symbols: Map<string, SymbolRecord>,
) {
  if (statement.relation !== '>=') {
    return false;
  }

  if (statement.right.type !== 'NumberLiteral' || statement.right.value !== '0') {
    return false;
  }

  const variableName = getDirectVariableName(statement.left, scope, symbols);
  return variableName !== null;
}

function getDirectVariableName(
  expression: Expression,
  scope: Map<string, string>,
  symbols: Map<string, SymbolRecord>,
): string | null {
  if (expression.type === 'IdentifierExpr') {
    if (scope.has(expression.name)) {
      return null;
    }

    const symbol = symbols.get(expression.name);
    return symbol?.kind === 'var' && !symbol.indexSet ? expression.name : null;
  }

  if (expression.type === 'ReferenceExpr') {
    const symbol = symbols.get(expression.target);
    if (symbol?.kind !== 'var') {
      return null;
    }

    const members = resolveReferenceMembers(expression, scope);
    return members ? `${expression.target}(${members.join(',')})` : null;
  }

  return null;
}

function visitConstraint(
  statement: ConstraintStatement,
  scope: Map<string, string>,
  addReference: (name: string, span: SourceSpan, fallback?: { kind: SymbolKind }) => SymbolRecord | null,
  ensureSymbol: (
    name: string,
    kind: SymbolKind,
    declarationSpan: SourceSpan,
    indexSet?: string,
  ) => SymbolRecord,
  semanticSymbols: ReturnType<typeof analyzeProgram>['symbolTable'],
) {
  visitExpression(statement.left, scope, addReference, ensureSymbol, semanticSymbols);
  visitExpression(statement.right, scope, addReference, ensureSymbol, semanticSymbols);
}

function visitExpression(
  expression: Expression,
  scope: Map<string, string>,
  addReference: (name: string, span: SourceSpan, fallback?: { kind: SymbolKind }) => SymbolRecord | null,
  ensureSymbol: (
    name: string,
    kind: SymbolKind,
    declarationSpan: SourceSpan,
    indexSet?: string,
  ) => SymbolRecord,
  semanticSymbols: ReturnType<typeof analyzeProgram>['symbolTable'],
) {
  switch (expression.type) {
    case 'NumberLiteral':
      return;
    case 'IdentifierExpr':
      if (scope.has(expression.name)) {
        return;
      }

      if (semanticSymbols.sets.has(expression.name) || semanticSymbols.attributeToSet.has(expression.name)) {
        addReference(expression.name, expression.span);
        return;
      }

      if (semanticSymbols.dataAssignments.has(expression.name)) {
        addReference(expression.name, expression.span);
        return;
      }

      addReference(expression.name, expression.span, { kind: 'var' }) ??
        ensureSymbol(expression.name, 'var', expression.span);
      return;
    case 'ReferenceExpr':
      visitReference(expression, addReference, semanticSymbols);
      return;
    case 'UnaryExpr':
      visitExpression(expression.argument, scope, addReference, ensureSymbol, semanticSymbols);
      return;
    case 'BinaryExpr':
      visitExpression(expression.left, scope, addReference, ensureSymbol, semanticSymbols);
      visitExpression(expression.right, scope, addReference, ensureSymbol, semanticSymbols);
      return;
    case 'SumExpr':
      visitSum(expression, scope, addReference, ensureSymbol, semanticSymbols);
      return;
    default:
      return;
  }
}

function visitReference(
  expression: ReferenceExpr,
  addReference: (name: string, span: SourceSpan, fallback?: { kind: SymbolKind }) => SymbolRecord | null,
  semanticSymbols: ReturnType<typeof analyzeProgram>['symbolTable'],
) {
  if (semanticSymbols.attributeToSet.has(expression.target) || semanticSymbols.dataAssignments.has(expression.target)) {
    addReference(expression.target, expression.targetSpan);
    return;
  }

  addReference(expression.target, expression.targetSpan, { kind: 'var' });
}

function visitSum(
  expression: SumExpr,
  scope: Map<string, string>,
  addReference: (name: string, span: SourceSpan, fallback?: { kind: SymbolKind }) => SymbolRecord | null,
  ensureSymbol: (
    name: string,
    kind: SymbolKind,
    declarationSpan: SourceSpan,
    indexSet?: string,
  ) => SymbolRecord,
  semanticSymbols: ReturnType<typeof analyzeProgram>['symbolTable'],
) {
  addReference(expression.setName, expression.setSpan);
  const nextScope = new Map(scope);
  const setSymbol = semanticSymbols.sets.get(expression.setName);
  if (setSymbol) {
    getIndexSetNames(setSymbol).forEach((setName, index) => {
      nextScope.set(expression.iterators[index], setName);
    });
  }
  visitExpression(expression.body, nextScope, addReference, ensureSymbol, semanticSymbols);
}

function getIndexSetNames(setSymbol: ReturnType<typeof analyzeProgram>['symbolTable']['sets'] extends Map<string, infer T> ? T : never) {
  return setSymbol.kind === 'product' ? setSymbol.parentSetNames : [setSymbol.name];
}

function formatIndexSet(setSymbol: ReturnType<typeof analyzeProgram>['symbolTable']['sets'] extends Map<string, infer T> ? T : never) {
  return getIndexSetNames(setSymbol).join(' × ');
}

function expandIteratorMembers(
  setSymbol: ReturnType<typeof analyzeProgram>['symbolTable']['sets'] extends Map<string, infer T> ? T : never,
  semanticSymbols: ReturnType<typeof analyzeProgram>['symbolTable'],
  iterators: string[] = getIndexSetNames(setSymbol),
) {
  const indexSetNames = getIndexSetNames(setSymbol);
  const expansions: Array<{ bindings: Map<string, string> }> = [];

  const visit = (depth: number, bindings: Map<string, string>) => {
    if (depth >= indexSetNames.length) {
      expansions.push({
        bindings: new Map(bindings),
      });
      return;
    }

    const currentSet = semanticSymbols.sets.get(indexSetNames[depth]);
    if (!currentSet) {
      return;
    }

    currentSet.members.forEach((member) => {
      const nextBindings = new Map(bindings);
      nextBindings.set(iterators[depth], member);
      visit(depth + 1, nextBindings);
    });
  };

  visit(0, new Map());
  return expansions;
}
