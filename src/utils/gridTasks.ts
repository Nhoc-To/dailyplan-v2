import type { Category, GridTask } from '../types/domain';
import { getDateStrForTask } from './dateUtils';

export type TaskClip = { action: 'copy' | 'cut', tasks: GridTask[] };
export type GridPosition = Pick<GridTask, 'year' | 'weekNumber' | 'dayType' | 'rowIndex'>;
export type SaveRows = (before: GridTask[], after: GridTask[], action: 'move' | 'sort' | 'paste') => Promise<boolean>;

export function personalCategory(categories: Category[]) {
  return categories.find(c => c.id !== 'cat-schedule');
}

export function newTaskAt(position: GridPosition, title: string, category?: Category): GridTask {
  return {
    ...position, id: 'task-' + crypto.randomUUID(), title: title.trim(), orderIndex: position.rowIndex,
    categoryId: category?.id ?? '', areaId: category?.areaId,
    startTime: '', endTime: '', isCompleted: false, createdAt: new Date().toISOString(),
    dateStr: getDateStrForTask(position) ?? undefined,
  };
}

export function occupiedRows(rows: GridTask[], target: Omit<GridPosition, 'rowIndex'>) {
  return new Set(rows.filter(t => t.year === target.year && t.weekNumber === target.weekNumber &&
    t.dayType === target.dayType).map(t => t.rowIndex));
}

export function reserveRow(used: Set<number>, start: number) {
  let row = start;
  while (used.has(row)) row++;
  used.add(row);
  return row;
}

export function placeMovedRows(all: GridTask[], moved: GridTask[]) {
  const ids = new Set(moved.map(t => t.id));
  const available = all.filter(t => !ids.has(t.id));
  const used = new Map<string, Set<number>>();
  return moved.map(t => {
    const key = [t.year, t.weekNumber, t.dayType].join('/');
    const slots = used.get(key) ?? occupiedRows(available, t);
    used.set(key, slots);
    const rowIndex = reserveRow(slots, t.rowIndex);
    return { ...t, rowIndex, orderIndex: rowIndex };
  });
}

export function pasteRows(clip: TaskClip, all: GridTask[], target: GridPosition) {
  const cut = clip.action === 'cut';
  const byId = new Map(all.map(t => [t.id, t]));
  const sourceIds = new Set(clip.tasks.map(t => t.id));
  if (sourceIds.size !== clip.tasks.length || clip.tasks.some(t => t.isFromSchedule || t.scheduleSubjectId ||
      (cut && JSON.stringify(byId.get(t.id)) !== JSON.stringify(t)))) return null;
  const used = occupiedRows(cut ? all.filter(t => !sourceIds.has(t.id)) : all, target);
  let cursor = target.rowIndex;
  const dateStr = getDateStrForTask(target) ?? undefined;
  const next = clip.tasks.map(t => {
    const rowIndex = reserveRow(used, cursor);
    cursor = rowIndex + 1;
    const moved = { ...t, ...target, rowIndex, orderIndex: rowIndex, dateStr };
    if (cut) return moved;
    return {
      ...moved, id: 'task-' + crypto.randomUUID(), createdAt: new Date().toISOString(),
      isCompleted: false, isRecurringDaily: false, recurringGroupId: undefined,
    };
  });
  const same = cut && next.every((t, i) => {
    const original = clip.tasks[i];
    return t.dayType === original.dayType && t.rowIndex === original.rowIndex &&
      t.weekNumber === original.weekNumber && t.year === original.year;
  });
  return same ? [] : next;
}

export function sortDay(rows: GridTask[], key: 'time' | 'category', categories: Category[]) {
  const locked = (t: GridTask) => t.isFromSchedule || Boolean(t.scheduleSubjectId);
  const used = new Set(rows.filter(locked).map(t => t.rowIndex));
  const names = new Map(categories.map(c => [c.id, c.name]));
  const value = (t: GridTask) => key === 'category' ? names.get(t.categoryId) ?? '' :
    t.startTime && t.startTime !== '--:--' ? t.startTime : '99:99';
  const before = rows.filter(t => !locked(t) && t.title.trim()).sort((a, b) =>
    value(a).localeCompare(value(b), 'vi') || a.rowIndex - b.rowIndex || a.id.localeCompare(b.id));
  let cursor = 0;
  const after = before.map(t => {
    const rowIndex = reserveRow(used, cursor);
    cursor = rowIndex + 1;
    return { ...t, rowIndex };
  });
  return { before, after };
}
