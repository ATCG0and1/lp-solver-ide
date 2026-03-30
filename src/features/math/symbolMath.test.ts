import { describe, expect, it } from 'vitest';
import { symbolLabelToFormula } from './symbolMath';

describe('symbolLabelToFormula', () => {
  it('formats trailing digits as subscripts', () => {
    expect(symbolLabelToFormula('X1')).toBe('X_{1}');
    expect(symbolLabelToFormula('s21')).toBe('s_{21}');
    expect(symbolLabelToFormula('R3')).toBe('R_{3}');
  });

  it('formats indexed labels as subscripts', () => {
    expect(symbolLabelToFormula('X(P1)')).toBe('X_{P_{1}}');
    expect(symbolLabelToFormula('PRODUCTS[P10]')).toBe('\\mathrm{PRODUCTS}_{P_{10}}');
  });

  it('maps known simplex symbols to explicit formulas', () => {
    expect(symbolLabelToFormula('σj')).toBe('\\sigma_j');
  });

  it('leaves non-symbol prose alone', () => {
    expect(symbolLabelToFormula('阶段 1')).toBeNull();
    expect(symbolLabelToFormula('最优')).toBeNull();
  });
});
