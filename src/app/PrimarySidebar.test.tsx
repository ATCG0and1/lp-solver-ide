import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PrimarySidebar } from './PrimarySidebar';

describe('PrimarySidebar', () => {
  it('includes the Explorer heading and omits Structure', () => {
    const markup = renderToStaticMarkup(<PrimarySidebar activityMode="explorer" />);

    expect(markup).toContain('EXPLORER');
    expect(markup).not.toContain('STRUCTURE');
  });
});