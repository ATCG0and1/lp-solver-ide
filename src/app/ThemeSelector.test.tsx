import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ThemeSelector } from './ThemeSelector';
import { DEFAULT_APP_THEME_ID, getThemeDefinition } from './themeCatalog';

describe('ThemeSelector', () => {
  it('shows the palette trigger with the current theme label', () => {
    const { label } = getThemeDefinition(DEFAULT_APP_THEME_ID);
    const markup = renderToStaticMarkup(<ThemeSelector />);

    expect(markup).toContain('Palette:');
    expect(markup).toContain(label);
  });
});