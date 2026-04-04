import Fraction from 'fraction.js';
import type { ConstraintRelation, InternalLPModel } from '../model/types';
import type {
  ConstraintStatement,
  Expression,
  ObjectiveStatement,
  Program,
  ReferenceExpr,
} from './ast';
import type { SymbolTable } from './symbolTable';

interface LinearForm {
  constant: Fraction;
  coefficients: Map<string, Fraction>;
}

type IteratorBindings = Map<string, string>;

interface ExpandedConstraint {
  label?: string;
  relation: ConstraintRelation;
  left: Expression;
  right: Expression;
}

export function instantiateToInternalModel(program: Program, symbolTable: SymbolTable): InternalLPModel {
  const objective = program.statements.find(
    (statement): statement is ObjectiveStatement => statement.type === 'ObjectiveStatement',
  );

  if (!objective) {
    throw new Error('LINGO-LP 模型缺少目标函数。');
  }

  const variableOrder: string[] = [];
  const objectiveForm = evaluateExpression(
    objective.expression,
    symbolTable,
    new Map(),
    variableOrder,
  );

  const expandedConstraints = expandConstraints(program, symbolTable);
  const normalizedConstraints: Array<{
    label: string;
    relation: ConstraintRelation;
    coefficients: Map<string, Fraction>;
    rightHandSide: Fraction;
  }> = [];

  for (const constraint of expandedConstraints) {
    const left = evaluateExpression(constraint.left, symbolTable, new Map(), variableOrder);
    const right = evaluateExpression(constraint.right, symbolTable, new Map(), variableOrder);

    if (isNonNegativeConstraint(left, right, constraint.relation)) {
      continue;
    }

    const coefficients = subtractCoefficientMaps(left.coefficients, right.coefficients);
    const rightHandSide = right.constant.sub(left.constant);

    normalizedConstraints.push({
      label: constraint.label ?? `R${normalizedConstraints.length + 1}`,
      relation: constraint.relation,
      coefficients,
      rightHandSide,
    });
  }

  if (normalizedConstraints.length === 0) {
    throw new Error('LINGO-LP 模型至少需要一条有效约束。');
  }

  appendVariables(variableOrder, objectiveForm.coefficients);
  normalizedConstraints.forEach((constraint) => appendVariables(variableOrder, constraint.coefficients));

  const c = variableOrder.map((name) => objectiveForm.coefficients.get(name) ?? new Fraction(0));
  const A = normalizedConstraints.map((constraint) =>
    variableOrder.map((name) => constraint.coefficients.get(name) ?? new Fraction(0)),
  );
  const b = normalizedConstraints.map((constraint) => constraint.rightHandSide);

  return {
    name: undefined,
    objectiveSense: objective.sense,
    variableNames: variableOrder,
    constraintLabels: normalizedConstraints.map((constraint) => constraint.label),
    c,
    A,
    b,
    constraintTypes: normalizedConstraints.map((constraint) => constraint.relation),
    nonNegative: variableOrder.map(() => true),
  };
}

function expandConstraints(program: Program, symbolTable: SymbolTable): ExpandedConstraint[] {
  const constraints: ExpandedConstraint[] = [];

  for (const statement of program.statements) {
    if (statement.type === 'ConstraintStatement') {
      constraints.push({
        label: statement.label,
        relation: statement.relation,
        left: statement.left,
        right: statement.right,
      });
      continue;
    }

    if (statement.type !== 'ForStatement') {
      continue;
    }

    if (statement.body.type !== 'ConstraintStatement') {
      continue;
    }

    const setSymbol = symbolTable.sets.get(statement.setName);
    if (!setSymbol) {
      throw new Error(`未声明集合 "${statement.setName}"。`);
    }

    for (const member of setSymbol.members) {
      const labelSuffix = `${statement.setName}[${member}]`;
      constraints.push({
        label: statement.body.label ? `${statement.body.label}_${member}` : labelSuffix,
        relation: statement.body.relation,
        left: substituteIterator(statement.body.left, statement.iterator, member),
        right: substituteIterator(statement.body.right, statement.iterator, member),
      });
    }
  }

  return constraints;
}

function substituteIterator(expression: Expression, iterator: string, member: string): Expression {
  switch (expression.type) {
    case 'IdentifierExpr':
      return expression.name === iterator
        ? {
            ...expression,
            name: member,
          }
        : expression;
    case 'ReferenceExpr':
      return {
        ...expression,
        args: expression.args.map((arg) => substituteIterator(arg, iterator, member)),
      };
    case 'UnaryExpr':
      return {
        ...expression,
        argument: substituteIterator(expression.argument, iterator, member),
      };
    case 'BinaryExpr':
      return {
        ...expression,
        left: substituteIterator(expression.left, iterator, member),
        right: substituteIterator(expression.right, iterator, member),
      };
    case 'SumExpr':
      if (expression.iterator === iterator) {
        return expression;
      }
      return {
        ...expression,
        body: substituteIterator(expression.body, iterator, member),
      };
    default:
      return expression;
  }
}

function evaluateExpression(
  expression: Expression,
  symbolTable: SymbolTable,
  bindings: IteratorBindings,
  variableOrder: string[],
): LinearForm {
  switch (expression.type) {
    case 'NumberLiteral':
      return {
        constant: new Fraction(expression.value),
        coefficients: new Map(),
      };
    case 'IdentifierExpr':
      return evaluateIdentifier(expression.name, symbolTable, variableOrder);
    case 'ReferenceExpr':
      return evaluateReference(expression, symbolTable, bindings, variableOrder);
    case 'UnaryExpr': {
      const argument = evaluateExpression(expression.argument, symbolTable, bindings, variableOrder);
      return expression.operator === '-'
        ? negateForm(argument)
        : argument;
    }
    case 'BinaryExpr': {
      const left = evaluateExpression(expression.left, symbolTable, bindings, variableOrder);
      const right = evaluateExpression(expression.right, symbolTable, bindings, variableOrder);

      if (expression.operator === '+') {
        return addForms(left, right);
      }

      if (expression.operator === '-') {
        return subtractForms(left, right);
      }

      return multiplyForms(left, right);
    }
    case 'SumExpr': {
      const setSymbol = symbolTable.sets.get(expression.setName);
      if (!setSymbol) {
        throw new Error(`未声明集合 "${expression.setName}"。`);
      }

      return setSymbol.members.reduce<LinearForm>((acc, member) => {
        const nextBindings = new Map(bindings);
        nextBindings.set(expression.iterator, member);
        const term = evaluateExpression(expression.body, symbolTable, nextBindings, variableOrder);
        return addForms(acc, term);
      }, emptyForm());
    }
    default:
      return emptyForm();
  }
}

function evaluateIdentifier(
  name: string,
  symbolTable: SymbolTable,
  variableOrder: string[],
): LinearForm {
  const dataSymbol = symbolTable.dataAssignments.get(name);
  if (dataSymbol) {
    return {
      constant: new Fraction(dataSymbol.values[0] ?? '0'),
      coefficients: new Map(),
    };
  }

  if (!variableOrder.includes(name)) {
    variableOrder.push(name);
  }

  return {
    constant: new Fraction(0),
    coefficients: new Map([[name, new Fraction(1)]]),
  };
}

function evaluateReference(
  expression: ReferenceExpr,
  symbolTable: SymbolTable,
  bindings: IteratorBindings,
  variableOrder: string[],
): LinearForm {
  if (expression.args.length === 0) {
    return evaluateIdentifier(expression.target, symbolTable, variableOrder);
  }

  const member = resolveReferenceMember(expression, symbolTable, bindings);
  const dataSymbol = symbolTable.dataAssignments.get(expression.target);
  if (dataSymbol) {
    const setName = symbolTable.attributeToSet.get(expression.target);
    const setSymbol = setName ? symbolTable.sets.get(setName) : null;
    if (!setSymbol) {
      throw new Error(`未声明集合 "${setName}".`);
    }

    const memberIndex = setSymbol.members.indexOf(member);
    if (memberIndex < 0) {
      throw new Error(`集合 "${setName}" 中不存在成员 "${member}"。`);
    }

    return {
      constant: new Fraction(dataSymbol.values[memberIndex] ?? '0'),
      coefficients: new Map(),
    };
  }

  const variableName = `${expression.target}(${member})`;
  if (!variableOrder.includes(variableName)) {
    variableOrder.push(variableName);
  }

  return {
    constant: new Fraction(0),
    coefficients: new Map([[variableName, new Fraction(1)]]),
  };
}

function resolveReferenceMember(
  expression: ReferenceExpr,
  symbolTable: SymbolTable,
  bindings: IteratorBindings,
) {
  const [indexArg] = expression.args;
  if (!indexArg || indexArg.type !== 'IdentifierExpr') {
    throw new Error('索引必须是集合成员或迭代器。');
  }

  const bound = bindings.get(indexArg.name);
  if (bound) {
    return bound;
  }

  const setName = symbolTable.attributeToSet.get(expression.target);
  if (!setName) {
    throw new Error(`未声明属性 "${expression.target}"。`);
  }

  const setSymbol = symbolTable.sets.get(setName);
  if (!setSymbol || !setSymbol.members.includes(indexArg.name)) {
    throw new Error(`集合 "${setName}" 中不存在成员 "${indexArg.name}"。`);
  }

  return indexArg.name;
}

function isNonNegativeConstraint(
  left: LinearForm,
  right: LinearForm,
  relation: ConstraintRelation,
) {
  if (relation !== '>=') {
    return false;
  }

  if (right.coefficients.size !== 0 || right.constant.compare(0) !== 0) {
    return false;
  }

  if (left.constant.compare(0) !== 0 || left.coefficients.size !== 1) {
    return false;
  }

  const coefficient = Array.from(left.coefficients.values())[0];
  return coefficient?.compare(1) === 0;
}

function appendVariables(target: string[], coefficients: Map<string, Fraction>) {
  for (const name of coefficients.keys()) {
    if (!target.includes(name)) {
      target.push(name);
    }
  }
}

function emptyForm(): LinearForm {
  return {
    constant: new Fraction(0),
    coefficients: new Map(),
  };
}

function negateForm(form: LinearForm): LinearForm {
  const coefficients = new Map<string, Fraction>();
  form.coefficients.forEach((value, key) => {
    coefficients.set(key, value.neg());
  });

  return {
    constant: form.constant.neg(),
    coefficients,
  };
}

function addForms(left: LinearForm, right: LinearForm): LinearForm {
  return {
    constant: left.constant.add(right.constant),
    coefficients: addCoefficientMaps(left.coefficients, right.coefficients),
  };
}

function subtractForms(left: LinearForm, right: LinearForm): LinearForm {
  return {
    constant: left.constant.sub(right.constant),
    coefficients: subtractCoefficientMaps(left.coefficients, right.coefficients),
  };
}

function multiplyForms(left: LinearForm, right: LinearForm): LinearForm {
  const leftHasVariables = left.coefficients.size > 0;
  const rightHasVariables = right.coefficients.size > 0;

  if (leftHasVariables && rightHasVariables) {
    throw new Error('当前仅支持线性表达式，不能出现变量相乘。');
  }

  if (!leftHasVariables && !rightHasVariables) {
    return {
      constant: left.constant.mul(right.constant),
      coefficients: new Map(),
    };
  }

  const scalar = leftHasVariables ? right.constant : left.constant;
  const variableForm = leftHasVariables ? left : right;
  const coefficients = new Map<string, Fraction>();
  variableForm.coefficients.forEach((value, key) => {
    coefficients.set(key, value.mul(scalar));
  });

  return {
    constant: variableForm.constant.mul(scalar),
    coefficients,
  };
}

function addCoefficientMaps(
  left: Map<string, Fraction>,
  right: Map<string, Fraction>,
): Map<string, Fraction> {
  const result = new Map<string, Fraction>();

  left.forEach((value, key) => {
    result.set(key, new Fraction(value));
  });

  right.forEach((value, key) => {
    const previous = result.get(key) ?? new Fraction(0);
    result.set(key, previous.add(value));
  });

  return result;
}

function subtractCoefficientMaps(
  left: Map<string, Fraction>,
  right: Map<string, Fraction>,
): Map<string, Fraction> {
  const result = new Map<string, Fraction>();

  left.forEach((value, key) => {
    result.set(key, new Fraction(value));
  });

  right.forEach((value, key) => {
    const previous = result.get(key) ?? new Fraction(0);
    result.set(key, previous.sub(value));
  });

  return result;
}
