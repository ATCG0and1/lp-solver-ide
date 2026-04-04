import type { NativeVariableDomainSpec } from '../model/nativeModel';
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
import type { DataSymbol, SetSymbol, SymbolTable } from './symbolTable';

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

    sets.set(definition.name, {
      name: definition.name,
      members: definition.members,
      attributes: definition.attributes,
      declaration: definition,
    });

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

  for (const assignment of program.dataAssignments) {
    if (dataAssignments.has(assignment.target)) {
      diagnostics.push(
        toDiagnostic(assignment.span, `数据 "${assignment.target}" 重复赋值。`, 'semantic'),
      );
      continue;
    }

    const setName = attributeToSet.get(assignment.target);
    if (setName) {
      const setSymbol = sets.get(setName);
      if (setSymbol && assignment.values.length !== setSymbol.members.length) {
        diagnostics.push(
          toDiagnostic(
            assignment.span,
            `属性 "${assignment.target}" 的数据个数应为 ${setSymbol.members.length}。`,
            'semantic',
          ),
        );
      }
    } else if (assignment.values.length !== 1) {
      diagnostics.push(
        toDiagnostic(
          assignment.span,
          `标量 "${assignment.target}" 只能赋一个数值。`,
          'semantic',
        ),
      );
    } else {
      scalarParameters.add(assignment.target);
    }

    dataAssignments.set(assignment.target, {
      target: assignment.target,
      values: assignment.values.map((value) => value.value),
      declaration: assignment,
    });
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
  };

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
    }
  }

  for (const statement of program.statements) {
    if (statement.type === 'VariableDirectiveStatement') {
      analyzeVariableDirective(statement, new Map(), diagnostics, symbolTable);
      continue;
    }

    if (statement.type === 'ForStatement' && statement.body.type === 'VariableDirectiveStatement') {
      const scope = new Map<string, string>();
      scope.set(statement.iterator, statement.setName);
      analyzeVariableDirective(statement.body, scope, diagnostics, symbolTable);
    }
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
  const setSymbol = symbolTable.sets.get(statement.setName);
  if (!setSymbol) {
    diagnostics.push(
      toDiagnostic(statement.span, `未声明集合 "${statement.setName}"。`, 'semantic'),
    );
    return;
  }

  if (statement.body.type !== 'ConstraintStatement') {
    return;
  }

  const scope = new Map<string, string>();
  scope.set(statement.iterator, statement.setName);
  analyzeConstraint(statement.body, scope, diagnostics, symbolTable);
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
          toDiagnostic(
            expression.span,
            `集合 "${expression.name}" 不能直接参与线性表达式。`,
            'semantic',
          ),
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
        toDiagnostic(
          expression.span,
          `属性 "${expression.target}" 需要显式索引。`,
          'semantic',
        ),
      );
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

  if (expression.args.length !== 1) {
    diagnostics.push(toDiagnostic(expression.span, '当前仅支持一维索引。', 'semantic'));
    return;
  }

  const setName = symbolTable.attributeToSet.get(expression.target);
  if (!setName) {
    diagnostics.push(
      toDiagnostic(expression.span, `未声明属性 "${expression.target}"。`, 'semantic'),
    );
    return;
  }

  const setSymbol = symbolTable.sets.get(setName);
  if (!setSymbol) {
    diagnostics.push(toDiagnostic(expression.span, `未声明集合 "${setName}"。`, 'semantic'));
    return;
  }

  const [indexArg] = expression.args;
  if (indexArg.type !== 'IdentifierExpr') {
    diagnostics.push(toDiagnostic(indexArg.span, '索引必须是集合成员或迭代器。', 'semantic'));
    return;
  }

  const boundSetName = scope.get(indexArg.name);
  if (boundSetName) {
    if (boundSetName !== setName) {
      diagnostics.push(
        toDiagnostic(
          indexArg.span,
          `迭代器 "${indexArg.name}" 不属于集合 "${setName}"。`,
          'semantic',
        ),
      );
      return;
    }

    if (!symbolTable.dataAssignments.has(expression.target)) {
      symbolTable.indexedDecisionTargets.set(expression.target, {
        name: expression.target,
        span: expression.span,
      });
    }
    return;
  }

  if (!setSymbol.members.includes(indexArg.name)) {
    diagnostics.push(
      toDiagnostic(
        indexArg.span,
        `集合 "${setName}" 中不存在成员 "${indexArg.name}"。`,
        'semantic',
      ),
    );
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
  if (!symbolTable.sets.has(expression.setName)) {
    diagnostics.push(
      toDiagnostic(expression.span, `未声明集合 "${expression.setName}"。`, 'semantic'),
    );
    return;
  }

  const nextScope = new Map(scope);
  nextScope.set(expression.iterator, expression.setName);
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
  if (reference.args.length !== 1) {
    diagnostics.push(toDiagnostic(reference.span, '当前仅支持一维索引。', 'semantic'));
    return [];
  }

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

  const setSymbol = symbolTable.sets.get(setName);
  if (!setSymbol) {
    diagnostics.push(toDiagnostic(reference.span, `未声明集合 "${setName}"。`, 'semantic'));
    return [];
  }

  const [indexArg] = reference.args;
  if (!indexArg || indexArg.type !== 'IdentifierExpr') {
    diagnostics.push(toDiagnostic(reference.span, '索引必须是集合成员或迭代器。', 'semantic'));
    return [];
  }

  const boundSetName = scope.get(indexArg.name);
  if (boundSetName) {
    if (boundSetName !== setName) {
      diagnostics.push(
        toDiagnostic(indexArg.span, `迭代器 "${indexArg.name}" 不属于集合 "${setName}"。`, 'semantic'),
      );
      return [];
    }

    return setSymbol.members.map((member) => `${reference.target}(${member})`);
  }

  if (!setSymbol.members.includes(indexArg.name)) {
    diagnostics.push(
      toDiagnostic(
        indexArg.span,
        `集合 "${setName}" 中不存在成员 "${indexArg.name}"。`,
        'semantic',
      ),
    );
    return [];
  }

  return [`${reference.target}(${indexArg.name})`];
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
