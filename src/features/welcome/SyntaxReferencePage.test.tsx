import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SyntaxReferencePage } from './SyntaxReferencePage';

describe('SyntaxReferencePage', () => {
  it('does not claim unsupported LaTeX input capability', () => {
    const markup = renderToStaticMarkup(<SyntaxReferencePage />);

    expect(markup).not.toContain('LaTeX 公式渲染');
    expect(markup).not.toContain('直接映射到标准形式');
  });

  it('keeps the math reference section for standard LP forms', () => {
    const markup = renderToStaticMarkup(<SyntaxReferencePage />);

    expect(markup).toContain('标准 LP 数学对应');
    expect(markup).toContain('目标函数');
    expect(markup).toContain('集合求和');
  });

  it('mentions 2d product-set transportation syntax in the syntax reference', () => {
    const markup = renderToStaticMarkup(<SyntaxReferencePage />);

    expect(markup).toContain('ROUTES(WH, ST): COST, X;');
    expect(markup).toContain('@SUM(ROUTES(I, J): COST(I, J) * X(I, J))');
  });
});
