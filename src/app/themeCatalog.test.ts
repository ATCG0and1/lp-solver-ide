import { describe, expect, it } from 'vitest';
import {
  APP_THEMES,
  DEFAULT_APP_THEME_ID,
  getThemeDefinition,
  getMonacoThemeName,
  resolveAppThemeId,
} from './themeCatalog';

describe('themeCatalog', () => {
  it('ships three boutique workbench themes', () => {
    expect(APP_THEMES.map((theme) => theme.id)).toEqual([
      'zed-midnight',
      'vercel-geist',
      'rose-pine',
    ]);
  });

  it('keeps theme ids unique and resolvable', () => {
    const themeIds = APP_THEMES.map((theme) => theme.id);
    expect(new Set(themeIds).size).toBe(themeIds.length);
    expect(getThemeDefinition(DEFAULT_APP_THEME_ID).id).toBe(DEFAULT_APP_THEME_ID);
  });

  it('derives Monaco theme ids from the application theme id', () => {
    expect(getMonacoThemeName(DEFAULT_APP_THEME_ID)).toMatch(/^lp-ide-/);
  });

  it('resolves legacy theme ids to the new flagship registry', () => {
    expect(resolveAppThemeId('pitch-black')).toBe('zed-midnight');
    expect(resolveAppThemeId('minimal-light')).toBe('vercel-geist');
  });

  it('exposes layered workbench tokens beyond the legacy flat palette', () => {
    const theme = getThemeDefinition(DEFAULT_APP_THEME_ID);

    expect(theme.tokens.surfaceCanvas).toBeTruthy();
    expect(theme.tokens.surfacePanelElevated).toBeTruthy();
    expect(theme.tokens.strokeDefault).toBeTruthy();
    expect(theme.tokens.focusRing).toBeTruthy();
    expect(theme.tokens.motionFast).toBeTruthy();
    expect(theme.tokens.radiusLg).toBeTruthy();
  });
});
