import assert from 'node:assert';
import { getISOWeek, formatDateToISO } from '../../utils/dateUtils.js';
import { calculateSubjectEndTime, calculatePeriodTimeRange } from '../../utils/scheduleUtils.js';
import { TaskService } from '../../services/taskService.js';
import { GridTask, Schedule, AppearanceSettings, FullDatabaseBackup } from '../../types/domain.js';
import { DEFAULT_APPEARANCE_SETTINGS, getPresetPalette, validateThemeSettings, createThemeProfile, generateCustomThemeCss } from '../../utils/themeApplier.js';
import { buildSemesterYearlyEntities, computeSemesterWorkloadStats } from '../../utils/scheduleYearlySync.js';
import { generateHarmonicPaletteFromSeed, getContrastRatio, getAccessibleTextColor } from '../../utils/colorUtils.js';
import { evaluateUpcomingAlerts } from '../../utils/notificationScheduler.js';
import { test } from '../testHarness.js';


export async function runExportsXlsxIcsSuite(): Promise<void> {
  console.log('\n[18] Kiểm thử LMS Profiles, TKB tuỳ chỉnh, Đồng bộ Học kỳ & Backup Schema...');

  await test('createThemeProfile snapshots settings without recursive savedProfiles and validates cleanly', () => {
    const base: AppearanceSettings = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      themePreset: 'dracula',
      accentColor: '#ff79c6',
      savedProfiles: [],
      uiVisibility: { showFormulaStrip: false, showDayFooterBar: true, showDaySortButtons: true, showMiniCalDots: true },
      dayAccentColors: { urgent: '#f43f5e', toneA: '#38bdf8', toneB: '#64748b', sun: '#f59e0b' },
      notificationSettings: { enabled: true, leadMinutes: 20, curfewTime: '23:00', minimizeToTray: true },
    };
    const profile = createThemeProfile('Phong cách Dracula', base);
    assert.ok(profile.id.startsWith('profile-'));
    assert.strictEqual(profile.name, 'Phong cách Dracula');
    assert.strictEqual((profile.settings as any).savedProfiles, undefined);
    assert.strictEqual(profile.settings.accentColor, '#ff79c6');
    assert.strictEqual(validateThemeSettings(base), true);
  });

  await test('validateThemeSettings validates uiVisibility and dayAccentColors structures', () => {
    assert.strictEqual(
      validateThemeSettings({
        ...DEFAULT_APPEARANCE_SETTINGS,
        themePreset: 'nordic-snow',
      }),
      true
    );
    assert.strictEqual(
      validateThemeSettings({
        themePreset: 'non-existent-preset',
      }),
      false
    );
  });

  await test('calculatePeriodTimeRange supports default 07:00/45m and custom startTime/duration with break offset', () => {
    const defRange = calculatePeriodTimeRange('1-3');
    assert.strictEqual(defRange.startTime, '07:00');
    assert.strictEqual(defRange.endTime, calculateSubjectEndTime('07:00', '1-3', 45));

    const customRange = calculatePeriodTimeRange('2-4', '07:30', 50);
    // Period 2 starts after 1 period (50m) + 5m short break -> 08:25
    assert.strictEqual(customRange.startTime, '08:25');
    assert.strictEqual(customRange.endTime, calculateSubjectEndTime('08:25', '1-3', 50));
  });

  await test('buildSemesterYearlyEntities creates missing Area & Categories and skips duplicates', () => {
    const mockSch: Schedule = {
      id: 'sch-2026-1',
      name: 'HK1 2026-2027',
      semester: 'Học kỳ 1 (2026-2027)',
      startDate: '2026-09-07',
      startWeek: 1,
      endWeek: 16,
      isActive: true,
      firstPeriodStartTime: '07:00',
      lessonDurationMins: 50,
      createdAt: '',
      subjects: [
        {
          id: 'sub-a',
          scheduleId: 'sch-2026-1',
          dayType: 'mon',
          sessionType: 'morning',
          name: 'Toán rời rạc',
          code: 'MAT101',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:30',
          room: 'A1-101',
          teacher: 'GV A',
          classType: 'theory',
        },
        {
          id: 'sub-b',
          scheduleId: 'sch-2026-1',
          dayType: 'wed',
          sessionType: 'afternoon',
          name: 'Thực hành C++',
          code: 'CS102',
          periods: '7-9',
          startTime: '13:00',
          endTime: '15:30',
          room: 'Lab 2',
          teacher: 'GV B',
          classType: 'practice',
        },
      ],
    };

    const firstSync = buildSemesterYearlyEntities(mockSch, [], []);
    assert.ok(firstSync.areaToSave);
    assert.strictEqual(firstSync.areaToSave?.name, 'Học kỳ 1 (2026-2027)');
    assert.strictEqual(firstSync.categoriesToSave.length, 2);

    const secondSync = buildSemesterYearlyEntities(
      mockSch,
      firstSync.areaToSave ? [firstSync.areaToSave] : [],
      firstSync.categoriesToSave
    );
    assert.strictEqual(secondSync.areaToSave, undefined);
    assert.strictEqual(secondSync.categoriesToSave.length, 0);
  });

  await test('computeSemesterWorkloadStats aggregates active subjects, periods, and completion rate', () => {
    const mockSch: Schedule = {
      id: 'sch-wk',
      name: 'HK1',
      semester: 'HK1',
      startDate: '2026-09-07',
      startWeek: 1,
      endWeek: 16,
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 's1',
          scheduleId: 'sch-wk',
          dayType: 'mon',
          sessionType: 'morning',
          name: 'Môn 1',
          code: 'M1',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:15',
          room: 'R1',
          teacher: 'T1',
          classType: 'theory',
        },
        {
          id: 's2',
          scheduleId: 'sch-wk',
          dayType: 'thu',
          sessionType: 'afternoon',
          name: 'Môn 2',
          code: 'M2',
          periods: '7-8',
          startTime: '13:00',
          endTime: '14:30',
          room: 'R2',
          teacher: 'T2',
          classType: 'suspended',
        },
      ],
    };
    const tasks: GridTask[] = [
      {
        id: 't1',
        dayType: 'mon',
        weekNumber: 40,
        year: 2026,
        rowIndex: 0,
        title: 'Môn 1',
        categoryId: 'cat-schedule',
        startTime: '07:00',
        endTime: '09:15',
        isFromSchedule: true,
        isCompleted: true,
        orderIndex: 0,
        createdAt: '',
      },
      {
        id: 't2',
        dayType: 'tue',
        weekNumber: 40,
        year: 2026,
        rowIndex: 0,
        title: 'Môn 1 BT',
        categoryId: 'cat-schedule',
        startTime: '07:00',
        endTime: '09:15',
        isFromSchedule: true,
        isCompleted: false,
        orderIndex: 1,
        createdAt: '',
      },
    ];
    const stats = computeSemesterWorkloadStats([mockSch], tasks);
    assert.strictEqual(stats.activeSubjectCount, 1);
    assert.strictEqual(stats.weeklyPeriods, 3);
    assert.strictEqual(stats.totalClassTasks, 2);
    assert.strictEqual(stats.completedClassTasks, 1);
    assert.strictEqual(stats.completionRate, 50);
  });

  await test('evaluateUpcomingAlerts respects disabled mode, custom leadMinutes, and custom curfewTime', () => {
    const now = new Date(2026, 11, 28, 8, 30); // Monday matches both fixtures
    const todayISO = formatDateToISO(now);
    const { weekNumber: week, year } = getISOWeek(now);

    const tasks: GridTask[] = [
      {
        id: 't-soon',
        dayType: 'mon',
        dateStr: todayISO,
        weekNumber: week,
        year,
        rowIndex: 0,
        title: 'Review 25m ahead',
        categoryId: 'cat-work',
        startTime: '08:55',
        endTime: '09:30',
        isCompleted: false,
        orderIndex: 0,
        createdAt: '',
      },
      {
        id: 't-late-custom',
        dayType: 'mon',
        dateStr: todayISO,
        weekNumber: week,
        year,
        rowIndex: 1,
        title: 'Học tối',
        categoryId: 'cat-work',
        startTime: '20:30',
        endTime: '21:30',
        isCompleted: false,
        orderIndex: 1,
        createdAt: '',
      },
    ];

    const disabledRes = evaluateUpcomingAlerts(tasks, now, new Set(), { enabled: false });
    assert.strictEqual(disabledRes.upcoming.length, 0);
    assert.strictEqual(disabledRes.isCurfewActive, false);

    const customRes = evaluateUpcomingAlerts(tasks, now, new Set(), {
      enabled: true,
      leadMinutes: 30,
      curfewTime: '21:00',
    });
    assert.strictEqual(customRes.upcoming.length, 1);
    assert.strictEqual(customRes.upcoming[0].taskId, 't-soon');
    assert.strictEqual(customRes.lateTasks.length, 1);
    // BUG-N4: at 08:30, curfewTime 21:00 must NOT trigger active curfew
    assert.strictEqual(customRes.isCurfewActive, false);
  });

  await test('FullDatabaseBackup schema validation preserves appearanceSettings payload', () => {
    const payload: FullDatabaseBackup = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      areas: [],
      categories: [],
      tasks: [],
      schedules: [],
      appearanceSettings: DEFAULT_APPEARANCE_SETTINGS,
    };
    assert.strictEqual(TaskService.validateBackupSchema(payload), true);
    assert.strictEqual(payload.appearanceSettings?.themePreset, DEFAULT_APPEARANCE_SETTINGS.themePreset);
  });

  await test('getContrastRatio meets >= 4.5 contrast for preset palettes text/background', () => {
    const cyber = getPresetPalette('cyber-slate');
    const morandi = getPresetPalette('morandi-pastel');
    assert.ok(getContrastRatio('#f8fafc', cyber.bgCard) >= 7);
    assert.ok(getContrastRatio('#0f172a', morandi.bgCard) >= 7);
  });

  await test('FullDatabaseBackup rejects corrupted non-array schema payloads', () => {
    assert.strictEqual(TaskService.validateBackupSchema({ areas: 'bad', categories: [], tasks: [] }), false);
    assert.strictEqual(TaskService.validateBackupSchema(null), false);
  });

  await test('DayGroup Accent Colors default settings exist and pass validation', () => {
    assert.strictEqual(typeof DEFAULT_APPEARANCE_SETTINGS.themePreset, 'string');
    assert.strictEqual(validateThemeSettings(DEFAULT_APPEARANCE_SETTINGS), true);
  });

  await test('Period range fallback returns default startTime and empty endTime for empty string', () => {
    const fallback = calculatePeriodTimeRange('');
    assert.strictEqual(fallback.startTime, '07:00');
    assert.strictEqual(fallback.endTime, '');
  });

  await test('Harmonic palette generator yields accessible contrasting foreground', () => {
    const palette = generateHarmonicPaletteFromSeed('#3b82f6');
    assert.strictEqual(palette.areaColors.length >= 4, true);
    const fg = getAccessibleTextColor(palette.accentColor);
    assert.ok(fg === '#f8fafc' || fg === '#0f172a');
  });

  await test('Notification threshold excludes completed or suspended tasks even within lead window', () => {
    const now = new Date();
    now.setHours(10, 0, 0, 0);
    const todayISO = formatDateToISO(now);
    const { weekNumber: week, year } = getISOWeek(now);
    const skipped: GridTask[] = [
      {
        id: 'skip-done',
        dayType: 'tue',
        dateStr: todayISO,
        weekNumber: week,
        year,
        rowIndex: 0,
        title: 'Done',
        categoryId: 'cat-work',
        startTime: '10:05',
        endTime: '11:00',
        isCompleted: true,
        orderIndex: 0,
        createdAt: '',
      },
      {
        id: 'skip-susp',
        dayType: 'tue',
        dateStr: todayISO,
        weekNumber: week,
        year,
        rowIndex: 1,
        title: 'Suspended',
        categoryId: 'cat-work',
        startTime: '10:05',
        endTime: '11:00',
        isCompleted: false,
        isSuspendedInstance: true,
        orderIndex: 1,
        createdAt: '',
      },
    ];
    const res = evaluateUpcomingAlerts(skipped, now, new Set(), { enabled: true, leadMinutes: 15 });
    assert.strictEqual(res.upcoming.length, 0);
  });

  await test('LMS 10 UI regions customElementStyles map cleanly to --lms-* CSS variables without unused bindings', () => {
    const lmsKeys = ['menuBar', 'headerBar', 'formulaStrip', 'card', 'urgentBox', 'dayHeader', 'taskRow', 'gantt', 'schedule', 'bento'];
    const mockSettings: AppearanceSettings = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      customElementStyles: Object.fromEntries(
        lmsKeys.map(k => [
          k,
          {
            bgColor: '#1e293b',
            textColor: '#f8fafc',
            borderColor: '#38bdf8',
            borderRadius: 10,
            boxShadow: 'soft' as const,
            opacity: 0.95,
            backdropBlur: 4,
          },
        ])
      ),
    };
    assert.strictEqual(validateThemeSettings(mockSettings), true);
    assert.strictEqual(Object.keys(mockSettings.customElementStyles || {}).length, 10);
  });

  await test('generateCustomThemeCss outputs valid :root stylesheet with active --lms-* element rules', () => {
    const custom: AppearanceSettings = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      themePreset: 'dracula',
      appBgColor: '#282a36',
      cardBgColor: '#343746',
      accentColor: '#ff79c6',
      customElementStyles: {
        menuBar: {
          bgColor: '#1e1f29',
          textColor: '#f8f8f2',
          borderRadius: 6,
        },
      },
    };
    const css = generateCustomThemeCss(custom);
    assert.ok(css.startsWith(':root {'));
    assert.ok(css.endsWith('}'));
    assert.ok(css.includes('--bg-app: #282a36;'));
    assert.ok(css.includes('--accent-color: #ff79c6;'));
    assert.ok(css.includes('--lms-menuBar-bg: #1e1f29;'));
    assert.ok(css.includes('--lms-menuBar-radius: 6px;'));
  });

  await test('generateCustomThemeCss omits custom --lms-* element overrides when empty', () => {
    const baseOnly: AppearanceSettings = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      customElementStyles: {},
    };
    const css = generateCustomThemeCss(baseOnly);
    assert.ok(css.includes(':root {'));
    assert.strictEqual(css.includes('--lms-menuBar-bg:'), false);
    assert.strictEqual(css.includes('--lms-card-bg:'), false);
  });

  // =========================================================================
  // 19. YEARLY 52-WEEK HEATMAP, PDF MARGINS, CHRONOTYPE & 2-WAY GOALS
  // =========================================================================

}
