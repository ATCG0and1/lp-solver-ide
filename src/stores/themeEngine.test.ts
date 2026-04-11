import { describe, expect, it } from 'vitest';
import { APP_THEMES } from '../app/themeCatalog';
import { generateCssVariables } from './themeEngine';

describe('themeEngine', () => {
  it('maps app background into css custom properties format', () => {
    const vars = generateCssVariables(APP_THEMES[0].tokens);

    expect(vars['--app-bg']).toBe(APP_THEMES[0].tokens.appBg);
    expect(vars['--panel-bg']).toBe(APP_THEMES[0].tokens.panelBg);
  });

  it('converts numeric suffix tokens into kebab-case css variables', () => {
    const vars = generateCssVariables(APP_THEMES[0].tokens);

    expect(vars['--panel-bg-2']).toBe(APP_THEMES[0].tokens.panelBg2);
  });

  it('serializes syntax tokens for Monaco theming', () => {
    const vars = generateCssVariables(APP_THEMES[0].tokens);

    expect(vars['--syntax-keyword']).toBe(APP_THEMES[0].tokens.syntaxKeyword);
  });
});
