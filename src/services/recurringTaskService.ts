import type { DayType, GridTask } from '../types/domain';
import { getDateStrForTask } from '../utils/dateUtils';
import { occupiedRows, reserveRow } from '../utils/gridTasks';

const days: DayType[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

// Compute the whole selection against one working set. Nothing is written during planning.
export function planRecurring(selected: GridTask[], all: GridTask[]) {
  const pool = new Map(all.map(t => [t.id, t]));
  const touched = new Set<string>();
  const keep = new Set(selected.map(t => t.id));
  const processed = new Set<string>();
  const removed: string[] = [];
  for (const task of selected) {
    if (task.isFromSchedule || task.dayType === 'urgent') continue;
    if (task.isRecurringDaily && task.recurringGroupId) {
      if (processed.has(task.recurringGroupId)) continue;
      processed.add(task.recurringGroupId);
      for (const sibling of pool.values()) {
        if (sibling.isFromSchedule || sibling.recurringGroupId !== task.recurringGroupId) continue;
        if (keep.has(sibling.id) || sibling.isCompleted || sibling.year !== task.year ||
            sibling.weekNumber !== task.weekNumber || sibling.dayType === 'urgent') {
          pool.set(sibling.id, { ...sibling, isRecurringDaily: false, recurringGroupId: undefined });
          touched.add(sibling.id);
        } else {
          pool.delete(sibling.id);
          removed.push(sibling.id);
        }
      }
      continue;
    }
    const recurringGroupId = 'recgroup-' + crypto.randomUUID();
    const base = { ...task, isRecurringDaily: true, recurringGroupId };
    pool.set(task.id, base);
    touched.add(task.id);
    for (const dayType of days) {
      if (dayType === task.dayType) continue;
      const id = 'task-rec-' + recurringGroupId + '-' + dayType;
      const target = { ...base, dayType };
      const rowIndex = reserveRow(occupiedRows([...pool.values()], target), task.rowIndex);
      pool.set(id, { ...target, id, rowIndex, orderIndex: rowIndex, isCompleted: false,
        dateStr: getDateStrForTask(target) ?? undefined, createdAt: new Date().toISOString() });
      touched.add(id);
    }
  }
  return { put: [...touched].map(id => pool.get(id)!), removed, updatedTasks: [...pool.values()] };
}
