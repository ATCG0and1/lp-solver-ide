import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MathSymbolLabel, symbolLabelToFormula } from './symbolMath';

describe('symbolLabelToFormula', () => {
  it('formats trailing digits as subscripts', () => {
    expect(symbolLabelToFormula('X1')).toBe('X_{1}');
    expect(symbolLabelToFormula('s21')).toBe('s_{21}');
    expect(symbolLabelToFormula('R3')).toBe('R_{3}');
  });

  it('formats underscore labels as subscripts', () => {
    expect(symbolLabelToFormula('X_A')).toBe('X_{A}');
    expect(symbolLabelToFormula('S_1')).toBe('S_{1}');
    expect(symbolLabelToFormula('LIMIT_EAST')).toBe('\\mathrm{LIMIT}_{\\mathrm{EAST}}');
  });

  it('renders underscore labels as KaTeX instead of raw text', () => {
    const markup = renderToStaticMarkup(
      MathSymbolLabel({ className: 'symbol-math-label', label: 'X_A' }),
    );

    expect(markup).toContain('symbol-math-label');
    expect(markup).toContain('katex');
    expect(markup).not.toContain('>X_A<');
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
