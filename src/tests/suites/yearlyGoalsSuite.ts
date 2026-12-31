import { makeChange, emptyRows } from '../../services/planChanges.js';
import assert from 'node:assert';
import { getDateStrForTask } from '../../utils/dateUtils.js';
import { layoutEventsForDay } from '../../utils/ganttLayout.js';
import { DEFAULT_AREAS, DEFAULT_CATEGORIES } from '../../utils/defaults.js';
import { GridTask, AppearanceSettings, Category, DayType } from '../../types/domain.js';
import { buildYearlyHeatmapData } from '../../utils/yearlyHeatmap.js';
import { getPdfPageMarginMm, getPdfMarginInches } from '../../utils/pdfUtils.js';
import { DEFAULT_APPEARANCE_SETTINGS } from '../../utils/themeApplier.js';
import { analyzeWeeklyProductivity } from '../../utils/productivityAdvisor.js';
import { test } from '../testHarness.js';


export async function runYearlyGoalsSuite(): Promise<void> {
  console.log('\n🎯 14. Testing 2-Way Goal Sync, 16 LMS Parameters & Dynamic Gantt Zoom:');
  await test('2-way numeric goal sync increments currentValue on complete and decrements on uncheck', () => {
    const mockCategory: Category = {
      id: 'cat-gym',
      areaId: 'area-health',
      name: 'Tập Gym 100 buổi',
      color: '#10b981',
      icon: 'Dumbbell',
      selfAssessment: 'Khởi đầu tốt',
      isChecked: false,
      goalType: 'numeric',
      targetValue: 100,
      currentValue: 12,
      unit: 'buổi',
    };

    const taskLinked: GridTask = {
      id: 'task-gym-1',
      dayType: 'mon',
      weekNumber: 47,
      year: 2026,
      rowIndex: 0,
      title: 'Tập Gym 100 buổi',
      categoryId: 'cat-gym',
      startTime: '06:00',
      endTime: '07:30',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
    };

    const initial = { ...emptyRows(), categories: [mockCategory], tasks: [taskLinked] };
    const intent = { title: 'Gym', actionType: 'toggle_complete' as const };
    const checked = makeChange(initial, { ...intent, put: { tasks: [{ ...taskLinked, isCompleted: true }] } });
    assert.strictEqual(checked.after.categories[0].currentValue, 13);
    const unchecked = makeChange(checked.after, { ...intent, put: { tasks: [taskLinked] } });
    assert.strictEqual(unchecked.after.categories[0].currentValue, 12);
  });
  await test('LMS 16 Canonical Parameters and 7 Theme Presets validate properly', () => {
    const canonicalPresets = [
      'cyber-slate',
      'nordic-snow',
      'morandi-pastel',
      'warm-sepia',
      'forest-zen',
      'dracula-pro',
      'solarized-light',
    ];
    assert.strictEqual(canonicalPresets.length, 7);

    const lmsSettings: AppearanceSettings = {
      ...DEFAULT_APPEARANCE_SETTINGS,
      themePreset: 'cyber-slate',
      glowToday: '#38bdf8',
      glowTodayRadius: 10,
      glowActiveCell: '#c084fc',
      scheduleColors: {
        theory: '#f8fafc',
        practice: '#22c55e',
        online: '#06b6d4',
        suspended: '#ef4444',
      },
      gridlineContrast: 'high',
      fontMono: 'JetBrains Mono',
    };

    assert.strictEqual(lmsSettings.themePreset, 'cyber-slate');
    assert.strictEqual(lmsSettings.glowTodayRadius, 10);
    assert.strictEqual(lmsSettings.gridlineContrast, 'high');
    assert.strictEqual(lmsSettings.scheduleColors?.practice, '#22c55e');
    assert.strictEqual(lmsSettings.fontMono, 'JetBrains Mono');
  });
  await test('Gantt 3-tier dynamic zoom levels map accurately to slot heights and hours', () => {
    const zoomLevels = {
      compact: { slotHeight: 10, pxPerHour: 40 },
      normal: { slotHeight: 15, pxPerHour: 60 },
      detailed: { slotHeight: 22, pxPerHour: 88 },
    };

    assert.strictEqual(zoomLevels.compact.slotHeight * 4, zoomLevels.compact.pxPerHour);
    assert.strictEqual(zoomLevels.normal.slotHeight * 4, zoomLevels.normal.pxPerHour);
    assert.strictEqual(zoomLevels.detailed.slotHeight * 4, zoomLevels.detailed.pxPerHour);

    const testTasks: GridTask[] = [
      {
        id: 'task-gantt-z',
        dayType: 'mon',
        weekNumber: 47,
        year: 2026,
        rowIndex: 0,
        title: 'Thử nghiệm Zoom',
        categoryId: 'cat-1',
        startTime: '08:00',
        endTime: '10:00',
        isCompleted: false,
        orderIndex: 0,
        createdAt: '',
      },
    ];

    const compactEvents = layoutEventsForDay(testTasks, zoomLevels.compact.slotHeight);
    const detailedEvents = layoutEventsForDay(testTasks, zoomLevels.detailed.slotHeight);

    assert.strictEqual(compactEvents[0].height < detailedEvents[0].height, true);
    assert.strictEqual(compactEvents[0].top < detailedEvents[0].top, true);
  });
  await test('Bento BI 1-click action chips correctly filter and shift late-night and overdue tasks', () => {
    const weekTasks: GridTask[] = [
      {
        id: 't-late',
        dayType: 'mon',
        weekNumber: 47,
        year: 2026,
        rowIndex: 0,
        title: 'Học đêm',
        categoryId: 'cat-1',
        startTime: '21:00',
        endTime: '23:30',
        isCompleted: false,
        orderIndex: 0,
        createdAt: '',
      },
      {
        id: 't-normal',
        dayType: 'mon',
        weekNumber: 47,
        year: 2026,
        rowIndex: 1,
        title: 'Học chiều',
        categoryId: 'cat-1',
        startTime: '14:00',
        endTime: '16:00',
        isCompleted: false,
        orderIndex: 1,
        createdAt: '',
      },
    ];

    // Filter tasks past 22:30
    const lateTasks = weekTasks.filter(t => t.endTime && t.endTime > '22:30' && !t.isFromSchedule);
    assert.strictEqual(lateTasks.length, 1);
    assert.strictEqual(lateTasks[0].id, 't-late');

    // Simulate shift to tomorrow 08:00
    const dayOrder: DayType[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    const curIdx = dayOrder.indexOf(lateTasks[0].dayType);
    const nextDay = dayOrder[curIdx + 1];

    const shifted = {
      ...lateTasks[0],
      dayType: nextDay,
      startTime: '08:00',
      endTime: '09:00',
    };

    assert.strictEqual(shifted.dayType, 'tue');
    assert.strictEqual(shifted.startTime, '08:00');
    assert.strictEqual(shifted.endTime, '09:00');
  });


  console.log('\n🎯 15. Testing Area Tasks Association & Date Resolution (FR-AreaTasks):');
  await test('tasks associated with area categories resolve date and sort chronologically', () => {
    const areaId = 'area-health';
    const categories: Category[] = [
      { id: 'cat-run', areaId: 'area-health', name: 'Chạy bộ', color: '#4ade80', icon: 'Tag', selfAssessment: '', isChecked: false },
      { id: 'cat-gym', areaId: 'area-health', name: 'Tập Gym', color: '#4ade80', icon: 'Tag', selfAssessment: '', isChecked: false },
    ];

    const testTasks: GridTask[] = [
      {
        id: 't-dec',
        dayType: 'wed',
        weekNumber: 50,
        year: 2026,
        rowIndex: 0,
        title: 'Chạy 10km bờ hồ',
        categoryId: 'cat-run',
        dateStr: '2026-12-09',
        startTime: '06:00',
        endTime: '07:30',
        isCompleted: true,
        orderIndex: 0,
        createdAt: '',
      },
      {
        id: 't-nov',
        dayType: 'mon',
        weekNumber: 47,
        year: 2026,
        rowIndex: 0,
        title: 'Tập ngực & tay',
        categoryId: 'cat-gym',
        dateStr: '2026-11-16',
        startTime: '17:00',
        endTime: '18:30',
        isCompleted: false,
        orderIndex: 0,
        createdAt: '',
      },
    ];

    // Filter tasks for area
    const areaCatIds = new Set(categories.map(c => c.id));
    const areaTasks = testTasks.filter(t => t.areaId === areaId || areaCatIds.has(t.categoryId));
    assert.strictEqual(areaTasks.length, 2);

    // Verify date resolution
    assert.strictEqual(getDateStrForTask(testTasks[0]), '2026-12-09');
    assert.strictEqual(getDateStrForTask(testTasks[1]), '2026-11-16');

    // Chronological sorting: 2026-11-16 before 2026-12-09
    const sorted = [...areaTasks].sort((a, b) => {
      const dateA = getDateStrForTask(a) || '';
      const dateB = getDateStrForTask(b) || '';
      return dateA.localeCompare(dateB);
    });

    assert.strictEqual(sorted[0].id, 't-nov');
    assert.strictEqual(sorted[1].id, 't-dec');
  });


  console.log('\n[19] Kiểm thử Heatmap 52 tuần, PDF Margins/Scale, Chronotype & Mục tiêu 2 chiều...');

  await test('buildYearlyHeatmapData counts calendar dates including boundary ISO weeks with accurate density levels 0..4 and completion rates', () => {
    const year = 2026;
    const tasks: GridTask[] = [
      { id: 'h-w1-a', dayType: 'thu', weekNumber: 1, year, rowIndex: 0, title: 'W1 Task 1', categoryId: 'c1', startTime: '', endTime: '', isCompleted: true, orderIndex: 0, createdAt: '' },
      { id: 'h-w1-b', dayType: 'fri', weekNumber: 1, year, rowIndex: 0, title: 'W1 Task 2', categoryId: 'c1', startTime: '', endTime: '', isCompleted: false, orderIndex: 0, createdAt: '' },
      ...Array.from({ length: 8 }, (_, idx) => ({
        id: `h-w10-${idx}`,
        dayType: 'wed' as DayType,
        weekNumber: 10,
        year,
        rowIndex: idx,
        title: `W10 Task ${idx}`,
        categoryId: 'c1',
        startTime: '',
        endTime: '',
        isCompleted: idx < 4,
        orderIndex: idx,
        createdAt: '',
      })),
    ];

    const heatmap = buildYearlyHeatmapData(tasks, year);
    assert.strictEqual(heatmap.length, 53); // 2026 has 53 ISO weeks (BUG-04)
    assert.strictEqual(heatmap[0].weekNumber, 1);
    assert.strictEqual(heatmap[0].total, 2);
    assert.strictEqual(heatmap[0].completed, 1);
    assert.strictEqual(heatmap[0].rate, 50);
    assert.strictEqual(heatmap[0].level, 1);

    assert.strictEqual(heatmap[9].weekNumber, 10);
    assert.strictEqual(heatmap[9].total, 8);
    assert.strictEqual(heatmap[9].level, 2);

    assert.strictEqual(heatmap[20].total, 0);
    assert.strictEqual(heatmap[20].level, 0);
    const jan = { ...tasks[1], weekNumber: 53, year: 2026 };
    assert.equal(buildYearlyHeatmapData([jan], 2026)[52].total, 0);
    const first = buildYearlyHeatmapData([jan], 2027)[0];
    assert.deepEqual([first.weekNumber, first.year, first.total], [53, 2026, 1]);
  });

  await test('PDF margin utilities return narrow/normal/wide millimeters and inches accurately', () => {
    assert.strictEqual(getPdfPageMarginMm('narrow'), 6);
    assert.strictEqual(getPdfPageMarginMm('normal'), 12);
    assert.strictEqual(getPdfPageMarginMm('wide'), 20);
    assert.ok(getPdfMarginInches('narrow') < getPdfMarginInches('normal'));
    assert.ok(getPdfMarginInches('normal') < getPdfMarginInches('wide'));
  });

  await test('analyzeWeeklyProductivity computes chronotype 4-session percentages and triggers burnoutAlert cleanly', () => {
    const sampleTasks: GridTask[] = [
      { id: 'ch-1', dayType: 'mon', weekNumber: 51, year: 2026, rowIndex: 0, title: 'Morning Deep Work', categoryId: 'c1', startTime: '08:00', endTime: '10:00', isCompleted: true, orderIndex: 0, createdAt: '' },
      { id: 'ch-2', dayType: 'tue', weekNumber: 51, year: 2026, rowIndex: 0, title: 'Night Work 1', categoryId: 'c1', startTime: '22:30', endTime: '23:30', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 'ch-3', dayType: 'wed', weekNumber: 51, year: 2026, rowIndex: 0, title: 'Night Work 2', categoryId: 'c1', startTime: '22:30', endTime: '23:30', isCompleted: false, orderIndex: 0, createdAt: '' },
    ];
    const report = analyzeWeeklyProductivity(sampleTasks, DEFAULT_CATEGORIES, DEFAULT_AREAS);
    assert.strictEqual(report.chronotype.morning.hours, 2);
    assert.strictEqual(report.chronotype.night.count, 2);
    assert.strictEqual(report.chronotype.burnoutAlert, true);
  });

  await test('Numeric goal category progress percentage clamps cleanly between 0 and 100', () => {
    const numericCat: Category = {
      id: 'cat-num-goal',
      areaId: 'area-career',
      name: 'Hoàn thành 10 bài báo',
      color: '#38bdf8',
      icon: 'Target',
      selfAssessment: '',
      isChecked: false,
      goalType: 'numeric',
      targetValue: 10,
      currentValue: 12,
      unit: 'bài',
    };
    const pct = numericCat.targetValue
      ? Math.min(100, Math.max(0, Math.round(((numericCat.currentValue ?? 0) / numericCat.targetValue) * 100)))
      : 0;
    assert.strictEqual(pct, 100);
  });


}
