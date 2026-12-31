import { Area, Category, GridTask, Schedule } from '../types/domain';
import { getDateStrForTask } from './dateUtils';
import { occurrencesInRange } from '../services/scheduleSync';
import { analyzeWeeklyProductivity } from './productivityAdvisor';
import { linkSubjectGoals, computeSemesterWorkloadStats, SemesterWorkloadStats } from './scheduleYearlySync';
import { computeYearlyPacing, filterCategoriesByQuarter } from './yearlyHeatmap';
import { parsePeriodCount } from './scheduleUtils';

import { DAY_ORDER, DAY_SHORT, calcTaskHours, listIsoWeeksInRange, resolvePeriodRange, ReportPeriodType, ReportPeriodSelection, ResolvedPeriodRange, VelocityBucket, SubjectAttendanceStat, PeriodAnalyticsReport } from './periodRangeResolver';
export { resolvePeriodRange };
export type { ReportPeriodType, ReportPeriodSelection, ResolvedPeriodRange, VelocityBucket, SubjectAttendanceStat, PeriodAnalyticsReport };

export function collectTasksForPeriod(
  selection: ReportPeriodSelection,
  allTasks: GridTask[],
  schedules: Schedule[] = [],
  customWeek1StartDate?: string
): GridTask[] {
  const range = resolvePeriodRange(selection, schedules, customWeek1StartDate);
  const regularTasks: GridTask[] = [];
  for (const t of allTasks) {
    if (!t || t.isFromSchedule || !t.title || !t.title.trim()) continue;
    if (t.dayType === 'urgent' && !t.dateStr) {
      if (selection.periodType === 'week' && t.weekNumber === selection.weekNumber && t.year === selection.year) {
        regularTasks.push(t);
      }
      continue;
    }
    const dStr = getDateStrForTask(t);
    if (dStr && dStr >= range.startISO && dStr <= range.endISO) {
      regularTasks.push(t);
    }
  }

  // 2. Schedule tasks merged cleanly across all weeks intersecting [startISO, endISO]
  const targetSchedules: Schedule[] =
    selection.periodType === 'semester' && range.selectedSchedule
      ? [{ ...range.selectedSchedule, isActive: true }]
      : schedules.filter(s => s.isActive);

  return [...regularTasks, ...occurrencesInRange(targetSchedules, allTasks, range.startISO, range.endISO, customWeek1StartDate)];
}

function buildVelocityBuckets(
  range: ResolvedPeriodRange,
  periodTasks: GridTask[]
): VelocityBucket[] {
  const valid = periodTasks.filter(t => t.title && t.title.trim().length > 0);
  const buckets: VelocityBucket[] = [];

  if (range.periodType === 'week') {
    for (const dt of DAY_ORDER) {
      const list = valid.filter(t => t.dayType === dt);
      const completed = list.filter(t => t.isCompleted).length;
      const hours = calcTaskHours(list);
      buckets.push({
        key: dt,
        label: DAY_SHORT[dt],
        shortLabel: DAY_SHORT[dt],
        total: list.length,
        completed,
        hours,
        rate: list.length > 0 ? Math.round((completed / list.length) * 100) : 0,
        dayType: dt,
        isOverload: hours >= 8,
      });
    }
  } else if (range.periodType === 'month') {
    const weeks = listIsoWeeksInRange(range.startISO, range.endISO);
    for (const w of weeks) {
      const list = valid.filter(t => Number(t.weekNumber) === w.weekNumber && Number(t.year) === w.year);
      const completed = list.filter(t => t.isCompleted).length;
      const hours = calcTaskHours(list);
      buckets.push({
        key: `${w.year}-W${w.weekNumber}`,
        label: `Tuần ${w.weekNumber} (${w.startISO.slice(8, 10)}/${w.startISO.slice(5, 7)})`,
        shortLabel: `W${w.weekNumber}`,
        total: list.length,
        completed,
        hours,
        rate: list.length > 0 ? Math.round((completed / list.length) * 100) : 0,
        isOverload: hours >= 45,
      });
    }
  } else if (range.periodType === 'quarter') {
    const startMonth = Number(range.startISO.slice(5, 7));
    const yr = Number(range.startISO.slice(0, 4));
    for (let offset = 0; offset < 3; offset++) {
      const m = startMonth + offset;
      const mStr = String(m).padStart(2, '0');
      const prefix = `${yr}-${mStr}`;
      const list = valid.filter(t => (getDateStrForTask(t) || '').startsWith(prefix));
      const completed = list.filter(t => t.isCompleted).length;
      const hours = calcTaskHours(list);
      buckets.push({
        key: prefix,
        label: `Tháng ${m}/${yr}`,
        shortLabel: `T${m}`,
        total: list.length,
        completed,
        hours,
        rate: list.length > 0 ? Math.round((completed / list.length) * 100) : 0,
      });
    }
  } else if (range.periodType === 'semester') {
    const weeks = listIsoWeeksInRange(range.startISO, range.endISO);
    if (weeks.length <= 24) {
      weeks.forEach((w, idx) => {
        const list = valid.filter(t => Number(t.weekNumber) === w.weekNumber && Number(t.year) === w.year);
        const completed = list.filter(t => t.isCompleted).length;
        const hours = calcTaskHours(list);
        buckets.push({
          key: `${w.year}-W${w.weekNumber}`,
          label: `Tuần HK ${idx + 1} (ISO W${w.weekNumber})`,
          shortLabel: `T${idx + 1}`,
          total: list.length,
          completed,
          hours,
          rate: list.length > 0 ? Math.round((completed / list.length) * 100) : 0,
          isOverload: hours >= 45,
        });
      });
    } else {
      // Long semester (>24 weeks): group cleanly by YYYY-MM
      const monthMap = new Map<string, GridTask[]>();
      for (const t of valid) {
        const dStr = getDateStrForTask(t);
        if (!dStr) continue;
        const mk = dStr.slice(0, 7);
        const arr = monthMap.get(mk) || [];
        arr.push(t);
        monthMap.set(mk, arr);
      }
      Array.from(monthMap.keys())
        .sort()
        .forEach(mk => {
          const list = monthMap.get(mk) || [];
          const completed = list.filter(t => t.isCompleted).length;
          const mNum = Number(mk.slice(5, 7));
          buckets.push({
            key: mk,
            label: `Tháng ${mNum}/${mk.slice(0, 4)}`,
            shortLabel: `T${mNum}`,
            total: list.length,
            completed,
            hours: calcTaskHours(list),
            rate: list.length > 0 ? Math.round((completed / list.length) * 100) : 0,
          });
        });
    }
  } else {
    // Year -> 12 months
    const yr = Number(range.startISO.slice(0, 4));
    for (let m = 1; m <= 12; m++) {
      const mStr = String(m).padStart(2, '0');
      const prefix = `${yr}-${mStr}`;
      const list = valid.filter(t => {
        const dStr = getDateStrForTask(t);
        if (dStr) return dStr.startsWith(prefix);
        return Number(t.year) === yr && Math.min(12, Math.floor((Number(t.weekNumber) - 1) / 4.33) + 1) === m;
      });
      const completed = list.filter(t => t.isCompleted).length;
      buckets.push({
        key: prefix,
        label: `Tháng ${m}/${yr}`,
        shortLabel: `T${m}`,
        total: list.length,
        completed,
        hours: calcTaskHours(list),
        rate: list.length > 0 ? Math.round((completed / list.length) * 100) : 0,
      });
    }
  }

  let bestIdx = -1;
  let maxCompleted = 0;
  buckets.forEach((b, i) => {
    if (b.completed > maxCompleted) {
      maxCompleted = b.completed;
      bestIdx = i;
    }
  });
  if (bestIdx >= 0) {
    buckets[bestIdx].isBest = true;
  }

  return buckets;
}

function buildSemesterSummary(
  targetSchedules: Schedule[],
  periodTasks: GridTask[],
  scheduleName: string
): { scheduleName: string; stats: SemesterWorkloadStats; subjectStats: SubjectAttendanceStat[] } {
  const normalizedSchedules = targetSchedules.map(s => ({ ...s, isActive: true }));
  const stats = computeSemesterWorkloadStats(normalizedSchedules, periodTasks);
  const subjectStats: SubjectAttendanceStat[] = [];

  for (const sch of normalizedSchedules) {
    for (const sub of sch.subjects || []) {
      const subTasks = periodTasks.filter(
        t => t.scheduleId === sch.id && t.scheduleSubjectId === sub.id
      );
      const completedSessions = subTasks.filter(t => !t.isSuspendedInstance && t.isCompleted).length;
      const totalSessions = subTasks.filter(t => !t.isSuspendedInstance).length;
      const hasAbsences = Object.values(sch.weekScheduleOverrides ?? {}).flat()
        .some(o => o.subjectId === sub.id && o.status === 'absent_personal');
      const absentCount = hasAbsences ? subTasks.filter(t => t.absence === 'personal').length : Number(sub.absentCount) || 0;
      const denom = Math.max(1, Number(sub.totalSessions) || totalSessions || 15);
      const absenceRate = Math.round((absentCount / denom) * 100);

      subjectStats.push({
        subjectId: sub.id,
        name: sub.name,
        code: sub.code,
        classType: sub.classType,
        periodsPerWeek: parsePeriodCount(sub.periods) || 3,
        completedSessions,
        totalSessions,
        absentCount,
        absenceRate,
        isWarning: absenceRate >= 20,
      });
    }
  }

  return { scheduleName, stats, subjectStats };
}

export function buildPeriodAnalyticsReport(
  selection: ReportPeriodSelection,
  allTasks: GridTask[],
  categories: Category[],
  areas: Area[] = [],
  schedules: Schedule[] = [],
  customWeek1StartDate?: string,
  options?: { includePrevDelta?: boolean }
): PeriodAnalyticsReport {
  const range = resolvePeriodRange(selection, schedules, customWeek1StartDate);
  const collected = collectTasksForPeriod(selection, allTasks, schedules, customWeek1StartDate);
  const tasks = linkSubjectGoals(collected.filter(t => !t.isSuspendedInstance && getDateStrForTask(t)), categories);
  const productivity = analyzeWeeklyProductivity(tasks, categories, areas);

  let scoreDelta: number | null = null;
  if (options?.includePrevDelta !== false && range.prevSelection) {
    const prevTasks = collectTasksForPeriod(
      range.prevSelection,
      allTasks,
      schedules,
      customWeek1StartDate
    );
    if (prevTasks.length > 0) {
      const prevProd = analyzeWeeklyProductivity(prevTasks.filter(t => getDateStrForTask(t)), categories, areas);
      if (productivity.focusScore !== null && prevProd.focusScore !== null) {
        scoreDelta = productivity.focusScore - prevProd.focusScore;
      }
    }
  }

  const deltaComparisonLabelMap: Record<ReportPeriodType, string> = {
    week: 'so với tuần trước',
    month: 'so với tháng trước',
    quarter: 'so với quý trước',
    semester: 'so với học kỳ trước',
    year: 'so với năm trước',
  };

  const regularTasks = tasks.filter(t => !t.isFromSchedule);
  const scheduleTasks = tasks.filter(t => t.isFromSchedule);
  const sourceBreakdown = {
    undated: collected.filter(t => t.dayType === 'urgent' && !t.dateStr).length,
    schoolBreaks: collected.filter(t => t.absence === 'school').length,
    personalAbsences: collected.filter(t => t.absence === 'personal').length,
    regularTotal: regularTasks.length,
    regularCompleted: regularTasks.filter(t => t.isCompleted).length,
    scheduleTotal: scheduleTasks.length,
    scheduleCompleted: scheduleTasks.filter(t => t.isCompleted).length,
  };

  const velocityBuckets = buildVelocityBuckets(range, tasks);
  const dailyAvgHours = Math.round((productivity.totalHoursScheduled / Math.max(1, range.daysCount)) * 10) / 10;

  let semesterSummary: PeriodAnalyticsReport['semesterSummary'] = null;
  if (selection.periodType === 'semester' && range.selectedSchedule) {
    semesterSummary = buildSemesterSummary([range.selectedSchedule], collected, range.label);
  } else if (selection.periodType === 'year') {
    const activeSchedules = schedules.filter(s => s.isActive);
    if (activeSchedules.length > 0) {
      semesterSummary = buildSemesterSummary(
        activeSchedules,
        collected,
        activeSchedules.map(s => s.semester || s.name).join(' • ')
      );
    }
  }

  let yearlySummary: PeriodAnalyticsReport['yearlySummary'] = null;
  if (selection.periodType === 'year') {
    const pacing = computeYearlyPacing(categories, tasks, selection.year);
    yearlySummary = {
      areaCount: areas.length,
      categoryCount: categories.length,
      totalTasks: productivity.totalTasks,
      completedTasks: productivity.completedTasks,
      completionRate: productivity.completionRate,
      pacing,
    };
  }

  let quarterGoalsSummary: PeriodAnalyticsReport['quarterGoalsSummary'] = null;
  if (selection.periodType === 'quarter') {
    const q = ([1, 2, 3, 4].includes(Number(selection.quarter)) ? Number(selection.quarter) : 1) as 1 | 2 | 3 | 4;
    const qKey = `Q${q}` as 'Q1' | 'Q2' | 'Q3' | 'Q4';
    const qGoals = filterCategoriesByQuarter(categories, qKey);
    const pacing = computeYearlyPacing(qGoals, tasks, selection.year);
    quarterGoalsSummary = {
      quarter: qKey,
      totalGoals: qGoals.length,
      completedGoals: pacing.completedGoals,
      avgProgress: pacing.goalPercent,
      goals: qGoals,
    };
  }

  return {
    selection,
    range,
    tasks,
    productivity,
    scoreDelta,
    deltaComparisonLabel: deltaComparisonLabelMap[selection.periodType],
    dailyAvgHours,
    velocityBuckets,
    sourceBreakdown,
    semesterSummary,
    yearlySummary,
    quarterGoalsSummary,
  };
}
