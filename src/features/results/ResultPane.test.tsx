import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ResultPane } from './ResultPane';

describe('ResultPane', () => {
  it('renders the upgraded result header and empty state shell', () => {
    const markup = renderToStaticMarkup(<ResultPane />);

    expect(markup).toContain('result-pane-header');
    expect(markup).toContain('result-pane-copy');
    expect(markup).toContain('等待求解结果');
  });
});
