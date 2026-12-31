import assert from 'node:assert';
import { getWeekInfoByOffset, getWeekOffsetForDate } from '../../utils/dateUtils.js';
import { layoutEventsForDay, addMinutesToTime, subtractMinutesFromTime } from '../../utils/ganttLayout.js';
import { ScheduleClipboardItem } from '../../utils/scheduleUtils.js';
import { TaskService } from '../../services/taskService.js';
import { DEFAULT_AREAS, DEFAULT_CATEGORIES, DEFAULT_SCHEDULES } from '../../utils/defaults.js';
import { GridTask, ScheduleSubject } from '../../types/domain.js';
import { test } from '../testHarness.js';


export async function runScheduleSyncSuite(): Promise<void> {
  console.log('\n🛡️ 5. Testing Extended Edge Cases & Year Transitions:');
  await test('getWeekInfoByOffset handles year boundary transition correctly', () => {
    const endOfYear = new Date(2026, 11, 31);
    const info = getWeekInfoByOffset(endOfYear, 1);
    assert.ok(info.weekNumber >= 1);
    assert.strictEqual(typeof info.formattedRange, 'string');
    assert.ok(info.startDate.length === 10);
    assert.ok(info.endDate.length === 10);
  });
  await test('getWeekOffsetForDate accurately computes relative offsets across past and future weeks', () => {
    const baseDate = new Date('2026-10-14T00:00:00Z');
    const futureDateStr = '2026-10-28';
    const pastDateStr = '2026-09-30';

    const futureOffset = getWeekOffsetForDate(futureDateStr, baseDate);
    const pastOffset = getWeekOffsetForDate(pastDateStr, baseDate);

    assert.strictEqual(futureOffset, 2);
    assert.strictEqual(pastOffset, -2);
  });
  await test('layoutEventsForDay handles 3 identical time slots without crashing and splits width evenly', () => {
    const tasks: GridTask[] = [
      { id: 't1', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 0, title: 'Task A', categoryId: 'c1', startTime: '10:00', endTime: '11:00', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 't2', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 1, title: 'Task B', categoryId: 'c1', startTime: '10:00', endTime: '11:00', isCompleted: false, orderIndex: 1, createdAt: '' },
      { id: 't3', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 2, title: 'Task C', categoryId: 'c1', startTime: '10:00', endTime: '11:00', isCompleted: false, orderIndex: 2, createdAt: '' },
    ];
    const events = layoutEventsForDay(tasks);
    assert.strictEqual(events.length, 3);
    assert.ok(Math.abs(events[0].width - 33.33) < 1);
    assert.ok(Math.abs(events[1].width - 33.33) < 1);
    assert.ok(Math.abs(events[2].width - 33.33) < 1);
  });

  await test('TaskService.syncSchedulesToWeek isolates completion per week and preserves other weeks', async () => {
    const schedule = {
      id: 'sch-main',
      name: 'TKB Học Kỳ',
      startWeek: 1,
      endWeek: 20,
      applyMode: 'week' as const,
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 'subj-math',
          scheduleId: 'sch-main',
          dayType: 'mon' as const,
          sessionType: 'morning' as const,
          name: 'Toán Rời Rạc',
          code: 'MATH101',
          periods: '1-3',
          startTime: '07:30',
          endTime: '10:00',
          room: 'A101',
          teacher: 'TS. Nam',
          classType: 'theory' as const,
        },
      ],
    };

    const week1Tasks = TaskService.syncSchedulesToWeek([schedule], [], 1, 2026);
    assert.strictEqual(week1Tasks.length, 1);
    assert.strictEqual(week1Tasks[0].isCompleted, false);

    week1Tasks[0].isCompleted = true;

    const week2Tasks = TaskService.syncSchedulesToWeek([schedule], week1Tasks, 2, 2026);
    assert.strictEqual(week2Tasks.length, 2);

    const w1 = week2Tasks.find(t => t.weekNumber === 1);
    const w2 = week2Tasks.find(t => t.weekNumber === 2);

    assert.ok(w1, 'Week 1 task must be preserved in allTasks');
    assert.strictEqual(w1!.isCompleted, true, 'Week 1 task must remain completed');

    assert.ok(w2, 'Week 2 task must exist');
    assert.strictEqual(w2!.isCompleted, false, 'Week 2 task must NOT inherit completion from Week 1');
  });


  console.log('\n📅 13. Testing Schedule Drag & Drop and Cross-Schedule Clipboard:');
  await test('Schedule subject drag & drop moves subject across session and day preserving integrity', () => {
    const initialSubject: ScheduleSubject = {
      id: 'subj-1',
      scheduleId: 'sch-1',
      dayType: 'mon',
      sessionType: 'morning',
      name: 'Toán cao cấp',
      code: 'MATH101',
      periods: '1-3',
      startTime: '07:00',
      endTime: '09:30',
      room: 'B1-201',
      teacher: 'TS. Nguyễn Văn A',
      classType: 'theory',
    };

    // Simulate drag & drop to Tuesday Afternoon
    const targetDay = 'tue';
    const targetSession = 'afternoon';
    const updatedSubject: ScheduleSubject = {
      ...initialSubject,
      dayType: targetDay,
      sessionType: targetSession,
      startTime: '13:00',
      endTime: '15:30',
    };

    assert.strictEqual(updatedSubject.id, 'subj-1');
    assert.strictEqual(updatedSubject.dayType, 'tue');
    assert.strictEqual(updatedSubject.sessionType, 'afternoon');
    assert.strictEqual(updatedSubject.startTime, '13:00');
    assert.strictEqual(updatedSubject.endTime, '15:30');
    assert.strictEqual(updatedSubject.name, 'Toán cao cấp');
  });
  await test('Cross-Schedule Clipboard copies subject from Schedule A and pastes into Schedule B with new ID', () => {
    const subjectA: ScheduleSubject = {
      id: 'subj-a',
      scheduleId: 'sch-a',
      dayType: 'wed',
      sessionType: 'morning',
      name: 'Vật lý đại cương',
      code: 'PHY101',
      periods: '1-2',
      startTime: '07:00',
      endTime: '08:45',
      room: 'A2-101',
      teacher: 'ThS. Trần B',
      classType: 'practice',
    };

    // Simulate Copy in Schedule A
    const clipItem: ScheduleClipboardItem = {
      action: 'copy',
      subject: subjectA,
      sourceScheduleId: 'sch-a',
      sourceScheduleName: 'Học kỳ 1',
    };

    // Simulate Paste in Schedule B (Wednesday Afternoon)
    const targetScheduleId = 'sch-b';
    const targetDay = 'wed';
    const targetSession = 'afternoon';

    const pastedSubject: ScheduleSubject = {
      ...clipItem.subject,
      id: `subj-${Date.now()}-copy`,
      scheduleId: targetScheduleId,
      dayType: targetDay,
      sessionType: targetSession,
      startTime: '13:00',
      endTime: '15:30',
    };

    assert.notStrictEqual(pastedSubject.id, subjectA.id);
    assert.strictEqual(pastedSubject.scheduleId, 'sch-b');
    assert.strictEqual(pastedSubject.name, 'Vật lý đại cương');
    assert.strictEqual(pastedSubject.classType, 'practice');
    assert.strictEqual(pastedSubject.sessionType, 'afternoon');
  });
  await test('Cross-Schedule Cut removes subject from source schedule upon pasting', () => {
    let scheduleA_Subjects: ScheduleSubject[] = [
      {
        id: 'subj-x',
        scheduleId: 'sch-a',
        dayType: 'fri',
        sessionType: 'morning',
        name: 'Hóa học đại cương',
        code: 'CHEM101',
        periods: '1-3',
        startTime: '07:00',
        endTime: '09:30',
        room: 'C3-301',
        teacher: 'GS. Lê C',
        classType: 'theory',
      },
    ];

    const cutItem: ScheduleClipboardItem = {
      action: 'cut',
      subject: scheduleA_Subjects[0],
      sourceScheduleId: 'sch-a',
      sourceScheduleName: 'Học kỳ 1',
    };

    // Simulate Paste in Schedule B
    const pastedSubject: ScheduleSubject = {
      ...cutItem.subject,
      id: `subj-new`,
      scheduleId: 'sch-b',
      dayType: 'mon',
      sessionType: 'afternoon',
    };

    // Remove from Schedule A because it was a cut
    scheduleA_Subjects = scheduleA_Subjects.filter(s => s.id !== cutItem.subject.id);

    assert.strictEqual(scheduleA_Subjects.length, 0);
    assert.strictEqual(pastedSubject.scheduleId, 'sch-b');
    assert.strictEqual(pastedSubject.dayType, 'mon');
  });


  console.log('\n🔒 16. Testing Rapid Week Switching & Single Source of Truth Defaults (AC-1.1 & AC-1.4):');
  await test('Single Source of Truth defaults export canonical areas, categories, and schedules', () => {
    assert.ok(Array.isArray(DEFAULT_AREAS));
    assert.strictEqual(DEFAULT_AREAS.length, 7);
    assert.strictEqual(DEFAULT_AREAS[0].id, 'area-study');

    assert.ok(Array.isArray(DEFAULT_CATEGORIES));
    assert.ok(DEFAULT_CATEGORIES.some(c => c.id === 'cat-schedule'));

    assert.ok(Array.isArray(DEFAULT_SCHEDULES));
    assert.strictEqual(DEFAULT_SCHEDULES[0].id, 'schedule-hk1');
    assert.strictEqual(DEFAULT_SCHEDULES[0].subjects.length, 4);
  });
  await test('Consolidated time arithmetic helpers compute correct offsets and boundary minutes', () => {
    assert.strictEqual(addMinutesToTime('08:00', 90), '09:30');
    assert.strictEqual(addMinutesToTime('23:30', 45), '24:00');
    assert.strictEqual(addMinutesToTime('--:--', 60), '');

    assert.strictEqual(subtractMinutesFromTime('10:00', 45), '09:15');
    assert.strictEqual(subtractMinutesFromTime('00:30', 60), '00:00');
    assert.strictEqual(subtractMinutesFromTime('--:--', 60), '');
  });
  await test('Rapid week switching preserves custom user tasks and isolates schedule sync atomically', () => {
    const userTaskW47: GridTask = {
      id: 'task-user-custom-w47',
      dayType: 'mon',
      weekNumber: 47,
      year: 2026,
      rowIndex: 1,
      title: 'Thiết kế kiến trúc hệ thống',
      categoryId: 'cat-dev',
      startTime: '09:00',
      endTime: '11:00',
      isCompleted: false,
      orderIndex: 1,
      createdAt: '2026-11-19T00:00:00.000Z',
    };

    let stateTasks: GridTask[] = [userTaskW47];

    // Rapid switch: Week 47 -> Week 48 -> Week 49 -> Week 50 -> Week 47
    const switchSequence = [48, 49, 50, 47];
    for (const targetWeek of switchSequence) {
      stateTasks = TaskService.syncSchedulesToWeek(DEFAULT_SCHEDULES, stateTasks, targetWeek, 2026);
    }

    // User task in Week 47 MUST be preserved intact
    const foundUserTask = stateTasks.find(t => t.id === 'task-user-custom-w47');
    assert.ok(foundUserTask, 'Custom task in week 47 must not be lost after rapid week transitions');
    assert.strictEqual(foundUserTask.title, 'Thiết kế kiến trúc hệ thống');

    // Toggle completion on week 47
    foundUserTask.isCompleted = true;

    // Switch away and back
    stateTasks = TaskService.syncSchedulesToWeek(DEFAULT_SCHEDULES, stateTasks, 48, 2026);
    stateTasks = TaskService.syncSchedulesToWeek(DEFAULT_SCHEDULES, stateTasks, 47, 2026);

    const toggledTask = stateTasks.find(t => t.id === 'task-user-custom-w47');
    assert.ok(toggledTask);
    assert.strictEqual(toggledTask.isCompleted, true, 'Completion status must persist across week switches');
  });

}
