import { planRecurring } from '../../services/recurringTaskService';
import assert from 'node:assert/strict';
import { newTaskAt, pasteRows, placeMovedRows, personalCategory, sortDay } from '../../utils/gridTasks';
import { DEFAULT_CATEGORIES } from '../../utils/defaults';
import { test } from '../testHarness';

export async function runGridTasksSuite() {
  const position = { dayType: 'mon' as const, rowIndex: 0, weekNumber: 53, year: 2026 };
  const category = personalCategory(DEFAULT_CATEGORIES);
  const one = newTaskAt(position, 'Công việc', category);
  const next = { ...position, year: 2027, weekNumber: 1 };

  await test('B3 recurring tasks reserve occupied slots, copy zero lead and retain completed siblings', () => {
    const anchor = { ...one, customLeadMinutes: 0 };
    const locked = { ...one, id: 'lock', dayType: 'tue' as const, isFromSchedule: true };
    const { put, updatedTasks } = planRecurring([anchor], [anchor, locked]);
    assert.equal(put.length, 7);
    assert.ok(put.every(t => t.customLeadMinutes === 0));
    const tue = put.find(t => t.dayType === 'tue')!;
    assert.equal(tue.rowIndex, 1);
    const complete = updatedTasks.map(t => t.id === tue.id ? { ...t, isCompleted: true } : t);
    const stop = planRecurring([put[0]], complete);
    assert.equal(stop.removed.length, 5);
    assert.ok(stop.put.some(t => t.id === tue.id && t.isCompleted && !t.recurringGroupId));
    assert.equal(stop.updatedTasks.length, 3);
    const moved = complete.map(t => t.dayType === 'thu' ? { ...t, ...next } : t);
    const afterMove = planRecurring([put[0]], moved);
    assert.equal(afterMove.removed.length, 4);
    assert.ok(afterMove.put.some(t => t.year === 2027 && !t.recurringGroupId && !t.isRecurringDaily));
  });

  await test('A clustered drop places each task once after occupied rows', () => {
    const locked = { ...one, id: 'lock', isFromSchedule: true };
    const tasks = placeMovedRows([locked], [{ ...one, id: 'a' }, { ...one, id: 'b' }]);
    assert.deepEqual(tasks.map(t => t.rowIndex), [1, 2]);
  });

  await test('T03 new personal work defaults to an editable group, even with the class category first', () => {
    assert.notEqual(one.categoryId, 'cat-schedule');
    assert.ok(DEFAULT_CATEGORIES.some(c => c.id === one.categoryId));
    assert.ok(!one.isFromSchedule);
    assert.equal(one.dateStr, '2026-12-28');
  });

  await test('T04 a cut is a move with a stable ID and a new date. Same-slot paste is a no-op', () => {
    const clip = { action: 'cut' as const, tasks: [one] };
    assert.deepEqual(pasteRows(clip, [one], position), []);
    assert.equal(pasteRows(clip, [], next), null);
    assert.equal(pasteRows(clip, [{ ...one, title: 'Đã sửa' }], next), null);
    const [moved] = pasteRows(clip, [one], next)!;
    assert.deepEqual([moved.id, moved.year, moved.weekNumber, moved.dateStr], [one.id, 2027, 1, '2027-01-04']);
    assert.equal(one.dateStr, '2026-12-28');
    const [urgent] = pasteRows(clip, [one], { ...next, dayType: 'urgent' })!;
    assert.equal(urgent.dateStr, undefined);
  });

  await test('T04 copies reserve free rows without sharing recurrence, completion or schedule locks', () => {
    const original = { ...one, customLeadMinutes: 0, isRecurringDaily: true, recurringGroupId: 'r', isCompleted: true };
    const other = { ...original, id: 'two', rowIndex: 2 };
    const lesson = { ...newTaskAt(next, 'Môn học'), isFromSchedule: true };
    const occupied = { ...newTaskAt(next, 'Bận'), rowIndex: 2 };
    const copies = pasteRows({ action: 'copy', tasks: [original, other] }, [original, other, lesson, occupied], next)!;
    assert.deepEqual(copies.map(t => t.rowIndex), [1, 3]);
    assert.equal(new Set([one.id, other.id, ...copies.map(t => t.id)]).size, 4);
    assert.ok(copies.every(t => t.customLeadMinutes === 0 && !t.isCompleted && !t.recurringGroupId));
    assert.equal(pasteRows({ action: 'copy', tasks: [lesson] }, [lesson], position), null);
  });

  await test('Both sort options preserve the class slot and sorting twice has a stable result', () => {
    const locked = { ...one, id: 'locked', rowIndex: 1, isFromSchedule: true };
    const early = { ...one, id: 'early', rowIndex: 3, startTime: '07:00' };
    const late = { ...one, id: 'late', rowIndex: 2, startTime: '21:00' };
    const rows = [one, locked, early, late];
    const { after } = sortDay(rows, 'time', DEFAULT_CATEGORIES);
    assert.deepEqual(after.map(t => [t.id, t.rowIndex]), [['early', 0], ['late', 2], [one.id, 3]]);
    assert.deepEqual(sortDay([locked, ...after], 'time', DEFAULT_CATEGORIES).after, after);
    assert.deepEqual(sortDay(rows, 'category', DEFAULT_CATEGORIES).after.map(t => t.rowIndex), [0, 2, 3]);
  });
}
