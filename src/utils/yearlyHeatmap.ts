import { Category, GoalQuarter, GridTask } from '../types/domain';
import { formatDateToISO, getDateStrForTask, getISOWeek, getISOWeeksInYear, getWeekDateRange } from './dateUtils';

export interface HeatmapWeekCell {
  weekNumber: number;
  year: number;
  total: number;
  completed: number;
  rate: number;
  level: 0 | 1 | 2 | 3 | 4;
  startDateISO: string;
  formattedRange: string;
}

function getDensityLevel(total: number): 0 | 1 | 2 | 3 | 4 {
  if (total <= 0) return 0;
  if (total <= 5) return 1;
  if (total <= 15) return 2;
  if (total <= 25) return 3;
  return 4;
}

/**
 * Builds the 52 or 53 ISO-week workload & completion heatmap for a given calendar year.
 */
export function buildYearlyHeatmapData(tasks: GridTask[], year: number): HeatmapWeekCell[] {
  const totalWeeks = getISOWeeksInYear(year);
  const buckets = new Map<string, { total: number; completed: number }>();
  for (const task of tasks) {
    if (!task.title?.trim() || task.isSuspendedInstance) continue;
    const date = getDateStrForTask(task);
    if (!date?.startsWith(year + '-')) continue;
    const info = getISOWeek(new Date(date + 'T00:00:00Z'));
    const key = info.year + '/' + info.weekNumber;
    const cur = buckets.get(key) ?? { total: 0, completed: 0 };
    cur.total++;
    if (task.isCompleted) cur.completed++;
    buckets.set(key, cur);
  }

  const fmtShort = (d: Date) =>
    `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

  const cells: HeatmapWeekCell[] = [];
  // Keep the ISO grid and add the adjacent year's boundary week only when it contains work.
  for (let i = 0; i <= totalWeeks + 1; i++) {
    const isoYear = i === 0 ? year - 1 : i > totalWeeks ? year + 1 : year;
    const w = i === 0 ? getISOWeeksInYear(isoYear) : i > totalWeeks ? 1 : i;
    const counts = buckets.get(isoYear + '/' + w) ?? { total: 0, completed: 0 };
    if (isoYear !== year && !counts.total) continue;
    const range = getWeekDateRange(w, isoYear);
    const rate = counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;

    cells.push({
      weekNumber: w,
      year: isoYear,
      total: counts.total,
      completed: counts.completed,
      rate,
      level: getDensityLevel(counts.total),
      startDateISO: formatDateToISO(range.startDate),
      formattedRange: `${fmtShort(range.startDate)} - ${fmtShort(range.endDate)}`,
    });
  }

  return cells;
}

export type PacingStatus = 'on-track' | 'slight-delay' | 'behind';

export interface YearlyPacingSummary {
  timePercent: number;
  goalPercent: number;
  delta: number;
  status: PacingStatus;
  completedGoals: number;
  totalGoals: number;
}

/**
 * Computes Dual Pacing Velocity Index comparing elapsed year time vs yearly goal completion (FR-04).
 */
export function computeYearlyPacing(
  categories: Category[],
  _tasks: GridTask[],
  selectedYear: number,
  today: Date = new Date()
): YearlyPacingSummary {
  const currentYear = today.getFullYear();
  let timePercent = 0;
  if (selectedYear < currentYear) {
    timePercent = 100;
  } else if (selectedYear > currentYear) {
    timePercent = 0;
  } else {
    const startUtc = Date.UTC(selectedYear, 0, 1);
    const endUtc = Date.UTC(selectedYear + 1, 0, 1);
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const elapsedDays = Math.max(0, Math.floor((todayUtc - startUtc) / 86400000) + 1);
    const totalDays = Math.round((endUtc - startUtc) / 86400000);
    timePercent = Math.max(0, Math.min(100, Math.round((elapsedDays / totalDays) * 100)));
  }

  const eligible = categories.filter(c => c.id !== 'cat-schedule');
  const totalGoals = eligible.length;
  let completedGoals = 0;
  let progressSum = 0;

  for (const cat of eligible) {
    if (cat.goalType === 'numeric' && typeof cat.targetValue === 'number' && cat.targetValue > 0) {
      const cur = Math.max(0, cat.currentValue ?? 0);
      const pct = Math.min(100, Math.round((cur / cat.targetValue) * 100));
      progressSum += pct;
      if (cur >= cat.targetValue || cat.isChecked) completedGoals += 1;
    } else if (cat.isChecked) {
      progressSum += 100;
      completedGoals += 1;
    }
  }

  const goalPercent = totalGoals > 0 ? Math.round(progressSum / totalGoals) : 0;
  const delta = goalPercent - timePercent;
  const status: PacingStatus =
    delta >= -5 ? 'on-track' : delta >= -15 ? 'slight-delay' : 'behind';

  return {
    timePercent,
    goalPercent,
    delta,
    status,
    completedGoals,
    totalGoals,
  };
}

/**
 * Pure stepper helper for numeric goals: clamps currentValue >= 0 and auto-syncs isChecked.
 */
export function adjustNumericGoalCategory(cat: Category, delta: number): Category {
  const nextValue = Math.max(0, (cat.currentValue ?? 0) + delta);
  const nextChecked =
    typeof cat.targetValue === 'number' && cat.targetValue > 0
      ? nextValue >= cat.targetValue
      : cat.isChecked;
  return {
    ...cat,
    currentValue: nextValue,
    isChecked: nextChecked,
  };
}

export const goalQuarters = ['Q1', 'Q2', 'Q3', 'Q4'] as const;
export const quarterMonths = { Q1: 'tháng 1–3', Q2: 'tháng 4–6', Q3: 'tháng 7–9', Q4: 'tháng 10–12' };

export function filterCategoriesByQuarter(categories: Category[], quarter: GoalQuarter): Category[] {
  if (quarter === 'all') return categories;
  return categories.filter(c => c.quarter === quarter);
}
