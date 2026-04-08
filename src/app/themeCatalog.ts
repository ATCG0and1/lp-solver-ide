export type AppThemeId = 'zed-midnight' | 'vercel-geist' | 'rose-pine' | 'quantum-prism' | 'crimson-matrix' | 'aether-aurora';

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


// --- DYNAMIC HEX CONVERTER TO PREVENT MONACO CRASHES ---
export function toHexColor(color: string): string {
  if (!color) return '#00000000';
  if (color.startsWith('#')) return color;
  if (color === 'transparent') return '#00000000';
  
  const rgbaMatch = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/);
  if (rgbaMatch) {
    const r = parseInt(rgbaMatch[1], 10);
    const g = parseInt(rgbaMatch[2], 10);
    const b = parseInt(rgbaMatch[3], 10);
    const a = rgbaMatch[4] ? parseFloat(rgbaMatch[4]) : 1;
    
    const hexR = r.toString(16).padStart(2, '0');
    const hexG = g.toString(16).padStart(2, '0');
    const hexB = b.toString(16).padStart(2, '0');
    const hexA = Math.round(a * 255).toString(16).padStart(2, '0');
    return `#${hexR}${hexG}${hexB}${hexA}`;
  }
  return '#00000000';
}

function toMonacoTokenForeground(color: string): string {
  const hex = toHexColor(color);
  return hex.slice(1, 7);
}

function toMonacoColorMap(colors: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(colors).map(([key, value]) => [key, toHexColor(value)]),
  );
}

export interface SemanticTokens {
  colorScheme: 'dark' | 'light';
  uiFont: string;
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
  accentHover: string;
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
}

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
  tokens: SemanticTokens;
}): AppThemeDefinition {
  const monacoColors = toMonacoColorMap({
    'editor.background': tokens.editorBg,
    'editor.foreground': tokens.textMain,
    'editor.lineHighlightBackground': tokens.panelBg2,
    'editor.lineHighlightBorder': '#00000000',
    'editorCursor.foreground': tokens.accent,
    'editor.selectionBackground': tokens.selection,
    'editor.inactiveSelectionBackground': tokens.inactiveSelection,
    'editor.selectionHighlightBackground': tokens.accentSoft,
    'editor.wordHighlightBackground': tokens.accentSoft,
    'editor.wordHighlightStrongBackground': tokens.selection,
    'editorLineNumber.foreground': tokens.textMuted,
    'editorLineNumber.activeForeground': tokens.textMain,
    'editorIndentGuide.background1': tokens.panelBorder,
    'editorIndentGuide.activeBackground1': tokens.textSoft,
    'editorWhitespace.foreground': tokens.panelBorder,
    'editorBracketMatch.background': tokens.surfaceCard,
    'editorBracketMatch.border': tokens.accent,
    'editorHoverWidget.background': tokens.tooltipBg,
    'editorHoverWidget.border': tokens.panelBorder,
    'editorSuggestWidget.background': tokens.surfaceCard,
    'editorSuggestWidget.border': tokens.panelBorder,
    'editorSuggestWidget.foreground': tokens.textMain,
    'editorSuggestWidget.selectedBackground': tokens.panelBg2,
    'editorSuggestWidget.highlightForeground': tokens.accent,
    'scrollbarSlider.background': tokens.scrollbarThumb,
    'scrollbarSlider.hoverBackground': tokens.scrollbarThumbHover,
    'scrollbarSlider.activeBackground': tokens.scrollbarThumbHover,
    'editorOverviewRuler.border': '#00000000',
    'editorGutter.background': tokens.editorBg,
    'minimap.background': tokens.editorBg,
  });

  return {
    id,
    label,
    description,
    previewSwatches,
    tokens,
    monacoBase: tokens.colorScheme === 'dark' ? 'vs-dark' : 'vs',
    monacoRules: [
      {
        token: 'comment',
        foreground: toMonacoTokenForeground(tokens.textMuted),
        fontStyle: 'italic',
      },
      {
        token: 'keyword',
        foreground: toMonacoTokenForeground(tokens.accent),
      },
      {
        token: 'operator',
        foreground: toMonacoTokenForeground(tokens.textMain),
      },
      {
        token: 'number',
        foreground: toMonacoTokenForeground(tokens.number),
      },
      {
        token: 'identifier',
        foreground: toMonacoTokenForeground(tokens.textMain),
      },
      {
        token: 'type.identifier',
        foreground: toMonacoTokenForeground(tokens.typeIdentifier),
      },
      {
        token: 'delimiter',
        foreground: toMonacoTokenForeground(tokens.textMain),
      },
      {
        token: 'delimiter.bracket',
        foreground: toMonacoTokenForeground(tokens.textMain),
      },
    ],
    monacoColors,
  };
}

const zedMidnightTokens: any = {
  ... 
{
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
      accentHover: '#60A5FA',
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
    }
, accentHover: '#5c6370' };


const quantumPrismTokens: SemanticTokens = { colorScheme: 'dark', uiFont: UI_FONT_STACK, monoFont: MONO_FONT_STACK, appBg: '#030014', activityBg: '#05001a', editorBg: '#030014', panelBg: '#08002b', panelBg2: '#0d003b', panelBg3: '#0f004b', menuBg: '#05001a', menuContentBg: '#0a002b', editorChromeBg: '#05001a', editorTabBg: '#08002b', editorTabHoverBg: '#0d003b', editorTabActiveBg: '#030014', statusBg: '#05001a', statusText: '#0ff', panelBorder: 'rgba(0, 255, 255, 0.2)', panelBorderStrong: 'rgba(0, 255, 255, 0.4)', textMain: '#e0ffff', textMuted: '#0aaaaa', textSoft: '#077777', accent: '#00ffff', accentHover: '#88ffff', accentSoft: 'rgba(0, 255, 255, 0.15)', run: '#ff00ff', surfaceCard: '#08002b', surfaceInput: '#030014', surfaceSoft: '#05001a', tooltipBg: '#0a002b', tableHeaderBg: '#08002b', overlayTint: 'rgba(0, 255, 255, 0.05)', overlayWeak: 'rgba(0, 255, 255, 0.1)', overlaySoft: 'rgba(0, 255, 255, 0.2)', overlayStrong: 'rgba(0, 255, 255, 0.3)', overlayStronger: 'rgba(0, 255, 255, 0.4)', menuActiveBg: 'rgba(0, 255, 255, 0.2)', scrollbarThumb: 'rgba(0, 255, 255, 0.3)', scrollbarThumbHover: 'rgba(0, 255, 255, 0.6)', tableStripe: 'rgba(0, 255, 255, 0.05)', tableauMetaBg: '#05001a', tableauSummaryBg: '#030014', successBorder: 'rgba(0, 255, 0, 0.5)', successBg: 'rgba(0, 255, 0, 0.1)', successText: '#00ff00', warningBorder: 'rgba(255, 255, 0, 0.5)', warningBg: 'rgba(255, 255, 0, 0.1)', warningText: '#ffff00', dangerBorder: 'rgba(255, 0, 0, 0.5)', dangerBg: 'rgba(255, 0, 0, 0.1)', dangerText: '#ff0000', elevatedShadow: '0 0 30px rgba(0, 255, 255, 0.4)', selection: 'rgba(0, 255, 255, 0.3)', inactiveSelection: 'rgba(0, 255, 255, 0.1)', number: '#ff00ff', typeIdentifier: '#00ffff' };
const crimsonMatrixTokens: SemanticTokens = { colorScheme: 'dark', uiFont: UI_FONT_STACK, monoFont: MONO_FONT_STACK, appBg: '#050000', activityBg: '#080000', editorBg: '#050000', panelBg: '#0a0000', panelBg2: '#120000', panelBg3: '#180000', menuBg: '#080000', menuContentBg: '#100000', editorChromeBg: '#0a0000', editorTabBg: '#0d0000', editorTabHoverBg: '#150000', editorTabActiveBg: '#050000', statusBg: '#080000', statusText: '#ff0033', panelBorder: 'rgba(255, 0, 0, 0.2)', panelBorderStrong: 'rgba(255, 0, 0, 0.4)', textMain: '#ffccd5', textMuted: '#cc0029', textSoft: '#80001a', accent: '#ff0033', accentHover: '#ff4d6a', accentSoft: 'rgba(255, 0, 0, 0.15)', run: '#ff3300', surfaceCard: '#0d0000', surfaceInput: '#050000', surfaceSoft: '#0a0000', tooltipBg: '#120000', tableHeaderBg: '#0d0000', overlayTint: 'rgba(255, 0, 0, 0.05)', overlayWeak: 'rgba(255, 0, 0, 0.1)', overlaySoft: 'rgba(255, 0, 0, 0.2)', overlayStrong: 'rgba(255, 0, 0, 0.3)', overlayStronger: 'rgba(255, 0, 0, 0.4)', menuActiveBg: 'rgba(255, 0, 0, 0.2)', scrollbarThumb: 'rgba(255, 0, 0, 0.3)', scrollbarThumbHover: 'rgba(255, 0, 0, 0.6)', tableStripe: 'rgba(255, 0, 0, 0.05)', tableauMetaBg: '#0a0000', tableauSummaryBg: '#050000', successBorder: 'rgba(0, 255, 128, 0.4)', successBg: 'rgba(0, 255, 128, 0.1)', successText: '#00ff80', warningBorder: 'rgba(255, 153, 0, 0.4)', warningBg: 'rgba(255, 153, 0, 0.1)', warningText: '#ff9900', dangerBorder: 'rgba(255, 0, 0, 0.6)', dangerBg: 'rgba(255, 0, 0, 0.2)', dangerText: '#ff0000', elevatedShadow: '0 0 30px rgba(255, 0, 0, 0.4)', selection: 'rgba(255, 0, 0, 0.3)', inactiveSelection: 'rgba(255, 0, 0, 0.1)', number: '#cc0029', typeIdentifier: '#ff0033' };
const aetherAuroraTokens: SemanticTokens = { colorScheme: 'light', uiFont: UI_FONT_STACK, monoFont: MONO_FONT_STACK, appBg: 'rgba(255, 255, 255, 0.6)', activityBg: 'rgba(240, 245, 255, 0.6)', editorBg: 'rgba(255, 255, 255, 0.4)', panelBg: 'rgba(255, 255, 255, 0.6)', panelBg2: 'rgba(245, 248, 255, 0.6)', panelBg3: 'rgba(235, 240, 255, 0.6)', menuBg: 'rgba(255, 255, 255, 0.5)', menuContentBg: 'rgba(250, 252, 255, 0.8)', editorChromeBg: 'rgba(245, 248, 255, 0.7)', editorTabBg: 'rgba(240, 245, 255, 0.5)', editorTabHoverBg: 'rgba(255, 255, 255, 0.9)', editorTabActiveBg: 'rgba(255, 255, 255, 0.8)', statusBg: 'rgba(240, 245, 255, 0.7)', statusText: '#1e3a8a', panelBorder: 'rgba(255, 255, 255, 0.4)', panelBorderStrong: 'rgba(255, 255, 255, 0.6)', textMain: '#1e293b', textMuted: '#64748b', textSoft: '#94a3b8', accent: '#3b82f6', accentHover: '#60a5fa', accentSoft: 'rgba(59, 130, 246, 0.2)', run: '#10b981', surfaceCard: 'rgba(255, 255, 255, 0.7)', surfaceInput: 'rgba(255, 255, 255, 0.5)', surfaceSoft: 'rgba(248, 250, 255, 0.6)', tooltipBg: 'rgba(255, 255, 255, 0.9)', tableHeaderBg: 'rgba(245, 248, 255, 0.7)', overlayTint: 'rgba(255, 255, 255, 0.5)', overlayWeak: 'rgba(255, 255, 255, 0.6)', overlaySoft: 'rgba(255, 255, 255, 0.7)', overlayStrong: 'rgba(255, 255, 255, 0.8)', overlayStronger: 'rgba(255, 255, 255, 0.9)', menuActiveBg: 'rgba(59, 130, 246, 0.1)', scrollbarThumb: 'rgba(148, 163, 184, 0.3)', scrollbarThumbHover: 'rgba(148, 163, 184, 0.6)', tableStripe: 'rgba(59, 130, 246, 0.05)', tableauMetaBg: 'rgba(245, 248, 255, 0.6)', tableauSummaryBg: 'rgba(255, 255, 255, 0.6)', successBorder: 'rgba(16, 185, 129, 0.4)', successBg: 'rgba(16, 185, 129, 0.1)', successText: '#047857', warningBorder: 'rgba(245, 158, 11, 0.4)', warningBg: 'rgba(245, 158, 11, 0.1)', warningText: '#b45309', dangerBorder: 'rgba(239, 68, 68, 0.4)', dangerBg: 'rgba(239, 68, 68, 0.1)', dangerText: '#b91c1c', elevatedShadow: '0 8px 32px rgba(148, 163, 184, 0.2)', selection: 'rgba(59, 130, 246, 0.2)', inactiveSelection: 'rgba(59, 130, 246, 0.1)', number: '#f59e0b', typeIdentifier: '#06b6d4' };

export const APP_THEMES: AppThemeDefinition[] = [
  createThemeDefinition({ id: 'quantum-prism', label: 'God Tier: Quantum Prism', description: 'Holographic cybernetics.', previewSwatches: ['#030014', '#0ff', '#f0f'], tokens: quantumPrismTokens }),
  createThemeDefinition({ id: 'crimson-matrix', label: 'God Tier: Crimson Matrix', description: 'Deep hacker aesthetics.', previewSwatches: ['#050000', '#f03', '#c02'], tokens: crimsonMatrixTokens }),
  createThemeDefinition({ id: 'aether-aurora', label: 'God Tier: Aether Aurora', description: 'Ethereal glass morphism.', previewSwatches: ['#fff', '#3b82f6', '#10b981'], tokens: aetherAuroraTokens }),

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
      accentHover: '#60A5FA',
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
      accentHover: '#333333',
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
      accentHover: '#EOD4F5',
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
