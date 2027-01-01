import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { AppearanceSettings } from '../../types/domain.js';
import { DEFAULT_APPEARANCE_SETTINGS, getPresetPalette, resolveEffectiveThemePalette, isSettingsDark, validateThemeSettings, generateCustomThemeCss } from '../../utils/themeApplier.js';
import { addSavedSwatch, loadSavedSwatches, removeSavedSwatch } from '../../components/excel/ColorWheelPicker.js';
import { LMS_REGION_CONFIGS, LmsRegionKey, supportsLmsCapability } from '../../utils/lmsCapabilities.js';
import { hexToRgb, rgbToHex, hexToHsv, hsvToHex, hslToHsv, hsvToHsl } from '../../utils/colorUtils.js';
import { test } from '../testHarness.js';


export async function runLmsAndCopySuite(): Promise<void> {
  console.log('\n🎨 20. Kiểm thử LMS Custom Studio (7 HEX Tokens, Smart Luminance, Gradient & Glass):');

  await test('resolveEffectiveThemePalette & isSettingsDark auto-detect dark/light and derive harmonious surfaces for custom preset', () => {
    const customDark: AppearanceSettings = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      themePreset: 'custom',
      appBgColor: '#0f172a',
      cardBgColor: '#1e293b',
      headerBgColor: '#0b1120',
      textMainColor: '#f8fafc',
      textMutedColor: '#94a3b8',
      borderColor: '#334155',
      accentColor: '#ff6b6b',
    };
    const resolvedDark = resolveEffectiveThemePalette(customDark);
    assert.strictEqual(resolvedDark.isDark, true);
    assert.strictEqual(isSettingsDark(customDark), true);
    assert.strictEqual(resolvedDark.bgApp, '#0f172a');
    assert.strictEqual(resolvedDark.bgModal, '#1e293b');
    assert.notStrictEqual(resolvedDark.bgSubtle, '#0f172a');
    assert.notStrictEqual(resolvedDark.bgHover, '#1e293b');
    assert.strictEqual(resolvedDark.accent, '#ff6b6b');

    const customLight: AppearanceSettings = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      themePreset: 'custom',
      appBgColor: '#f8fafc',
      cardBgColor: '#ffffff',
    };
    assert.strictEqual(isSettingsDark(customLight), false);
    const resolvedLight = resolveEffectiveThemePalette(customLight);
    assert.strictEqual(resolvedLight.isDark, false);
    assert.notStrictEqual(resolvedLight.bgSubtle, '#f8fafc');
  });

  await test('Changing the app background alone leaves card, cell and control colors unchanged', () => {
    for (const themePreset of ['custom', 'cyber-slate', 'morandi-pastel'] as const) {
      const palette = getPresetPalette(themePreset === 'custom' ? 'cyber-slate' : themePreset);
      const settings = { ...DEFAULT_APPEARANCE_SETTINGS, themePreset, appBgColor: palette.bgApp,
        cardBgColor: palette.bgCard, borderColor: palette.borderColor, textMainColor: palette.textMain,
        textMutedColor: palette.textMuted, headerBgColor: palette.bgHeader };
      const appBgColor = palette.isDark ? '#ffffff' : '#000000';
      assert.deepStrictEqual(resolveEffectiveThemePalette({ ...settings, appBgColor }),
        { ...resolveEffectiveThemePalette(settings), bgApp: appBgColor });
    }
  });

  await test('validateThemeSettings & generateCustomThemeCss handle custom preset, 7 tokens, gradient, and glass surface', () => {
    const customGrad: AppearanceSettings = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      themePreset: 'custom',
      appBgColor: '#0f172a',
      cardBgColor: '#1e293b',
      headerBgColor: '#111827',
      textMainColor: '#f1f5f9',
      textMutedColor: '#94a3b8',
      borderColor: '#334155',
      accentColor: '#f43f5e',
      appBgMode: 'gradient',
      appBgGradientEnd: '#312e81',
      appBgGradientAngle: 120,
      cardSurfaceStyle: 'glass',
    };
    assert.strictEqual(validateThemeSettings(customGrad), true);
    const css = generateCustomThemeCss(customGrad);
    assert.ok(css.includes('Preset: custom | Surface: glass'));
    assert.ok(css.includes('--bg-app-image: linear-gradient(120deg, #0f172a 0%, #312e81 100%);'));
    assert.ok(css.includes('--bg-header: #111827;'));
    assert.ok(css.includes('--text-main: #f1f5f9;'));
    assert.ok(css.includes('--accent-color: #f43f5e;'));
  });

  await test('Light/Dark surface flip preserves custom accent, fontFamily, gradient mode, and cardSurfaceStyle', () => {
    const customDark: AppearanceSettings = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      themePreset: 'custom',
      appBgColor: '#0f172a',
      cardBgColor: '#1e293b',
      accentColor: '#ff6b6b',
      fontFamily: 'Lexend',
      appBgMode: 'gradient',
      cardSurfaceStyle: 'glass',
    };
    const currentlyDark = isSettingsDark(customDark);
    const targetPal = getPresetPalette(currentlyDark ? 'morandi-pastel' : 'cyber-slate');
    const toggled: AppearanceSettings = {
      ...customDark,
      themePreset: customDark.themePreset === 'custom' ? 'custom' : (currentlyDark ? 'morandi-pastel' : 'cyber-slate'),
      appBgColor: targetPal.bgApp,
      cardBgColor: targetPal.bgCard,
      headerBgColor: targetPal.bgHeader,
      textMainColor: targetPal.textMain,
      textMutedColor: targetPal.textMuted,
      borderColor: targetPal.borderColor,
      ...(customDark.appBgMode === 'gradient' ? { appBgGradientEnd: targetPal.bgSubtle } : {}),
    };
    assert.strictEqual(isSettingsDark(toggled), false);
    assert.strictEqual(toggled.accentColor, '#ff6b6b');
    assert.strictEqual(toggled.fontFamily, 'Lexend');
    assert.strictEqual(toggled.cardSurfaceStyle, 'glass');
    assert.strictEqual(toggled.appBgMode, 'gradient');
  });

  await test('HSV, RGB and HSL color conversions round-trip cleanly across white, black and saturated colors', () => {
    assert.deepStrictEqual(hexToRgb('#ffffff'), { r: 255, g: 255, b: 255 });
    assert.strictEqual(rgbToHex(0, 188, 212), '#00bcd4');
    assert.deepStrictEqual(hexToHsv('#ffffff'), { h: 0, s: 0, v: 100 });
    assert.deepStrictEqual(hexToHsv('#000000'), { h: 0, s: 0, v: 0 });
    assert.strictEqual(hsvToHex(hexToHsv('#00ffff')), '#00ffff');
    const skyRgb = hexToRgb('#38bdf8');
    const skyBackRgb = hexToRgb(hsvToHex(hexToHsv('#38bdf8')));
    assert.ok(Math.abs(skyRgb.r - skyBackRgb.r) <= 2);
    assert.ok(Math.abs(skyRgb.g - skyBackRgb.g) <= 2);
    assert.ok(Math.abs(skyRgb.b - skyBackRgb.b) <= 2);
    const hsv = hslToHsv({ h: 196, s: 81, l: 60 });
    const hslBack = hsvToHsl(hsv);
    assert.strictEqual(hslBack.h, 196);
    assert.ok(Math.abs(hslBack.l - 60) <= 2);
  });

  await test('variables.css scopes .theme-dark and .theme-light blocks strictly to :root without shadowing descendants', () => {
    const varsCss = fs.readFileSync(path.resolve(process.cwd(), 'src/styles/variables.css'), 'utf8');
    assert.ok(varsCss.includes(':root.theme-dark'));
    assert.ok(varsCss.includes(':root.theme-light'));
    assert.ok(!/^\.(theme-dark|theme-light|dark-theme|light-theme)\b/m.test(varsCss));
  });

  await test('Shared ColorWheelPicker Swatches normalize, deduplicate, remove, and cap at 24 items', () => {
    const store: Record<string, string> = {};
    const prevLs = (globalThis as any).localStorage;
    (globalThis as any).localStorage = {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => { store[k] = v; },
      removeItem: (k: string) => { delete store[k]; },
    };
    try {
      for (let i = 0; i < 28; i++) {
        addSavedSwatch(`#${i.toString(16).padStart(2, '0')}aabb`);
      }
      addSavedSwatch('#F0F');
      addSavedSwatch('#ff00ff');
      const loaded = loadSavedSwatches();
      assert.strictEqual(loaded.length, 24);
      assert.strictEqual(loaded[0], '#ff00ff');
      const afterRemove = removeSavedSwatch('#ff00ff');
      assert.ok(!afterRemove.includes('#ff00ff'));
    } finally {
      (globalThis as any).localStorage = prevLs;
    }
  });

  await test('All component color pickers use ColorWheelPicker with zero stray native type="color" outside ColorWheelPicker.tsx', () => {
    const collectTsx = (dir: string): string[] => {
      const out: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...collectTsx(full));
        else if (entry.name.endsWith('.tsx')) out.push(full);
      }
      return out;
    };
    const compFiles = collectTsx(path.resolve(process.cwd(), 'src/components'));
    const offenders = compFiles
      .filter(f => !f.endsWith(`${path.sep}ColorWheelPicker.tsx`))
      .filter(f => /type=["']color["']/.test(fs.readFileSync(f, 'utf8')));
    assert.deepStrictEqual(offenders, []);
  });

  await test('LMS_REGION_CONFIGS defines truthful per-region capabilities without dead radius/shadow/blur on taskRow or bars', () => {
    const keys: LmsRegionKey[] = ['menuBar', 'headerBar', 'formulaStrip', 'card', 'urgentBox', 'dayHeader', 'taskRow', 'gantt', 'schedule', 'yearly', 'bento', 'notificationCard'];
    assert.strictEqual(Object.keys(LMS_REGION_CONFIGS).length, keys.length);
    assert.strictEqual(LMS_REGION_CONFIGS.yearly.preferredTab, 'yearly');
    for (const k of keys) {
      assert.ok(LMS_REGION_CONFIGS[k].label.trim().length > 0);
    }
    for (const barKey of ['taskRow', 'menuBar', 'headerBar', 'formulaStrip', 'dayHeader'] as const) {
      assert.strictEqual(supportsLmsCapability(barKey, 'borderRadius'), false);
      assert.strictEqual(supportsLmsCapability(barKey, 'boxShadow'), false);
      assert.strictEqual(supportsLmsCapability(barKey, 'backdropBlur'), false);
    }
    assert.strictEqual(supportsLmsCapability('taskRow', 'height'), true);
    assert.strictEqual(supportsLmsCapability('taskRow', 'fontSize'), true);
    for (const barKey of ['menuBar', 'headerBar', 'formulaStrip'] as const) {
      assert.strictEqual(supportsLmsCapability(barKey, 'height'), true);
    }
    for (const cardKey of ['card', 'urgentBox', 'schedule', 'yearly', 'bento'] as const) {
      for (const cap of ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'borderRadius', 'opacity', 'backdropBlur', 'boxShadow'] as const) {
        assert.strictEqual(supportsLmsCapability(cardKey, cap), true);
      }
    }
  });


  console.log('\n[30] Vietnamese Plain-Language Copy & A3 Badge Fix (Stage 3):');
  await test('UI components contain zero banned technical jargon strings', () => {
    const banned = [
      'LMS-06',
      'LMS-07',
      'LMS-08',
      'LMS-11',
      'LMS-13',
      'Clear all',
      'Fit Columns',
      'ngoài SQLite',
      'RFC 5545',
      'WEEKLY VELOCITY',
      'Cài Đặt LMS',
      'Cài đặt LMS',
    ];
    const collectTsx = (dir: string): string[] => {
      const out: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...collectTsx(full));
        else if (entry.name.endsWith('.tsx')) out.push(full);
      }
      return out;
    };
    const files = collectTsx(path.resolve(process.cwd(), 'src/components'));
    const hits: string[] = [];
    for (const f of files) {
      const content = fs.readFileSync(f, 'utf8');
      for (const term of banned) {
        if (content.includes(term)) {
          hits.push(`${path.basename(f)} -> "${term}"`);
        }
      }
    }
    assert.deepStrictEqual(hits, [], `Found banned jargon: ${hits.join(', ')}`);
  });
  await test('MultiScreenPdfModal renders dynamic activePageSize badge instead of hardcoded Trang A4', () => {
    const modalSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/excel/MultiScreenPdfModal.tsx'), 'utf8');
    assert.ok(!modalSrc.includes('Trang A4'));
    assert.ok(modalSrc.includes('{selectedCount} trang {activePageSize}'));
  });
  await test('Modular guard: every .ts, .tsx, .css and .html file under src/, electron/, resources/ is <= 500 lines', () => {
    const roots = ['src', 'electron', 'resources'];
    const exts = new Set(['.ts', '.tsx', '.css', '.html']);
    const oversized: string[] = [];
    const walk = (dir: string) => {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (exts.has(path.extname(entry.name))) {
          const raw = fs.readFileSync(full, 'utf8');
          const lines = raw.replace(/\r?\n$/, '').split(/\r?\n/).length;
          if (lines > 500) {
            oversized.push(`${path.relative(process.cwd(), full)} (${lines} lines)`);
          }
        }
      }
    };
    roots.forEach(r => walk(path.resolve(process.cwd(), r)));
    assert.deepStrictEqual(oversized, [], `Files exceeding 500 lines: ${oversized.join(', ')}`);
  });
}
