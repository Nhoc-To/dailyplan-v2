import assert from 'node:assert/strict';
import type { GridTask, DayType } from '../../types/domain';
import { getDateStrForTask } from '../../utils/dateUtils';
import { buildPeriodAnalyticsReport } from '../../utils/periodAnalytics';
import { calcTaskHours } from '../../utils/periodRangeResolver';
import { editTaskTime, layoutEventsForDay } from '../../utils/ganttLayout';
import { exportTasksToIcs } from '../../utils/icsExport';
import { planReportMove } from '../../utils/reportActions';
import { test } from '../testHarness';

const base: GridTask = { id: 'a', title: 'Personal', categoryId: 'cat-dev', isCompleted: false,
  weekNumber: 2, year: 2026, dayType: 'mon', startTime: '08:00', endTime: '09:00', rowIndex: 0, orderIndex: 0, createdAt: '' };

export function reportYearFixture() {
  const days: DayType[] = ['mon','tue','wed','thu','fri','sat','sun'];
  return Array.from({ length: 52 * 7 * 5 }, (_, i) => {
    const h = 8 + (i % 5) * 2;
    const row = {
      ...base, id: String(i), rowIndex: i % 5, weekNumber: Math.floor(i / 35) + 2,
      dayType: days[Math.floor(i / 5) % 7], startTime: String(h).padStart(2, '0') + ':00',
      endTime: String(h + 1).padStart(2, '0') + ':00',
    };
    return { ...row, dateStr: getDateStrForTask(row)! };
  }).filter(t => t.dateStr.startsWith('2026'));
}

const report = (tasks: GridTask[]) => buildPeriodAnalyticsReport({ periodType: 'year', year: 2026 }, tasks, []);

export async function runReportActionsSuite() {
  await test('Time edits keep the grid, timeline, analytics and iCalendar aligned', () => {
    assert.deepEqual(editTaskTime(base, 'startTime', '10:00'), { startTime: '10:00', endTime: '11:00' });
    assert.deepEqual(editTaskTime(base, 'endTime', '00:15'), { startTime: '00:00', endTime: '00:15' });
    assert.equal(editTaskTime(base, 'startTime', '23:45').endTime, '24:00');
    for (const [endTime, hours, icsEnd] of [
      ['', 1, '20260105T110000'], ['10:00', 1, '20260105T110000'], ['09:00', 23, '20260106T090000'],
    ] as const) {
      const tasks = [{ ...base, startTime: '10:00', endTime }];
      const [event] = layoutEventsForDay(tasks);
      assert.equal(event.endMins - event.startMins, hours * 60);
      assert.equal(calcTaskHours(tasks), hours);
      assert.equal(report(tasks).productivity.totalHoursScheduled, hours);
      assert.ok(exportTasksToIcs(tasks).includes('DTEND:' + icsEnd));
    }
  });
  await test('T07 annual report separates 1,805 items by date and identifies the actual conflicting IDs', () => {
    const rows = reportYearFixture();
    assert.equal(rows.length, 1805);
    assert.equal(report(rows).productivity.timeConflicts.length, 0);
    const added = { ...base, id: 'extra', dayType: 'wed' as const, startTime: '08:30', endTime: '09:30' };
    const pairs = report([...rows, added]).productivity.timeConflicts;
    assert.equal(pairs.length, 1);
    const [pair] = pairs;
    assert.deepEqual([pair.dateStr, pair.dayType, pair.taskIdA, pair.taskIdB], ['2026-01-07', 'wed', '10', 'extra']);
    assert.deepEqual([pair.overlapStart, pair.overlapEnd], [510, 540]);
  });

  await test('Intervals are half-open, include nested and overnight conflicts, and exclude cancelled sessions', () => {
    const b = { ...base, id: 'b', startTime: '08:10', endTime: '08:50' };
    const c = { ...base, id: 'c', startTime: '08:20', endTime: '08:40' };
    const adjacent = { ...base, id: 'next', startTime: '09:00', endTime: '10:00' };
    const cancelled = { ...base, id: 'skip', isSuspendedInstance: true };
    assert.equal(report([base, b, c, adjacent, cancelled]).productivity.timeConflicts.length, 3);
    const late = { ...base, startTime: '23:50', endTime: '00:30' };
    const early = { ...b, dayType: 'tue' as const, startTime: '00:10', endTime: '00:40' };
    assert.equal(report([late, early]).productivity.timeConflicts[0].dateStr, '2026-01-06');
    assert.equal(report([cancelled]).productivity.focusScore, null);
    assert.equal(report([]).scoreDelta, null);
  });

  await test('T06 moves only visible, unfinished personal work from the actual week', () => {
    const now = new Date(2027, 0, 3, 23);
    const late: GridTask = { ...base, weekNumber: 53, dayType: 'sun', endTime: '23:00' };
    const hidden = { ...late, id: 'hidden' };
    const rows = [late, { ...late, id: 'done', isCompleted: true }, { ...late, id: 'school', isFromSchedule: true },
      { ...late, id: 'past', dayType: 'wed' as const }, { ...late, id: 'other', weekNumber: 52 }];
    const pool = [...rows, hidden, { ...base, id: 'taken', year: 2027, weekNumber: 1 }];
    const move = (start: string, action: 'late' | 'overdue') => planReportMove(action, start, rows, pool, now, '22:30');
    assert.equal(move('2026-12-21', 'late'), null);
    const result = move('2026-12-28', 'late')!;
    assert.deepEqual(result.previousTasks, [late]);
    assert.deepEqual(result.currentTasks.map(t => [t.id, t.year, t.weekNumber, t.dateStr, t.rowIndex]),
      [['a', 2027, 1, '2027-01-04', 1]]);
    assert.deepEqual(move('2026-12-28', 'overdue')!.currentTasks.map(t => t.id), ['past']);
  });
}
