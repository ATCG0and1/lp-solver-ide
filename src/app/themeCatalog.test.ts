import { describe, expect, it } from 'vitest';
import {
  APP_THEMES,
  DEFAULT_APP_THEME_ID,
  getThemeDefinition,
  getMonacoThemeName,
  resolveAppThemeId,
} from './themeCatalog';

describe('themeCatalog', () => {
  it('ships the active workbench theme registry without deprecated quantum entries', () => {
    expect(APP_THEMES.map((theme) => theme.id)).toEqual([
      'aether-aurora',
      'zed-midnight',
      'vercel-geist',
      'rose-pine',
    ]);
  });

  it('exposes the renamed theme labels and preview swatches for each theme', () => {
    expect(APP_THEMES.map((theme) => theme.label)).toEqual([
      'God Tier: Aether Aurora',
      'Zed Midnight',
      'Vercel Geist',
      'Rose Pine',
    ]);

    expect(APP_THEMES.every((theme) => theme.previewSwatches.length === 3)).toBe(true);
    expect(
      APP_THEMES.every((theme) =>
        theme.previewSwatches.every((swatch) => typeof swatch === 'string' && swatch.length > 0),
      ),
    ).toBe(true);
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
    expect(resolveAppThemeId('crimson-matrix')).toBe('zed-midnight');
    expect(resolveAppThemeId('quantum-prism')).toBeNull();
  });
});
