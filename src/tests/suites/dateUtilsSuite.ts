import assert from 'node:assert';
import { firstTeachingWeek, semesterWeeks, teachingWeekDates, formatScheduleRange, getMonthCalendarGrid, shiftCalendarDate, calculateStats, getISOWeek, getISOWeeksInYear, formatDateToISO, getWeekInfoByOffset, getWeekDateRange, getDateStrForTask, getTodayDayType } from '../../utils/dateUtils.js';
import { normalizeUrl } from '../../utils/urlUtils.js';
import { calculateSubjectEndTime, parsePeriodCount } from '../../utils/scheduleUtils.js';
import { TaskService } from '../../services/taskService.js';
import { GridTask, Schedule } from '../../types/domain.js';
import { test } from '../testHarness.js';


export async function runDateUtilsSuite(): Promise<void> {
  console.log('📦 1. Testing Date & Stats Utilities:');
  await test('T04 ISO weeks display the calendar year at each boundary', () => {
    assert.equal(getWeekInfoByOffset(new Date(2026, 11, 31)).formattedRange, '28/12/2026 - 03/01/2027');
    assert.equal(getWeekInfoByOffset(new Date(2025, 0, 1)).formattedRange, '30/12/2024 - 05/01/2025');
    assert.equal(getWeekInfoByOffset(new Date(2027, 0, 4)).formattedRange, '04/01 - 10/01/2027');
    assert.equal(getISOWeeksInYear(2026), 53);
    assert.equal(getISOWeeksInYear(2027), 52);
  });

  await test('Timetable ranges match semester, shared and ISO weeks, including partial dates', () => {
    const weeks = { startWeek: 1, endWeek: 53 };
    assert.equal(formatScheduleRange(weeks, 2026), 'Tuần 1 · 29/12/2025 – Tuần 53 · 03/01/2027');
    assert.equal(formatScheduleRange(weeks, 2027), 'Tuần 1 · 04/01/2027 – Tuần 52 · 02/01/2028');
    assert.equal(formatScheduleRange(weeks, 2027, '2027-01-06'), 'Tuần 1 · 04/01/2027 – Tuần 53 · 09/01/2028');
    const term = { startWeek: 2, endWeek: 3, startDate: '2026-12-23' };
    assert.equal(formatScheduleRange(term, 2027, '2027-01-06'), 'Tuần 2 · 28/12/2026 – Tuần 3 · 10/01/2027');
    assert.equal(formatScheduleRange({ ...term, endDate: '2027-01-07', applyMode: 'date' }),
      'Tuần 1 · 23/12/2026 – Tuần 3 · 07/01/2027');
    assert.equal(formatScheduleRange({ ...term, endWeek: 1 }), '');
    assert.equal(formatScheduleRange(weeks), '');
  });

  await test('Week picker respects the first active week, ISO year and partial teaching weeks', () => {
    const term = { startWeek: 3, endWeek: 8, startDate: '2026-12-23', endDate: '2027-01-06', applyMode: 'week' as const };
    assert.equal(firstTeachingWeek(term), 3);
    assert.equal(semesterWeeks(term), 8);
    assert.deepEqual(teachingWeekDates(3, term.startDate), { start: '2027-01-04', end: '2027-01-10' });
    const exact = { ...term, applyMode: 'date' as const };
    assert.equal(firstTeachingWeek(exact), 1);
    assert.equal(semesterWeeks(exact), 3);
    assert.deepEqual(teachingWeekDates(1, exact.startDate, exact.endDate), { start: '2026-12-23', end: '2026-12-27' });
    assert.deepEqual(teachingWeekDates(3, exact.startDate, exact.endDate), { start: '2027-01-04', end: '2027-01-06' });
    assert.deepEqual(teachingWeekDates(53, 2026), { start: '2026-12-28', end: '2027-01-03' });
  });

  await test('January in ISO week 53 shows the selected month and its complete Monday to Sunday weeks', () => {
    const week = getWeekInfoByOffset(new Date('2027-01-03'), 0, '2027-01-03');
    const jan = getMonthCalendarGrid(week, '2027-01-03');
    assert.equal(week.year, 2026);
    assert.equal(jan.monthName, 'Tháng 1 / 2027');
    assert.equal(jan.days[0].dateStr, '2026-12-28');
    assert.equal(jan.days.at(-1)?.dateStr, '2027-01-31');
    assert.equal(jan.days.filter(d => d.isCurrentMonth).length, 31);
    assert.equal(jan.days.filter(d => d.isInSelectedWeek).length, 7);
    assert.equal(jan.days.find(d => d.isSelected)?.dayNumber, 3);
    assert.equal(getMonthCalendarGrid(week, '2026-12-31').monthName, 'Tháng 12 / 2026');
    const feb = getMonthCalendarGrid(getWeekInfoByOffset(new Date('2027-02-01')));
    assert.equal(feb.days.length, 28);
  });

  await test('Calendar arrows preserve weekdays and month steps clamp at month end', () => {
    assert.equal(shiftCalendarDate('2027-01-03', 'week', 1), '2027-01-10');
    assert.equal(shiftCalendarDate('2027-01-03', 'week', -1), '2026-12-27');
    assert.equal(shiftCalendarDate('2027-01-31', 'month', 1), '2027-02-28');
    assert.equal(shiftCalendarDate('2028-03-31', 'month', -1), '2028-02-29');
    assert.equal(shiftCalendarDate('2026-12-31', 'day', 1), '2027-01-01');
  });

  await test('calculateStats correctly computes stats for valid and empty tasks', () => {
    const mockTasks: GridTask[] = [
      { id: '1', dayType: 'mon', weekNumber: 34, year: 2026, rowIndex: 0, title: 'Task 1', categoryId: 'cat-1', startTime: '08:00', endTime: '09:00', isCompleted: true, orderIndex: 0, createdAt: '' },
      { id: '2', dayType: 'mon', weekNumber: 34, year: 2026, rowIndex: 1, title: 'Task 2', categoryId: 'cat-1', startTime: '09:00', endTime: '10:00', isCompleted: false, orderIndex: 1, createdAt: '' },
      { id: '3', dayType: 'mon', weekNumber: 34, year: 2026, rowIndex: 2, title: '   ', categoryId: 'cat-1', startTime: '', endTime: '', isCompleted: false, orderIndex: 2, createdAt: '' },
    ];
    const dated = { ...mockTasks[0], dayType: 'urgent' as const, dateStr: '2026-08-17' };
    assert.equal(calculateStats([dated, { ...dated, dateStr: undefined }, { ...dated, isSuspendedInstance: true }]).total, 1);
    const stats = calculateStats(mockTasks);
    assert.strictEqual(stats.total, 2);
    assert.strictEqual(stats.completed, 1);
    assert.strictEqual(stats.pending, 1);
    assert.strictEqual(stats.percentage, 50);

    const emptyStats = calculateStats([]);
    assert.strictEqual(emptyStats.total, 0);
    assert.strictEqual(emptyStats.percentage, 0);
  });
  await test('formatDateToISO formats Date to YYYY-MM-DD', () => {
    const d = new Date(2026, 7, 24);
    assert.strictEqual(formatDateToISO(d), '2026-08-24');
  });
  await test('getISOWeek and getWeekDateRange accurately handle year boundaries and Sundays', () => {
    // Jan 4, 2026 is Sunday
    const jan4 = new Date(Date.UTC(2026, 0, 4));
    const isoJan4 = getISOWeek(jan4);
    assert.strictEqual(isoJan4.weekNumber, 1);
    assert.strictEqual(isoJan4.year, 2026);

    const rangeW1 = getWeekDateRange(1, 2026);
    assert.strictEqual(formatDateToISO(rangeW1.startDate), '2025-12-29');
    assert.strictEqual(formatDateToISO(rangeW1.endDate), '2026-01-04');
  });
  await test('getDateStrForTask resolves authoritative ISO dates for tasks', () => {
    // Week 34 of 2026 starts on 2026-08-17 (Mon)
    const monTask: Partial<GridTask> = { dayType: 'mon', weekNumber: 34, year: 2026 };
    const wedTask: Partial<GridTask> = { dayType: 'wed', weekNumber: 34, year: 2026 };
    const sunTask: Partial<GridTask> = { dayType: 'sun', weekNumber: 34, year: 2026 };
    const explicitTask: Partial<GridTask> = { dateStr: '2026-11-03' };

    assert.strictEqual(getDateStrForTask(monTask as any), '2026-08-17');
    assert.strictEqual(getDateStrForTask(wedTask as any), '2026-08-19');
    assert.strictEqual(getDateStrForTask(sunTask as any), '2026-08-23');
    assert.strictEqual(getDateStrForTask(explicitTask as any), '2026-11-03');
  });
  await test('getTodayDayType returns correct DayType for any Date', () => {
    // 2026-11-16 is Monday
    assert.strictEqual(getTodayDayType(new Date(2026, 10, 16)), 'mon');
    // 2026-11-17 is Tuesday
    assert.strictEqual(getTodayDayType(new Date(2026, 10, 17)), 'tue');
    // 2026-11-18 is Wednesday (Thứ Tư)
    assert.strictEqual(getTodayDayType(new Date(2026, 10, 18)), 'wed');
    // 2026-11-19 is Thursday (Thứ Năm)
    assert.strictEqual(getTodayDayType(new Date(2026, 10, 19)), 'thu');
    // 2026-11-20 is Friday (Thứ Sáu)
    assert.strictEqual(getTodayDayType(new Date(2026, 10, 20)), 'fri');
    // 2026-11-21 is Saturday (Thứ Bảy)
    assert.strictEqual(getTodayDayType(new Date(2026, 10, 21)), 'sat');
    // 2026-11-22 is Sunday (Chủ Nhật)
    assert.strictEqual(getTodayDayType(new Date(2026, 10, 22)), 'sun');
  });
  await test('normalizeUrl safely handles various URL protocols and whitespace', () => {
    assert.strictEqual(normalizeUrl('https://meet.google.com/abc'), 'https://meet.google.com/abc');
    assert.strictEqual(normalizeUrl('http://teams.microsoft.com/l/meetup'), 'http://teams.microsoft.com/l/meetup');
    assert.strictEqual(normalizeUrl('zoom.us/j/123456789'), 'https://zoom.us/j/123456789');
    assert.strictEqual(normalizeUrl('  coccoc.com  '), 'https://coccoc.com');
    assert.strictEqual(normalizeUrl('mailto:teacher@school.edu.vn'), 'mailto:teacher@school.edu.vn');
    assert.strictEqual(normalizeUrl(''), '');
  });


  console.log('\n📚 4. Testing Schedule System & Matrix 8x4 Synchronization:');
  await test('calculateSubjectEndTime accurately computes end time from start time and periods', () => {
    assert.strictEqual(parsePeriodCount('1 - 3'), 3);
    assert.strictEqual(parsePeriodCount('7-9'), 3);
    assert.strictEqual(parsePeriodCount('1, 2, 3'), 3);
    assert.strictEqual(parsePeriodCount('1 - 5'), 5);

    // 07:00, 3 periods of 45m + 15m break -> 09:30
    assert.strictEqual(calculateSubjectEndTime('07:00', '1 - 3', 45), '09:30');
    // 13:00, 3 periods of 45m + 15m break -> 15:30
    assert.strictEqual(calculateSubjectEndTime('13:00', '7 - 9', 45), '15:30');
    // 07:00, 5 periods of 45m + 45m break -> 11:30
    assert.strictEqual(calculateSubjectEndTime('07:00', '1 - 5', 45), '11:30');
    // 18:00, 3 periods of 45m + 15m break -> 20:30
    assert.strictEqual(calculateSubjectEndTime('18:00', '13 - 15', 45), '20:30');
    // Edge cases
    assert.strictEqual(calculateSubjectEndTime('', '1 - 3'), '');
    assert.strictEqual(calculateSubjectEndTime('07:00', ''), '');
  });
  await test('syncSchedulesToWeek synchronizes active schedule subjects into weekTasks', () => {
    const mockSchedule = {
      id: 'sch-test-1',
      name: 'TKB Kỳ 1',
      semester: 'Kỳ 1',
      academicYear: '2026-2027',
      startWeek: 1,
      endWeek: 40,
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 'subj-1',
          scheduleId: 'sch-test-1',
          dayType: 'mon' as const,
          sessionType: 'morning' as const,
          name: 'Lập Trình Web',
          code: 'IT3100',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:30',
          room: 'B1-302',
          teacher: 'TS. A',
          classType: 'theory' as const,
        },
      ],
    };

    const regularTask: GridTask = {
      id: 'reg-1',
      dayType: 'mon',
      weekNumber: 34,
      year: 2026,
      rowIndex: 10,
      title: 'Họp công ty',
      categoryId: 'cat-1',
      startTime: '10:00',
      endTime: '11:00',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
    };

    const merged = TaskService.syncSchedulesToWeek([mockSchedule], [regularTask], 34, 2026);
    assert.strictEqual(merged.length, 2);

    const schTask = merged.find(t => t.isFromSchedule);
    assert.ok(schTask);
    assert.strictEqual(schTask.dayType, 'mon');
    assert.strictEqual(schTask.startTime, '07:00');
    assert.strictEqual(schTask.endTime, '09:30');
    assert.strictEqual(schTask.classType, 'theory');
    assert.strictEqual(schTask.isFromSchedule, true);
  });
  await test('clearWeekTasks preserves isFromSchedule tasks (Immunity)', () => {
    const regularTask: GridTask = {
      id: 'reg-1',
      dayType: 'mon',
      weekNumber: 34,
      year: 2026,
      rowIndex: 10,
      title: 'Họp công ty',
      categoryId: 'cat-1',
      startTime: '10:00',
      endTime: '11:00',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
      isFromSchedule: false,
    };

    const scheduleTask: GridTask = {
      id: 'task-sch-1',
      dayType: 'mon',
      weekNumber: 34,
      year: 2026,
      rowIndex: 0,
      title: '[TKB] Lập Trình Web',
      categoryId: 'cat-1',
      startTime: '07:00',
      endTime: '09:30',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
      isFromSchedule: true,
    };

    const afterClear = [regularTask, scheduleTask].filter(
      t => !(t.weekNumber === 34 && t.year === 2026 && !t.isFromSchedule)
    );
    assert.strictEqual(afterClear.length, 1);
    assert.strictEqual(afterClear[0].id, 'task-sch-1');
  });
  await test('syncSchedulesToWeek supports applyMode: date and filters by specific day', () => {
    // 2026-08-24 is Mon (Week 35), 2026-08-26 is Wed
    const dateSchedule = {
      id: 'sch-date-mode',
      name: 'TKB Khóa Ngắn Hạn',
      startWeek: 1,
      endWeek: 52,
      applyMode: 'date' as const,
      startDate: '2026-08-25', // Tue
      endDate: '2026-08-28',   // Fri
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 'subj-mon',
          scheduleId: 'sch-date-mode',
          dayType: 'mon' as const, // 2026-08-24 (Before startDate)
          sessionType: 'morning' as const,
          name: 'Môn Thứ 2 (Bị loại)',
          code: 'OUT1',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:00',
          room: 'A1',
          teacher: '',
          classType: 'theory' as const,
        },
        {
          id: 'subj-wed',
          scheduleId: 'sch-date-mode',
          dayType: 'wed' as const, // 2026-08-26 (Within startDate..endDate)
          sessionType: 'morning' as const,
          name: 'Môn Thứ 4 (Hợp lệ)',
          code: 'IN1',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:00',
          room: 'A2',
          teacher: '',
          classType: 'practice' as const,
        },
      ],
    };

    const synced = TaskService.syncSchedulesToWeek([dateSchedule], [], 35, 2026);
    assert.strictEqual(synced.length, 1);
    assert.strictEqual(synced[0].dayType, 'wed');
    assert.strictEqual(synced[0].dateStr, '2026-08-26');
  });
  await test('syncSchedulesToWeek purges orphaned schedule tasks when schedule is deleted', () => {
    const activeSchedule: Schedule = {
      id: 'sch-active',
      name: 'TKB Đang Dùng',
      startWeek: 1,
      endWeek: 52,
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 'subj-active',
          scheduleId: 'sch-active',
          dayType: 'tue',
          sessionType: 'morning',
          name: 'Môn Còn Lại',
          code: 'ACT1',
          periods: '1-3',
          startTime: '07:00',
          endTime: '09:00',
          room: 'A1',
          teacher: '',
          classType: 'theory',
        },
      ],
    };

    const existingTasks: GridTask[] = [
      {
        id: 'task-regular-1',
        dayType: 'mon',
        weekNumber: 34,
        year: 2026,
        rowIndex: 0,
        title: 'Việc Tự Do',
        categoryId: 'cat-dev',
        startTime: '',
        endTime: '',
        isCompleted: false,
        orderIndex: 0,
        createdAt: '',
        isFromSchedule: false,
      },
      {
        id: 'task-sch-deleted-old-1',
        dayType: 'mon',
        weekNumber: 34,
        year: 2026,
        rowIndex: 1,
        title: 'Môn TKB Đã Bị Xóa',
        categoryId: 'cat-academic',
        startTime: '07:00',
        endTime: '09:00',
        isCompleted: false,
        orderIndex: 1,
        createdAt: '',
        isFromSchedule: true,
        scheduleSubjectId: 'subj-deleted-old',
      },
    ];

    // Khi syncSchedulesToWeek chạy chỉ với activeSchedule, môn thuộc TKB đã xóa phải biến mất hoàn toàn
    const synced = TaskService.syncSchedulesToWeek([activeSchedule], existingTasks, 34, 2026);
    assert.strictEqual(synced.some(t => t.id === 'task-sch-deleted-old-1'), false);
    assert.strictEqual(synced.some(t => t.id === 'task-regular-1'), true);
    assert.strictEqual(synced.some(t => t.scheduleSubjectId === 'subj-active'), true);
  });

  await test('TaskService.clearWeekTasks preserves isFromSchedule in localStorage fallback', async () => {
    const storage: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => storage[k] || null,
      setItem: (k: string, v: string) => { storage[k] = v; },
      removeItem: (k: string) => { delete storage[k]; },
      clear: () => { for (const k in storage) delete storage[k]; },
    };

    const regularTask: GridTask = {
      id: 'reg-task-1',
      dayType: 'mon',
      weekNumber: 35,
      year: 2026,
      rowIndex: 1,
      title: 'Việc thường',
      categoryId: 'cat-dev',
      startTime: '',
      endTime: '',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
      isFromSchedule: false,
    };

    const scheduleTask: GridTask = {
      id: 'sch-task-1',
      dayType: 'mon',
      weekNumber: 35,
      year: 2026,
      rowIndex: 0,
      title: '[TKB] Toán Rời Rạc',
      categoryId: 'cat-dev',
      startTime: '07:00',
      endTime: '09:00',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
      isFromSchedule: true,
    };

    await TaskService.saveGridTask(regularTask);
    await TaskService.saveGridTask(scheduleTask);

    const remaining = await TaskService.clearWeekTasks(35, 2026);
    assert.strictEqual(remaining.length, 1);
    assert.strictEqual(remaining[0].id, 'sch-task-1');
    assert.strictEqual(remaining[0].isFromSchedule, true);
  });

  await test('TaskService.exportFullBackup and importFullBackup work seamlessly', async () => {
    const backup = await TaskService.exportFullBackup();
    assert.strictEqual(backup.version, '2.0');
    assert.ok(Array.isArray(backup.areas));
    assert.ok(Array.isArray(backup.categories));
    assert.ok(Array.isArray(backup.tasks));
    assert.ok(Array.isArray(backup.schedules));

    const importSuccess = await TaskService.importFullBackup(backup);
    assert.strictEqual(importSuccess, true);

    await assert.rejects(
      async () => {
        await TaskService.importFullBackup({} as any);
      },
      /Dữ liệu sao lưu không hợp lệ/
    );
  });
  await test('validateBackupSchema validates correct structure and rejects malformed data', () => {
    const validData = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      areas: [{ id: 'a1', name: 'Study', color: '#fff', icon: 'Book', orderIndex: 0 }],
      categories: [{ id: 'c1', areaId: 'a1', name: 'Math', color: '#fff', icon: 'Book', selfAssessment: 'Good', isChecked: true }],
      tasks: [{ id: 't1', dayType: 'mon', weekNumber: 42, year: 2026, rowIndex: 0, title: 'Learn TS', categoryId: 'c1', startTime: '', endTime: '', isCompleted: false, orderIndex: 0, createdAt: '' }],
      schedules: [],
    };
    assert.strictEqual(TaskService.validateBackupSchema(validData), true);
    assert.strictEqual(TaskService.validateBackupSchema(null), false);
    assert.strictEqual(TaskService.validateBackupSchema(undefined), false);
    assert.strictEqual(TaskService.validateBackupSchema({ areas: 'invalid' }), false);
    assert.strictEqual(TaskService.validateBackupSchema({ areas: [], categories: [] }), false); // missing tasks
    assert.strictEqual(TaskService.validateBackupSchema({ areas: [], categories: [], tasks: [] }), true);
  });

  await test('TaskService.saveGridTask with empty/cleared title deletes task and recounts stats', async () => {
    const task: GridTask = {
      id: 'task-test-empty-recount',
      dayType: 'mon',
      weekNumber: 42,
      year: 2026,
      rowIndex: 0,
      title: 'Học bài',
      categoryId: 'cat-study',
      startTime: '',
      endTime: '',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
    };
    await TaskService.saveGridTask(task);
    const tasksAfterSave = await TaskService.getAllTasks();
    assert.ok(tasksAfterSave.some(t => t.id === 'task-test-empty-recount'));
    assert.strictEqual(calculateStats(tasksAfterSave.filter(t => t.id === 'task-test-empty-recount')).total, 1);

    // Simulate user clearing all text
    await TaskService.saveGridTask({
      ...task,
      title: '   ',
    });
    const tasksAfterClear = await TaskService.getAllTasks();
    assert.ok(!tasksAfterClear.some(t => t.id === 'task-test-empty-recount'));
    assert.strictEqual(calculateStats(tasksAfterClear.filter(t => t.id === 'task-test-empty-recount')).total, 0);
  });


}
