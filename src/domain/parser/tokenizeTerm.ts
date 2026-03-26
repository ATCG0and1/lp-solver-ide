import Fraction from 'fraction.js';
import { LpParseError } from './parseErrors';

const termPattern = /([+-])(?:(\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?)?)?([a-zA-Z_]\w*)/g;

export function tokenizeLinearExpression(expression: string, line: number) {
  const compactExpression = expression.replace(/\s+/g, '');

  if (!compactExpression) {
    throw new LpParseError({ line, message: 'Expected a linear expression.' });
  }

  const normalizedExpression = /^[+-]/.test(compactExpression)
    ? compactExpression
    : `+${compactExpression}`;

  const coefficients = new Map<string, Fraction>();
  let cursor = 0;

  for (const match of normalizedExpression.matchAll(termPattern)) {
    const [token, sign, coefficientValue, variableName] = match;
    const tokenStart = match.index ?? 0;

    if (tokenStart !== cursor) {
      throw new LpParseError({
        line,
        message: `Could not parse expression near "${normalizedExpression.slice(cursor)}".`,
      });
    }

    cursor += token.length;

    const factor = coefficientValue || '1';
    const coefficient = new Fraction(sign === '-' ? `-${factor}` : factor);
    const previousCoefficient = coefficients.get(variableName);
    coefficients.set(
      variableName,
      previousCoefficient ? previousCoefficient.add(coefficient) : coefficient,
    );
  }

  if (cursor !== normalizedExpression.length) {
    throw new LpParseError({
      line,
      message: `Could not parse expression near "${normalizedExpression.slice(cursor)}".`,
    });
  }

  return coefficients;
}
