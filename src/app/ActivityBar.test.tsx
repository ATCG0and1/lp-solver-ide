import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ActivityBar } from './ActivityBar';

describe('ActivityBar', () => {
  it('renders Explorer/Search entries and highlights the active mode', () => {
    const markup = renderToStaticMarkup(
      <ActivityBar activeMode="explorer" onChange={() => {}} />,
    );

    expect(markup).toContain('Explorer');
    expect(markup).toContain('Search');
    expect(markup).not.toContain('Structure');
    expect(markup).toMatch(/<[^>]*aria-label="Explorer"[^>]*data-active="true"[^>]*>/);
  });
});