import { describe, expect, it } from 'vitest';
import { parseMathText, renderMathFormula } from './MathText';

describe('MathText', () => {
  it('splits inline and display LaTeX from prose', () => {
    expect(
      parseMathText('检验数 $\\bar{c}_j$ 对应 reduced cost，标准形式为 $$Ax \\le b$$。'),
    ).toEqual([
      { type: 'text', value: '检验数 ' },
      { type: 'math', value: '\\bar{c}_j', displayMode: false },
      { type: 'text', value: ' 对应 reduced cost，标准形式为 ' },
      { type: 'math', value: 'Ax \\le b', displayMode: true },
      { type: 'text', value: '。' },
    ]);
  });

  it('renders KaTeX markup for inline formulas', () => {
    const markup = renderMathFormula('\\pi_i');

    expect(markup).toContain('katex');
    expect(markup).toContain('mathml');
  });

  it('does not throw on invalid formulas', () => {
    expect(() => renderMathFormula('\\badcommand{')).not.toThrow();
  });
});
