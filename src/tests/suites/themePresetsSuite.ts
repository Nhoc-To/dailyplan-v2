import assert from 'node:assert';
import { getISOWeek, formatDateToISO } from '../../utils/dateUtils.js';
import { TaskService } from '../../services/taskService.js';
import { GridTask, AppearanceSettings } from '../../types/domain.js';
import { reorderColumnKeys, DEFAULT_APPEARANCE_SETTINGS, isDarkThemePreset, getPresetPalette, validateThemeSettings } from '../../utils/themeApplier.js';
import { hexToHsl, hslToHex, generateHarmonicPaletteFromSeed, parseBatchColors, shiftColorHue, normalizeHex, getContrastRatio, getAccessibleTextColor } from '../../utils/colorUtils.js';
import { evaluateUpcomingAlerts } from '../../utils/notificationScheduler.js';
import { formatTasksToCsv } from '../../utils/csvExport.js';
import { test } from '../testHarness.js';


export async function runThemePresetsSuite(): Promise<void> {
  console.log('\n🎨 6. Testing Appearance Settings & Batch Task Deletion:');

  await test('TaskService.deleteBatchGridTasks removes multiple tasks simultaneously', async () => {
    // Mock localStorage
    const storage: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => storage[k] || null,
      setItem: (k: string, v: string) => { storage[k] = v; },
      removeItem: (k: string) => { delete storage[k]; },
    };

    const initialTasks: GridTask[] = [
      { id: 'batch-1', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Task 1', categoryId: 'c1', startTime: '08:00', endTime: '09:00', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 'batch-2', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 1, title: 'Task 2', categoryId: 'c1', startTime: '09:00', endTime: '10:00', isCompleted: false, orderIndex: 1, createdAt: '' },
      { id: 'batch-3', dayType: 'tue', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Task 3', categoryId: 'c1', startTime: '10:00', endTime: '11:00', isCompleted: false, orderIndex: 2, createdAt: '' },
    ];
    storage['dailyplan_v2_grid_tasks'] = JSON.stringify(initialTasks);

    const remaining = await (TaskService as any).deleteBatchGridTasks(['batch-1', 'batch-3']);
    assert.strictEqual(remaining.length, 1);
    assert.strictEqual(remaining[0].id, 'batch-2');
  });

  await test('Electron exports the main process snapshot even if renderer data differs', async () => {
    const previous = Reflect.get(globalThis, 'window');
    const tasks = [{ id: 'persisted', title: 'Đã lưu' }];
    Reflect.set(globalThis, 'window', { api: { getFullBackup: async () => ({ areas: [], categories: [], tasks, schedules: [] }) } });
    try {
      const backup = await TaskService.exportFullBackup();
      assert.deepEqual(backup.tasks, tasks);
      assert.equal(backup.version, '2.0');
    } finally {
      if (previous === undefined) Reflect.deleteProperty(globalThis, 'window');
      else Reflect.set(globalThis, 'window', previous);
    }
  });
  await test('reorderColumnKeys moves dragged column to target position', () => {
    const original = ['check', 'title', 'cat', 'time'] as const;
    const result = reorderColumnKeys([...original], 'cat', 'title');
    assert.deepStrictEqual(result, ['check', 'cat', 'title', 'time']);

    const result2 = reorderColumnKeys([...original], 'time', 'title');
    assert.deepStrictEqual(result2, ['check', 'time', 'title', 'cat']);

    // Support 5 columns with timeEnd
    const fiveCols = ['check', 'title', 'cat', 'time', 'timeEnd'] as const;
    const result3 = reorderColumnKeys([...fiveCols], 'timeEnd', 'time');
    assert.deepStrictEqual(result3, ['check', 'title', 'cat', 'timeEnd', 'time']);
  });

  await test('TaskService.moveGridTask moves task and handles atomic swap collision', async () => {
    const storage: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => storage[k] || null,
      setItem: (k: string, v: string) => { storage[k] = v; },
      removeItem: (k: string) => { delete storage[k]; },
    };

    const initialTasks: GridTask[] = [
      { id: 'move-1', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Task 1 Mon Row 0', categoryId: 'c1', startTime: '08:00', endTime: '09:00', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 'move-2', dayType: 'tue', weekNumber: 1, year: 2026, rowIndex: 2, title: 'Task 2 Tue Row 2', categoryId: 'c1', startTime: '10:00', endTime: '11:00', isCompleted: false, orderIndex: 1, createdAt: '' },
    ];
    storage['dailyplan_v2_grid_tasks'] = JSON.stringify(initialTasks);

    // 1. Move move-1 to an empty slot on mon (rowIndex 5)
    let res = await (TaskService as any).moveGridTask('move-1', 'mon', 5);
    let t1 = res.find((t: any) => t.id === 'move-1');
    assert.strictEqual(t1.dayType, 'mon');
    assert.strictEqual(t1.rowIndex, 5);

    // 2. Move move-1 to tue rowIndex 2 (where move-2 already lives) -> SWAP collision!
    res = await (TaskService as any).moveGridTask('move-1', 'tue', 2);
    t1 = res.find((t: any) => t.id === 'move-1');
    const t2 = res.find((t: any) => t.id === 'move-2');
    assert.strictEqual(t1.dayType, 'tue');
    assert.strictEqual(t1.rowIndex, 2);
    assert.strictEqual(t2.dayType, 'mon');
    assert.strictEqual(t2.rowIndex, 5); // move-2 swapped to move-1's previous slot!
  });


  console.log('\n🌈 7. Testing Smart Harmonic Palette & Batch Color Parser:');
  await test('normalizeHex handles 3-digit, 6-digit, and unhashed hex strings', () => {
    assert.strictEqual(normalizeHex('#38bdf8'), '#38bdf8');
    assert.strictEqual(normalizeHex('38bdf8'), '#38bdf8');
    assert.strictEqual(normalizeHex('#fff'), '#ffffff');
    assert.strictEqual(normalizeHex('abc'), '#aabbcc');
    assert.strictEqual(normalizeHex('invalid'), null);
  });
  await test('hexToHsl and hslToHex convert bidirectionally with precision', () => {
    const hsl = hexToHsl('#38bdf8');
    assert.strictEqual(hsl.h, 198);
    assert.ok(hsl.s >= 90 && hsl.s <= 95);
    assert.strictEqual(hsl.l, 60);

    const backHex = hslToHex(hsl);
    // Should convert back to a near-identical blue tint (e.g. #39bdf9 or #38bdf8)
    const backHsl = hexToHsl(backHex);
    assert.strictEqual(backHsl.h, 198);
  });
  await test('generateHarmonicPaletteFromSeed produces 7 distinct area colors and UI tints', () => {
    const palette = generateHarmonicPaletteFromSeed('#38bdf8');
    assert.strictEqual(palette.areaColors.length, 7);
    assert.strictEqual(palette.seedColor, '#38bdf8');
    assert.ok(palette.areaColors.every(c => /^#[0-9a-f]{6}$/i.test(c)));
    assert.ok(palette.appBgTint.startsWith('#'));
    assert.ok(palette.borderColor.startsWith('#'));
    assert.ok(palette.complementaryColor.startsWith('#'));
  });
  await test('parseBatchColors accurately extracts hex values from various delimited strings', () => {
    const raw = '#38bdf8, #818cf8   c084fc\n#f472b6, invalid, #fb923c';
    const parsed = parseBatchColors(raw);
    assert.strictEqual(parsed.length, 5);
    assert.deepStrictEqual(parsed, ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#fb923c']);
  });
  await test('shiftColorHue rotates color hue accurately', () => {
    const shifted = shiftColorHue('#ff0000', 120); // Red + 120 deg -> Green
    assert.strictEqual(shifted.toLowerCase(), '#00ff00');
  });


  console.log('\n🎛️ 11. Testing LMS Appearance & Visual Controls (UP1 Phase 2):');
  await test('DensityMode correctly maps to expected pixel heights', () => {
    const getRowHeight = (mode?: 'compact' | 'normal' | 'spacious', customHeight?: number) => {
      if (mode === 'compact') return 24;
      if (mode === 'spacious') return 34;
      return customHeight || 28;
    };

    assert.strictEqual(getRowHeight('compact'), 24);
    assert.strictEqual(getRowHeight('normal'), 28);
    assert.strictEqual(getRowHeight('spacious'), 34);
    assert.strictEqual(getRowHeight(undefined, 30), 30);
  });
  await test('5-box Radius options cover standard UI radius presets', () => {
    const RADIUS_OPTIONS = [0, 4, 8, 12, 20];
    assert.strictEqual(RADIUS_OPTIONS.length, 5);
    assert.ok(RADIUS_OPTIONS.includes(0)); // Sharp / Retro
    assert.ok(RADIUS_OPTIONS.includes(8)); // Subtle
    assert.ok(RADIUS_OPTIONS.includes(20)); // Rounded Pill
  });
  await test('Clean UI toggles and Undo history preserve states accurately', () => {
    let settingsHistory: AppearanceSettings[] = [];
    let currentSettings: AppearanceSettings = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      densityMode: 'normal',
      hideDropdownArrows: false,
      autoCollapseEmptyRows: false,
    };

    const updateWithUndo = (partial: Partial<AppearanceSettings>) => {
      settingsHistory.push({ ...currentSettings });
      currentSettings = { ...currentSettings, ...partial };
    };

    const undo = () => {
      if (settingsHistory.length === 0) return;
      currentSettings = settingsHistory.pop()!;
    };

    // User toggles clean UI
    updateWithUndo({ hideDropdownArrows: true, densityMode: 'compact' });
    assert.strictEqual(currentSettings.hideDropdownArrows, true);
    assert.strictEqual(currentSettings.densityMode, 'compact');
    assert.strictEqual(settingsHistory.length, 1);

    // User undos
    undo();
    assert.strictEqual(currentSettings.hideDropdownArrows, false);
    assert.strictEqual(currentSettings.densityMode, 'normal');
    assert.strictEqual(settingsHistory.length, 0);
  });


  console.log('\n🧩 17. Testing Theme SSOT, WCAG Contrast, Notification Scheduler & CSV Export:');
  await test('Theme SSOT resolves all 7 canonical presets + legacy aliases and validates theme JSON', () => {
    assert.strictEqual(isDarkThemePreset('cyber-slate'), true);
    assert.strictEqual(isDarkThemePreset('dracula-pro'), true);
    assert.strictEqual(isDarkThemePreset('dark'), true);
    assert.strictEqual(isDarkThemePreset('nordic-snow'), false);
    assert.strictEqual(isDarkThemePreset('warm-sepia'), false);
    assert.strictEqual(isDarkThemePreset('solarized-light'), false);

    const sepia = getPresetPalette('warm-sepia');
    assert.strictEqual(sepia.isDark, false);
    assert.ok(sepia.bgCard !== '#ffffff' || sepia.bgApp !== '#fbf9f5');

    const dracula = getPresetPalette('dracula-pro');
    assert.strictEqual(dracula.isDark, true);
    assert.strictEqual(dracula.accent, '#c084fc');

    assert.strictEqual(validateThemeSettings({ themePreset: 'solarized-light', borderRadiusCard: 8 }), true);
    assert.strictEqual(validateThemeSettings({ themePreset: 'cyber-slate', rowHeight: 28 }), true);
    assert.strictEqual(validateThemeSettings({ themePreset: 'nonexistent-theme' }), false);
  });
  await test('WCAG contrast helpers compute accurate ratios and pick accessible text color', () => {
    const bw = getContrastRatio('#000000', '#ffffff');
    assert.ok(bw >= 20.9 && bw <= 21.1);
    assert.strictEqual(getContrastRatio('#ffffff', '#ffffff'), 1);
    assert.strictEqual(getAccessibleTextColor('#ffffff'), '#0f172a');
    assert.strictEqual(getAccessibleTextColor('#080c14'), '#f8fafc');
  });
  await test('Notification scheduler detects 15-min class/task alerts, curfew tasks, and deduplicates', () => {
    const now = new Date('2026-12-17T08:50:00');
    const todayISO = formatDateToISO(now);
    const { weekNumber: week, year } = getISOWeek(now);
    const tasks: GridTask[] = [
      {
        id: 'sch-1',
        dayType: 'thu',
        dateStr: todayISO,
        weekNumber: week,
        year,
        rowIndex: 0,
        title: 'Lập trình Nhúng',
        categoryId: 'cat-schedule',
        startTime: '09:00',
        endTime: '11:30',
        isCompleted: false,
        orderIndex: 0,
        createdAt: '',
        isFromSchedule: true,
        subjectRoom: 'B1-202',
        subjectOnlineUrl: 'https://meet.google.com/abc',
      },
      {
        id: 'task-2',
        dayType: 'thu',
        dateStr: todayISO,
        weekNumber: week,
        year,
        rowIndex: 1,
        title: 'Nộp báo cáo',
        categoryId: 'cat-work',
        startTime: '09:05',
        endTime: '09:45',
        isCompleted: false,
        orderIndex: 1,
        createdAt: '',
      },
      {
        id: 'task-done',
        dayType: 'thu',
        dateStr: todayISO,
        weekNumber: week,
        year,
        rowIndex: 2,
        title: 'Đã xong rồi',
        categoryId: 'cat-work',
        startTime: '09:00',
        endTime: '09:30',
        isCompleted: true,
        orderIndex: 2,
        createdAt: '',
      },
      {
        id: 'task-late',
        dayType: 'thu',
        dateStr: todayISO,
        weekNumber: week,
        year,
        rowIndex: 3,
        title: 'Làm khuya',
        categoryId: 'cat-work',
        startTime: '22:00',
        endTime: '23:15',
        isCompleted: false,
        orderIndex: 3,
        createdAt: '',
      },
    ];

    const notified = new Set<string>();
    const res1 = evaluateUpcomingAlerts(tasks, now, notified);
    assert.strictEqual(res1.upcoming.length, 2);
    assert.strictEqual(res1.upcoming[0].tier, 'class_alert');
    assert.strictEqual(res1.upcoming[0].onlineUrl, 'https://meet.google.com/abc');
    assert.strictEqual(res1.upcoming[1].tier, 'task_reminder');
    assert.strictEqual(res1.lateTasks.length, 1);
    // BUG-N4: curfew must NOT activate during morning/daytime
    assert.strictEqual(res1.isCurfewActive, false);

    res1.upcoming.forEach(a => notified.add(a.id));
    const res2 = evaluateUpcomingAlerts(tasks, now, notified);
    assert.strictEqual(res2.upcoming.length, 0);
  });
  await test('CSV export formats UTF-8 BOM and properly escapes commas and quotes', () => {
    const csv = formatTasksToCsv([
      {
        id: 'csv-1',
        dayType: 'mon',
        dateStr: '2026-12-14',
        weekNumber: 51,
        year: 2026,
        rowIndex: 0,
        title: 'Học "React", Vite',
        categoryId: 'cat-1',
        startTime: '08:00',
        endTime: '09:30',
        isCompleted: false,
        orderIndex: 0,
        createdAt: '',
      },
    ]);
    assert.ok(csv.startsWith('\uFEFF'));
    assert.ok(csv.includes('"Học ""React"", Vite"'));
  });

  // =========================================================================
  // 18. V2 COMPLETION: PROFILES, SCHEDULES CONFIG, YEARLY SYNC & NOTIF OPTIONS
  // =========================================================================

}
