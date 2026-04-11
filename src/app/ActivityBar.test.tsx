import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ActivityBar } from './ActivityBar';

describe('ActivityBar', () => {
  it('renders Explorer/Structure/Search entries and highlights the active mode', () => {
    const markup = renderToStaticMarkup(<ActivityBar activeMode="explorer" />);

    expect(markup).toContain('Explorer');
    expect(markup).toContain('Structure');
    expect(markup).toContain('Search');
    expect(markup).toMatch(
      /aria-label="Explorer"[^>]*data-active="true"|data-active="true"[^>]*aria-label="Explorer"/,
    );
  });
});