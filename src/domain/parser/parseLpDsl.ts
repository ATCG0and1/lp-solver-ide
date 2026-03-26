import Fraction from 'fraction.js';
import type { InternalLPModel } from '../model/types';
import { LpParseError } from './parseErrors';
import { tokenizeLinearExpression } from './tokenizeTerm';

interface ConstraintDefinition {
  coefficients: Map<string, Fraction>;
  relation: '<=' | '>=' | '=';
  rightHandSide: Fraction;
}

interface SourceLine {
  line: number;
  raw: string;
  text: string;
}

function getNextNonEmptyIndex(lines: SourceLine[], fromIndex: number) {
  for (let index = fromIndex; index < lines.length; index += 1) {
    if (lines[index].text.length > 0) {
      return index;
    }
  }

  return -1;
}

function parseFraction(value: string, line: number, description: string) {
  try {
    return new Fraction(value.trim());
  } catch {
    throw new LpParseError({
      line,
      message: `Invalid ${description} "${value.trim()}".`,
    });
  }
}

function parseConstraint(line: SourceLine) {
  const comparatorMatch = line.text.match(/<=|>=|=/);

  if (!comparatorMatch) {
    throw new LpParseError({
      line: line.line,
      message: 'Malformed constraint. Expected <=, >=, or =.',
    });
  }

  const leftHandSide = line.text.slice(0, comparatorMatch.index).trim();
  if (!line.text.includes(':') && /^[a-zA-Z_]\w*\s+[a-zA-Z_]\w*/.test(leftHandSide)) {
    throw new LpParseError({
      line: line.line,
      message: 'Malformed constraint label. Did you forget ":" after the label?',
    });
  }

  const constraintMatch = line.text.match(
    /^(?:([a-zA-Z_]\w*)\s*:)?\s*(.+?)\s*(<=|>=|=)\s*(.+)\s*$/i,
  );

  if (!constraintMatch) {
    throw new LpParseError({
      line: line.line,
      message: 'Malformed constraint.',
    });
  }

  const [, , expression, relation, rhs] = constraintMatch;

  return {
    coefficients: tokenizeLinearExpression(expression, line.line),
    relation: relation as ConstraintDefinition['relation'],
    rightHandSide: parseFraction(rhs, line.line, 'right-hand side'),
  } satisfies ConstraintDefinition;
}

export function parseLpDsl(source: string): InternalLPModel {
  const normalizedSource = source.trim();

  if (!normalizedSource) {
    throw new LpParseError({ line: 1, message: 'LP source is empty.' });
  }

  const lines = normalizedSource.split(/\r?\n/).map((raw, index) => ({
    line: index + 1,
    raw,
    text: raw.trim(),
  }));

  let cursor = getNextNonEmptyIndex(lines, 0);
  let name: string | undefined;

  const modelMatch = cursor >= 0 ? lines[cursor].text.match(/^model\s+(.+)$/i) : null;
  if (modelMatch) {
    name = modelMatch[1].trim();
    cursor = getNextNonEmptyIndex(lines, cursor + 1);
  }

  if (cursor < 0) {
    throw new LpParseError({ line: 1, message: 'Missing objective definition.' });
  }

  const objectiveLine = lines[cursor];
  const objectiveMatch = objectiveLine.text.match(/^(max|min)\s*:\s*(.+)$/i);
  if (!objectiveMatch) {
    throw new LpParseError({
      line: objectiveLine.line,
      message: 'Expected an objective line starting with "max:" or "min:".',
    });
  }

  const objectiveSense = objectiveMatch[1].toLowerCase() as 'max' | 'min';
  const objectiveCoefficients = tokenizeLinearExpression(objectiveMatch[2], objectiveLine.line);

  cursor = getNextNonEmptyIndex(lines, cursor + 1);
  if (cursor < 0 || !/^st\s*:\s*$/i.test(lines[cursor].text)) {
    const line = cursor < 0 ? objectiveLine.line + 1 : lines[cursor].line;
    throw new LpParseError({
      line,
      message: 'Expected a "st:" constraints section.',
    });
  }

  const constraints: ConstraintDefinition[] = [];
  cursor += 1;

  while (cursor < lines.length) {
    const nextIndex = getNextNonEmptyIndex(lines, cursor);
    if (nextIndex < 0) {
      break;
    }

    const currentLine = lines[nextIndex];
    const nonnegativeMatch = currentLine.text.match(/^nonnegative\s*:\s*(.+)$/i);
    if (nonnegativeMatch) {
      if (nonnegativeMatch[1].trim().toLowerCase() !== 'all') {
        throw new LpParseError({
          line: currentLine.line,
          message: 'Only "nonnegative: all" is supported in V1.',
        });
      }

      cursor = nextIndex + 1;
      break;
    }

    constraints.push(parseConstraint(currentLine));
    cursor = nextIndex + 1;
  }

  if (constraints.length === 0) {
    throw new LpParseError({
      line: lines[Math.max(0, cursor - 1)]?.line ?? objectiveLine.line,
      message: 'At least one constraint is required.',
    });
  }

  const nonnegativeIndex = lines.findIndex((line) =>
    /^nonnegative\s*:\s*all$/i.test(line.text),
  );
  if (nonnegativeIndex < 0) {
    throw new LpParseError({
      line: lines.at(-1)?.line ?? 1,
      message: 'Expected "nonnegative: all" at the end of the model.',
    });
  }

  const variableNames: string[] = [];
  const registerVariable = (variableName: string) => {
    if (!variableNames.includes(variableName)) {
      variableNames.push(variableName);
    }
  };

  objectiveCoefficients.forEach((_, variableName) => registerVariable(variableName));
  constraints.forEach((constraint) =>
    constraint.coefficients.forEach((_, variableName) => registerVariable(variableName)),
  );

  const c = variableNames.map(
    (variableName) => objectiveCoefficients.get(variableName) ?? new Fraction(0),
  );
  const A = constraints.map((constraint) =>
    variableNames.map(
      (variableName) => constraint.coefficients.get(variableName) ?? new Fraction(0),
    ),
  );
  const b = constraints.map((constraint) => constraint.rightHandSide);
  const constraintTypes = constraints.map((constraint) => constraint.relation);

  return {
    name,
    objectiveSense,
    variableNames,
    c,
    A,
    b,
    constraintTypes,
    nonNegative: variableNames.map(() => true),
  };
}
