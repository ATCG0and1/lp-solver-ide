export type AppThemeId = 'zed-midnight' | 'vercel-geist' | 'rose-pine';

export const DEFAULT_APP_THEME_ID: AppThemeId = 'zed-midnight';
export const APP_THEME_STORAGE_KEY = 'lp-solver-ide.theme';

const UI_FONT_STACK =
  "'SF Pro Text', 'SF Pro Display', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const MONO_FONT_STACK =
  "'JetBrains Mono', 'SFMono-Regular', 'Cascadia Code', Consolas, monospace";

const LEGACY_THEME_ID_ALIASES: Record<string, AppThemeId> = {
  'pitch-black': 'zed-midnight',
  'midnight-blue': 'rose-pine',
  'minimal-light': 'vercel-geist',
};

export interface SemanticTokens {
  colorScheme: 'dark' | 'light';
  uiFont: string;
  displayFont: string;
  monoFont: string;
  appBg: string;
  activityBg: string;
  editorBg: string;
  panelBg: string;
  panelBg2: string;
  panelBg3: string;
  menuBg: string;
  menuContentBg: string;
  editorChromeBg: string;
  editorTabBg: string;
  editorTabHoverBg: string;
  editorTabActiveBg: string;
  statusBg: string;
  statusText: string;
  panelBorder: string;
  panelBorderStrong: string;
  textMain: string;
  textMuted: string;
  textSoft: string;
  accent: string;
  accentSoft: string;
  run: string;
  surfaceCard: string;
  surfaceInput: string;
  surfaceSoft: string;
  tooltipBg: string;
  tableHeaderBg: string;
  overlayTint: string;
  overlayWeak: string;
  overlaySoft: string;
  overlayStrong: string;
  overlayStronger: string;
  menuActiveBg: string;
  scrollbarThumb: string;
  scrollbarThumbHover: string;
  tableStripe: string;
  tableauMetaBg: string;
  tableauSummaryBg: string;
  successBorder: string;
  successBg: string;
  successText: string;
  warningBorder: string;
  warningBg: string;
  warningText: string;
  dangerBorder: string;
  dangerBg: string;
  dangerText: string;
  elevatedShadow: string;
  selection: string;
  inactiveSelection: string;
  number: string;
  typeIdentifier: string;
  surfaceCanvas: string;
  surfaceCanvasElevated: string;
  surfacePanelElevated: string;
  surfacePanelMuted: string;
  strokeSubtle: string;
  strokeDefault: string;
  strokeStrong: string;
  strokeFocus: string;
  focusRing: string;
  shadowPanel: string;
  shadowFloating: string;
  fxNoiseOpacity: string;
  fxVignetteOpacity: string;
  fxAccentGlow: string;
  motionFast: string;
  motionBase: string;
  motionEmphasis: string;
  radiusSm: string;
  radiusMd: string;
  radiusLg: string;
  radiusXl: string;
  fontSizeXs: string;
  fontSizeSm: string;
  fontSizeBase: string;
  fontSizeLg: string;
  fontSizeXl: string;
  leadingTight: string;
  leadingBase: string;
  leadingRelaxed: string;
}

type ThemeSeedTokens = Omit<
  SemanticTokens,
  | 'displayFont'
  | 'surfaceCanvas'
  | 'surfaceCanvasElevated'
  | 'surfacePanelElevated'
  | 'surfacePanelMuted'
  | 'strokeSubtle'
  | 'strokeDefault'
  | 'strokeStrong'
  | 'strokeFocus'
  | 'focusRing'
  | 'shadowPanel'
  | 'shadowFloating'
  | 'fxNoiseOpacity'
  | 'fxVignetteOpacity'
  | 'fxAccentGlow'
  | 'motionFast'
  | 'motionBase'
  | 'motionEmphasis'
  | 'radiusSm'
  | 'radiusMd'
  | 'radiusLg'
  | 'radiusXl'
  | 'fontSizeXs'
  | 'fontSizeSm'
  | 'fontSizeBase'
  | 'fontSizeLg'
  | 'fontSizeXl'
  | 'leadingTight'
  | 'leadingBase'
  | 'leadingRelaxed'
>;

export interface AppThemeDefinition {
  id: AppThemeId;
  label: string;
  description: string;
  previewSwatches: [string, string, string];
  tokens: SemanticTokens;
  monacoBase: 'vs' | 'vs-dark';
  monacoRules: Array<{
    token: string;
    foreground: string;
    fontStyle?: string;
  }>;
  monacoColors: Record<string, string>;
}

function createThemeDefinition({
  id,
  label,
  description,
  previewSwatches,
  tokens,
}: {
  id: AppThemeId;
  label: string;
  description: string;
  previewSwatches: [string, string, string];
  tokens: ThemeSeedTokens;
}): AppThemeDefinition {
  const workbenchTokens = createWorkbenchTokens(tokens);

  return {
    id,
    label,
    description,
    previewSwatches,
    tokens: workbenchTokens,
    monacoBase: workbenchTokens.colorScheme === 'dark' ? 'vs-dark' : 'vs',
    monacoRules: [
      {
        token: 'comment',
        foreground: workbenchTokens.textMuted.replace('#', ''),
        fontStyle: 'italic',
      },
      {
        token: 'keyword',
        foreground: workbenchTokens.accent.replace('#', ''),
      },
      {
        token: 'operator',
        foreground: workbenchTokens.textMain.replace('#', ''),
      },
      {
        token: 'number',
        foreground: workbenchTokens.number.replace('#', ''),
      },
      {
        token: 'identifier',
        foreground: workbenchTokens.textMain.replace('#', ''),
      },
      {
        token: 'type.identifier',
        foreground: workbenchTokens.typeIdentifier.replace('#', ''),
      },
      {
        token: 'delimiter',
        foreground: workbenchTokens.textMain.replace('#', ''),
      },
      {
        token: 'delimiter.bracket',
        foreground: workbenchTokens.textMain.replace('#', ''),
      },
    ],
    monacoColors: {
      'editor.background': workbenchTokens.editorBg,
      'editor.foreground': workbenchTokens.textMain,
      'editor.lineHighlightBackground': workbenchTokens.panelBg2,
      'editor.lineHighlightBorder': '#00000000',
      'editorCursor.foreground': workbenchTokens.accent,
      'editor.selectionBackground': workbenchTokens.selection,
      'editor.inactiveSelectionBackground': workbenchTokens.inactiveSelection,
      'editor.selectionHighlightBackground': workbenchTokens.accentSoft,
      'editor.wordHighlightBackground': workbenchTokens.accentSoft,
      'editor.wordHighlightStrongBackground': workbenchTokens.selection,
      'editorLineNumber.foreground': workbenchTokens.textMuted,
      'editorLineNumber.activeForeground': workbenchTokens.textMain,
      'editorIndentGuide.background1': workbenchTokens.panelBorder,
      'editorIndentGuide.activeBackground1': workbenchTokens.textSoft,
      'editorWhitespace.foreground': workbenchTokens.panelBorder,
      'editorBracketMatch.background': workbenchTokens.surfaceCard,
      'editorBracketMatch.border': workbenchTokens.accent,
      'editorHoverWidget.background': workbenchTokens.tooltipBg,
      'editorHoverWidget.border': workbenchTokens.panelBorder,
      'editorSuggestWidget.background': workbenchTokens.surfaceCard,
      'editorSuggestWidget.border': workbenchTokens.panelBorder,
      'editorSuggestWidget.foreground': workbenchTokens.textMain,
      'editorSuggestWidget.selectedBackground': workbenchTokens.panelBg2,
      'editorSuggestWidget.highlightForeground': workbenchTokens.accent,
      'scrollbarSlider.background': workbenchTokens.scrollbarThumb,
      'scrollbarSlider.hoverBackground': workbenchTokens.scrollbarThumbHover,
      'scrollbarSlider.activeBackground': workbenchTokens.scrollbarThumbHover,
      'editorOverviewRuler.border': '#00000000',
      'editorGutter.background': workbenchTokens.editorBg,
      'minimap.background': workbenchTokens.editorBg,
    },
  };
}

function createWorkbenchTokens(tokens: ThemeSeedTokens): SemanticTokens {
  return {
    ...tokens,
    displayFont: tokens.uiFont,
    surfaceCanvas: tokens.panelBg3,
    surfaceCanvasElevated: tokens.panelBg,
    surfacePanelElevated: tokens.panelBg2,
    surfacePanelMuted: tokens.surfaceSoft,
    strokeSubtle: tokens.panelBorder,
    strokeDefault: tokens.panelBorder,
    strokeStrong: tokens.panelBorderStrong,
    strokeFocus: tokens.accent,
    focusRing: tokens.accentSoft,
    shadowPanel: tokens.elevatedShadow,
    shadowFloating: tokens.elevatedShadow,
    fxNoiseOpacity: tokens.colorScheme === 'dark' ? '0.07' : '0.035',
    fxVignetteOpacity: tokens.colorScheme === 'dark' ? '0.3' : '0.08',
    fxAccentGlow: tokens.colorScheme === 'dark' ? '0 0 0 1px rgba(255,255,255,0.02), 0 24px 64px color-mix(in srgb, var(--accent) 16%, transparent)' : '0 0 0 1px rgba(0,0,0,0.02), 0 18px 48px color-mix(in srgb, var(--accent) 8%, transparent)',
    motionFast: '120ms',
    motionBase: '180ms',
    motionEmphasis: '260ms',
    radiusSm: '8px',
    radiusMd: '12px',
    radiusLg: '16px',
    radiusXl: '20px',
    fontSizeXs: '11px',
    fontSizeSm: '12px',
    fontSizeBase: '13px',
    fontSizeLg: '16px',
    fontSizeXl: '28px',
    leadingTight: '1.2',
    leadingBase: '1.45',
    leadingRelaxed: '1.6',
  };
}

export const APP_THEMES: AppThemeDefinition[] = [
  createThemeDefinition({
    id: 'zed-midnight',
    label: 'Zed Midnight',
    description: 'Absolute-focus dark mode with phantom borders and electric blue accents.',
    previewSwatches: ['#050608', '#0D1015', '#3B82F6'],
    tokens: {
      colorScheme: 'dark',
      uiFont: UI_FONT_STACK,
      monoFont: MONO_FONT_STACK,
      appBg: '#050608',
      activityBg: '#07090d',
      editorBg: '#050608',
      panelBg: '#0D1015',
      panelBg2: '#121722',
      panelBg3: '#090c11',
      menuBg: '#08090d',
      menuContentBg: '#10141c',
      editorChromeBg: '#090b10',
      editorTabBg: '#0b0e14',
      editorTabHoverBg: '#111722',
      editorTabActiveBg: '#050608',
      statusBg: '#0a1320',
      statusText: '#E2E8F0',
      panelBorder: 'rgba(255, 255, 255, 0.04)',
      panelBorderStrong: 'rgba(255, 255, 255, 0.09)',
      textMain: '#E2E8F0',
      textMuted: '#64748B',
      textSoft: '#94A3B8',
      accent: '#3B82F6',
      accentSoft: 'rgba(59, 130, 246, 0.16)',
      run: '#34D399',
      surfaceCard: '#0E131B',
      surfaceInput: '#090c12',
      surfaceSoft: '#080b11',
      tooltipBg: '#101620',
      tableHeaderBg: '#111722',
      overlayTint: 'rgba(255, 255, 255, 0.012)',
      overlayWeak: 'rgba(255, 255, 255, 0.026)',
      overlaySoft: 'rgba(255, 255, 255, 0.04)',
      overlayStrong: 'rgba(255, 255, 255, 0.07)',
      overlayStronger: 'rgba(255, 255, 255, 0.11)',
      menuActiveBg: 'rgba(59, 130, 246, 0.18)',
      scrollbarThumb: 'rgba(255, 255, 255, 0.05)',
      scrollbarThumbHover: 'rgba(255, 255, 255, 0.2)',
      tableStripe: 'rgba(255, 255, 255, 0.018)',
      tableauMetaBg: '#0c1017',
      tableauSummaryBg: '#091019',
      successBorder: 'rgba(52, 211, 153, 0.34)',
      successBg: 'rgba(52, 211, 153, 0.12)',
      successText: '#D1FAE5',
      warningBorder: 'rgba(245, 158, 11, 0.34)',
      warningBg: 'rgba(245, 158, 11, 0.12)',
      warningText: '#FDE7C3',
      dangerBorder: 'rgba(248, 113, 113, 0.34)',
      dangerBg: 'rgba(248, 113, 113, 0.12)',
      dangerText: '#FEE2E2',
      elevatedShadow: '0 20px 60px rgba(0, 0, 0, 0.55)',
      selection: 'rgba(59, 130, 246, 0.24)',
      inactiveSelection: 'rgba(15, 23, 42, 0.55)',
      number: '#F59E0B',
      typeIdentifier: '#22D3EE',
    },
  }),
  createThemeDefinition({
    id: 'vercel-geist',
    label: 'Vercel Geist',
    description: 'Presentation-grade light theme with paper whites and monochrome contrast.',
    previewSwatches: ['#FAFAFA', '#FFFFFF', '#171717'],
    tokens: {
      colorScheme: 'light',
      uiFont: UI_FONT_STACK,
      monoFont: MONO_FONT_STACK,
      appBg: '#FAFAFA',
      activityBg: '#F3F3F3',
      editorBg: '#FFFFFF',
      panelBg: '#FFFFFF',
      panelBg2: '#F5F5F5',
      panelBg3: '#F0F0F0',
      menuBg: '#FAFAFA',
      menuContentBg: '#FFFFFF',
      editorChromeBg: '#F6F6F6',
      editorTabBg: '#F4F4F5',
      editorTabHoverBg: '#EDEDED',
      editorTabActiveBg: '#FFFFFF',
      statusBg: '#F5F5F5',
      statusText: '#171717',
      panelBorder: '#EAEAEA',
      panelBorderStrong: '#D4D4D4',
      textMain: '#171717',
      textMuted: '#666666',
      textSoft: '#8A8A8A',
      accent: '#111111',
      accentSoft: 'rgba(0, 0, 0, 0.06)',
      run: '#0F766E',
      surfaceCard: '#FFFFFF',
      surfaceInput: '#FCFCFC',
      surfaceSoft: '#F7F7F7',
      tooltipBg: '#FFFFFF',
      tableHeaderBg: '#F7F7F7',
      overlayTint: 'rgba(23, 23, 23, 0.012)',
      overlayWeak: 'rgba(23, 23, 23, 0.025)',
      overlaySoft: 'rgba(23, 23, 23, 0.04)',
      overlayStrong: 'rgba(23, 23, 23, 0.07)',
      overlayStronger: 'rgba(23, 23, 23, 0.12)',
      menuActiveBg: 'rgba(0, 0, 0, 0.05)',
      scrollbarThumb: 'rgba(0, 0, 0, 0.08)',
      scrollbarThumbHover: 'rgba(0, 0, 0, 0.16)',
      tableStripe: 'rgba(23, 23, 23, 0.02)',
      tableauMetaBg: '#F7F7F7',
      tableauSummaryBg: '#F2F2F2',
      successBorder: 'rgba(15, 118, 110, 0.26)',
      successBg: 'rgba(15, 118, 110, 0.08)',
      successText: '#0F5B56',
      warningBorder: 'rgba(180, 116, 17, 0.24)',
      warningBg: 'rgba(180, 116, 17, 0.08)',
      warningText: '#8D580C',
      dangerBorder: 'rgba(220, 38, 38, 0.2)',
      dangerBg: 'rgba(220, 38, 38, 0.08)',
      dangerText: '#991B1B',
      elevatedShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
      selection: 'rgba(23, 23, 23, 0.08)',
      inactiveSelection: 'rgba(23, 23, 23, 0.05)',
      number: '#B45309',
      typeIdentifier: '#0F766E',
    },
  }),
  createThemeDefinition({
    id: 'rose-pine',
    label: 'Rose Pine',
    description: 'Warm pastel dark mode tuned for relaxed reading and gentle contrast.',
    previewSwatches: ['#191724', '#1F1D2E', '#C4A7E7'],
    tokens: {
      colorScheme: 'dark',
      uiFont: UI_FONT_STACK,
      monoFont: MONO_FONT_STACK,
      appBg: '#191724',
      activityBg: '#1b1928',
      editorBg: '#191724',
      panelBg: '#1F1D2E',
      panelBg2: '#26233A',
      panelBg3: '#1A1828',
      menuBg: '#191724',
      menuContentBg: '#211F32',
      editorChromeBg: '#1B1928',
      editorTabBg: '#221F33',
      editorTabHoverBg: '#2A2640',
      editorTabActiveBg: '#191724',
      statusBg: '#211D32',
      statusText: '#E0DEF4',
      panelBorder: '#26233A',
      panelBorderStrong: '#403D52',
      textMain: '#E0DEF4',
      textMuted: '#908CAA',
      textSoft: '#B4B0CC',
      accent: '#C4A7E7',
      accentSoft: 'rgba(196, 167, 231, 0.18)',
      run: '#9CCFD8',
      surfaceCard: '#211F32',
      surfaceInput: '#1B1928',
      surfaceSoft: '#181624',
      tooltipBg: '#26233A',
      tableHeaderBg: '#26233A',
      overlayTint: 'rgba(255, 255, 255, 0.015)',
      overlayWeak: 'rgba(255, 255, 255, 0.03)',
      overlaySoft: 'rgba(255, 255, 255, 0.05)',
      overlayStrong: 'rgba(255, 255, 255, 0.08)',
      overlayStronger: 'rgba(255, 255, 255, 0.12)',
      menuActiveBg: 'rgba(196, 167, 231, 0.16)',
      scrollbarThumb: 'rgba(255, 255, 255, 0.05)',
      scrollbarThumbHover: 'rgba(255, 255, 255, 0.18)',
      tableStripe: 'rgba(255, 255, 255, 0.02)',
      tableauMetaBg: '#221F33',
      tableauSummaryBg: '#1B1928',
      successBorder: 'rgba(156, 207, 216, 0.32)',
      successBg: 'rgba(156, 207, 216, 0.12)',
      successText: '#D6F2F6',
      warningBorder: 'rgba(246, 193, 119, 0.32)',
      warningBg: 'rgba(246, 193, 119, 0.12)',
      warningText: '#FDE7C4',
      dangerBorder: 'rgba(235, 111, 146, 0.3)',
      dangerBg: 'rgba(235, 111, 146, 0.12)',
      dangerText: '#FDE2EA',
      elevatedShadow: '0 20px 60px rgba(11, 9, 18, 0.5)',
      selection: 'rgba(196, 167, 231, 0.2)',
      inactiveSelection: 'rgba(64, 61, 82, 0.45)',
      number: '#F6C177',
      typeIdentifier: '#9CCFD8',
    },
  }),
];

export function isAppThemeId(value: string): value is AppThemeId {
  return APP_THEMES.some((theme) => theme.id === value);
}

export function resolveAppThemeId(value: string | null | undefined): AppThemeId | null {
  if (!value) {
    return null;
  }

  if (isAppThemeId(value)) {
    return value;
  }

  return LEGACY_THEME_ID_ALIASES[value] ?? null;
}

export function getThemeDefinition(themeId: AppThemeId) {
  return APP_THEMES.find((theme) => theme.id === themeId) ?? APP_THEMES[0];
}

export function getMonacoThemeName(themeId: AppThemeId) {
  return `lp-ide-${themeId}`;
}
