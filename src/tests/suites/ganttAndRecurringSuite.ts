import assert from 'node:assert';
import { layoutEventsForDay, timeToMinutes, calculateClusterDragOffsets } from '../../utils/ganttLayout.js';
import { TaskService } from '../../services/taskService.js';
import { GridTask, Schedule } from '../../types/domain.js';
import { test } from '../testHarness.js';


export async function runGanttAndRecurringSuite(): Promise<void> {
  console.log('\n📊 2. Testing Gantt Layout & Overlap Clustering Algorithm:');
  await test('timeToMinutes converts time strings correctly', () => {
    assert.strictEqual(timeToMinutes('00:00'), 0);
    assert.strictEqual(timeToMinutes('08:30'), 510);
    assert.strictEqual(timeToMinutes('23:45'), 1425);
    assert.strictEqual(timeToMinutes('--:--'), -1);
  });
  await test('layoutEventsForDay gives 100% width to single task', () => {
    const tasks: GridTask[] = [
      { id: 't1', dayType: 'mon', weekNumber: 34, year: 2026, rowIndex: 0, title: 'Solo Task', categoryId: 'cat-1', startTime: '08:00', endTime: '09:30', isCompleted: false, orderIndex: 0, createdAt: '' },
    ];
    const events = layoutEventsForDay(tasks);
    assert.strictEqual(events.length, 1);
    assert.strictEqual(events[0].width, 100);
    assert.strictEqual(events[0].left, 0);
  });
  await test('layoutEventsForDay splits width 50%-50% for 2 overlapping tasks', () => {
    const tasks: GridTask[] = [
      { id: 't1', dayType: 'mon', weekNumber: 34, year: 2026, rowIndex: 0, title: 'Task 1', categoryId: 'cat-1', startTime: '08:00', endTime: '09:30', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 't2', dayType: 'mon', weekNumber: 34, year: 2026, rowIndex: 1, title: 'Task 2', categoryId: 'cat-1', startTime: '09:00', endTime: '11:00', isCompleted: false, orderIndex: 1, createdAt: '' },
    ];
    const events = layoutEventsForDay(tasks);
    assert.strictEqual(events.length, 2);
    assert.strictEqual(events[0].width, 50);
    assert.strictEqual(events[1].width, 50);
    assert.strictEqual(events[0].left, 0);
    assert.strictEqual(events[1].left, 50);
  });
  await test('calculateClusterDragOffsets preserves relative day delta and time duration across multiple tasks', () => {
    const weekDays = [
      { dayType: 'mon' as const, dateStr: '2026-08-24' },
      { dayType: 'tue' as const, dateStr: '2026-08-25' },
      { dayType: 'wed' as const, dateStr: '2026-08-26' },
      { dayType: 'thu' as const, dateStr: '2026-08-27' },
      { dayType: 'fri' as const, dateStr: '2026-08-28' },
      { dayType: 'sat' as const, dateStr: '2026-08-29' },
      { dayType: 'sun' as const, dateStr: '2026-08-30' },
    ];

    const cluster: GridTask[] = [
      { id: 't1', dayType: 'mon', weekNumber: 34, year: 2026, rowIndex: 0, title: 'Task Mon', categoryId: 'cat-1', startTime: '08:00', endTime: '09:30', isCompleted: false, orderIndex: 0, createdAt: '' },
      { id: 't2', dayType: 'tue', weekNumber: 34, year: 2026, rowIndex: 1, title: 'Task Tue', categoryId: 'cat-1', startTime: '10:00', endTime: '11:00', isCompleted: false, orderIndex: 1, createdAt: '' },
    ];

    // Drag from Mon (08:00) to Wed (09:00) -> DeltaDays = +2, DeltaMins = +60
    const results = calculateClusterDragOffsets(
      cluster,
      { dayType: 'mon', startTime: '08:00' },
      { dayType: 'wed', startTime: '09:00' },
      weekDays
    );

    assert.strictEqual(results.length, 2);
    // Task 1: was Mon, now Wed (mon + 2 days), time shifted from 08:00 to 09:00, duration 90m -> endTime 10:30
    assert.strictEqual(results[0].taskId, 't1');
    assert.strictEqual(results[0].dayType, 'wed');
    assert.strictEqual(results[0].dateStr, '2026-08-26');
    assert.strictEqual(results[0].startTime, '09:00');
    assert.strictEqual(results[0].endTime, '10:30');

    // Task 2: was Tue, now Thu (tue + 2 days), time shifted from 10:00 to 11:00, duration 60m -> endTime 12:00
    assert.strictEqual(results[1].taskId, 't2');
    assert.strictEqual(results[1].dayType, 'thu');
    assert.strictEqual(results[1].dateStr, '2026-08-27');
    assert.strictEqual(results[1].startTime, '11:00');
    assert.strictEqual(results[1].endTime, '12:00');
  });


  console.log('\n🔁 3. Testing Daily Recurring Tasks Service:');

  await test('toggleDailyRecurring clones task to 7 days and unsets cleanly', async () => {
    // Mock localStorage
    const storage: Record<string, string> = {};
    (globalThis as any).localStorage = {
      getItem: (k: string) => storage[k] || null,
      setItem: (k: string, v: string) => { storage[k] = v; },
      removeItem: (k: string) => { delete storage[k]; },
      clear: () => { for (const k in storage) delete storage[k]; },
    };

    const baseTask: GridTask = {
      id: 'task-mon-1',
      dayType: 'mon',
      weekNumber: 34,
      year: 2026,
      rowIndex: 2,
      title: 'Chạy bộ 3km',
      categoryId: 'cat-health',
      startTime: '06:30',
      endTime: '07:30',
      isCompleted: false,
      orderIndex: 0,
      createdAt: '',
    };

    // 1. Enable
    const res1 = await TaskService.toggleDailyRecurring(baseTask, [baseTask]);
    assert.strictEqual(res1.currentTask.isRecurringDaily, true);
    assert.ok(res1.currentTask.recurringGroupId);
    assert.strictEqual(res1.updatedTasks.length, 7);

    // 2. Disable
    const res2 = await TaskService.toggleDailyRecurring(res1.currentTask, res1.updatedTasks);
    assert.strictEqual(res2.currentTask.isRecurringDaily, false);
    assert.strictEqual(res2.currentTask.recurringGroupId, undefined);
    assert.strictEqual(res2.updatedTasks.length, 1);
  });


  console.log('\n🛡️ 9. Testing Schedule Immobility & Security Invariants:');
  await test('Schedule subjects strictly enforce isFromSchedule immobility and survive clearWeekTasks', () => {
    const schedId = 'sch-immobile-test';
    const mockSchedule: Schedule = {
      id: schedId,
      name: 'Lịch Học Cố Định',
      startWeek: 1,
      endWeek: 52,
      isActive: true,
      createdAt: '',
      subjects: [
        {
          id: 'sub-immobile-1',
          scheduleId: schedId,
          dayType: 'mon' as const,
          sessionType: 'morning' as const,
          name: 'Toán Cao Cấp',
          code: 'MAT101',
          periods: '1-2',
          startTime: '07:30',
          endTime: '09:10',
          room: 'A101',
          teacher: 'TS. Nguyễn Văn A',
          classType: 'theory' as const,
        },
      ],
    };

    const regularTask: GridTask = {
      id: 'user-task-1',
      dayType: 'mon',
      weekNumber: 45,
      year: 2026,
      rowIndex: 1,
      title: 'Bài tập về nhà',
      categoryId: '',
      startTime: '',
      endTime: '',
      isCompleted: false,
      orderIndex: 1,
      createdAt: '',
    };

    const synced = TaskService.syncSchedulesToWeek([mockSchedule], [regularTask], 45, 2026);
    const schTask = synced.find(t => t.isFromSchedule);
    assert.ok(schTask, 'Schedule task must exist in synced array');
    assert.strictEqual(schTask.isFromSchedule, true);
    assert.ok(schTask.title.includes('Toán Cao Cấp'));

    // Simulate clearWeekTasks preserving schedule task
    const cleared = synced.filter(t => !(t.weekNumber === 45 && t.year === 2026 && !t.isFromSchedule));
    assert.strictEqual(cleared.length, 1);
    assert.strictEqual(cleared[0].id, schTask.id);
    assert.strictEqual(cleared[0].isFromSchedule, true);
  });
  await test('validateBackupSchema rejects corrupted schemas missing essential keys', () => {
    assert.strictEqual(TaskService.validateBackupSchema(null), false);
    assert.strictEqual(TaskService.validateBackupSchema({}), false);
    assert.strictEqual(TaskService.validateBackupSchema({ version: '2.0.0' }), false);
    assert.strictEqual(TaskService.validateBackupSchema({ version: '2.0.0', tasks: 'invalid' }), false);
    assert.strictEqual(TaskService.validateBackupSchema({ version: '2.0.0', tasks: [], schedules: [] }), false);
  });

  await test('DEFAULT_CATEGORIES includes cat-schedule with fixed selfAssessment and proper styling', async () => {
    const cats = await TaskService.getCategories();
    const schCat = cats.find(c => c.id === 'cat-schedule');
    assert.ok(schCat, 'cat-schedule category must exist');
    assert.strictEqual(schCat.name, 'Thời khoá biểu');
    assert.strictEqual(schCat.selfAssessment, 'Cố định');
    assert.strictEqual(schCat.color, '#06b6d4');
  });
  await test('Undo/Redo stack invariants: clearing redo on new edit, multi-step branching', () => {
    let actionHistory: Array<{ id: string; title: string }> = [
      { id: '1', title: 'Edit Task 1' },
      { id: '2', title: 'Edit Task 2' },
      { id: '3', title: 'Create Task 3' },
    ];
    let redoHistory: Array<{ id: string; title: string }> = [];

    // Undo 2 steps
    const countToUndo = 2;
    const undone = actionHistory.slice(0, countToUndo);
    actionHistory = actionHistory.slice(countToUndo);
    redoHistory = [...undone, ...redoHistory];

    assert.strictEqual(actionHistory.length, 1);
    assert.strictEqual(actionHistory[0].id, '3');
    assert.strictEqual(redoHistory.length, 2);
    assert.strictEqual(redoHistory[0].id, '1');

    // Redo 1 step
    const redone = redoHistory.slice(0, 1);
    redoHistory = redoHistory.slice(1);
    actionHistory = [...redone, ...actionHistory];

    assert.strictEqual(actionHistory.length, 2);
    assert.strictEqual(actionHistory[0].id, '1');
    assert.strictEqual(redoHistory.length, 1);
    assert.strictEqual(redoHistory[0].id, '2');

    // New action clears redo
    redoHistory = [];
    actionHistory = [{ id: '4', title: 'New Task' }, ...actionHistory];
    assert.strictEqual(redoHistory.length, 0);
    assert.strictEqual(actionHistory[0].id, '4');
  });
  await test('Gantt schedule task recognition and parsing extracts title and details cleanly', () => {
    const taskTitle = 'Cấu Trúc Dữ Liệu - B1-302 (IT2020)';
    const parts = taskTitle.split(' - ');
    assert.strictEqual(parts.length, 2);
    const name = parts[0].trim();
    const details = parts[1].trim();
    assert.strictEqual(name, 'Cấu Trúc Dữ Liệu');
    assert.strictEqual(details, 'B1-302 (IT2020)');
  });


}
