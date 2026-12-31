import type { PlanData } from '../services/planSchema';
import type { WeekInfo } from '../types/domain';
import { occurrencesInRange } from '../services/scheduleSync';
import { resolveSemesterDates } from './periodRangeResolver';
import { getDateStrForTask } from './dateUtils';
import { linkSubjectGoals } from './scheduleYearlySync';

export interface ClassRange { start: string; end: string }

export function exportRows(plan: PlanData, week?: WeekInfo, openRange?: ClassRange) {
  const { tasks, schedules, categories } = plan;
  const anchor = plan.appearanceSettings?.customWeek1StartDate;
  const rows = tasks.filter(t => !t.isFromSchedule && (!week ||
    (t.weekNumber === week.weekNumber && t.year === week.year)));
  for (const s of schedules) {
    if (!s.isActive || !s.subjects.length) continue;
    const range = s.startDate ? resolveSemesterDates(s, Number(s.startDate.slice(0, 4))) : undefined;
    const start = week?.startDate ?? range?.startISO ?? openRange?.start;
    const end = week?.endDate ?? range?.endISO ?? openRange?.end;
    if (!start || !end || start > end) throw new Error('Cần chọn khoảng ngày cho lịch học lặp.');
    const classes = occurrencesInRange([s], tasks, start, end, anchor);
    for (const t of classes) rows.push(t);
  }
  return linkSubjectGoals(rows, categories).map(t => ({ ...t, dateStr: getDateStrForTask(t) ?? undefined }))
    .sort((a, b) => (a.dateStr || 'z').localeCompare(b.dateStr || 'z') ||
      a.startTime.localeCompare(b.startTime) || a.rowIndex - b.rowIndex || a.id.localeCompare(b.id));
}
