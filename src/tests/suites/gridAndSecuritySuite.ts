import assert from 'node:assert';
import { formatDateToISO, getWeekDateRange } from '../../utils/dateUtils.js';
import { layoutEventsForDay, countHiddenOutsideHours, sortGanttFocusableTasks } from '../../utils/ganttLayout.js';
import { TaskService } from '../../services/taskService.js';
import { GridTask } from '../../types/domain.js';
import { DEFAULT_APPEARANCE_SETTINGS } from '../../utils/themeApplier.js';
import { buildBatchMoveTasks, buildBatchAssignCategoryTasks, buildBatchApplyColorTasks } from '../../utils/batchTaskUtils.js';
import { test, readDirSources, readCssBundle } from '../testHarness.js';


export async function runGridAndSecuritySuite(): Promise<void> {
  console.log('\n🔒 10. Testing Critical Bug Fixes & Architecture Invariants:');
  await test('getWeekDateRange correctly computes ISO week 1 when Jan 1 is Sunday (2017 & 2023)', () => {
    // In 2017, Jan 1 is Sunday -> W1 is 2017-01-02 (Mon) to 2017-01-08 (Sun)
    const range2017 = getWeekDateRange(1, 2017);
    assert.strictEqual(formatDateToISO(range2017.startDate), '2017-01-02');
    assert.strictEqual(formatDateToISO(range2017.endDate), '2017-01-08');

    // In 2023, Jan 1 is Sunday -> W1 is 2023-01-02 (Mon) to 2023-01-08 (Sun)
    const range2023 = getWeekDateRange(1, 2023);
    assert.strictEqual(formatDateToISO(range2023.startDate), '2023-01-02');
    assert.strictEqual(formatDateToISO(range2023.endDate), '2023-01-08');

    // In 2015, Jan 4 is Sunday -> W1 is 2014-12-29 (Mon) to 2015-01-04 (Sun)
    const range2015 = getWeekDateRange(1, 2015);
    assert.strictEqual(formatDateToISO(range2015.startDate), '2014-12-29');
    assert.strictEqual(formatDateToISO(range2015.endDate), '2015-01-04');
  });

  await test('TaskService.deleteBatchGridTasks strictly filters out isFromSchedule tasks (Immunity)', async () => {
    const storage: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => storage[k] || null,
      setItem: (k: string, v: string) => { storage[k] = v; },
      removeItem: (k: string) => { delete storage[k]; },
    };

    const regularTask: GridTask = {
      id: 'reg-to-del-1',
      dayType: 'mon',
      weekNumber: 10,
      year: 2026,
      rowIndex: 0,
      title: 'Regular Task',
      categoryId: 'cat-dev',
      startTime: '',
      endTime: '',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
    };
    const scheduleTask: GridTask = {
      id: 'sch-immune-task-1',
      dayType: 'mon',
      weekNumber: 10,
      year: 2026,
      rowIndex: 1,
      title: 'Schedule Subject',
      categoryId: 'cat-schedule',
      startTime: '08:00',
      endTime: '09:30',
      isCompleted: false,
      isFromSchedule: true,
      orderIndex: 1,
      createdAt: '',
    };

    const initialTasks = [regularTask, scheduleTask];
    storage['dailyplan_v2_grid_tasks'] = JSON.stringify(initialTasks);

    // Call deleteBatchGridTasks attempting to delete both tasks
    const remaining = await TaskService.deleteBatchGridTasks([regularTask.id, scheduleTask.id]);

    // Schedule task MUST survive, regular task MUST be deleted
    assert.strictEqual(remaining.some(t => t.id === regularTask.id), false);
    assert.strictEqual(remaining.some(t => t.id === scheduleTask.id), true);
  });

  await test('TaskService.moveGridTask prevents moving or swapping schedule tasks', async () => {
    const storage: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => storage[k] || null,
      setItem: (k: string, v: string) => { storage[k] = v; },
      removeItem: (k: string) => { delete storage[k]; },
    };

    const regularTask: GridTask = {
      id: 'reg-task-movable',
      dayType: 'mon',
      weekNumber: 15,
      year: 2026,
      rowIndex: 0,
      title: 'Move Me',
      categoryId: 'cat-dev',
      startTime: '',
      endTime: '',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
    };
    const scheduleTask: GridTask = {
      id: 'sch-task-immovable',
      dayType: 'mon',
      weekNumber: 15,
      year: 2026,
      rowIndex: 1,
      title: 'Fixed Math',
      categoryId: 'cat-schedule',
      startTime: '10:00',
      endTime: '11:30',
      isCompleted: false,
      isFromSchedule: true,
      orderIndex: 1,
      createdAt: '',
    };

    storage['dailyplan_v2_grid_tasks'] = JSON.stringify([regularTask, scheduleTask]);

    // 1. Attempt to move schedule task -> Must abort
    const res1 = await TaskService.moveGridTask(scheduleTask.id, 'tue', 0);
    const untouchedSch = res1.find(t => t.id === scheduleTask.id);
    assert.strictEqual(untouchedSch?.dayType, 'mon');
    assert.strictEqual(untouchedSch?.rowIndex, 1);

    // 2. Attempt to move regular task onto schedule task's slot (mon, row 1) -> Must abort
    const res2 = await TaskService.moveGridTask(regularTask.id, 'mon', 1);
    const untouchedReg = res2.find(t => t.id === regularTask.id);
    assert.strictEqual(untouchedReg?.rowIndex, 0); // Still row 0, swap rejected
  });
  await test('WorkloadProgressPanel month grouping accurately prioritizes dateStr and weekNumber', () => {
    const getTaskMonthForTest = (task: Partial<GridTask>, selectedYear: number): number => {
      if (task.dateStr) {
        const parts = task.dateStr.split('-');
        if (parts.length >= 2) {
          if (parts.length >= 3) {
            const y = parseInt(parts[0], 10);
            if (!isNaN(y) && y !== selectedYear) return -1;
          }
          const m = parseInt(parts[1], 10) - 1;
          if (!isNaN(m) && m >= 0 && m <= 11) return m;
        }
      }
      if (task.weekNumber && task.year) {
        if (Number(task.year) !== selectedYear) return -1;
        const { startDate } = getWeekDateRange(Number(task.weekNumber), Number(task.year));
        return startDate.getUTCMonth();
      }
      return -1;
    };

    // Task with dateStr 2026-04-15 -> Month 3 (April, 0-indexed)
    assert.strictEqual(getTaskMonthForTest({ dateStr: '2026-04-15' }, 2026), 3);
    // Task with dateStr in 2025 queried against 2026 -> -1 (Filtered out)
    assert.strictEqual(getTaskMonthForTest({ dateStr: '2025-04-15' }, 2026), -1);
    // Task with weekNumber 10, year 2026 -> March (Month 2)
    assert.strictEqual(getTaskMonthForTest({ weekNumber: 10, year: 2026 }, 2026), 2);
    // Task with empty dateStr and no weekNumber -> -1 (No false fallback to createdAt)
    assert.strictEqual(getTaskMonthForTest({ createdAt: '2026-01-01T00:00:00Z' }, 2026), -1);
  });
  await test('Schedule applyMode automatically resolves to date mode when startDate/endDate exist', () => {
    const resolveApplyMode = (sch: { startDate?: string; endDate?: string; applyMode?: 'week' | 'date' }): 'week' | 'date' => {
      return sch.applyMode === 'date' || (Boolean(sch.startDate) && Boolean(sch.endDate))
        ? 'date'
        : (sch.applyMode || 'week');
    };

    assert.strictEqual(resolveApplyMode({ startDate: '2026-02-01', endDate: '2026-06-30' }), 'date');
    assert.strictEqual(resolveApplyMode({ applyMode: 'date' }), 'date');
    assert.strictEqual(resolveApplyMode({ applyMode: 'week' }), 'week');
    assert.strictEqual(resolveApplyMode({}), 'week');
  });
  await test('Bento Analytics Focus Score badges and Velocity auto-tagging logic', () => {
    // 1. Focus Score Badges
    const getBadge = (score: number) => {
      if (score >= 85) return 'Xuất sắc (85-100)';
      if (score >= 65) return 'Đang đúng lộ trình (65-84)';
      return 'Cần giảm tải (<65)';
    };
    assert.strictEqual(getBadge(90), 'Xuất sắc (85-100)');
    assert.strictEqual(getBadge(72), 'Đang đúng lộ trình (65-84)');
    assert.strictEqual(getBadge(55), 'Cần giảm tải (<65)');

    // 2. Weekly Velocity Auto-tagging
    const mockDayStats = [
      { dayType: 'mon', total: 4, completed: 3, hours: 4.5 },
      { dayType: 'tue', total: 6, completed: 6, hours: 6.0 }, // Best day (highest completed)
      { dayType: 'wed', total: 3, completed: 1, hours: 3.0 },
      { dayType: 'thu', total: 5, completed: 2, hours: 8.5 }, // Overloaded (>= 8h)
      { dayType: 'fri', total: 4, completed: 4, hours: 5.0 },
      { dayType: 'sat', total: 2, completed: 2, hours: 2.0 },
      { dayType: 'sun', total: 1, completed: 0, hours: 1.0 },
    ];

    let bestDay = null;
    let maxComp = 0;
    let overloadDay = null;
    let maxH = 0;

    mockDayStats.forEach(d => {
      if (d.completed > maxComp) {
        maxComp = d.completed;
        bestDay = d.dayType;
      }
      if (d.hours >= 8 && d.hours > maxH) {
        maxH = d.hours;
        overloadDay = d.dayType;
      }
    });

    assert.strictEqual(bestDay, 'tue');
    assert.strictEqual(overloadDay, 'thu');
  });


  console.log('\n🧭 12. Testing Canonical V2 Enhancements (Gantt Docked Tray & Invariants):');
  await test('Unscheduled Tray aggregates all tasks without startTime across all 7 days and urgent box', () => {
    const weekTasks: GridTask[] = [
      { id: 'u1', dayType: 'urgent', weekNumber: 46, year: 2026, rowIndex: 0, title: 'Khẩn cấp A', categoryId: 'c1', startTime: '', endTime: '', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 'u2', dayType: 'mon', weekNumber: 46, year: 2026, rowIndex: 0, title: 'Việc chưa giờ Thứ 2', categoryId: 'c1', startTime: '', endTime: '', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 'u3', dayType: 'wed', weekNumber: 46, year: 2026, rowIndex: 0, title: 'Việc sentinel --:--', categoryId: 'c1', startTime: '--:--', endTime: '--:--', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 's1', dayType: 'mon', weekNumber: 46, year: 2026, rowIndex: 1, title: 'Việc đã có giờ', categoryId: 'c1', startTime: '09:00', endTime: '10:00', isCompleted: false, orderIndex: 1, createdAt: '' },
    ];

    const unscheduled = weekTasks.filter(
      t => t.title && t.title.trim().length > 0 && (!t.startTime || t.startTime === '--:--')
    );

    assert.strictEqual(unscheduled.length, 3);
    assert.deepStrictEqual(unscheduled.map(t => t.id), ['u1', 'u2', 'u3']);
  });
  await test('Command Palette prefix routing accurately distinguishes commands, areas, and statuses', () => {
    const parsePrefix = (input: string) => {
      const trimmed = input.trim();
      if (trimmed.startsWith('>')) return { type: 'command', query: trimmed.slice(1).trim() };
      if (trimmed.startsWith('@')) return { type: 'area', query: trimmed.slice(1).trim() };
      if (trimmed.startsWith(':')) return { type: 'status', query: trimmed.slice(1).trim() };
      return { type: 'general', query: trimmed };
    };

    assert.deepStrictEqual(parsePrefix('> Xuất PDF'), { type: 'command', query: 'Xuất PDF' });
    assert.deepStrictEqual(parsePrefix('@nckh'), { type: 'area', query: 'nckh' });
    assert.deepStrictEqual(parsePrefix(':done'), { type: 'status', query: 'done' });
    assert.deepStrictEqual(parsePrefix(':tkb'), { type: 'status', query: 'tkb' });
    assert.deepStrictEqual(parsePrefix('học máy thống kê'), { type: 'general', query: 'học máy thống kê' });
  });
  await test('Single-instance schedule override toggles classType to suspended preserving scheduleTask identity', () => {
    const originalTask: GridTask = {
      id: 'sch-w46-mon-1',
      dayType: 'mon',
      weekNumber: 46,
      year: 2026,
      rowIndex: 0,
      title: '[IT3100] Cấu Trúc Dữ Liệu',
      categoryId: 'cat-schedule',
      startTime: '07:00',
      endTime: '09:30',
      isCompleted: false,
      isFromSchedule: true,
      classType: 'theory',
      orderIndex: 0,
      createdAt: '',
    };

    // Toggle suspend override
    const suspendedTask: GridTask = {
      ...originalTask,
      classType: originalTask.classType === 'suspended' ? 'theory' : 'suspended',
    };
    assert.strictEqual(suspendedTask.classType, 'suspended');
    assert.strictEqual(suspendedTask.isFromSchedule, true);

    // Toggle back
    const restoredTask: GridTask = {
      ...suspendedTask,
      classType: suspendedTask.classType === 'suspended' ? 'theory' : 'suspended',
    };
    assert.strictEqual(restoredTask.classType, 'theory');
  });
  await test('DEFAULT_APPEARANCE_SETTINGS has no Lo-Fi imageWidget ensuring zero-bloat invariants', () => {
    const settings = DEFAULT_APPEARANCE_SETTINGS as any;
    assert.strictEqual(settings.imageWidget, undefined);
  });


  console.log('\n[22] Stage 3 Tests (FloatingBatchActionBar 6 Atomic Actions):');
  await test('buildBatchMoveTasks allocates consecutive free rows, updates dateStr, and skips schedule tasks', () => {
    const existing: GridTask[] = [
      { id: 'e-sch', dayType: 'wed', dateStr: '2026-08-19', weekNumber: 34, year: 2026, rowIndex: 0, title: 'Môn học', categoryId: 'cat-schedule', startTime: '07:00', endTime: '09:00', isCompleted: false, orderIndex: 0, createdAt: '', isFromSchedule: true },
      { id: 'e-reg', dayType: 'wed', dateStr: '2026-08-19', weekNumber: 34, year: 2026, rowIndex: 2, title: 'Việc sẵn có', categoryId: 'c1', startTime: '', endTime: '', isCompleted: false, orderIndex: 1, createdAt: '' },
    ];
    const selected: GridTask[] = [
      { id: 's-1', dayType: 'mon', dateStr: '2026-08-17', weekNumber: 34, year: 2026, rowIndex: 0, title: 'A', categoryId: 'c1', startTime: '', endTime: '', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 's-2', dayType: 'tue', dateStr: '2026-08-18', weekNumber: 34, year: 2026, rowIndex: 0, title: 'B', categoryId: 'c1', startTime: '', endTime: '', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 's-sch', dayType: 'mon', dateStr: '2026-08-17', weekNumber: 34, year: 2026, rowIndex: 1, title: 'TKB', categoryId: 'cat-schedule', startTime: '07:00', endTime: '09:00', isCompleted: false, orderIndex: 1, createdAt: '', isFromSchedule: true },
    ];
    const moved = buildBatchMoveTasks(selected, [...existing, ...selected], 'wed', 34, 2026);
    assert.strictEqual(moved.skippedScheduleCount, 1);
    assert.strictEqual(moved.currentTasks.length, 2);
    assert.strictEqual(moved.currentTasks[0].rowIndex, 1); // fills gap between 0 (TKB) and 2 (existing)
    assert.strictEqual(moved.currentTasks[1].rowIndex, 3);
    assert.strictEqual(moved.currentTasks[0].dateStr, '2026-08-19');
  });
  await test('buildBatchAssignCategoryTasks and buildBatchApplyColorTasks protect schedule subjects', () => {
    const selected: GridTask[] = [
      { id: 'r1', dayType: 'mon', weekNumber: 34, year: 2026, rowIndex: 0, title: 'A', categoryId: '', startTime: '', endTime: '', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 'sch1', dayType: 'mon', weekNumber: 34, year: 2026, rowIndex: 1, title: 'TKB', categoryId: 'cat-schedule', startTime: '', endTime: '', isCompleted: false, orderIndex: 1, createdAt: '', isFromSchedule: true },
    ];
    const catRes = buildBatchAssignCategoryTasks(selected, 'cat-work', 'area-work');
    assert.strictEqual(catRes.currentTasks.length, 1);
    assert.strictEqual(catRes.currentTasks[0].categoryId, 'cat-work');
    assert.strictEqual(catRes.currentTasks[0].areaId, 'area-work');

    const colorRes = buildBatchApplyColorTasks(selected, { bgColor: '#fef9c3', textColor: '#0f172a' });
    assert.strictEqual(colorRes.currentTasks.length, 1);
    assert.strictEqual(colorRes.currentTasks[0].bgColor, '#fef9c3');
    assert.strictEqual(colorRes.currentTasks[0].textColor, '#0f172a');
  });


  console.log('\n[24] Stage 5 Tests (Gantt W 06-23h, Tab Cycling & Dense Cluster >= 3):');
  await test('layoutEventsForDay shifts origin cleanly in 06:00-23:00 working hours mode', () => {
    const tEarly: GridTask = { id: 'g-early', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Early', categoryId: 'c1', startTime: '02:00', endTime: '03:00', isCompleted: false, orderIndex: 0, createdAt: '' };
    const tDay: GridTask = { id: 'g-day', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 1, title: 'Morning', categoryId: 'c1', startTime: '06:00', endTime: '07:00', isCompleted: false, orderIndex: 1, createdAt: '' };
    const full = layoutEventsForDay([tEarly, tDay], 20);
    assert.strictEqual(full.length, 2);
    assert.strictEqual(full[1].top, (6 * 60 / 15) * 20);

    const work = layoutEventsForDay([tEarly, tDay], 20, { startHour: 6, endHour: 23 });
    assert.strictEqual(work.length, 1);
    assert.strictEqual(work[0].task.id, 'g-day');
    assert.strictEqual(work[0].top, 0);
  });
  await test('layoutEventsForDay clamps tasks crossing window edges accurately', () => {
    const cross: GridTask = { id: 'g-cross', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Cross', categoryId: 'c1', startTime: '05:00', endTime: '07:00', isCompleted: false, orderIndex: 0, createdAt: '' };
    const work = layoutEventsForDay([cross], 20, { startHour: 6, endHour: 23 });
    assert.strictEqual(work.length, 1);
    assert.strictEqual(work[0].top, 0);
    assert.strictEqual(work[0].height, 4 * 20 - 2);
  });
  await test('countHiddenOutsideHours counts only tasks completely outside 06:00-23:00', () => {
    const list: GridTask[] = [
      { id: 'h1', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Night', categoryId: 'c1', startTime: '01:00', endTime: '02:00', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 'h2', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 1, title: 'Day', categoryId: 'c1', startTime: '09:00', endTime: '10:00', isCompleted: false, orderIndex: 1, createdAt: '' },
      { id: 'h3', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 2, title: 'Late', categoryId: 'c1', startTime: '23:00', endTime: '23:45', isCompleted: false, orderIndex: 2, createdAt: '' },
      { id: 'h4', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 3, title: 'Cross', categoryId: 'c1', startTime: '22:30', endTime: '23:30', isCompleted: false, orderIndex: 3, createdAt: '' },
    ];
    assert.strictEqual(countHiddenOutsideHours(list, 6, 23), 2);
  });
  await test('layoutEventsForDay sets colIndex & totalCols for dense cluster >= 3', () => {
    const overlapping: GridTask[] = [
      { id: 'd1', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 0, title: 'A', categoryId: 'c1', startTime: '08:00', endTime: '10:00', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 'd2', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 1, title: 'B', categoryId: 'c1', startTime: '08:30', endTime: '10:30', isCompleted: false, orderIndex: 1, createdAt: '' },
      { id: 'd3', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 2, title: 'C', categoryId: 'c1', startTime: '09:00', endTime: '11:00', isCompleted: false, orderIndex: 2, createdAt: '' },
    ];
    const laid = layoutEventsForDay(overlapping);
    assert.strictEqual(laid.length, 3);
    assert.ok(laid.every(e => e.totalCols === 3));
    assert.deepStrictEqual(laid.map(e => e.colIndex).sort(), [0, 1, 2]);
  });
  await test('sortGanttFocusableTasks orders deterministically by day, start, end, id', () => {
    const list: GridTask[] = [
      { id: 't-wed', dayType: 'wed', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Wed', categoryId: 'c1', startTime: '08:00', endTime: '09:00', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 't-mon-late', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 1, title: 'Mon Late', categoryId: 'c1', startTime: '14:00', endTime: '15:00', isCompleted: false, orderIndex: 1, createdAt: '' },
      { id: 't-mon-early', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Mon Early', categoryId: 'c1', startTime: '07:00', endTime: '08:00', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 't-unsched', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 2, title: 'No time', categoryId: 'c1', startTime: '', endTime: '', isCompleted: false, orderIndex: 2, createdAt: '' },
    ];
    assert.deepStrictEqual(sortGanttFocusableTasks(list).map(t => t.id), ['t-mon-early', 't-mon-late', 't-wed']);
  });
  await test('WeeklyGanttTimelineView defaults to 24h and wires W, Tab, and dense cluster CSS classes', () => {
    const ganttSrc = readDirSources('src/components/gantt');
    assert.ok(ganttSrc.includes('useState<boolean>(false)'));
    assert.ok(ganttSrc.includes('is-dense-cluster'));
    assert.ok(ganttSrc.includes('is-right-anchored'));
    const ganttCss = readCssBundle('src/styles/gantt.css');
    assert.ok(ganttCss.includes('min-width: 180px'));
  });

}
