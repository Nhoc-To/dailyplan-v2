import { AppearanceSettings, BorderPresetType, ColumnKeyType, CustomFontItem, SavedThemeProfile } from '../types/domain';
import { normalizeHex } from './colorUtils';

import { VALID_THEME_PRESETS, getPresetPalette, isDarkThemePreset, resolveEffectiveThemePalette, isSettingsDark, ThemePresetPalette } from './themePresets';
export { getPresetPalette, isDarkThemePreset, resolveEffectiveThemePalette, isSettingsDark };
export type { ThemePresetPalette };

export function validateThemeSettings(obj: any): boolean {
  if (!obj || typeof obj !== 'object') return false;
  if (obj.themePreset && !VALID_THEME_PRESETS.has(obj.themePreset)) return false;
  if (obj.borderRadiusCard !== undefined && typeof obj.borderRadiusCard !== 'number') return false;
  if (obj.rowHeight !== undefined && typeof obj.rowHeight !== 'number') return false;
  if (obj.gridGap !== undefined && typeof obj.gridGap !== 'number') return false;
  return true;
}

export const DEFAULT_APPEARANCE_SETTINGS: AppearanceSettings = {
  themePreset: 'pastel',
  fontFamily: 'Inter',
  customFontName: '',
  customFonts: [],
  fontSizeBase: 13,
  accentColor: '#38bdf8',
  appBgColor: '#fbf9f5',

  cardBgColor: '#ffffff',
  appBgMode: 'solid',
  appBgGradientEnd: '#eef2ff',
  appBgGradientAngle: 135,
  cardSurfaceStyle: 'elevated',
  borderRadiusCard: 12,
  borderWidth: 1,
  rowHeight: 32,
  gridGap: 12,
  taskFontSize: 12,
  taskBorderWidth: 1,
  taskBorderStyle: 'all',

  columnOrder: ['check', 'title', 'cat', 'time', 'timeEnd'],
  colTimeWidth: 48,
  colCatWidth: 66,

  ganttBarHeight: 22,
  ganttHourWidth: 80,
  showGanttTimeLabels: true,
  showGanttGridLines: true,

  scheduleSlotHeight: 46,
  scheduleSlotsPerDay: 8,
  showScheduleRoomInfo: true,

  yearlyCellSize: 24,
  yearlyHeatMapPalette: 'emerald',

  compactHeader: false,
  customElementStyles: {},
  activeHarmonicPalette: [],

  // UP1 Visual Controls & Density settings
  densityMode: 'normal',
  hideDropdownArrows: false,
  autoCollapseEmptyRows: false,
  backupDirectoryPath: '',

  // Dual Week Coordinate & Semester Week 1 Anchor
  customWeek1StartDate: '',
  weekDisplayMode: 'both',
  semesterName: '',

  // LMS 16 Canonical Parameters
  glowToday: '#38bdf8',
  glowTodayRadius: 8,
  glowActiveCell: '#c084fc',
  scheduleColors: {
    theory: '#f8fafc',
    practice: '#22c55e',
    online: '#06b6d4',
    suspended: '#ef4444',
  },
  gridlineContrast: 'medium',
  fontMono: 'JetBrains Mono',
  drawerDockSide: 'right',
  savedProfiles: [],
  uiVisibility: {
    showDayFooterBar: true,
    showDaySortButtons: true,
    showMiniCalDots: true,
    showFormulaStrip: true,
  },
  dayAccentColors: {
    urgent: '#f43f5e',
    toneA: '#0284c7',
    toneB: '#7c3aed',
    sun: '#059669',
  },
  notificationSettings: {
    enabled: true,
    leadMinutes: 15,
    beforeStartEnabled: true,
    beforeDeadlineEnabled: true,
    deadlineLeadMinutes: 15,
    curfewEnabled: true,
    curfewTime: '22:30',
    curfewPreAlertEnabled: true,
    displayChannel: 'both',
    displayStyle: 'full',
    silentOs: false,
    minimizeToTray: false,
  },
};

export function createThemeProfile(name: string, settings: AppearanceSettings): SavedThemeProfile {
  const { savedProfiles: _ignored, ...snapshot } = settings;
  return {
    id: `profile-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim() || 'Giao diện tùy chỉnh',
    createdAt: new Date().toISOString(),
    settings: JSON.parse(JSON.stringify(snapshot)),
  };
}

export function reorderColumnKeys(
  order: ColumnKeyType[],
  sourceKey: ColumnKeyType,
  targetKey: ColumnKeyType
): ColumnKeyType[] {
  if (sourceKey === targetKey) return [...order];
  const next = [...order];
  const srcIdx = next.indexOf(sourceKey);
  const tgtIdx = next.indexOf(targetKey);
  if (srcIdx < 0 || tgtIdx < 0) return next;
  const [moved] = next.splice(srcIdx, 1);
  next.splice(tgtIdx, 0, moved);
  return next;
}

const STORAGE_KEY = 'dailyplan_v2_appearance_settings';

export function getStoredAppearanceSettings(): AppearanceSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const merged: AppearanceSettings = { ...DEFAULT_APPEARANCE_SETTINGS, ...parsed };
      if (Array.isArray(merged.columnOrder) && !merged.columnOrder.includes('timeEnd')) {
        const timeIdx = merged.columnOrder.indexOf('time');
        if (timeIdx >= 0) {
          merged.columnOrder.splice(timeIdx + 1, 0, 'timeEnd');
        } else {
          merged.columnOrder.push('timeEnd');
        }
      }
      if (!merged.ganttBarHeight || merged.ganttBarHeight < 10) {
        merged.ganttBarHeight = 22;
      }
      return merged;
    }
    // Migrate legacy theme toggle if user previously set dark before appearance settings existed
    const legacyTheme = localStorage.getItem('dailyplan_theme');
    if (legacyTheme === 'dark') {
      const darkPalette = getPresetPalette('cyber-slate');
      return {
        ...DEFAULT_APPEARANCE_SETTINGS,
        themePreset: 'cyber-slate',
        appBgColor: darkPalette.bgApp,
        cardBgColor: darkPalette.bgCard,
      };
    }
  } catch {
    // fallback
  }
  return { ...DEFAULT_APPEARANCE_SETTINGS };
}

export function saveStoredAppearanceSettings(settings: AppearanceSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    localStorage.setItem('dailyplan_theme', isSettingsDark(settings) ? 'dark' : 'light');
  } catch {
    // ignore
  }
}

export function registerCustomFonts(customFonts?: CustomFontItem[]): void {
  if (typeof document === 'undefined' || !('fonts' in document) || !Array.isArray(customFonts)) return;
  customFonts.forEach(cf => {
    if (cf.source === 'file' && cf.dataUrl) {
      try {
        const face = new FontFace(cf.name, `url(${cf.dataUrl})`);
        face.load().then(loadedFace => {
          document.fonts.add(loadedFace);
        }).catch(() => {});
      } catch {
        // ignore
      }
    }
  });
}

const appliedLmsCustomProps = new Set<string>();

export function clearAllCustomLmsProps(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  appliedLmsCustomProps.forEach(prop => root.style.removeProperty(prop));
  appliedLmsCustomProps.clear();
}

export function applyAppearanceSettings(settings: AppearanceSettings): void {
  if (typeof document === 'undefined') return;

  if (settings.customFonts && settings.customFonts.length > 0) {
    registerCustomFonts(settings.customFonts);
  }

  const root = document.documentElement;
  const palette = resolveEffectiveThemePalette(settings);

  // Sync theme classes on both <html> and <body>
  root.classList.toggle('theme-dark', palette.isDark);
  root.classList.toggle('theme-light', !palette.isDark);
  document.body.classList.toggle('theme-dark', palette.isDark);
  document.body.classList.toggle('theme-light', !palette.isDark);

  const surfaceStyle = settings.cardSurfaceStyle || 'elevated';
  document.body.classList.toggle('surface-flat', surfaceStyle === 'flat');
  document.body.classList.toggle('surface-glass', surfaceStyle === 'glass');
  root.style.setProperty('--surface-card-blur', surfaceStyle === 'glass' ? '12px' : '0px');

  const cardSurfaceValue =
    surfaceStyle === 'glass'
      ? `color-mix(in srgb, ${palette.bgCard} 74%, transparent)`
      : palette.bgCard;
  const shadowValue =
    surfaceStyle === 'flat'
      ? 'none'
      : surfaceStyle === 'glass'
      ? palette.isDark
        ? '0 8px 30px rgba(0, 0, 0, 0.35)'
        : '0 8px 28px rgba(15, 23, 42, 0.08)'
      : palette.shadowCard;

  if (settings.appBgMode === 'gradient') {
    const endHex = normalizeHex(settings.appBgGradientEnd || '') || palette.bgSubtle;
    const angle = Number.isFinite(settings.appBgGradientAngle) ? Number(settings.appBgGradientAngle) : 135;
    root.style.setProperty('--bg-app-image', `linear-gradient(${angle}deg, ${palette.bgApp} 0%, ${endHex} 100%)`);
  } else {
    root.style.setProperty('--bg-app-image', 'none');
  }

  // 1. Unified Surface & Text Tokens (:root SSOT)
  root.style.setProperty('--bg-app', palette.bgApp);
  root.style.setProperty('--bg-card', cardSurfaceValue);
  root.style.setProperty('--card-bg', cardSurfaceValue);
  root.style.setProperty('--bg-surface', cardSurfaceValue);
  root.style.setProperty('--bg-header', palette.bgHeader);
  root.style.setProperty('--bg-modal', palette.bgModal);
  root.style.setProperty('--bg-subtle', palette.bgSubtle);
  root.style.setProperty('--bg-hover', palette.bgHover);
  root.style.setProperty('--bg-card-hover', palette.bgCardHover);
  root.style.setProperty('--bg-cell-empty', palette.bgCellEmpty);
  root.style.setProperty('--bg-cell-filled', palette.bgCellFilled);
  root.style.setProperty('--shadow-card', shadowValue);

  root.style.setProperty('--border-color', palette.borderColor);
  root.style.setProperty('--border-table', palette.borderTable);

  root.style.setProperty('--text-main', palette.textMain);
  root.style.setProperty('--text-primary', palette.textMain);
  root.style.setProperty('--text-secondary', palette.textSecondary);
  root.style.setProperty('--text-muted', palette.textMuted);

  // Accent & Base Typography
  root.style.setProperty('--color-blue', palette.accent);
  root.style.setProperty('--accent-color', palette.accent);

  if (settings.fontFamily) {
    const fontStack = `'${settings.fontFamily}', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`;
    root.style.setProperty('--font-main', fontStack);
    root.style.setProperty('--font-sans', fontStack);
  }
  if (settings.fontSizeBase) {
    root.style.setProperty('--app-font-size-base', `${settings.fontSizeBase}px`);
  }

  // 2. 8-Grid Matrix & Geometry (Density & Radius)
  const effectiveRowHeight =
    settings.densityMode === 'compact'
      ? 24
      : settings.densityMode === 'spacious'
      ? 34
      : settings.rowHeight || 28;
  root.style.setProperty('--app-radius-card', `${settings.borderRadiusCard}px`);
  root.style.setProperty('--border-radius', `${settings.borderRadiusCard}px`);
  root.style.setProperty('--app-border-width', `${settings.borderWidth}px`);
  root.style.setProperty('--app-row-height', `${effectiveRowHeight}px`);
  root.style.setProperty('--app-grid-gap', `${settings.gridGap}px`);
  root.style.setProperty('--app-task-font-size', `${settings.taskFontSize}px`);

  // Clean UI Toggles & Visibility Controls
  const vis = settings.uiVisibility || {};
  document.body.classList.toggle('hide-dropdown-arrows', !!settings.hideDropdownArrows);
  document.body.classList.toggle('auto-collapse-empty-rows', !!settings.autoCollapseEmptyRows);
  document.body.classList.toggle('hide-day-footer', vis.showDayFooterBar === false);
  document.body.classList.toggle('hide-day-sort', vis.showDaySortButtons === false);
  document.body.classList.toggle('hide-mini-cal-dots', vis.showMiniCalDots === false);

  // Day group accent colors
  const dayColors = settings.dayAccentColors || DEFAULT_APPEARANCE_SETTINGS.dayAccentColors!;
  root.style.setProperty('--day-color-urgent', dayColors.urgent || '#f43f5e');
  root.style.setProperty('--day-color-tone-a', dayColors.toneA || '#0284c7');
  root.style.setProperty('--day-color-tone-b', dayColors.toneB || '#7c3aed');
  root.style.setProperty('--day-color-sun', dayColors.sun || '#059669');

  // Task Borders
  applyBorderPresetToRoot(settings.taskBorderStyle, settings.taskBorderWidth);

  // 3. Column Widths
  root.style.setProperty('--col-time-width', `${settings.colTimeWidth}px`);
  root.style.setProperty('--col-cat-width', `${settings.colCatWidth}px`);

  // 4. Gantt Timeline
  root.style.setProperty('--gantt-bar-height', `${settings.ganttBarHeight}px`);
  root.style.setProperty('--gantt-hour-width', `${settings.ganttHourWidth}px`);

  // 5. Schedule
  root.style.setProperty('--schedule-slot-height', `${settings.scheduleSlotHeight}px`);

  // 6. Yearly
  root.style.setProperty('--yearly-cell-size', `${settings.yearlyCellSize}px`);

  // 7. Active Harmonic Palette (Areas & Categories)
  if (Array.isArray(settings.activeHarmonicPalette) && settings.activeHarmonicPalette.length > 0) {
    settings.activeHarmonicPalette.forEach((hex, idx) => {
      root.style.setProperty(`--color-area-${idx}`, hex);
    });
  }

  // 7.1. LMS 16 Canonical Parameters (LMS-06, LMS-07, LMS-08, LMS-11, LMS-13)
  root.style.setProperty('--lms-glow-today', settings.glowToday || '#38bdf8');
  root.style.setProperty('--lms-glow-today-radius', `${settings.glowTodayRadius ?? 8}px`);
  root.style.setProperty('--lms-glow-active-cell', settings.glowActiveCell || '#c084fc');

  const schColors = settings.scheduleColors || DEFAULT_APPEARANCE_SETTINGS.scheduleColors!;
  root.style.setProperty('--color-tkb-theory', schColors.theory || '#f8fafc');
  root.style.setProperty('--color-tkb-practice', schColors.practice || '#22c55e');
  root.style.setProperty('--color-tkb-online', schColors.online || '#06b6d4');
  root.style.setProperty('--color-tkb-suspended', schColors.suspended || '#ef4444');

  const contrastWidth =
    settings.gridlineContrast === 'subtle' ? '0.5px' : settings.gridlineContrast === 'high' ? '1.5px' : '1px';
  root.style.setProperty('--lms-gridline-width', contrastWidth);
  root.style.setProperty('--font-mono', `'${settings.fontMono || 'JetBrains Mono'}', monospace`);

  // 8. Universal Per-Element Custom Styles (LMS Mode) — remove stale props first to prevent ghost styles on reset
  const nextCustomProps = new Set<string>();
  const setCustomProp = (prop: string, val: string) => {
    root.style.setProperty(prop, val);
    nextCustomProps.add(prop);
    appliedLmsCustomProps.add(prop);
  };

  if (settings.customElementStyles && typeof settings.customElementStyles === 'object') {
    Object.entries(settings.customElementStyles).forEach(([elementKey, style]) => {
      if (!style) return;
      if (style.bgColor) setCustomProp(`--lms-${elementKey}-bg`, style.bgColor);
      if (style.textColor) setCustomProp(`--lms-${elementKey}-color`, style.textColor);
      if (style.borderColor) setCustomProp(`--lms-${elementKey}-border-color`, style.borderColor);
      if (style.borderWidth !== undefined) setCustomProp(`--lms-${elementKey}-border-width`, `${style.borderWidth}px`);
      if (style.borderStyle) setCustomProp(`--lms-${elementKey}-border-style`, style.borderStyle);
      if (style.borderRadius !== undefined) setCustomProp(`--lms-${elementKey}-radius`, `${style.borderRadius}px`);
      if (style.padding !== undefined) setCustomProp(`--lms-${elementKey}-padding`, `${style.padding}px`);
      if (style.fontSize !== undefined) setCustomProp(`--lms-${elementKey}-font-size`, `${style.fontSize}px`);
      if (style.height !== undefined) setCustomProp(`--lms-${elementKey}-height`, `${style.height}px`);
      if (style.opacity !== undefined) setCustomProp(`--lms-${elementKey}-opacity`, `${style.opacity}`);
      if (style.backdropBlur !== undefined) setCustomProp(`--lms-${elementKey}-blur`, `${style.backdropBlur}px`);
      if (style.boxShadow) {
        let shadowValue = 'none';
        if (style.boxShadow === 'soft') shadowValue = '0 4px 12px rgba(0, 0, 0, 0.08)';
        else if (style.boxShadow === 'deep') shadowValue = '0 10px 25px -5px rgba(0, 0, 0, 0.22), 0 8px 10px -6px rgba(0, 0, 0, 0.15)';
        else if (style.boxShadow === 'glow') shadowValue = '0 0 16px rgba(56, 189, 248, 0.4)';
        setCustomProp(`--lms-${elementKey}-shadow`, shadowValue);
      }
    });
  }

  appliedLmsCustomProps.forEach(prop => {
    if (!nextCustomProps.has(prop)) {
      root.style.removeProperty(prop);
      appliedLmsCustomProps.delete(prop);
    }
  });
}

export function applyBorderPresetToRoot(style: BorderPresetType, thicknessPx: number = 1): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  const effectiveThickness = style === 'thick-bottom' ? Math.max(2, thicknessPx) : thicknessPx;
  root.style.setProperty('--task-border-width', `${effectiveThickness}px`);

  if (style === 'none') {
    root.style.setProperty('--task-border-style', 'none');
    root.style.setProperty('--task-vert-border', 'none');
  } else if (style === 'dashed') {
    root.style.setProperty('--task-border-style', 'dashed');
    root.style.setProperty('--task-vert-border', `${thicknessPx}px dashed var(--border-color, #ede8de)`);
  } else if (style === 'dotted') {
    root.style.setProperty('--task-border-style', 'dotted');
    root.style.setProperty('--task-vert-border', `${thicknessPx}px dotted var(--border-color, #ede8de)`);
  } else if (style === 'horizontal') {
    root.style.setProperty('--task-border-style', 'solid');
    root.style.setProperty('--task-vert-border', 'none');
  } else {
    // 'all' or 'thick-bottom'
    root.style.setProperty('--task-border-style', 'solid');
    root.style.setProperty('--task-vert-border', `${thicknessPx}px solid var(--border-color, #ede8de)`);
  }
}

/**
 * Generates a clean copy-pasteable :root CSS token stylesheet representing the current LMS settings.
 */
export function generateCustomThemeCss(settings: AppearanceSettings): string {
  const palette = resolveEffectiveThemePalette(settings);
  const sch = settings.scheduleColors || DEFAULT_APPEARANCE_SETTINGS.scheduleColors!;
  const dayAcc = settings.dayAccentColors || {};
  const endHex = normalizeHex(settings.appBgGradientEnd || '') || palette.bgSubtle;
  const angle = Number.isFinite(settings.appBgGradientAngle) ? Number(settings.appBgGradientAngle) : 135;

  const lines: string[] = [
    ':root {',
    `  /* Preset: ${settings.themePreset} | Surface: ${settings.cardSurfaceStyle || 'elevated'} */`,
    `  --bg-app: ${palette.bgApp};`,
    ...(settings.appBgMode === 'gradient'
      ? [`  --bg-app-image: linear-gradient(${angle}deg, ${palette.bgApp} 0%, ${endHex} 100%);`]
      : []),
    `  --bg-card: ${palette.bgCard};`,
    `  --bg-header: ${palette.bgHeader};`,
    `  --text-main: ${palette.textMain};`,
    `  --text-muted: ${palette.textMuted};`,
    `  --border-color: ${palette.borderColor};`,
    `  --accent-color: ${palette.accent};`,
    `  --app-radius-card: ${settings.borderRadiusCard ?? 12}px;`,
    `  --app-row-height: ${settings.rowHeight ?? 28}px;`,
    `  --app-font-size-base: ${settings.fontSizeBase ?? 13}px;`,
    `  --app-task-font-size: ${settings.taskFontSize ?? 12}px;`,
    `  --font-sans: '${settings.fontFamily || 'Be Vietnam Pro'}', sans-serif;`,
    `  --font-mono: '${settings.fontMono || 'JetBrains Mono'}', monospace;`,
    `  --color-tkb-theory: ${sch.theory || '#f8fafc'};`,
    `  --color-tkb-practice: ${sch.practice || '#22c55e'};`,
    `  --color-tkb-online: ${sch.online || '#06b6d4'};`,
    `  --color-tkb-suspended: ${sch.suspended || '#ef4444'};`,
  ];

  if (dayAcc.urgent) lines.push(`  --day-color-urgent: ${dayAcc.urgent};`);
  if (dayAcc.toneA) lines.push(`  --day-color-tone-a: ${dayAcc.toneA};`);
  if (dayAcc.toneB) lines.push(`  --day-color-tone-b: ${dayAcc.toneB};`);
  if (dayAcc.sun) lines.push(`  --day-color-sun: ${dayAcc.sun};`);

  if (settings.customElementStyles && typeof settings.customElementStyles === 'object') {
    Object.entries(settings.customElementStyles).forEach(([elementKey, style]) => {
      if (!style) return;
      if (style.bgColor) lines.push(`  --lms-${elementKey}-bg: ${style.bgColor};`);
      if (style.textColor) lines.push(`  --lms-${elementKey}-color: ${style.textColor};`);
      if (style.borderColor) lines.push(`  --lms-${elementKey}-border-color: ${style.borderColor};`);
      if (style.borderWidth !== undefined) lines.push(`  --lms-${elementKey}-border-width: ${style.borderWidth}px;`);
      if (style.borderStyle) lines.push(`  --lms-${elementKey}-border-style: ${style.borderStyle};`);
      if (style.borderRadius !== undefined) lines.push(`  --lms-${elementKey}-radius: ${style.borderRadius}px;`);
      if (style.height !== undefined) lines.push(`  --lms-${elementKey}-height: ${style.height}px;`);
      if (style.opacity !== undefined) lines.push(`  --lms-${elementKey}-opacity: ${style.opacity};`);
      if (style.backdropBlur !== undefined) lines.push(`  --lms-${elementKey}-blur: ${style.backdropBlur}px;`);
    });
  }

  lines.push('}');
  return lines.join('\n');
}
