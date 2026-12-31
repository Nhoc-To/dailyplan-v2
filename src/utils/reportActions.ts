import type { GridTask } from '../types/domain';
import { formatDateToISO, getDateStrForTask, getISOWeek, getTodayDayType, getWeekDateRange } from './dateUtils';
import { computePostponedTaskPatch } from './notificationScheduler';

export type ReportMove = 'late' | 'overdue';
export function planReportMove(
  action: ReportMove, startISO: string, visible: GridTask[], all: GridTask[], now: Date, curfew: string
) {
  const { weekNumber, year } = getISOWeek(now);
  const today = formatDateToISO(now);
  if (formatDateToISO(getWeekDateRange(weekNumber, year).startDate) !== startISO) return null;
  const ids = new Set(visible.map(t => t.id));
  const previousTasks = all.filter(t => {
    if (!ids.has(t.id) || t.weekNumber !== weekNumber || t.year !== year || !t.title.trim() ||
        t.isCompleted || t.isSuspendedInstance || t.isFromSchedule || t.scheduleSubjectId || t.dayType === 'urgent') return false;
    const date = getDateStrForTask(t);
    return date && (action === 'late' ? date === today && t.endTime > curfew : date < today);
  });
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (action === 'late' ? 1 : 0));
  const date = formatDateToISO(target);
  const dayType = getTodayDayType(target);
  const occupied = new Set(all.filter(t => t.dayType === dayType && getDateStrForTask(t) === date).map(t => t.rowIndex));
  let row = 0;
  const currentTasks = previousTasks.map((task, index) => {
    if (action === 'late') return computePostponedTaskPatch(task, now, index, occupied);
    while (occupied.has(row)) row++;
    return { ...task, dayType, dateStr: date, rowIndex: row++ };
  });
  return { previousTasks, currentTasks, date };
}
