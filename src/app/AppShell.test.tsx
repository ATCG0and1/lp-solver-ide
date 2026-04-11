import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppShell } from './AppShell';

describe('AppShell', () => {
  it('includes shell chrome anchors for the new layout', () => {
    const markup = renderToStaticMarkup(<AppShell />);

    expect(markup).toContain('activity-bar');
    expect(markup).toContain('primary-sidebar');
    expect(markup).toContain('theme-selector');
  });
});