export type AppThemeId = 'pitch-black' | 'midnight-blue' | 'minimal-light';

export const DEFAULT_APP_THEME_ID: AppThemeId = 'pitch-black';
export const APP_THEME_STORAGE_KEY = 'lp-solver-ide.theme';

export interface AppThemeDefinition {
  id: AppThemeId;
  label: string;
  description: string;
  previewSwatches: [string, string, string];
  uiFont: string;
  monoFont: string;
  monacoBase: 'vs' | 'vs-dark';
  monacoRules: Array<{
    token: string;
    foreground: string;
    fontStyle?: string;
  }>;
  monacoColors: Record<string, string>;
}

interface ThemeColorRecipe {
  background: string;
  surface: string;
  surfaceAlt: string;
  foreground: string;
  muted: string;
  accent: string;
  accentSoft: string;
  selection: string;
  inactiveSelection: string;
  number: string;
  typeIdentifier: string;
  border: string;
  scrollbar: string;
  scrollbarHover: string;
}

function createThemeDefinition({
  id,
  label,
  description,
  previewSwatches,
  uiFont,
  monoFont,
  monacoBase,
  colors,
}: {
  id: AppThemeId;
  label: string;
  description: string;
  previewSwatches: [string, string, string];
  uiFont: string;
  monoFont: string;
  monacoBase: 'vs' | 'vs-dark';
  colors: ThemeColorRecipe;
}): AppThemeDefinition {
  return {
    id,
    label,
    description,
    previewSwatches,
    uiFont,
    monoFont,
    monacoBase,
    monacoRules: [
      {
        token: 'comment',
        foreground: colors.muted.replace('#', ''),
        fontStyle: 'italic',
      },
      {
        token: 'keyword',
        foreground: colors.accent.replace('#', ''),
      },
      {
        token: 'operator',
        foreground: colors.foreground.replace('#', ''),
      },
      {
        token: 'number',
        foreground: colors.number.replace('#', ''),
      },
      {
        token: 'identifier',
        foreground: colors.foreground.replace('#', ''),
      },
      {
        token: 'type.identifier',
        foreground: colors.typeIdentifier.replace('#', ''),
      },
      {
        token: 'delimiter',
        foreground: colors.foreground.replace('#', ''),
      },
      {
        token: 'delimiter.bracket',
        foreground: colors.foreground.replace('#', ''),
      },
    ],
    monacoColors: {
      'editor.background': colors.background,
      'editor.foreground': colors.foreground,
      'editor.lineHighlightBackground': colors.surfaceAlt,
      'editor.lineHighlightBorder': '#00000000',
      'editorCursor.foreground': colors.accent,
      'editor.selectionBackground': colors.selection,
      'editor.inactiveSelectionBackground': colors.inactiveSelection,
      'editor.selectionHighlightBackground': colors.accentSoft,
      'editor.wordHighlightBackground': colors.accentSoft,
      'editor.wordHighlightStrongBackground': colors.selection,
      'editorLineNumber.foreground': colors.muted,
      'editorLineNumber.activeForeground': colors.foreground,
      'editorIndentGuide.background1': colors.border,
      'editorIndentGuide.activeBackground1': colors.muted,
      'editorWhitespace.foreground': colors.border,
      'editorBracketMatch.background': colors.surface,
      'editorBracketMatch.border': colors.accent,
      'editorHoverWidget.background': colors.surface,
      'editorHoverWidget.border': colors.border,
      'editorSuggestWidget.background': colors.surface,
      'editorSuggestWidget.border': colors.border,
      'editorSuggestWidget.foreground': colors.foreground,
      'editorSuggestWidget.selectedBackground': colors.surfaceAlt,
      'editorSuggestWidget.highlightForeground': colors.accent,
      'scrollbarSlider.background': colors.scrollbar,
      'scrollbarSlider.hoverBackground': colors.scrollbarHover,
      'scrollbarSlider.activeBackground': colors.scrollbarHover,
      'editorOverviewRuler.border': '#00000000',
      'editorGutter.background': colors.background,
      'minimap.background': colors.background,
    },
  };
}

export const APP_THEMES: AppThemeDefinition[] = [
  createThemeDefinition({
    id: 'pitch-black',
    label: '漆黑',
    description: '纯黑工作台，边界极轻，蓝色高光更克制。',
    previewSwatches: ['#000000', '#0A0B0F', '#60A5FA'],
    uiFont: "'IBM Plex Sans', 'Segoe UI Variable Text', 'Segoe UI', sans-serif",
    monoFont: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
    monacoBase: 'vs-dark',
    colors: {
      background: '#000000',
      surface: '#0A0B0F',
      surfaceAlt: '#11151C',
      foreground: '#E7EAF0',
      muted: '#8F98A7',
      accent: '#60A5FA',
      accentSoft: '#60A5FA24',
      selection: '#18304F',
      inactiveSelection: '#121720',
      number: '#F6C56A',
      typeIdentifier: '#79D2C4',
      border: '#2A313D',
      scrollbar: '#94A3B844',
      scrollbarHover: '#94A3B877',
    },
  }),
  createThemeDefinition({
    id: 'midnight-blue',
    label: '午夜蓝',
    description: '深夜蓝灰底色，层级更柔和，适合长时间阅读。',
    previewSwatches: ['#0E1015', '#16181D', '#7DB2FF'],
    uiFont: "'Aptos', 'Segoe UI Variable Text', 'Segoe UI', sans-serif",
    monoFont: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
    monacoBase: 'vs-dark',
    colors: {
      background: '#0E1015',
      surface: '#16181D',
      surfaceAlt: '#1B2330',
      foreground: '#E4E9F4',
      muted: '#99A7BA',
      accent: '#7DB2FF',
      accentSoft: '#7DB2FF24',
      selection: '#213B63',
      inactiveSelection: '#1A2230',
      number: '#F2C572',
      typeIdentifier: '#80D7C8',
      border: '#323C4B',
      scrollbar: '#8FA4C344',
      scrollbarHover: '#8FA4C377',
    },
  }),
  createThemeDefinition({
    id: 'minimal-light',
    label: '极简白',
    description: '亮色演示主题，留白更多，边框与高光都更轻。',
    previewSwatches: ['#F6F7F9', '#FFFFFF', '#2563EB'],
    uiFont: "'Aptos', 'Segoe UI Variable Text', 'Segoe UI', sans-serif",
    monoFont: "'Cascadia Code', 'JetBrains Mono', Consolas, monospace",
    monacoBase: 'vs',
    colors: {
      background: '#F6F7F9',
      surface: '#FFFFFF',
      surfaceAlt: '#EEF2F7',
      foreground: '#162033',
      muted: '#66768A',
      accent: '#2563EB',
      accentSoft: '#2563EB1F',
      selection: '#DCE8FF',
      inactiveSelection: '#E8EEF6',
      number: '#B45309',
      typeIdentifier: '#0F766E',
      border: '#D3DAE6',
      scrollbar: '#94A3B85C',
      scrollbarHover: '#94A3B88A',
    },
  }),
];

export function isAppThemeId(value: string): value is AppThemeId {
  return APP_THEMES.some((theme) => theme.id === value);
}

export function getThemeDefinition(themeId: AppThemeId) {
  return APP_THEMES.find((theme) => theme.id === themeId) ?? APP_THEMES[0];
}

export function getMonacoThemeName(themeId: AppThemeId) {
  return `lp-ide-${themeId}`;
}
