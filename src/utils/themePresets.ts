import { AppearanceSettings, ThemePresetType } from '../types/domain';
import { getRelativeLuminance, hexToHsl, hslToHex, normalizeHex } from './colorUtils';

export interface ThemePresetPalette {
  isDark: boolean;
  bgApp: string;
  bgCard: string;
  bgHeader: string;
  bgModal: string;
  bgSubtle: string;
  bgHover: string;
  bgCardHover: string;
  bgCellEmpty: string;
  bgCellFilled: string;
  borderColor: string;
  borderTable: string;
  textMain: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  shadowCard: string;
}

const DARK_PRESETS = new Set<string>(['dark', 'cyberpunk', 'cyber-slate', 'dracula', 'dracula-pro']);

export function isDarkThemePreset(preset: ThemePresetType | string | undefined): boolean {
  return Boolean(preset && DARK_PRESETS.has(preset));
}

function shiftHexLightness(hex: string, deltaL: number): string {
  const hsl = hexToHsl(hex);
  return hslToHex({ h: hsl.h, s: hsl.s, l: Math.max(0, Math.min(100, hsl.l + deltaL)) });
}

export function resolveEffectiveThemePalette(settings: AppearanceSettings): ThemePresetPalette {
  const isCustomMode = settings.themePreset === 'custom';
  const base = isCustomMode
    ? getPresetPalette(getRelativeLuminance(settings.appBgColor || '#fbf9f5') < 0.25 ? 'cyber-slate' : 'morandi-pastel')
    : getPresetPalette(settings.themePreset);

  const bgApp = normalizeHex(settings.appBgColor || '') || base.bgApp;
  const bgCard = normalizeHex(settings.cardBgColor || '') || base.bgCard;
  const bgHeader = normalizeHex(settings.headerBgColor || '') || base.bgHeader;
  const textMain = normalizeHex(settings.textMainColor || '') || base.textMain;
  const textMuted = normalizeHex(settings.textMutedColor || '') || base.textMuted;
  const borderColor = normalizeHex(settings.borderColor || '') || base.borderColor;
  const accent = normalizeHex(settings.accentColor || '') || base.accent;
  const isDark = isCustomMode ? getRelativeLuminance(bgApp) < 0.25 : base.isDark;

  const shouldDerive =
    isCustomMode ||
    bgApp !== base.bgApp ||
    bgCard !== base.bgCard ||
    textMain !== base.textMain ||
    textMuted !== base.textMuted ||
    borderColor !== base.borderColor;

  if (!shouldDerive) {
    return { ...base, bgApp, bgCard, bgHeader, textMain, textMuted, borderColor, accent, isDark };
  }

  const bgSubtle = shiftHexLightness(bgApp, isDark ? 4 : -3);
  const bgHover = shiftHexLightness(bgCard, isDark ? 6 : -4);
  const bgCardHover = shiftHexLightness(bgCard, isDark ? 4 : -2);
  const mainHsl = hexToHsl(textMain);
  const mutedHsl = hexToHsl(textMuted);
  const textSecondary = hslToHex({ h: mainHsl.h, s: mainHsl.s, l: Math.round((mainHsl.l + mutedHsl.l) / 2) });
  const borderHsl = hexToHsl(borderColor);
  const cardHsl = hexToHsl(bgCard);
  const borderTable = hslToHex({ h: borderHsl.h, s: borderHsl.s, l: Math.round((borderHsl.l * 2 + cardHsl.l) / 3) });

  return {
    isDark,
    bgApp,
    bgCard,
    bgHeader,
    bgModal: bgCard,
    bgSubtle,
    bgHover,
    bgCardHover,
    bgCellEmpty: bgCard,
    bgCellFilled: bgSubtle,
    borderColor,
    borderTable,
    textMain,
    textSecondary,
    textMuted,
    accent,
    shadowCard: isDark ? '0 4px 20px rgba(0, 0, 0, 0.45)' : '0 4px 18px rgba(15, 23, 42, 0.07)',
  };
}

export function isSettingsDark(settings: AppearanceSettings): boolean {
  return resolveEffectiveThemePalette(settings).isDark;
}

export function getPresetPalette(preset: ThemePresetType | string | undefined): ThemePresetPalette {
  switch (preset) {
    case 'dark':
    case 'cyberpunk':
    case 'cyber-slate':
      return {
        isDark: true,
        bgApp: '#080c14',
        bgCard: '#111a2e',
        bgHeader: '#0d1424',
        bgModal: '#0f172a',
        bgSubtle: '#0b1222',
        bgHover: '#16223b',
        bgCardHover: '#16223b',
        bgCellEmpty: 'rgba(255, 255, 255, 0.015)',
        bgCellFilled: 'rgba(255, 255, 255, 0.04)',
        borderColor: '#1e293b',
        borderTable: 'rgba(255, 255, 255, 0.07)',
        textMain: '#f8fafc',
        textSecondary: '#cbd5e1',
        textMuted: '#94a3b8',
        accent: '#38bdf8',
        shadowCard: '0 4px 20px rgba(0, 0, 0, 0.45)',
      };
    case 'dracula':
    case 'dracula-pro':
      return {
        isDark: true,
        bgApp: '#1e1e2e',
        bgCard: '#252538',
        bgHeader: '#252538',
        bgModal: '#1e1e2e',
        bgSubtle: '#181825',
        bgHover: '#313244',
        bgCardHover: '#2c2c44',
        bgCellEmpty: 'rgba(255, 255, 255, 0.02)',
        bgCellFilled: 'rgba(205, 214, 244, 0.05)',
        borderColor: '#313244',
        borderTable: '#313244',
        textMain: '#cdd6f4',
        textSecondary: '#bac2de',
        textMuted: '#a6adc8',
        accent: '#c084fc',
        shadowCard: '0 4px 20px rgba(0, 0, 0, 0.5)',
      };
    case 'forest':
    case 'forest-zen':
      return {
        isDark: false,
        bgApp: '#f0fdf4',
        bgCard: '#ffffff',
        bgHeader: '#f7fef9',
        bgModal: '#ffffff',
        bgSubtle: '#ecfdf5',
        bgHover: '#dcfce7',
        bgCardHover: '#f7fef9',
        bgCellEmpty: '#ffffff',
        bgCellFilled: '#f0fdf4',
        borderColor: '#bbf7d0',
        borderTable: '#dcfce7',
        textMain: '#064e3b',
        textSecondary: '#065f46',
        textMuted: '#047857',
        accent: '#10b981',
        shadowCard: '0 4px 18px rgba(6, 78, 59, 0.06)',
      };
    case 'nordic':
    case 'nordic-snow':
      return {
        isDark: false,
        bgApp: '#f0f9ff',
        bgCard: '#ffffff',
        bgHeader: '#f8fcff',
        bgModal: '#ffffff',
        bgSubtle: '#e0f2fe',
        bgHover: '#e0f2fe',
        bgCardHover: '#f8fcff',
        bgCellEmpty: '#ffffff',
        bgCellFilled: '#f0f9ff',
        borderColor: '#bae6fd',
        borderTable: '#e0f2fe',
        textMain: '#0f172a',
        textSecondary: '#334155',
        textMuted: '#64748b',
        accent: '#0284c7',
        shadowCard: '0 4px 18px rgba(2, 132, 199, 0.06)',
      };
    case 'sepia':
    case 'warm-sepia':
      return {
        isDark: false,
        bgApp: '#fef7e5',
        bgCard: '#fffdf7',
        bgHeader: '#fdf4dc',
        bgModal: '#fffdf7',
        bgSubtle: '#fef3c7',
        bgHover: '#fde68a',
        bgCardHover: '#fffbeb',
        bgCellEmpty: '#fffdf7',
        bgCellFilled: '#fef9eb',
        borderColor: '#f3d9a4',
        borderTable: '#f5e4bc',
        textMain: '#451a03',
        textSecondary: '#78350f',
        textMuted: '#92400e',
        accent: '#d97706',
        shadowCard: '0 4px 18px rgba(120, 53, 15, 0.07)',
      };
    case 'solarized-light':
      return {
        isDark: false,
        bgApp: '#fdf6e3',
        bgCard: '#f7f0dc',
        bgHeader: '#eee8d5',
        bgModal: '#fdf6e3',
        bgSubtle: '#eee8d5',
        bgHover: '#e5dec9',
        bgCardHover: '#f5eed8',
        bgCellEmpty: '#f7f0dc',
        bgCellFilled: '#eee8d5',
        borderColor: '#ded6bf',
        borderTable: '#e5dec9',
        textMain: '#073642',
        textSecondary: '#586e75',
        textMuted: '#657b83',
        accent: '#268bd2',
        shadowCard: '0 4px 18px rgba(7, 54, 66, 0.07)',
      };
    case 'pastel':
    case 'morandi-pastel':
    default:
      return {
        isDark: false,
        bgApp: '#fbf9f5',
        bgCard: '#ffffff',
        bgHeader: '#ffffff',
        bgModal: '#ffffff',
        bgSubtle: '#f7f4ec',
        bgHover: '#efeadf',
        bgCardHover: '#fdfcf9',
        bgCellEmpty: '#ffffff',
        bgCellFilled: '#faf8f3',
        borderColor: '#ede8de',
        borderTable: '#f2eee6',
        textMain: '#2d3748',
        textSecondary: '#4a5568',
        textMuted: '#64748b',
        accent: '#38bdf8',
        shadowCard: '0 4px 18px rgba(160, 140, 120, 0.07)',
      };
  }
}

export const VALID_THEME_PRESETS = new Set([
  'pastel', 'dark', 'nordic', 'sepia', 'cyberpunk', 'forest', 'dracula',
  'cyber-slate', 'nordic-snow', 'morandi-pastel', 'warm-sepia', 'forest-zen', 'dracula-pro', 'solarized-light',
  'minimal', 'ocean', 'sunset', 'custom',
]);
