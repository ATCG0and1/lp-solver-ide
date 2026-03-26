import Fraction from 'fraction.js';
import type { DisplayMode } from '../../domain/model/types';

function toFractionInstance(value: Fraction | string | number | undefined) {
  if (typeof value === 'undefined') {
    return null;
  }

  return value instanceof Fraction ? value : new Fraction(value);
}

export function formatValue(
  value: Fraction | string | number | undefined,
  displayMode: DisplayMode,
) {
  const fraction = toFractionInstance(value);

  if (!fraction) {
    return '--';
  }

  if (displayMode === 'fraction') {
    return fraction.toFraction();
  }

  const numericValue = fraction.valueOf();
  return Number.isInteger(numericValue)
    ? String(numericValue)
    : numericValue.toFixed(4).replace(/\.?0+$/, '');
}

export function formatObjectiveValue(
  value: Fraction | string | number | undefined,
  displayMode: DisplayMode,
) {
  return formatValue(value, displayMode);
}
