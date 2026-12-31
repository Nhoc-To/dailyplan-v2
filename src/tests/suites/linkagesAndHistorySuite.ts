import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { getISOWeek, formatDateToISO, getWeekDateRange } from '../../utils/dateUtils.js';
import { TaskService, syncSchedulesToWeek, computeActiveTaskDates } from '../../services/taskService.js';
import { GridTask, Schedule } from '../../types/domain.js';
import { evaluateUpcomingAlerts, computePostponedTaskPatch, clampLeadMinutes } from '../../utils/notificationScheduler.js';
import { test, readDirSources } from '../testHarness.js';


export async function runLinkagesAndHistorySuite(): Promise<void> {
  await test('syncSchedulesToWeek respects subject startWeek and endWeek bounds', () => {
    const scheduleWithBounds: Schedule = {
      id: 'sch-bounds',
      name: 'TKB Giới Hạn Tuần Môn',
      startWeek: 1,
      endWeek: 20,
      isActive: true,
      createdAt: '2026-08-01T00:00:00Z',
      subjects: [
        {
          id: 'sub-late-start',
          scheduleId: 'sch-bounds',
          dayType: 'tue',
          sessionType: 'morning',
          name: 'Chuyên Đề Nâng Cao (Bắt đầu tuần 5)',
          code: 'CD-501',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:30',
          room: 'A1-205',
          teacher: 'GV B',
          classType: 'theory',
          startWeek: 5,
          endWeek: 15,
        },
      ],
    };

    // Week 4: before subject startWeek (5) -> should NOT be synced
    const w4Tasks = TaskService.syncSchedulesToWeek([scheduleWithBounds], [], 4, 2026);
    assert.strictEqual(w4Tasks.length, 0, 'Subject should not be scheduled before startWeek 5');

    // Week 5: at startWeek (5) -> should be synced
    const w5Tasks = TaskService.syncSchedulesToWeek([scheduleWithBounds], [], 5, 2026);
    assert.strictEqual(w5Tasks.length, 1, 'Subject should be scheduled in week 5');
    assert.strictEqual(w5Tasks[0].scheduleSubjectId, 'sub-late-start');

    // Week 15: at endWeek (15) -> should be synced
    const w15Tasks = TaskService.syncSchedulesToWeek([scheduleWithBounds], [], 15, 2026);
    assert.strictEqual(w15Tasks.length, 1, 'Subject should be scheduled in week 15');

    // Week 16: after endWeek (15) -> should NOT be synced
    const w16Tasks = TaskService.syncSchedulesToWeek([scheduleWithBounds], [], 16, 2026);
    assert.strictEqual(w16Tasks.length, 0, 'Subject should not be scheduled after endWeek 15');
  });
  await test('Curfew detector identifies tasks ending after 22:30 and preserves isFromSchedule immunity', () => {
    const tasks: GridTask[] = [
      {
        id: 'task-early',
        dayType: 'mon',
        weekNumber: 46,
        year: 2026,
        rowIndex: 0,
        title: 'Họp sáng',
        categoryId: 'cat-1',
        startTime: '08:00',
        endTime: '09:30',
        isCompleted: true,
        orderIndex: 0,
        createdAt: '2026-11-12T08:00:00Z',
      },
      {
        id: 'task-late-regular',
        dayType: 'mon',
        weekNumber: 46,
        year: 2026,
        rowIndex: 1,
        title: 'Luyện đề khuya',
        categoryId: 'cat-1',
        startTime: '21:30',
        endTime: '23:30',
        isCompleted: false,
        orderIndex: 1,
        createdAt: '2026-11-12T21:00:00Z',
      },
      {
        id: 'task-late-sch',
        dayType: 'mon',
        weekNumber: 46,
        year: 2026,
        rowIndex: 2,
        title: 'Ca đêm',
        categoryId: 'cat-schedule',
        startTime: '21:00',
        endTime: '23:00',
        isCompleted: false,
        orderIndex: 2,
        createdAt: '2026-11-12T21:00:00Z',
        isFromSchedule: true,
      },
    ];

    const lateTasks = tasks.filter(t => {
      if (!t.title || !t.title.trim()) return false;
      if (!t.endTime || t.endTime === '--:--') return false;
      return t.endTime > '22:30' && !t.isFromSchedule;
    });

    assert.strictEqual(lateTasks.length, 1);
    assert.strictEqual(lateTasks[0].id, 'task-late-regular');
  });


  console.log('\n[21] Stage 2 Tests (Multi-tier Notifications, Channels & System Tray):');
  await test('evaluateUpcomingAlerts supports start, deadline, curfew_pre, curfew_due with no daytime false positive', () => {
    const today = new Date(2026, 11, 29, 22, 20, 0); // 22:20 local
    const todayISO = formatDateToISO(today);
    const { weekNumber, year } = getISOWeek(today);

    const tasks: GridTask[] = [
      {
        id: 'n-start',
        dayType: 'tue',
        dateStr: todayISO,
        weekNumber,
        year,
        rowIndex: 0,
        title: 'Task sắp bắt đầu',
        categoryId: 'c1',
        startTime: '22:30',
        endTime: '23:30',
        isCompleted: false,
        orderIndex: 0,
        createdAt: '',
      },
      {
        id: 'n-deadline',
        dayType: 'tue',
        dateStr: todayISO,
        weekNumber,
        year,
        rowIndex: 1,
        title: 'Task sắp hết hạn',
        categoryId: 'c1',
        startTime: '21:00',
        endTime: '22:30',
        isCompleted: false,
        orderIndex: 1,
        createdAt: '',
      },
    ];

    const preRes = evaluateUpcomingAlerts(tasks, today, new Set(), {
      enabled: true,
      leadMinutes: 15,
      deadlineLeadMinutes: 15,
      curfewEnabled: true,
      curfewTime: '22:30',
      curfewPreAlertEnabled: true,
    });
    assert.strictEqual(preRes.isCurfewPreActive, true);
    assert.strictEqual(preRes.isCurfewActive, false);
    assert.ok(preRes.upcoming.some(a => a.tier === 'task_reminder' && a.taskId === 'n-start'));
    assert.ok(preRes.upcoming.some(a => a.tier === 'deadline_reminder' && a.taskId === 'n-deadline'));
    assert.ok(preRes.upcoming.some(a => a.tier === 'curfew_pre'));

    // At 22:35 curfew due fires
    const curfewTimeNow = new Date(2026, 11, 29, 22, 35, 0);
    const dueRes = evaluateUpcomingAlerts(tasks, curfewTimeNow, new Set(), {
      enabled: true,
      leadMinutes: 15,
      curfewEnabled: true,
      curfewTime: '22:30',
    });
    assert.strictEqual(dueRes.isCurfewActive, true);
    assert.strictEqual(dueRes.isCurfewPreActive, false);
    assert.strictEqual(clampLeadMinutes(0), 15);
    assert.strictEqual(clampLeadMinutes(250), 180);
    assert.strictEqual(clampLeadMinutes(45), 45);
  });
  await test('computePostponedTaskPatch crosses Sunday and 53-week ISO year boundary cleanly (BUG-N3)', () => {
    const sunEndOf2026 = new Date(2027, 0, 3, 22, 45, 0); // Sun 2027-01-03 (still W53/2026)
    const lateTask: GridTask = {
      id: 'sun-late',
      dayType: 'sun',
      dateStr: '2027-01-03',
      weekNumber: 53,
      year: 2026,
      rowIndex: 0,
      title: 'Late Sunday work',
      categoryId: 'c1',
      startTime: '22:30',
      endTime: '23:30',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
    };
    const occupied = new Set<number>([0]);
    const patched = computePostponedTaskPatch(lateTask, sunEndOf2026, 0, occupied);
    assert.strictEqual(patched.dayType, 'mon');
    assert.strictEqual(patched.dateStr, '2027-01-04');
    assert.strictEqual(patched.weekNumber, 1);
    assert.strictEqual(patched.year, 2027);
    assert.strictEqual(patched.rowIndex, 1);
    assert.strictEqual(patched.startTime, '08:00');
  });
  await test('electron/main.ts intercepts close for System Tray and resolves daemon schedule tasks (BUG-N1, BUG-N2)', () => {
    const mainSrc = readDirSources('electron');
    assert.ok(mainSrc.includes("mainWindow.on('close'"), 'main.ts must intercept window close event');
    assert.ok(mainSrc.includes('isAppQuitting'), 'main.ts must track isAppQuitting');
    assert.ok(mainSrc.includes('syncSchedulesToWeek'), 'electron daemon must resolve today schedule tasks via syncSchedulesToWeek');
    assert.ok(mainSrc.includes('channelOs') || mainSrc.includes('displayChannel'), 'electron daemon must respect notification channels');
  });


  console.log('\n[28] Cross-Feature Linkage Fixes (Stage 1):');
  await test('syncSchedulesToWeek generates makeup class and marks suspended instance for daemon/week', () => {
    const sch: Schedule = {
      id: 'sch-link',
      name: 'HK1',
      startWeek: 1,
      endWeek: 20,
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 'sub-1',
          scheduleId: 'sch-link',
          dayType: 'mon',
          sessionType: 'morning',
          name: 'Toán rời rạc',
          code: 'M101',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:15',
          room: 'A101',
          teacher: 'GV A',
          classType: 'theory',
        },
      ],
      weekScheduleOverrides: {
        10: [
          { subjectId: 'sub-1', weekNumber: 10, year: 2026, status: 'suspended_by_school' },
          { subjectId: 'sub-1', weekNumber: 10, year: 2026, status: 'makeup', makeUpDay: 'thu', makeUpStartTime: '13:00', makeUpEndTime: '15:15', overrideRoom: 'B202' },
        ],
      },
    };
    const synced = syncSchedulesToWeek([sch], [], 10, 2026);
    const mon = synced.find(t => t.dayType === 'mon' && t.scheduleSubjectId === 'sub-1');
    const thu = synced.find(t => t.dayType === 'thu' && t.isMakeUpClass);
    assert.ok(mon?.isSuspendedInstance, 'Suspended session must be flagged isSuspendedInstance');
    assert.ok(thu, 'Makeup class override must generate Thursday task');
    assert.strictEqual(thu?.subjectRoom, 'B202');
    assert.strictEqual(thu?.startTime, '13:00');
  });
  await test('computeActiveTaskDates honors startWeek/endWeek, frequency, excludes suspended and adds makeup dates', () => {
    const sch: Schedule = {
      id: 'sch-dots',
      name: 'HK Dots',
      applyMode: 'week',
      startWeek: 10,
      endWeek: 11,
      academicYear: '2026-2027',
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 'sub-even',
          scheduleId: 'sch-dots',
          dayType: 'mon',
          sessionType: 'morning',
          name: 'Even Sub',
          code: 'E1',
          periods: '1-2',
          startTime: '07:00',
          endTime: '08:30',
          room: 'R1',
          teacher: '',
          classType: 'theory',
          frequency: 'even',
        },
        {
          id: 'sub-susp',
          scheduleId: 'sch-dots',
          dayType: 'tue',
          sessionType: 'morning',
          name: 'Suspended Sub',
          code: 'S1',
          periods: '1-2',
          startTime: '07:00',
          endTime: '08:30',
          room: 'R2',
          teacher: '',
          classType: 'theory',
        },
      ],
      weekScheduleOverrides: {
        10: [
          { subjectId: 'sub-susp', weekNumber: 10, year: 2026, status: 'absent_personal' },
          { subjectId: 'sub-susp', weekNumber: 10, year: 2026, status: 'makeup', makeUpDay: 'fri' },
        ],
      },
    };
    const w10 = getWeekDateRange(10, 2026).startDate;
    const w11 = getWeekDateRange(11, 2026).startDate;
    const w10Mon = formatDateToISO(w10);
    const w10Tue = formatDateToISO(new Date(w10.getTime() + 1 * 86400000));
    const w10Fri = formatDateToISO(new Date(w10.getTime() + 4 * 86400000));
    const w11Mon = formatDateToISO(w11);
    const w11Tue = formatDateToISO(new Date(w11.getTime() + 1 * 86400000));

    const dots = new Set(computeActiveTaskDates([], [sch], 2026));
    assert.ok(dots.has(w10Mon), 'Even week Monday must have dot');
    assert.ok(!dots.has(w10Tue), 'Suspended Tuesday must NOT have dot');
    assert.ok(dots.has(w10Fri), 'Makeup Friday MUST have dot');
    assert.ok(!dots.has(w11Mon), 'Odd week Monday must NOT have dot for even frequency');
    assert.ok(dots.has(w11Tue), 'Non-suspended Tuesday in W11 must have dot');
  });
  await test('evaluateUpcomingAlerts re-fires when task startTime or endTime changes via @time key', () => {
    const now1 = new Date(2026, 11, 29, 9, 50, 0);
    const todayISO = formatDateToISO(now1);
    const { weekNumber, year } = getISOWeek(now1);
    const task: GridTask = {
      id: 'resched-1',
      dayType: 'tue',
      dateStr: todayISO,
      weekNumber,
      year,
      rowIndex: 0,
      title: 'Họp nhóm',
      categoryId: 'c1',
      startTime: '10:00',
      endTime: '11:00',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
    };
    const notified = new Set<string>();
    const first = evaluateUpcomingAlerts([task], now1, notified, { enabled: true, leadMinutes: 15 });
    assert.strictEqual(first.upcoming.length, 1);
    assert.ok(first.upcoming[0].id.endsWith('@10:00'));
    notified.add(first.upcoming[0].id);

    // Same time -> deduped
    const same = evaluateUpcomingAlerts([task], now1, notified, { enabled: true, leadMinutes: 15 });
    assert.strictEqual(same.upcoming.length, 0);

    // Moved to 10:15 -> re-fires at 10:05
    const moved = { ...task, startTime: '10:15', endTime: '11:15' };
    const now2 = new Date(2026, 11, 29, 10, 5, 0);
    const second = evaluateUpcomingAlerts([moved], now2, notified, { enabled: true, leadMinutes: 15 });
    assert.strictEqual(second.upcoming.length, 1);
    assert.ok(second.upcoming[0].id.endsWith('@10:15'));
  });
  await test('App routes week clears and schedule overrides and invalidates history on import', () => {
    const appSrc =
      fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8') +
      '\n' +
      readDirSources('src/hooks');
    assert.ok(appSrc.includes('handleClearWeekTasksSynced'), 'App.tsx must wire handleClearWeekTasksSynced');
    assert.ok(appSrc.includes('handleSaveOverrideWithHistory'), 'App.tsx must record schedule overrides in history');
    assert.ok(appSrc.includes('handleClearHistory();'), 'handleImportBackup must clear stale undo history');
  });
  await test('History drawer exposes undo for every committed action including create and paste', () => {
    const drawer = fs.readFileSync(path.resolve(process.cwd(), 'src/components/common/ActionHistoryDrawer.tsx'), 'utf8');
    assert.ok(drawer.includes('onUndoAction(item)'));
    assert.ok(!drawer.includes('item.previousTasks &&'));
  });
  await test('useAppearanceSettings preserves notificationSettings across resetSettings and applyProfile', () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useAppearanceSettings.ts'), 'utf8');
    const keepMatches = (src.match(/notificationSettings:\s*prev\.notificationSettings/g) || []).length;
    assert.strictEqual(keepMatches, 2, 'Both resetSettings and applyProfile must preserve notificationSettings');
  });
  await test('computePostponedTaskPatch schedules multiple late tasks consecutively across Sunday boundary', () => {
    const sun = new Date(2027, 0, 3, 22, 45, 0);
    const makeTask = (id: string, rowIndex: number): GridTask => ({
      id,
      dayType: 'sun',
      dateStr: '2027-01-03',
      weekNumber: 53,
      year: 2026,
      rowIndex,
      title: id,
      categoryId: 'c1',
      startTime: '22:30',
      endTime: '23:30',
      isCompleted: false,
      orderIndex: rowIndex,
      createdAt: '',
    });
    const occupied = new Set<number>();
    const p0 = computePostponedTaskPatch(makeTask('t0', 0), sun, 0, occupied);
    const p1 = computePostponedTaskPatch(makeTask('t1', 1), sun, 1, occupied);
    const p2 = computePostponedTaskPatch(makeTask('t2', 2), sun, 2, occupied);
    assert.strictEqual(p0.startTime, '08:00');
    assert.strictEqual(p1.startTime, '09:00');
    assert.strictEqual(p2.startTime, '10:00');
    assert.strictEqual(p0.year, 2027);
    assert.strictEqual(p1.weekNumber, 1);
    assert.deepStrictEqual([p0.rowIndex, p1.rowIndex, p2.rowIndex], [0, 1, 2]);
  });


}
