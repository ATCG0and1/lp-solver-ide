import { describe, expect, it } from 'vitest';
import { valueTextToFormula } from './mathValue';

describe('valueTextToFormula', () => {
  it('keeps integers and decimals in math mode', () => {
    expect(valueTextToFormula('12')).toBe('12');
    expect(valueTextToFormula('-3.5')).toBe('-3.5');
  });

  it('converts fractions into latex fractions', () => {
    expect(valueTextToFormula('1/2')).toBe('\\frac{1}{2}');
    expect(valueTextToFormula('-3/4')).toBe('-\\frac{3}{4}');
  });

  it('leaves placeholders alone', () => {
    expect(valueTextToFormula('--')).toBeNull();
  });
});
