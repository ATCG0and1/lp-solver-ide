import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SyntaxReferencePage } from './SyntaxReferencePage';

describe('SyntaxReferencePage', () => {
  it('documents native domain directives and the dual-engine solve boundary', () => {
    const markup = renderToStaticMarkup(<SyntaxReferencePage />);

    expect(markup).toContain('@BIN');
    expect(markup).toContain('@GIN');
    expect(markup).toContain('@FREE');
    expect(markup).toContain('@BND');
    expect(markup).toContain('HiGHS');
    expect(markup).toContain('内置单纯形');
    expect(markup).toContain('LP / IP / MIP');
    expect(markup).toContain('NLP / QCP');
  });
});
