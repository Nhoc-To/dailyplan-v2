import { DayType, GridTask } from '../types/domain';
import { getDateStrForTask } from './dateUtils';
import { reserveRow } from './gridTasks';

/**
 * Builds updated task patches to move selected regular tasks to a target day,
 * allocating consecutive free rowIndex slots and protecting schedule subjects (FR-09).
 */
export function buildBatchMoveTasks(
  selectedTasks: GridTask[],
  allTasks: GridTask[],
  targetDay: DayType,
  weekNumber: number,
  year: number
): { previousTasks: GridTask[]; currentTasks: GridTask[]; skippedScheduleCount: number } {
  const regularTasks = selectedTasks.filter(t => !t.isFromSchedule);
  const skippedScheduleCount = selectedTasks.length - regularTasks.length;
  if (regularTasks.length === 0) {
    return { previousTasks: [], currentTasks: [], skippedScheduleCount };
  }

  const movingIds = new Set(regularTasks.map(t => t.id));
  const existingAtTarget = allTasks.filter(
    t =>
      !movingIds.has(t.id) &&
      t.dayType === targetDay &&
      Number(t.weekNumber) === Number(weekNumber) &&
      Number(t.year) === Number(year)
  );
  const targetDateStr =
    targetDay === 'urgent'
      ? undefined
      : getDateStrForTask({ dayType: targetDay, weekNumber, year }) || undefined;

  const used = new Set(existingAtTarget.map(t => t.rowIndex));
  const placed: GridTask[] = [];
  for (const task of regularTasks) {
    const nextRow = reserveRow(used, 0);
    placed.push({
      ...task,
      dayType: targetDay,
      weekNumber: Number(weekNumber),
      year: Number(year),
      dateStr: targetDay === 'urgent' && task.dayType === 'urgent' ? task.dateStr : targetDateStr,
      rowIndex: nextRow, orderIndex: nextRow,
    });
  }

  return {
    previousTasks: regularTasks,
    currentTasks: placed,
    skippedScheduleCount,
  };
}

export function buildBatchAssignCategoryTasks(
  selectedTasks: GridTask[],
  categoryId: string,
  areaId?: string
): { previousTasks: GridTask[]; currentTasks: GridTask[]; skippedScheduleCount: number } {
  const regularTasks = selectedTasks.filter(t => !t.isFromSchedule);
  const skippedScheduleCount = selectedTasks.length - regularTasks.length;
  const currentTasks = regularTasks.map(t => ({
    ...t,
    categoryId,
    areaId: categoryId ? areaId : undefined,
  }));
  return { previousTasks: regularTasks, currentTasks, skippedScheduleCount };
}

export function buildBatchApplyColorTasks(
  selectedTasks: GridTask[],
  patch: { bgColor?: string | null; textColor?: string | null }
): { previousTasks: GridTask[]; currentTasks: GridTask[]; skippedScheduleCount: number } {
  const regularTasks = selectedTasks.filter(t => !t.isFromSchedule);
  const skippedScheduleCount = selectedTasks.length - regularTasks.length;
  const currentTasks = regularTasks.map(t => ({
    ...t,
    ...(patch.bgColor !== undefined ? { bgColor: patch.bgColor || undefined } : {}),
    ...(patch.textColor !== undefined ? { textColor: patch.textColor || undefined } : {}),
  }));
  return { previousTasks: regularTasks, currentTasks, skippedScheduleCount };
}
