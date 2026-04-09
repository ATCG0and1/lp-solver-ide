import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { BottomPanel } from './BottomPanel';

describe('BottomPanel', () => {
  it('renders the upgraded dock header and tab badges', () => {
    const markup = renderToStaticMarkup(<BottomPanel />);

    expect(markup).toContain('bottom-panel-heading');
    expect(markup).toContain('bottom-panel-summary');
    expect(markup).toContain('bottom-tab-trigger');
    expect(markup).toContain('tab-trigger-count');
  });
});
