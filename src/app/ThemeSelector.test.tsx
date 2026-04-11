import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeSelector } from './ThemeSelector';
import { DEFAULT_APP_THEME_ID, getThemeDefinition } from './themeCatalog';

describe('ThemeSelector', () => {
  it('shows the theme trigger with the current theme label', () => {
    const { label } = getThemeDefinition(DEFAULT_APP_THEME_ID);
    const markup = renderToStaticMarkup(<ThemeSelector />);

    expect(markup).toContain(label);
    expect(markup).not.toContain('Palette:');
    expect(markup).toContain(`aria-label="主题: ${label}"`);
  });
});