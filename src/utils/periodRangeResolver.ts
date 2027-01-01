import { effectiveEndMinutes, timeToMinutes } from './ganttLayout';
import { Category, DayType, GridTask, Schedule } from '../types/domain';
import { scheduleWeekBounds, formatDateToISO, formatDateVN, getISOWeek, getISOWeeksInYear, getMondayOfDate, getWeekDateRange } from './dateUtils';
import { ProductivityReport } from './productivityAdvisor';
import { SemesterWorkloadStats } from './scheduleYearlySync';
import { YearlyPacingSummary } from './yearlyHeatmap';


export type ReportPeriodType = 'week' | 'month' | 'quarter' | 'semester' | 'year';

export interface ReportPeriodSelection {
  periodType: ReportPeriodType;
  year: number;
  weekNumber?: number;
  month?: number; // 1..12
  quarter?: 1 | 2 | 3 | 4;
  semesterScheduleId?: string;
}

export interface ResolvedPeriodRange {
  periodType: ReportPeriodType;
  startISO: string;
  endISO: string;
  label: string;
  shortTag: string;
  dateRangeLabel: string;
  daysCount: number;
  prevSelection: ReportPeriodSelection | null;
  nextSelection: ReportPeriodSelection | null;
  selectedSchedule?: Schedule;
}

export interface VelocityBucket {
  key: string;
  label: string;
  shortLabel: string;
  total: number;
  completed: number;
  hours: number;
  rate: number;
  dayType?: DayType;
  isBest?: boolean;
  isOverload?: boolean;
}

export interface SubjectAttendanceStat {
  subjectId: string;
  name: string;
  code: string;
  classType: string;
  periodsPerWeek: number;
  completedSessions: number;
  totalSessions: number;
  absentCount: number;
  absenceRate: number;
  isWarning: boolean;
}

export interface PeriodAnalyticsReport {
  selection: ReportPeriodSelection;
  range: ResolvedPeriodRange;
  tasks: GridTask[];
  productivity: ProductivityReport;
  scoreDelta: number | null;
  deltaComparisonLabel: string;
  dailyAvgHours: number;
  velocityBuckets: VelocityBucket[];
  sourceBreakdown: {
    undated: number;
    schoolBreaks: number;
    personalAbsences: number;
    regularTotal: number;
    regularCompleted: number;
    scheduleTotal: number;
    scheduleCompleted: number;
  };
  semesterSummary: {
    scheduleName: string;
    stats: SemesterWorkloadStats;
    subjectStats: SubjectAttendanceStat[];
  } | null;
  yearlySummary: {
    areaCount: number;
    categoryCount: number;
    totalTasks: number;
    completedTasks: number;
    completionRate: number;
    pacing: YearlyPacingSummary;
  } | null;
  quarterGoalsSummary: {
    quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
    totalGoals: number;
    completedGoals: number;
    avgProgress: number;
    goals: Category[];
  } | null;
}

export const DAY_ORDER: DayType[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const DAY_SHORT: Record<DayType, string> = {
  urgent: 'Gấp',
  mon: 'T2',
  tue: 'T3',
  wed: 'T4',
  thu: 'T5',
  fri: 'T6',
  sat: 'T7',
  sun: 'CN',
};

export function calcTaskHours(list: GridTask[]): number {
  let mins = 0;
  for (const t of list) {
    const s = timeToMinutes(t.startTime);
    if (s >= 0) mins += effectiveEndMinutes(s, timeToMinutes(t.endTime)) - s;
  }
  return Math.round((mins / 60) * 10) / 10;
}

function fmtVnRange(startISO: string, endISO: string): string {
  const [sy, sm, sd] = startISO.split('-').map(Number);
  const [ey, em, ed] = endISO.split('-').map(Number);
  const s = new Date(Date.UTC(sy, sm - 1, sd));
  const e = new Date(Date.UTC(ey, em - 1, ed));
  return `${formatDateVN(s)}/${sy} – ${formatDateVN(e)}/${ey}`;
}

function diffDaysInclusive(startISO: string, endISO: string): number {
  const [sy, sm, sd] = startISO.split('-').map(Number);
  const [ey, em, ed] = endISO.split('-').map(Number);
  const ms = Date.UTC(ey, em - 1, ed) - Date.UTC(sy, sm - 1, sd);
  return Math.max(1, Math.round(ms / 86400000) + 1);
}

export function listIsoWeeksInRange(
  startISO: string,
  endISO: string
): Array<{ weekNumber: number; year: number; startISO: string; endISO: string }> {
  const startMon = getMondayOfDate(startISO);
  const endMon = getMondayOfDate(endISO);
  const weeks: Array<{ weekNumber: number; year: number; startISO: string; endISO: string }> = [];
  for (let ms = startMon.getTime(); ms <= endMon.getTime(); ms += 7 * 86400000) {
    const mon = new Date(ms);
    const sun = new Date(ms + 6 * 86400000);
    const info = getISOWeek(mon);
    weeks.push({
      weekNumber: info.weekNumber,
      year: info.year,
      startISO: formatDateToISO(mon),
      endISO: formatDateToISO(sun),
    });
  }
  return weeks;
}

export function resolveSemesterDates(
  sch: Schedule,
  fallbackYear: number,
  customWeek1StartDate?: string
): { startISO: string; endISO: string } {
  const hasDates = Boolean(sch.startDate && sch.endDate);
  if ((sch.applyMode === 'date' || hasDates) && sch.startDate && sch.endDate) {
    return sch.startDate <= sch.endDate
      ? { startISO: sch.startDate.slice(0, 10), endISO: sch.endDate.slice(0, 10) }
      : { startISO: sch.endDate.slice(0, 10), endISO: sch.startDate.slice(0, 10) };
  }
  const { startISO, endISO } = scheduleWeekBounds(sch, fallbackYear, customWeek1StartDate);
  return { startISO, endISO };
}

export function periodAtDate(type: Exclude<ReportPeriodType, 'semester'>, dateISO: string): ReportPeriodSelection {
  const [year, month] = dateISO.split('-').map(Number);
  if (type === 'week') return { periodType: type, ...getISOWeek(new Date(dateISO + 'T00:00:00Z')) };
  if (type === 'month') return { periodType: type, year, month };
  if (type === 'quarter') return { periodType: type, year, quarter: Math.ceil(month / 3) as 1 | 2 | 3 | 4 };
  return { periodType: type, year };
}

export function resolvePeriodRange(
  selection: ReportPeriodSelection,
  schedules: Schedule[] = [],
  customWeek1StartDate?: string
): ResolvedPeriodRange {
  const year = Number(selection.year) || new Date().getFullYear();

  if (selection.periodType === 'week') {
    const maxW = getISOWeeksInYear(year);
    const w = Math.max(1, Math.min(maxW, Number(selection.weekNumber) || 1));
    const { startDate, endDate } = getWeekDateRange(w, year);
    const startISO = formatDateToISO(startDate);
    const endISO = formatDateToISO(endDate);
    const prevSelection: ReportPeriodSelection =
      w > 1
        ? { periodType: 'week', year, weekNumber: w - 1 }
        : { periodType: 'week', year: year - 1, weekNumber: getISOWeeksInYear(year - 1) };
    const nextSelection: ReportPeriodSelection =
      w < maxW
        ? { periodType: 'week', year, weekNumber: w + 1 }
        : { periodType: 'week', year: year + 1, weekNumber: 1 };
    return {
      periodType: 'week',
      startISO,
      endISO,
      label: `Tuần ${w} / ${year}`,
      shortTag: `Tuần ${w} • ${year}`,
      dateRangeLabel: fmtVnRange(startISO, endISO),
      daysCount: 7,
      prevSelection,
      nextSelection,
    };
  }

  if (selection.periodType === 'month') {
    const m = Math.max(1, Math.min(12, Number(selection.month) || 1));
    const start = new Date(Date.UTC(year, m - 1, 1));
    const end = new Date(Date.UTC(year, m, 0));
    const startISO = formatDateToISO(start);
    const endISO = formatDateToISO(end);
    const prevSelection: ReportPeriodSelection =
      m > 1 ? { periodType: 'month', year, month: m - 1 } : { periodType: 'month', year: year - 1, month: 12 };
    const nextSelection: ReportPeriodSelection =
      m < 12 ? { periodType: 'month', year, month: m + 1 } : { periodType: 'month', year: year + 1, month: 1 };
    return {
      periodType: 'month',
      startISO,
      endISO,
      label: `Tháng ${m} / ${year}`,
      shortTag: `T${m} • ${year}`,
      dateRangeLabel: fmtVnRange(startISO, endISO),
      daysCount: diffDaysInclusive(startISO, endISO),
      prevSelection,
      nextSelection,
    };
  }

  if (selection.periodType === 'quarter') {
    const q = ([1, 2, 3, 4].includes(Number(selection.quarter)) ? Number(selection.quarter) : 1) as 1 | 2 | 3 | 4;
    const startM = (q - 1) * 3 + 1;
    const endM = q * 3;
    const startISO = formatDateToISO(new Date(Date.UTC(year, startM - 1, 1)));
    const endISO = formatDateToISO(new Date(Date.UTC(year, endM, 0)));
    const prevSelection: ReportPeriodSelection =
      q > 1
        ? { periodType: 'quarter', year, quarter: (q - 1) as 1 | 2 | 3 | 4 }
        : { periodType: 'quarter', year: year - 1, quarter: 4 };
    const nextSelection: ReportPeriodSelection =
      q < 4
        ? { periodType: 'quarter', year, quarter: (q + 1) as 1 | 2 | 3 | 4 }
        : { periodType: 'quarter', year: year + 1, quarter: 1 };
    return {
      periodType: 'quarter',
      startISO,
      endISO,
      label: `Quý ${q} / ${year} (T${startM}–T${endM})`,
      shortTag: `Q${q} • ${year}`,
      dateRangeLabel: fmtVnRange(startISO, endISO),
      daysCount: diffDaysInclusive(startISO, endISO),
      prevSelection,
      nextSelection,
    };
  }

  if (selection.periodType === 'semester') {
    const selectedSchedule =
      schedules.find(s => s.id === selection.semesterScheduleId) ||
      schedules.find(s => s.isActive) ||
      schedules[0];

    if (selectedSchedule) {
      const { startISO, endISO } = resolveSemesterDates(selectedSchedule, year, customWeek1StartDate);
      const idx = schedules.findIndex(s => s.id === selectedSchedule.id);
      const prevSch = schedules.length > 1 && idx > 0 ? schedules[idx - 1] : null;
      const nextSch = schedules.length > 1 && idx < schedules.length - 1 ? schedules[idx + 1] : null;
      const labelName = selectedSchedule.semester || selectedSchedule.name;
      return {
        periodType: 'semester',
        startISO,
        endISO,
        label: labelName,
        shortTag: selectedSchedule.academicYear ? `${labelName} • ${selectedSchedule.academicYear}` : labelName,
        dateRangeLabel: startISO > endISO ? 'Năm ISO ' + year + ' không có tuần 53' : fmtVnRange(startISO, endISO),
        daysCount: startISO > endISO ? 0 : diffDaysInclusive(startISO, endISO),
        prevSelection: prevSch
          ? { periodType: 'semester', year, semesterScheduleId: prevSch.id }
          : null,
        nextSelection: nextSch
          ? { periodType: 'semester', year, semesterScheduleId: nextSch.id }
          : null,
        selectedSchedule,
      };
    }

    // Fallback when no Schedule exists yet
    const startISO = `${year}-09-01`;
    const endISO = `${year}-12-31`;
    return {
      periodType: 'semester',
      startISO,
      endISO,
      label: `Học kỳ 1 / ${year}`,
      shortTag: `HK1 • ${year}`,
      dateRangeLabel: fmtVnRange(startISO, endISO),
      daysCount: diffDaysInclusive(startISO, endISO),
      prevSelection: { periodType: 'semester', year: year - 1 },
      nextSelection: { periodType: 'semester', year: year + 1 },
    };
  }

  // Year
  const startISO = `${year}-01-01`;
  const endISO = `${year}-12-31`;
  return {
    periodType: 'year',
    startISO,
    endISO,
    label: `Năm ${year}`,
    shortTag: `Năm ${year}`,
    dateRangeLabel: fmtVnRange(startISO, endISO),
    daysCount: diffDaysInclusive(startISO, endISO),
    prevSelection: { periodType: 'year', year: year - 1 },
    nextSelection: { periodType: 'year', year: year + 1 },
  };
}
