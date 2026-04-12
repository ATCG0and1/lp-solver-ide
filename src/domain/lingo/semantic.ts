import type { Diagnostic } from '../model/types';
import type {
  ConstraintStatement,
  Expression,
  ForStatement,
  Program,
  ReferenceExpr,
  SumExpr,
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

    if (definition.kind === 'product') {
      definition.parentSetNames.forEach((parentSetName) => {
        if (!sets.has(parentSetName)) {
          diagnostics.push(
            toDiagnostic(definition.span, `product set "${definition.name}" 的父集合 "${parentSetName}" 未声明。`, 'semantic'),
          );
        }
      });
    }

    sets.set(definition.name, {
      name: definition.name,
      kind: definition.kind,
      members: definition.members,
      parentSetNames:
        definition.kind === 'product' ? definition.parentSetNames : [definition.name],
      attributes: definition.attributes,
      arity: definition.kind === 'product' ? definition.parentSetNames.length : 1,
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
      const expectedValueCount = setSymbol ? getAttributeValueCount(setSymbol, sets) : null;
      if (setSymbol && expectedValueCount !== null && assignment.values.length !== expectedValueCount) {
        diagnostics.push(
          toDiagnostic(
            assignment.span,
            `属性 "${assignment.target}" 的数据个数应为 ${expectedValueCount}。`,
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

  let objectiveCount = 0;
  let constraintCount = 0;

  for (const statement of program.statements) {
    if (statement.type === 'ObjectiveStatement') {
      objectiveCount += 1;
      analyzeExpression(statement.expression, new Map(), diagnostics, {
        sets,
        attributeToSet,
        dataAssignments,
        scalarParameters,
        program,
      });
      continue;
    }

    if (statement.type === 'ConstraintStatement') {
      constraintCount += 1;
      analyzeConstraint(statement, new Map(), diagnostics, {
        sets,
        attributeToSet,
        dataAssignments,
        scalarParameters,
        program,
      });
      continue;
    }

    if (statement.type === 'ForStatement') {
      constraintCount += 1;
      analyzeForStatement(statement, diagnostics, {
        sets,
        attributeToSet,
        dataAssignments,
        scalarParameters,
        program,
      });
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
    symbolTable: {
      program,
      sets,
      attributeToSet,
      dataAssignments,
      scalarParameters,
    },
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

  if (statement.iterators.length !== setSymbol.arity) {
    diagnostics.push(
      toDiagnostic(
        statement.span,
        `集合 "${statement.setName}" 需要 ${setSymbol.arity} 个迭代器。`,
        'semantic',
      ),
    );
    return;
  }

  const scope = new Map<string, string>();
  getIndexSetNames(setSymbol).forEach((setName, index) => {
    scope.set(statement.iterators[index], setName);
  });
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
    }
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

  if (expression.args.length !== setSymbol.arity) {
    diagnostics.push(
      toDiagnostic(
        expression.span,
        `属性 "${expression.target}" 需要 ${setSymbol.arity} 个索引。`,
        'semantic',
      ),
    );
    return;
  }

  const indexSetNames = getIndexSetNames(setSymbol);
  expression.args.forEach((indexArg, index) => {
    if (indexArg.type !== 'IdentifierExpr') {
      diagnostics.push(toDiagnostic(indexArg.span, '索引必须是集合成员或迭代器。', 'semantic'));
      return;
    }

    const expectedSetName = indexSetNames[index];
    const boundSetName = scope.get(indexArg.name);
    if (boundSetName) {
      if (boundSetName !== expectedSetName) {
        diagnostics.push(
          toDiagnostic(
            indexArg.span,
            `迭代器 "${indexArg.name}" 不属于集合 "${expectedSetName}"。`,
            'semantic',
          ),
        );
      }
      return;
    }

    const expectedSetSymbol = expectedSetName ? symbolTable.sets.get(expectedSetName) : null;
    if (!expectedSetSymbol || !expectedSetSymbol.members.includes(indexArg.name)) {
      diagnostics.push(
        toDiagnostic(
          indexArg.span,
          `集合 "${expectedSetName}" 中不存在成员 "${indexArg.name}"。`,
          'semantic',
        ),
      );
    }
  });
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

  const setSymbol = symbolTable.sets.get(expression.setName);
  if (!setSymbol) {
    return;
  }

  if (expression.iterators.length !== setSymbol.arity) {
    diagnostics.push(
      toDiagnostic(
        expression.span,
        `集合 "${expression.setName}" 需要 ${setSymbol.arity} 个迭代器。`,
        'semantic',
      ),
    );
    return;
  }

  const nextScope = new Map(scope);
  getIndexSetNames(setSymbol).forEach((setName, index) => {
    nextScope.set(expression.iterators[index], setName);
  });
  analyzeExpression(expression.body, nextScope, diagnostics, symbolTable);
}

function getIndexSetNames(setSymbol: SetSymbol) {
  return setSymbol.kind === 'product' ? setSymbol.parentSetNames : [setSymbol.name];
}

function getAttributeValueCount(
  setSymbol: SetSymbol,
  sets: Map<string, SetSymbol>,
) {
  const counts = getIndexSetNames(setSymbol).map((setName) => {
    const targetSet = sets.get(setName);
    return targetSet?.members.length ?? 0;
  });

  if (counts.some((count) => count === 0)) {
    return null;
  }

  return counts.reduce((product, count) => product * count, 1);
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
