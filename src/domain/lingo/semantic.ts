import type { NativeVariableDomainSpec } from '../model/nativeModel';
import {
  buildExternalDataPlaceholderValues,
  type ExternalDataRequest,
  type ExternalDataTargetShape,
} from '../model/externalData';
import type { Diagnostic } from '../model/types';
import type {
  ConstraintStatement,
  Expression,
  ForStatement,
  Program,
  ReferenceExpr,
  SumExpr,
  VariableDirectiveStatement,
} from './ast';
import {
  buildSetSymbol,
  expandSetTuples,
  formatTupleVariableName,
  getDimensionSetNames,
  getSetArity,
  type DataSymbol,
  type SetSymbol,
  type SymbolTable,
} from './symbolTable';

interface AnalysisResult {
  diagnostics: Diagnostic[];
  symbolTable: SymbolTable;
}

type IteratorScope = Map<string, string>;

export function analyzeProgram(program: Program): AnalysisResult {
  const diagnostics: Diagnostic[] = [];
  const sets = new Map<string, SetSymbol>();
  const attributeToSet = new Map<string, string>();
  const dataAssignments = new Map<string, DataSymbol>();
  const scalarParameters = new Set<string>();

  for (const definition of program.setDefinitions) {
    if (sets.has(definition.name)) {
      diagnostics.push(toDiagnostic(definition.span, `集合 "${definition.name}" 重复定义。`, 'semantic'));
      continue;
    }

    sets.set(definition.name, buildSetSymbol(definition));

    for (const attribute of definition.attributes) {
      if (attributeToSet.has(attribute)) {
        diagnostics.push(
          toDiagnostic(definition.span, `属性 "${attribute}" 不能同时属于多个集合。`, 'semantic'),
        );
        continue;
      }

      attributeToSet.set(attribute, definition.name);
    }
  }

  for (const setSymbol of sets.values()) {
    if (setSymbol.kind !== 'product') {
      continue;
    }

    if (setSymbol.parentSets.length !== 2) {
      diagnostics.push(
        toDiagnostic(
          setSymbol.declaration.span,
          `当前阶段仅支持二维乘积集合，"${setSymbol.name}" 需要恰好 2 个父集合。`,
          'semantic',
        ),
      );
      continue;
    }

    for (const parentSetName of setSymbol.parentSets) {
      const parentSet = sets.get(parentSetName);
      if (!parentSet || parentSet.kind !== 'primitive') {
        diagnostics.push(
          toDiagnostic(
            setSymbol.declaration.span,
            `乘积集合 "${setSymbol.name}" 依赖未声明的一维集合 "${parentSetName}"。`,
            'semantic',
          ),
        );
      }
    }
  }

  const symbolTable: SymbolTable = {
    program,
    sets,
    attributeToSet,
    dataAssignments,
    scalarParameters,
    scalarDecisionVariables: new Map(),
    indexedDecisionTargets: new Map(),
    variableDomains: new Map<string, NativeVariableDomainSpec>(),
    externalDataRequests: [],
  };

  for (const assignment of program.dataAssignments) {
    if (dataAssignments.has(assignment.target)) {
      diagnostics.push(
        toDiagnostic(assignment.span, `数据 "${assignment.target}" 重复赋值。`, 'semantic'),
      );
      continue;
    }

    const setName = attributeToSet.get(assignment.target);
    const externalShape = assignment.externalSource
      ? inferExternalDataTargetShape(assignment.target, setName, symbolTable)
      : null;

    if (assignment.externalSource && externalShape) {
      symbolTable.externalDataRequests.push({
        target: assignment.target,
        source: assignment.externalSource,
        shape: externalShape,
      });
    } else if (setName) {
      const setSymbol = sets.get(setName);
      if (setSymbol) {
        const expectedCount = expandSetTuples(setSymbol, sets).length;
        if (assignment.values.length !== expectedCount) {
          diagnostics.push(
            toDiagnostic(
              assignment.span,
              `属性 "${assignment.target}" 的数据个数应为 ${expectedCount}。`,
              'semantic',
            ),
          );
        }
      }
    } else if (assignment.values.length !== 1) {
      diagnostics.push(
        toDiagnostic(assignment.span, `标量 "${assignment.target}" 只能赋一个数值。`, 'semantic'),
      );
    } else {
      scalarParameters.add(assignment.target);
    }

    dataAssignments.set(assignment.target, {
      target: assignment.target,
      values: assignment.externalSource && externalShape
        ? buildExternalDataPlaceholderValues(externalShape)
        : assignment.values.map((value) => value.value),
      declaration: assignment,
    });
  }

  let objectiveCount = 0;
  let constraintCount = 0;

  for (const statement of program.statements) {
    if (statement.type === 'ObjectiveStatement') {
      objectiveCount += 1;
      analyzeExpression(statement.expression, new Map(), diagnostics, symbolTable);
      continue;
    }

    if (statement.type === 'ConstraintStatement') {
      constraintCount += 1;
      analyzeConstraint(statement, new Map(), diagnostics, symbolTable);
      continue;
    }

    if (statement.type === 'ForStatement') {
      if (statement.body.type === 'ConstraintStatement') {
        constraintCount += 1;
      }
      analyzeForStatement(statement, diagnostics, symbolTable);
      continue;
    }

    analyzeVariableDirective(statement, new Map(), diagnostics, symbolTable);
  }

  if (objectiveCount === 0) {
    diagnostics.push(toDiagnostic(program.span, '模型缺少目标函数。', 'semantic'));
  }

  if (objectiveCount > 1) {
    diagnostics.push(toDiagnostic(program.span, '模型只允许一个目标函数。', 'semantic'));
  }

  if (constraintCount === 0) {
    diagnostics.push(toDiagnostic(program.span, '模型至少需要一条约束。', 'semantic'));
  }

  return {
    diagnostics,
    symbolTable,
  };
}

function analyzeForStatement(
  statement: ForStatement,
  diagnostics: Diagnostic[],
  symbolTable: SymbolTable,
) {
  const scope = buildIteratorScope(
    statement.setName,
    statement.iterators,
    statement.iteratorSpans,
    diagnostics,
    symbolTable,
  );
  if (!scope) {
    return;
  }

  if (statement.body.type === 'ConstraintStatement') {
    analyzeConstraint(statement.body, scope, diagnostics, symbolTable);
    return;
  }

  analyzeVariableDirective(statement.body, scope, diagnostics, symbolTable);
}

function analyzeConstraint(
  statement: ConstraintStatement,
  scope: IteratorScope,
  diagnostics: Diagnostic[],
  symbolTable: SymbolTable,
) {
  analyzeExpression(statement.left, scope, diagnostics, symbolTable);
  analyzeExpression(statement.right, scope, diagnostics, symbolTable);
}

function analyzeExpression(
  expression: Expression,
  scope: IteratorScope,
  diagnostics: Diagnostic[],
  symbolTable: SymbolTable,
) {
  switch (expression.type) {
    case 'NumberLiteral':
      return;
    case 'IdentifierExpr':
      if (scope.has(expression.name)) {
        diagnostics.push(
          toDiagnostic(
            expression.span,
            `迭代器 "${expression.name}" 只能用于索引引用。`,
            'semantic',
          ),
        );
        return;
      }

      if (symbolTable.sets.has(expression.name)) {
        diagnostics.push(
          toDiagnostic(expression.span, `集合 "${expression.name}" 不能直接参与线性表达式。`, 'semantic'),
        );
        return;
      }

      if (!symbolTable.dataAssignments.has(expression.name) && !symbolTable.attributeToSet.has(expression.name)) {
        symbolTable.scalarDecisionVariables.set(expression.name, {
          name: expression.name,
          span: expression.span,
        });
      }
      return;
    case 'ReferenceExpr':
      analyzeReference(expression, scope, diagnostics, symbolTable);
      return;
    case 'UnaryExpr':
      analyzeExpression(expression.argument, scope, diagnostics, symbolTable);
      return;
    case 'BinaryExpr':
      analyzeExpression(expression.left, scope, diagnostics, symbolTable);
      analyzeExpression(expression.right, scope, diagnostics, symbolTable);
      return;
    case 'SumExpr':
      analyzeSum(expression, scope, diagnostics, symbolTable);
      return;
    default:
      return;
  }
}

function analyzeReference(
  expression: ReferenceExpr,
  scope: IteratorScope,
  diagnostics: Diagnostic[],
  symbolTable: SymbolTable,
) {
  if (expression.args.length === 0) {
    if (symbolTable.attributeToSet.has(expression.target)) {
      diagnostics.push(
        toDiagnostic(expression.span, `属性 "${expression.target}" 需要显式索引。`, 'semantic'),
      );
      return;
    }

    if (symbolTable.sets.has(expression.target)) {
      diagnostics.push(
        toDiagnostic(expression.span, `集合 "${expression.target}" 不能直接引用。`, 'semantic'),
      );
      return;
    }

    if (!symbolTable.dataAssignments.has(expression.target) && !symbolTable.attributeToSet.has(expression.target)) {
      symbolTable.scalarDecisionVariables.set(expression.target, {
        name: expression.target,
        span: expression.span,
      });
    }
    return;
  }

  const resolution = resolveReferenceArgumentOptions(
    expression,
    scope,
    diagnostics,
    symbolTable,
    false,
  );
  if (!resolution) {
    return;
  }

  if (!symbolTable.dataAssignments.has(expression.target)) {
    symbolTable.indexedDecisionTargets.set(expression.target, {
      name: expression.target,
      span: expression.span,
    });
  }
}

function analyzeSum(
  expression: SumExpr,
  scope: IteratorScope,
  diagnostics: Diagnostic[],
  symbolTable: SymbolTable,
) {
  const nextScope = buildIteratorScope(
    expression.setName,
    expression.iterators,
    expression.iteratorSpans,
    diagnostics,
    symbolTable,
    scope,
  );
  if (!nextScope) {
    return;
  }

  analyzeExpression(expression.body, nextScope, diagnostics, symbolTable);
}

function analyzeVariableDirective(
  statement: VariableDirectiveStatement,
  scope: IteratorScope,
  diagnostics: Diagnostic[],
  symbolTable: SymbolTable,
) {
  const targets = resolveDirectiveTargets(statement, scope, diagnostics, symbolTable);
  if (targets.length === 0) {
    return;
  }

  for (const target of targets) {
    const current = symbolTable.variableDomains.get(target) ?? {
      kind: 'continuous',
      lowerBound: '0',
      upperBound: null,
    };

    if (statement.directive === '@BIN') {
      if (current.kind !== 'continuous' && current.kind !== 'binary') {
        diagnostics.push(toDiagnostic(statement.span, `变量 "${target}" 的类型声明冲突。`, 'semantic'));
        continue;
      }

      symbolTable.variableDomains.set(target, {
        kind: 'binary',
        lowerBound: '0',
        upperBound: '1',
      });
      continue;
    }

    if (statement.directive === '@GIN') {
      if (current.kind !== 'continuous' && current.kind !== 'integer') {
        diagnostics.push(toDiagnostic(statement.span, `变量 "${target}" 的类型声明冲突。`, 'semantic'));
        continue;
      }

      symbolTable.variableDomains.set(target, {
        ...current,
        kind: 'integer',
      });
      continue;
    }

    if (statement.directive === '@FREE') {
      if (current.kind === 'binary') {
        diagnostics.push(toDiagnostic(statement.span, `变量 "${target}" 的边界声明与二元变量冲突。`, 'semantic'));
        continue;
      }

      symbolTable.variableDomains.set(target, {
        ...current,
        lowerBound: null,
        upperBound: null,
      });
      continue;
    }

    const lowerBound = statement.lowerBound?.value ?? null;
    const upperBound = statement.upperBound?.value ?? null;
    if (lowerBound !== null && upperBound !== null && compareNumericStrings(lowerBound, upperBound) > 0) {
      diagnostics.push(toDiagnostic(statement.span, `变量 "${target}" 的下界不能大于上界。`, 'semantic'));
      continue;
    }

    if (current.kind === 'binary' && (lowerBound !== '0' || upperBound !== '1')) {
      diagnostics.push(toDiagnostic(statement.span, `变量 "${target}" 的边界声明与二元变量冲突。`, 'semantic'));
      continue;
    }

    symbolTable.variableDomains.set(target, {
      ...current,
      lowerBound,
      upperBound,
    });
  }
}

function resolveDirectiveTargets(
  statement: VariableDirectiveStatement,
  scope: IteratorScope,
  diagnostics: Diagnostic[],
  symbolTable: SymbolTable,
) {
  if (statement.target.type === 'IdentifierExpr') {
    if (symbolTable.attributeToSet.has(statement.target.name)) {
      diagnostics.push(
        toDiagnostic(
          statement.target.span,
          `变量域指令中的 "${statement.target.name}" 必须通过索引或 @FOR 展开到标量变量。`,
          'semantic',
        ),
      );
      return [];
    }

    if (!symbolTable.scalarDecisionVariables.has(statement.target.name)) {
      diagnostics.push(
        toDiagnostic(
          statement.target.span,
          `变量域指令引用了未声明的决策变量 "${statement.target.name}"。`,
          'semantic',
        ),
      );
      return [];
    }

    return [statement.target.name];
  }

  const reference = statement.target;
  const setName = symbolTable.attributeToSet.get(reference.target);
  if (!setName || symbolTable.dataAssignments.has(reference.target)) {
    diagnostics.push(
      toDiagnostic(reference.span, `变量域指令引用了未声明的决策变量 "${reference.target}"。`, 'semantic'),
    );
    return [];
  }

  if (!symbolTable.indexedDecisionTargets.has(reference.target)) {
    diagnostics.push(
      toDiagnostic(reference.span, `变量域指令引用了未声明的决策变量 "${reference.target}"。`, 'semantic'),
    );
    return [];
  }

  const resolution = resolveReferenceArgumentOptions(reference, scope, diagnostics, symbolTable, true);
  if (!resolution) {
    return [];
  }

  return cartesianProduct(resolution.memberOptions).map((tuple) => formatTupleVariableName(reference.target, tuple));
}

function inferExternalDataTargetShape(
  target: string,
  setName: string | undefined,
  symbolTable: SymbolTable,
): ExternalDataTargetShape {
  if (!setName) {
    symbolTable.scalarParameters.add(target);
    return { kind: 'scalar' };
  }

  const setSymbol = symbolTable.sets.get(setName);
  if (!setSymbol) {
    throw new Error(`未声明集合 "${setName}"。`);
  }

  if (setSymbol.kind === 'primitive') {
    return {
      kind: 'vector',
      setName: setSymbol.name,
      length: setSymbol.members.length,
    };
  }

  const [rowSetName = '', columnSetName = ''] = setSymbol.parentSets;
  const rowSet = symbolTable.sets.get(rowSetName);
  const columnSet = symbolTable.sets.get(columnSetName);
  if (!rowSet || rowSet.kind !== 'primitive' || !columnSet || columnSet.kind !== 'primitive') {
    throw new Error(`乘积集合 "${setSymbol.name}" 依赖未声明的一维集合。`);
  }

  return {
    kind: 'matrix',
    rowSetName,
    rowCount: rowSet.members.length,
    columnSetName,
    columnCount: columnSet.members.length,
  };
}

function buildIteratorScope(
  setName: string,
  iterators: string[],
  iteratorSpans: Array<{ startLine: number; startColumn: number; endLine: number; endColumn: number }>,
  diagnostics: Diagnostic[],
  symbolTable: SymbolTable,
  baseScope: IteratorScope = new Map(),
) {
  const setSymbol = symbolTable.sets.get(setName);
  if (!setSymbol) {
    diagnostics.push(toDiagnostic(iteratorSpans[0] ?? { startLine: 1, startColumn: 1, endLine: 1, endColumn: 1 }, `未声明集合 "${setName}"。`, 'semantic'));
    return null;
  }

  const dimensionSetNames = getDimensionSetNames(setSymbol);
  if (iterators.length !== dimensionSetNames.length) {
    diagnostics.push(
      toDiagnostic(
        iteratorSpans[0] ?? setSymbol.declaration.span,
        `集合 "${setName}" 需要 ${getSetArity(setSymbol)} 个迭代器。`,
        'semantic',
      ),
    );
    return null;
  }

  const nextScope = new Map(baseScope);
  for (let index = 0; index < iterators.length; index += 1) {
    const iterator = iterators[index] ?? '';
    nextScope.set(iterator, dimensionSetNames[index] ?? setName);
  }

  return nextScope;
}

function resolveReferenceArgumentOptions(
  expression: ReferenceExpr,
  scope: IteratorScope,
  diagnostics: Diagnostic[],
  symbolTable: SymbolTable,
  expandBoundIterators: boolean,
) {
  const setName = symbolTable.attributeToSet.get(expression.target);
  if (!setName) {
    diagnostics.push(toDiagnostic(expression.span, `未声明属性 "${expression.target}"。`, 'semantic'));
    return null;
  }

  const setSymbol = symbolTable.sets.get(setName);
  if (!setSymbol) {
    diagnostics.push(toDiagnostic(expression.span, `未声明集合 "${setName}"。`, 'semantic'));
    return null;
  }

  const dimensionSetNames = getDimensionSetNames(setSymbol);
  if (expression.args.length !== dimensionSetNames.length) {
    diagnostics.push(
      toDiagnostic(
        expression.span,
        `属性 "${expression.target}" 需要 ${dimensionSetNames.length} 个索引。`,
        'semantic',
      ),
    );
    return null;
  }

  const memberOptions: string[][] = [];
  for (let index = 0; index < expression.args.length; index += 1) {
    const argument = expression.args[index];
    const expectedSetName = dimensionSetNames[index] ?? setName;
    const expectedSet = symbolTable.sets.get(expectedSetName);
    if (!argument || argument.type !== 'IdentifierExpr') {
      diagnostics.push(
        toDiagnostic(expression.args[index]?.span ?? expression.span, '索引必须是集合成员或迭代器。', 'semantic'),
      );
      return null;
    }

    if (!expectedSet || expectedSet.kind !== 'primitive') {
      diagnostics.push(
        toDiagnostic(expression.span, `乘积集合 "${setName}" 依赖未声明的一维集合 "${expectedSetName}"。`, 'semantic'),
      );
      return null;
    }

    const boundSetName = scope.get(argument.name);
    if (boundSetName) {
      if (boundSetName !== expectedSetName) {
        diagnostics.push(
          toDiagnostic(argument.span, `迭代器 "${argument.name}" 不属于集合 "${expectedSetName}"。`, 'semantic'),
        );
        return null;
      }

      memberOptions.push(expandBoundIterators ? expectedSet.members : [argument.name]);
      continue;
    }

    if (!expectedSet.members.includes(argument.name)) {
      diagnostics.push(
        toDiagnostic(argument.span, `集合 "${expectedSetName}" 中不存在成员 "${argument.name}"。`, 'semantic'),
      );
      return null;
    }

    memberOptions.push([argument.name]);
  }

  return {
    setSymbol,
    memberOptions,
  };
}

function cartesianProduct(dimensions: string[][]): string[][] {
  return dimensions.reduce<string[][]>(
    (accumulator, members) =>
      accumulator.flatMap((prefix) => members.map((member) => [...prefix, member])),
    [[]],
  );
}

function compareNumericStrings(left: string, right: string) {
  return Number(left) - Number(right);
}

function toDiagnostic(
  span: { startLine: number; startColumn: number; endLine: number; endColumn: number },
  message: string,
  source: Diagnostic['source'],
): Diagnostic {
  return {
    message,
    startLine: span.startLine,
    startColumn: span.startColumn,
    endLine: span.endLine,
    endColumn: span.endColumn,
    severity: 'error',
    source,
  };
}
