import type { AppThemeDefinition, SemanticTokens } from '../app/themeCatalog';

type ThemeCssVariables = Record<`--${string}`, string>;

function toCssVariableName(tokenName: string): `--${string}` {
  return `--${tokenName
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Za-z])(\d+)/g, '$1-$2')
    .toLowerCase()}`;
}

export function generateCssVariables(tokens: SemanticTokens): ThemeCssVariables {
  const variables = {} as ThemeCssVariables;

  for (const [tokenName, tokenValue] of Object.entries(tokens) as Array<
    [keyof SemanticTokens, SemanticTokens[keyof SemanticTokens]]
  >) {
    if (tokenName === 'colorScheme') {
      continue;
    }

    variables[toCssVariableName(tokenName)] = tokenValue;
  }

  return variables;
}

export function applyThemeToRoot(root: HTMLElement, theme: AppThemeDefinition) {
  root.dataset.appTheme = theme.id;
  root.style.setProperty('color-scheme', theme.tokens.colorScheme);

  const variables = generateCssVariables(theme.tokens);
  Object.entries(variables).forEach(([variableName, variableValue]) => {
    root.style.setProperty(variableName, variableValue);
  });

  return variables;
}
