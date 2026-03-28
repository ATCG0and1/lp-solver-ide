import { describe, expect, it } from 'vitest';
import {
  APP_THEMES,
  DEFAULT_APP_THEME_ID,
  getThemeDefinition,
  getMonacoThemeName,
} from './themeCatalog';

describe('themeCatalog', () => {
  it('ships five curated IDE themes', () => {
    expect(APP_THEMES.length).toBe(5);
  });

  it('keeps theme ids unique and resolvable', () => {
    const themeIds = APP_THEMES.map((theme) => theme.id);
    expect(new Set(themeIds).size).toBe(themeIds.length);
    expect(getThemeDefinition(DEFAULT_APP_THEME_ID).id).toBe(DEFAULT_APP_THEME_ID);
  });

  it('derives Monaco theme ids from the application theme id', () => {
    expect(getMonacoThemeName(DEFAULT_APP_THEME_ID)).toMatch(/^lp-ide-/);
  });
});
