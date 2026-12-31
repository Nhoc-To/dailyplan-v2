import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { getISOWeeksInYear, getWeekOffsetForDate } from '../../utils/dateUtils.js';
import { TaskService, allocateNextFreeRowIndex } from '../../services/taskService.js';
import { GridTask, Schedule, Category } from '../../types/domain.js';
import { buildYearlyHeatmapData, computeYearlyPacing, adjustNumericGoalCategory, filterCategoriesByQuarter } from '../../utils/yearlyHeatmap.js';
import { generateComparativeAnalytics } from '../../utils/productivityAdvisor.js';
import { test } from '../testHarness.js';


export async function runStage1RegressionSuite(): Promise<void> {
  console.log('\n[20] Stage 1 Regression Tests (BUG-01 -> BUG-10 & NFR-02 fsyncSync):');
  await test('BUG-01: syncSchedulesToWeek filters by academicWeekNumber while storing ISO weekNumber', () => {
    const sch: Schedule = {
      id: 'sch-acad',
      name: 'HK1',
      startWeek: 1,
      endWeek: 15,
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 'sub-a',
          scheduleId: 'sch-acad',
          dayType: 'mon',
          sessionType: 'morning',
          name: 'Giải tích',
          code: 'MATH101',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:15',
          room: 'A101',
          teacher: 'GV A',
          classType: 'blearning',
          startWeek: 1,
          endWeek: 10,
          onlineWeeks: [3],
        },
      ],
    };
    const withoutAcad = TaskService.syncSchedulesToWeek([sch], [], 38, 2026);
    assert.strictEqual(withoutAcad.length, 0);

    const withAcad = TaskService.syncSchedulesToWeek([sch], [], 38, 2026, 3);
    assert.strictEqual(withAcad.length, 1);
    assert.strictEqual(withAcad[0].weekNumber, 38);
    assert.strictEqual(withAcad[0].classType, 'online');
  });
  await test('BUG-02: syncSchedulesToWeek allocates per-day rowIndex and shifts colliding regular tasks', () => {
    const sch: Schedule = {
      id: 'sch-row',
      name: 'HK',
      startWeek: 1,
      endWeek: 52,
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 's-mon',
          scheduleId: 'sch-row',
          dayType: 'mon',
          sessionType: 'morning',
          name: 'Môn T2',
          code: 'M1',
          periods: '1-2',
          startTime: '07:00',
          endTime: '08:30',
          room: 'B1',
          teacher: '',
          classType: 'theory',
        },
        {
          id: 's-wed',
          scheduleId: 'sch-row',
          dayType: 'wed',
          sessionType: 'morning',
          name: 'Môn T4',
          code: 'M2',
          periods: '1-2',
          startTime: '07:00',
          endTime: '08:30',
          room: 'B2',
          teacher: '',
          classType: 'theory',
        },
      ],
    };
    const regular: GridTask = {
      id: 'reg-collision',
      dayType: 'wed',
      weekNumber: 10,
      year: 2026,
      rowIndex: 0,
      title: 'Việc thường dòng 0',
      categoryId: 'cat-1',
      startTime: '10:00',
      endTime: '11:00',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
    };
    const synced = TaskService.syncSchedulesToWeek([sch], [regular], 10, 2026);
    const wedSch = synced.find(t => t.scheduleSubjectId === 's-wed')!;
    const wedReg = synced.find(t => t.id === 'reg-collision')!;
    assert.strictEqual(wedSch.rowIndex, 0);
    assert.strictEqual(wedReg.rowIndex, 1);
    assert.notStrictEqual(wedSch.rowIndex, wedReg.rowIndex);
  });
  await test('BUG-03 & BUG-04: UTC week offset, getISOWeeksInYear, 53-week heatmap, and WoW year crossing', () => {
    assert.strictEqual(getISOWeeksInYear(2025), 52);
    assert.strictEqual(getISOWeeksInYear(2026), 53);
    assert.strictEqual(getWeekOffsetForDate('2026-08-24', new Date(Date.UTC(2026, 7, 17))), 1);

    const w53Task: GridTask = {
      id: 'w53-1',
      dayType: 'tue',
      dateStr: '2026-12-29',
      weekNumber: 53,
      year: 2026,
      rowIndex: 0,
      title: 'Tổng kết năm',
      categoryId: 'c1',
      startTime: '09:00',
      endTime: '10:00',
      isCompleted: true,
      orderIndex: 0,
      createdAt: '',
    };
    const hm2025 = buildYearlyHeatmapData([], 2025);
    assert.strictEqual(hm2025.length, 52);
    const hm2026 = buildYearlyHeatmapData([w53Task], 2026);
    assert.strictEqual(hm2026.length, 53);
    assert.strictEqual(hm2026[52].weekNumber, 53);
    assert.strictEqual(hm2026[52].total, 1);
    assert.strictEqual(hm2026[52].completed, 1);

    const comp = generateComparativeAnalytics([], [w53Task], 1, 2027);
    const w53Slot = comp.weekComparisons.find(w => w.weekNumber === 53 && w.year === 2026);
    assert.ok(w53Slot, 'WoW window for W1/2027 must include W53/2026');
    assert.strictEqual(w53Slot.completedTasks, 1);
  });
  await test('allocateNextFreeRowIndex finds lowest gap without colliding', () => {
    assert.strictEqual(allocateNextFreeRowIndex([{ rowIndex: 0 }, { rowIndex: 2 }]), 1);
    assert.strictEqual(allocateNextFreeRowIndex([{ rowIndex: 0 }, { rowIndex: 1 }]), 2);
    assert.strictEqual(allocateNextFreeRowIndex([]), 0);
  });
  await test('Compact header changes formula strip visibility', () => {
    const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    assert.ok(appSrc.includes('showFormulaStrip: !next'), 'toggleCompactHeader must sync showFormulaStrip');
  });


  console.log('\n[23] Stage 4 Tests (Yearly Pacing Velocity, +/- Stepper & Q1-Q4 Filter):');
  await test('computeYearlyPacing computes on-track threshold accurately', () => {
    const midYear = new Date(2026, 6, 1); // ~50% elapsed
    const cats: Category[] = [
      { id: 'c1', areaId: 'a1', name: 'Read', color: '#000', icon: '', selfAssessment: '', isChecked: false, goalType: 'numeric', targetValue: 10, currentValue: 5 },
      { id: 'c2', areaId: 'a1', name: 'Run', color: '#000', icon: '', selfAssessment: '', isChecked: true },
    ];
    const pacing = computeYearlyPacing(cats, [], 2026, midYear);
    assert.strictEqual(pacing.status, 'on-track');
    assert.strictEqual(pacing.goalPercent, 75);
    assert.strictEqual(pacing.completedGoals, 1);
    assert.strictEqual(pacing.totalGoals, 2);
  });
  await test('computeYearlyPacing classifies slight-delay and behind thresholds accurately', () => {
    const midYear = new Date(2026, 6, 2); // ~50% elapsed (183/365)
    const slightCats: Category[] = [
      { id: 'c1', areaId: 'a1', name: 'G1', color: '#000', icon: '', selfAssessment: '', isChecked: false, goalType: 'numeric', targetValue: 100, currentValue: 40 },
    ];
    const slight = computeYearlyPacing(slightCats, [], 2026, midYear);
    assert.strictEqual(slight.status, 'slight-delay');

    const behindCats: Category[] = [
      { id: 'c1', areaId: 'a1', name: 'G1', color: '#000', icon: '', selfAssessment: '', isChecked: false, goalType: 'numeric', targetValue: 100, currentValue: 10 },
    ];
    const behind = computeYearlyPacing(behindCats, [], 2026, midYear);
    assert.strictEqual(behind.status, 'behind');
  });
  await test('computeYearlyPacing clamps elapsed time for past (100%) and future (0%) years', () => {
    const today = new Date(2026, 6, 1);
    assert.strictEqual(computeYearlyPacing([], [], 2025, today).timePercent, 100);
    assert.strictEqual(computeYearlyPacing([], [], 2027, today).timePercent, 0);
  });
  await test('adjustNumericGoalCategory clamps >= 0 and auto-syncs isChecked at targetValue', () => {
    const base: Category = {
      id: 'num-1',
      areaId: 'a1',
      name: 'Sách',
      color: '#38bdf8',
      icon: 'Book',
      selfAssessment: '',
      isChecked: false,
      goalType: 'numeric',
      targetValue: 5,
      currentValue: 4,
      unit: 'cuốn',
    };
    const inc = adjustNumericGoalCategory(base, 1);
    assert.strictEqual(inc.currentValue, 5);
    assert.strictEqual(inc.isChecked, true);

    const dec = adjustNumericGoalCategory(inc, -1);
    assert.strictEqual(dec.currentValue, 4);
    assert.strictEqual(dec.isChecked, false);

    const zero = adjustNumericGoalCategory({ ...base, currentValue: 0 }, -3);
    assert.strictEqual(zero.currentValue, 0);
  });
  await test('filterCategoriesByQuarter filters Q1-Q4 cleanly and keeps all on "all"', () => {
    const cats: Category[] = [
      { id: 'q1', areaId: 'a1', name: 'Q1 Goal', color: '#000', icon: '', selfAssessment: '', isChecked: false, quarter: 'Q1' },
      { id: 'q3', areaId: 'a1', name: 'Q3 Goal', color: '#000', icon: '', selfAssessment: '', isChecked: false, quarter: 'Q3' },
      { id: 'all', areaId: 'a1', name: 'All Goal', color: '#000', icon: '', selfAssessment: '', isChecked: false, quarter: 'all' },
    ];
    assert.strictEqual(filterCategoriesByQuarter(cats, 'all').length, 3);
    assert.deepStrictEqual(filterCategoriesByQuarter(cats, 'Q1').map(c => c.id), ['q1']);
    assert.deepStrictEqual(filterCategoriesByQuarter(cats, 'Q3').map(c => c.id), ['q3']);
    assert.strictEqual(filterCategoriesByQuarter(cats, 'Q4').length, 0);
  });
  await test('buildYearlyHeatmapData dynamically emits 52 or 53 cells and WorkloadProgressPanel uses dynamic length', () => {
    assert.strictEqual(buildYearlyHeatmapData([], 2025).length, 52);
    assert.strictEqual(buildYearlyHeatmapData([], 2026).length, 53);
    const panelSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/yearly/WorkloadProgressPanel.tsx'), 'utf8');
    assert.ok(panelSrc.includes('heatmapCells.length'), 'WorkloadProgressPanel must display dynamic 52/53 week count');
  });

}
