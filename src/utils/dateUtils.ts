import { DayType, WeekInfo, DayStats, GridTask, Schedule } from '../types/domain';

export function getISOWeek(date: Date): { weekNumber: number; year: number } {
  const isUtcMidnight = date.getUTCHours() === 0 && date.getUTCMinutes() === 0 && date.getUTCSeconds() === 0 && date.getUTCMilliseconds() === 0;
  const year = isUtcMidnight ? date.getUTCFullYear() : date.getFullYear();
  const month = isUtcMidnight ? date.getUTCMonth() : date.getMonth();
  const day = isUtcMidnight ? date.getUTCDate() : date.getDate();

  const d = new Date(Date.UTC(year, month, day));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNumber = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { weekNumber, year: d.getUTCFullYear() };
}

export function getISOWeeksInYear(year: number): 52 | 53 {
  return getISOWeek(new Date(Date.UTC(year, 11, 28))).weekNumber === 53 ? 53 : 52;
}

export function getWeekDateRange(weekNumber: number, year: number): { startDate: Date; endDate: Date } {
  // ISO 8601 Week 1 always contains January 4th
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const monWeek1 = new Date(Date.UTC(year, 0, 4 - jan4Day + 1));
  const startDate = new Date(monWeek1.getTime() + (weekNumber - 1) * 7 * 86400000);
  const endDate = new Date(startDate.getTime() + 6 * 86400000);

  return { startDate, endDate };
}

export function formatDateToISO(d: Date): string {
  if (d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0 && d.getUTCMilliseconds() === 0) {
    return d.toISOString().slice(0, 10);
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateVN(d: Date): string {
  const isUtcMidnight = d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0 && d.getUTCMilliseconds() === 0;
  const day = String(isUtcMidnight ? d.getUTCDate() : d.getDate()).padStart(2, '0');
  const month = String((isUtcMidnight ? d.getUTCMonth() : d.getMonth()) + 1).padStart(2, '0');
  return `${day}/${month}`;
}

/**
 * Chuẩn hóa bất kỳ ngày nào về 00:00:00 UTC của ngày Thứ Hai đầu tuần tương ứng.
 * Xử lý an toàn cả Date object lẫn ISO string ("YYYY-MM-DD").
 */
export function getMondayOfDate(date: Date | string): Date {
  const isoStr = typeof date === 'string' ? date.slice(0, 10) : formatDateToISO(date);
  const [y, m, d] = isoStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  const day = utcDate.getUTCDay() || 7; // 1 (Mon) .. 7 (Sun)
  const monday = new Date(utcDate.getTime() - (day - 1) * 86400000);
  return monday;
}

/**
 * Tính số tuần học kỳ dựa trên mốc ngày bắt đầu Tuần 1.
 * - Tự động chuẩn hóa về ngày Thứ Hai đầu tuần.
 * Tuần ngay trước mốc là 0. Không quay vòng khi sang năm mới.
 */
export function calculateAcademicWeek(currentDate: Date | string, week1StartDate: string): number {
  const diff = getMondayOfDate(currentDate).getTime() - getMondayOfDate(week1StartDate).getTime();
  return 1 + diff / (7 * 86400000);
}

export function firstTeachingWeek(s: Pick<Schedule, 'startWeek' | 'applyMode' | 'endDate'>) {
  return s.applyMode === 'date' || (!s.applyMode && s.endDate) ? 1 : s.startWeek;
}

export function semesterWeeks(s: Pick<Schedule, 'startDate' | 'endDate' | 'endWeek' | 'applyMode'>) {
  return s.applyMode !== 'week' && s.startDate && s.endDate ? calculateAcademicWeek(s.endDate, s.startDate) : s.endWeek;
}

export function teachingWeekDates(week: number, anchor: string | number, exactEnd?: string) {
  const monday = typeof anchor === 'string' ? getMondayOfDate(anchor) : getWeekDateRange(1, anchor).startDate;
  const day = (offset: number) => formatDateToISO(new Date(monday.getTime() + offset * 86400000));
  const start = day((week - 1) * 7);
  const end = day(week * 7 - 1);
  return {
    start: exactEnd && typeof anchor === 'string' && start < anchor ? anchor : start,
    end: exactEnd && end > exactEnd ? exactEnd : end,
  };
}

export function scheduleWeekBounds(s: Pick<Schedule, 'startDate' | 'startWeek' | 'endWeek'>, year = getISOWeek(new Date()).year, sharedStart?: string) {
  const anchor = s.startDate || sharedStart || year;
  const last = typeof anchor === 'number' ? Math.min(s.endWeek, getISOWeeksInYear(anchor)) : s.endWeek;
  return { last, startISO: teachingWeekDates(s.startWeek, anchor).start, endISO: teachingWeekDates(last, anchor).end };
}

export function formatScheduleRange(
  s: Pick<Schedule, 'startDate' | 'endDate' | 'startWeek' | 'endWeek' | 'applyMode'>,
  isoYear?: number, sharedStart?: string
) {
  const label = (week: number, date: string) => 'Tuần ' + week + ' · ' + date.split('-').reverse().join('/');
  if (s.applyMode === 'date' || (!s.applyMode && s.endDate)) {
    if (!s.startDate || !s.endDate || s.endDate < s.startDate) return '';
    return label(1, s.startDate) + ' – ' + label(semesterWeeks(s), s.endDate);
  }
  const { startWeek, endWeek } = s;
  if (!Number.isInteger(startWeek) || !Number.isInteger(endWeek) ||
      startWeek < 1 || endWeek > 53 || startWeek > endWeek) return '';
  if (!s.startDate && !sharedStart && !isoYear) return '';
  const { last, startISO, endISO } = scheduleWeekBounds(s, isoYear, sharedStart);
  if (startWeek > last) return 'Năm ISO ' + isoYear + ' không có tuần ' + startWeek + '.';
  return label(startWeek, startISO) + ' – ' + label(last, endISO);
}

export function weekLabels(info: WeekInfo) {
  const iso = 'Tuần ' + info.weekNumber + '/' + getISOWeeksInYear(info.year) + ' · ' + info.year;
  if (info.displayWeekMode === 'iso') return [iso];
  const name = info.semesterName || 'Học kỳ';
  const label = info.semesterStatus === 'before' ? 'Trước ' + name :
    info.semesterStatus === 'after' ? 'Hết ' + name :
    info.academicWeekNumber ? 'Tuần ' + info.academicWeekNumber + ' (' + name + ')' : '';
  if (!label) return [iso];
  return info.displayWeekMode === 'semester' ? [label] : [label, iso];
}

export function formatWeekLabel(info: WeekInfo) {
  return weekLabels(info).join('  |  ');
}

export function formatWeekRange(startDate: Date, endDate: Date) {
  const startYear = formatDateToISO(startDate).slice(0, 4);
  const endYear = formatDateToISO(endDate).slice(0, 4);
  return formatDateVN(startDate) + (startYear === endYear ? '' : '/' + startYear) +
    ' - ' + formatDateVN(endDate) + '/' + endYear;
}

export function getWeekInfoByOffset(
  currentDate: Date,
  offsetWeeks: number = 0,
  customWeek1StartDate?: string,
  semesterName?: string,
  weekDisplayMode: 'iso' | 'semester' | 'both' = 'both',
  lastWeek?: number
): WeekInfo {
  const isUtcMidnight =
    currentDate.getUTCHours() === 0 &&
    currentDate.getUTCMinutes() === 0 &&
    currentDate.getUTCSeconds() === 0 &&
    currentDate.getUTCMilliseconds() === 0;
  const targetDate = isUtcMidnight
    ? new Date(currentDate.getTime() + offsetWeeks * 7 * 86400000)
    : (() => {
        const d = new Date(currentDate);
        d.setDate(d.getDate() + offsetWeeks * 7);
        return d;
      })();

  const { weekNumber, year } = getISOWeek(targetDate);
  const { startDate, endDate } = getWeekDateRange(weekNumber, year);

  const startStr = formatDateToISO(startDate);
  const endStr = formatDateToISO(endDate);
  const formattedRange = formatWeekRange(startDate, endDate);

  const academicWeekNumber = customWeek1StartDate
    ? calculateAcademicWeek(startDate, customWeek1StartDate)
    : undefined;

  const semesterStatus = academicWeekNumber === undefined ? undefined :
    academicWeekNumber < 1 ? 'before' : lastWeek && academicWeekNumber > lastWeek ? 'after' : undefined;
  return {
    weekNumber,
    year,
    startDate: startStr,
    endDate: endStr,
    formattedRange,
    semesterStatus,
    academicWeekNumber: semesterStatus ? undefined : academicWeekNumber,
    semesterName,
    displayWeekMode: weekDisplayMode,
  };
}

export function getWeekOffsetForDate(targetDateStr: string, baseDate: Date = new Date()): number {
  const targetMonday = getMondayOfDate(targetDateStr).getTime();
  const baseMonday = getMondayOfDate(baseDate).getTime();

  const diffDays = Math.round((targetMonday - baseMonday) / 86400000);
  return Math.round(diffDays / 7);
}

export interface DayColumnInfo {
  dayType: DayType;
  name: string;
  dateStr: string;
  formattedDisplay: string;
  isToday: boolean;
}

export function getDayColumnsForWeek(weekInfo: WeekInfo): DayColumnInfo[] {
  const dayTypes: { type: DayType; name: string }[] = [
    { type: 'mon', name: 'THỨ HAI' },
    { type: 'tue', name: 'THỨ BA' },
    { type: 'wed', name: 'THỨ TƯ' },
    { type: 'thu', name: 'THỨ NĂM' },
    { type: 'fri', name: 'THỨ SÁU' },
    { type: 'sat', name: 'THỨ BẢY' },
    { type: 'sun', name: 'CHỦ NHẬT' },
  ];

  const [sYear, sMonth, sDay] = weekInfo.startDate.split('-').map(Number);
  const startUtc = Date.UTC(sYear, sMonth - 1, sDay);
  const todayStr = formatDateToISO(new Date());

  return dayTypes.map((d, index) => {
    const dayDate = new Date(startUtc + index * 86400000);
    const dateStr = formatDateToISO(dayDate);
    const formattedDisplay = `(${formatDateVN(dayDate)})`;
    const isToday = dateStr === todayStr;

    return {
      dayType: d.type,
      name: d.name,
      dateStr,
      formattedDisplay,
      isToday,
    };
  });
}

export function getTodayDayType(date: Date = new Date()): DayType {
  const day = date.getDay(); // 0 is Sun, 1 is Mon, 2 is Tue, 3 is Wed, 4 is Thu, 5 is Fri, 6 is Sat
  const map: Record<number, DayType> = {
    0: 'sun',
    1: 'mon',
    2: 'tue',
    3: 'wed',
    4: 'thu',
    5: 'fri',
    6: 'sat',
  };
  return map[day] || 'mon';
}

export interface MonthCalendarDay {
  dayNumber: number;
  dateStr: string;
  isCurrentMonth: boolean;
  isInSelectedWeek: boolean;
  isToday: boolean;
  isSelected?: boolean;
}

export function shiftCalendarDate(dateStr: string, unit: 'day' | 'week' | 'month', amount: number): string {
  const date = new Date(dateStr);
  if (unit === 'month') {
    const day = date.getUTCDate();
    date.setUTCMonth(date.getUTCMonth() + amount, 1);
    const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0));
    date.setUTCDate(Math.min(day, last.getUTCDate()));
  } else {
    date.setUTCDate(date.getUTCDate() + amount * (unit === 'week' ? 7 : 1));
  }
  return formatDateToISO(date);
}

export function getMonthCalendarGrid(week: WeekInfo, selectedDateStr?: string) {
  // A January date can be in the previous ISO year. The month follows the selected civil date.
  const selected = selectedDateStr && selectedDateStr >= week.startDate && selectedDateStr <= week.endDate
    ? selectedDateStr : week.startDate;
  const [year, month] = selected.split('-').map(Number);
  const first = getMondayOfDate(selected.slice(0, 7) + '-01');
  const last = new Date(Date.UTC(year, month, 0));
  last.setUTCDate(last.getUTCDate() + (7 - last.getUTCDay()) % 7);
  const today = formatDateToISO(new Date());
  const days: MonthCalendarDay[] = [];
  for (const day = first; day <= last; day.setUTCDate(day.getUTCDate() + 1)) {
    const dateStr = formatDateToISO(day);
    days.push({
      dayNumber: day.getUTCDate(),
      dateStr,
      isCurrentMonth: day.getUTCMonth() + 1 === month,
      isInSelectedWeek: dateStr >= week.startDate && dateStr <= week.endDate,
      isToday: dateStr === today,
      isSelected: dateStr === selectedDateStr,
    });
  }
  return { year, month, monthName: 'Tháng ' + month + ' / ' + year, days };
}

export function calculateStats(tasks: GridTask[]): DayStats {
  const valid = (tasks || []).filter(t => t && !t.isSuspendedInstance &&
    (t.dayType !== 'urgent' || t.dateStr) && typeof t.title === 'string' && t.title.trim().length > 0);
  const total = valid.length;
  const completed = valid.filter(t => Boolean(t.isCompleted)).length;
  const pending = Math.max(0, total - completed);
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    pending,
    percentage,
  };
}

/**
 * Resolves the authoritative ISO date (YYYY-MM-DD) for a task.
 * If the task has dayType ('mon'..'sun'), weekNumber, and year,
 * it computes the date mathematically from the ISO week start date.
 * Otherwise falls back to task.dateStr.
 */
export function getDateStrForTask(task: {
  dateStr?: string;
  weekNumber?: number;
  year?: number;
  dayType?: DayType;
}): string | null {
  const dayOffsets: Record<string, number> = {
    mon: 0,
    tue: 1,
    wed: 2,
    thu: 3,
    fri: 4,
    sat: 5,
    sun: 6,
  };

  if (task.dayType && task.dayType in dayOffsets && task.weekNumber && task.year) {
    const range = getWeekDateRange(Number(task.weekNumber), Number(task.year));
    const targetDate = new Date(range.startDate.getTime() + dayOffsets[task.dayType] * 86400000);
    return formatDateToISO(targetDate);
  }

  if (task.dateStr && typeof task.dateStr === 'string' && task.dateStr.trim().length > 0) {
    return task.dateStr.trim();
  }

  return null;
}
