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
      'crimson-matrix',
      'aether-aurora',
      'zed-midnight',
      'vercel-geist',
      'rose-pine',
    ]);
  });

  it('exposes the renamed theme labels and token-driven swatches', () => {
    expect(APP_THEMES.map((theme) => theme.label)).toEqual([
      'Gruvbox Material Dark Hard',
      'Catppuccin Latte',
      'Tokyo Night',
      'GitHub Light',
      'Rosé Pine Moon',
    ]);

    expect(APP_THEMES.every((theme) => theme.previewSwatches[0] === theme.tokens.appBg)).toBe(
      true,
    );
    expect(
      APP_THEMES.every((theme) => theme.previewSwatches[1] === theme.tokens.panelBg),
    ).toBe(true);
    expect(APP_THEMES.every((theme) => theme.previewSwatches[2] === theme.tokens.accent)).toBe(
      true,
    );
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
    expect(resolveAppThemeId('quantum-prism')).toBeNull();
  });
});
