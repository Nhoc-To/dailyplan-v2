import { DayType, GridTask, Schedule, SubjectClassType, WeekScheduleOverride } from '../types/domain';
import {
  calculateAcademicWeek,
  formatDateToISO,
  getDateStrForTask,
  getISOWeek,
  getMondayOfDate,
  getWeekDateRange,
} from '../utils/dateUtils';

const DAY_INDEX_MAP: Record<DayType, number> = {
  urgent: -1,
  mon: 0,
  tue: 1,
  wed: 2,
  thu: 3,
  fri: 4,
  sat: 5,
  sun: 6,
};

export function makeupKey(o: WeekScheduleOverride) {
  return o.id || [o.makeUpDay, o.makeUpStartTime, o.makeUpEndTime].join('-');
}

export function belongsToSchedule(t: GridTask, scheduleId: string) {
  if (!t.isFromSchedule || !t.scheduleSubjectId) return false;
  if (t.scheduleId) return t.scheduleId === scheduleId;
  const base = scheduleId + '-' + t.scheduleSubjectId + '-' + t.weekNumber + '-' + t.year;
  return t.id === 'task-sch-' + base || t.id.startsWith('task-sch-makeup-' + base + '-');
}

/**
 * Đồng bộ các môn học của TKB đang kích hoạt sang danh sách nhiệm vụ tuần (GridTask).
 * Giữ nguyên trạng thái hoàn thành (checkbox) của người dùng nếu task đã tồn tại.
 */
export function syncSchedulesToWeek(
  schedules: Schedule[],
  currentTasks: GridTask[],
  weekNumber: number,
  year: number,
  academicWeekNumber?: number
): GridTask[] {
  const { startDate: wStart, endDate: wEnd } = getWeekDateRange(Number(weekNumber), Number(year));
  const weekStartStr = formatDateToISO(wStart);
  const weekEndStr = formatDateToISO(wEnd);
  const fallbackWeek =
    academicWeekNumber !== undefined && Number.isFinite(Number(academicWeekNumber))
      ? Number(academicWeekNumber)
      : Number(weekNumber);

  const teachingWeek = (s: Schedule) => s.startDate ? calculateAcademicWeek(wStart, s.startDate) : fallbackWeek;
  const activeSchedules = schedules.filter(s => {
    if (!s.isActive) return false;
    const isDateMode = s.applyMode === 'date' || (Boolean(s.startDate) && Boolean(s.endDate));
    if (isDateMode && s.startDate && s.endDate) {
      return !(weekEndStr < s.startDate || weekStartStr > s.endDate);
    }
    return teachingWeek(s) >= s.startWeek && teachingWeek(s) <= s.endWeek;
  });

  const otherTasks: GridTask[] = [];
  const thisWeekScheduleTasks: GridTask[] = [];
  for (const t of currentTasks) {
    if (!t.isFromSchedule) otherTasks.push(t);
    else if (Number(t.weekNumber) === weekNumber && Number(t.year) === year) thisWeekScheduleTasks.push(t);
    else if (schedules.some(s => belongsToSchedule(t, s.id) && s.subjects.some(sub => sub.id === t.scheduleSubjectId))) otherTasks.push(t);
  }

  if (activeSchedules.length === 0) {
    return otherTasks;
  }

  const generatedScheduleTasks: GridTask[] = [];

  activeSchedules.forEach(schedule => {
    const effectiveWeek = teachingWeek(schedule);
    const overridesForWeek = (schedule.weekScheduleOverrides?.[Number(weekNumber)] ?? []).filter(o => o.year === year && o.weekNumber === weekNumber);

    (schedule.subjects || []).forEach((subject, idx) => {
      if (subject.startWeek !== undefined && effectiveWeek < subject.startWeek) return;
      if (subject.endWeek !== undefined && effectiveWeek > subject.endWeek) return;
      if (subject.frequency === 'even' && effectiveWeek % 2 !== 0) return;
      if (subject.frequency === 'odd' && effectiveWeek % 2 === 0) return;
      if (
        subject.frequency === 'custom' &&
        Array.isArray(subject.customWeeks) &&
        !subject.customWeeks.includes(effectiveWeek)
      ) {
        return;
      }

      const dayIdx = DAY_INDEX_MAP[subject.dayType];
      let subjectDateStr: string | undefined = undefined;
      if (dayIdx >= 0) {
        subjectDateStr = formatDateToISO(new Date(wStart.getTime() + dayIdx * 86400000));
      }

      const isDateMode =
        schedule.applyMode === 'date' || (Boolean(schedule.startDate) && Boolean(schedule.endDate));
      if (isDateMode && schedule.startDate && schedule.endDate && subjectDateStr) {
        if (subjectDateStr < schedule.startDate || subjectDateStr > schedule.endDate) {
          return;
        }
      }

      const taskId = `task-sch-${schedule.id}-${subject.id}-${weekNumber}-${year}`;
      const existing = thisWeekScheduleTasks.find(
        t => t.id === taskId
      );

      const subjectOverride = overridesForWeek.find(o => o.subjectId === subject.id && o.status !== 'makeup');
      const isSuspended = subject.classType === 'suspended' ||
        subjectOverride?.status === 'suspended_by_school' ||
        subjectOverride?.status === 'absent_personal';
      const isForcedOnline = subjectOverride?.status === 'switch_to_online';
      const isForcedOffline = subjectOverride?.status === 'switch_to_offline';
      const isForcedPractice = subjectOverride?.status === 'switch_to_practice';
      const isForcedTheory = subjectOverride?.status === 'switch_to_theory';
      const overrideRoom =
        subjectOverride?.status === 'room_changed' && subjectOverride.overrideRoom
          ? subjectOverride.overrideRoom
          : subject.room;

      const isBlearning = subject.classType === 'blearning';
      const isConfiguredOnlineWeek = Boolean(
        subject.onlineWeeks && subject.onlineWeeks.includes(effectiveWeek)
      );
      const isOnlineWeek =
        !isSuspended &&
        (isForcedOnline ||
          (!isForcedOffline && !isForcedTheory && !isForcedPractice && (isConfiguredOnlineWeek || subject.classType === 'online')));

      const isConfiguredPracticeWeek = Boolean(
        subject.practiceWeeks && subject.practiceWeeks.includes(effectiveWeek)
      );
      const isPracticeWeek =
        !isSuspended &&
        !isOnlineWeek &&
        !isForcedTheory &&
        (isForcedPractice || isConfiguredPracticeWeek || subject.classType === 'practice');

      let effectiveClassType: SubjectClassType = subject.classType;
      let effectiveRoom = overrideRoom;

      if (isSuspended) {
        effectiveClassType = 'suspended';
      } else if (isOnlineWeek) {
        effectiveClassType = 'online';
        effectiveRoom = 'Học Online';
      } else if (isPracticeWeek) {
        effectiveClassType = 'practice';
        effectiveRoom = subjectOverride?.status === 'room_changed' ? overrideRoom : subject.practiceRoom || overrideRoom;
      } else if (isForcedTheory || isForcedOffline || isBlearning || (subject.practiceWeeks && subject.practiceWeeks.length > 0)) {
        effectiveClassType = 'theory';
      }

      let displayTitle = `${subject.name} - ${effectiveRoom} (${subject.code})`;
      if (isSuspended) {
        displayTitle = `[NGHỈ] ${subject.name} (${subject.code})`;
      } else if (isOnlineWeek) {
        displayTitle = isBlearning
          ? `[B-LEARNING ONLINE] ${subject.name} (${subject.code})`
          : `[ONLINE] ${subject.name} (${subject.code})`;
      } else if (isPracticeWeek && subject.practiceWeeks && subject.practiceWeeks.length > 0) {
        displayTitle = `[TH] ${subject.name} - ${effectiveRoom} (${subject.code})`;
      } else if (!isPracticeWeek && subject.practiceWeeks && subject.practiceWeeks.length > 0) {
        displayTitle = `[LT] ${subject.name} - ${effectiveRoom} (${subject.code})`;
      }

      generatedScheduleTasks.push({
        id: taskId,
        dayType: subject.dayType,
        dateStr: subjectDateStr,
        weekNumber: Number(weekNumber),
        year: Number(year),
        rowIndex: existing && existing.rowIndex !== undefined ? existing.rowIndex : -1,
        title: displayTitle,
        areaId: 'area-academic',
        categoryId: 'cat-schedule',
        startTime: subject.startTime,
        endTime: subject.endTime,
        isCompleted: !isSuspended && !!existing?.isCompleted,
        customLeadMinutes: existing?.customLeadMinutes,
        scheduleId: schedule.id,
        absence: isSuspended ? (subjectOverride?.status === 'absent_personal' ? 'personal' : 'school') : undefined,
        orderIndex: idx,
        createdAt: existing ? existing.createdAt : new Date().toISOString(),
        isFromSchedule: true,
        scheduleSubjectId: subject.id,
        classType: effectiveClassType,
        isSuspendedInstance: isSuspended,
        subjectName: subject.name,
        subjectCode: subject.code,
        subjectRoom: effectiveRoom,
        subjectPeriods: subject.periods,
        subjectTeacher: subject.teacher,
        subjectOnlineUrl: isOnlineWeek ? subject.onlineUrl : undefined,
        subjectPracticeRoom: subject.practiceRoom,
      });
    });

    // Makeup classes from overrides
    overridesForWeek
      .filter(o => o.status === 'makeup' && o.makeUpDay)
      .forEach((makeup, mIdx) => {
        const sub = (schedule.subjects || []).find(s => s.id === makeup.subjectId);
        if (!sub) return;
        const mDayIdx = DAY_INDEX_MAP[makeup.makeUpDay!];
        const makeupDateStr =
          mDayIdx >= 0
            ? formatDateToISO(new Date(wStart.getTime() + mDayIdx * 86400000))
            : undefined;

        if (!makeupDateStr || (schedule.startDate && schedule.endDate &&
            (makeupDateStr < schedule.startDate || makeupDateStr > schedule.endDate))) return;
        const key = makeupKey(makeup);
        const prefix = ['task-sch-makeup', schedule.id, sub.id, weekNumber, year].join('-') + '-';
        const stableId = prefix + 'slot-' + key;
        const legacy = thisWeekScheduleTasks.filter(t => t.id.startsWith(prefix) && /^\d+$/.test(t.id.slice(prefix.length)) &&
          t.dayType === makeup.makeUpDay && t.startTime === (makeup.makeUpStartTime || sub.startTime) &&
          t.endTime === (makeup.makeUpEndTime || sub.endTime));
        const existingMakeup = thisWeekScheduleTasks.find(t => t.id === stableId) ??
          (legacy.length === 1 ? legacy[0] : undefined);

        generatedScheduleTasks.push({
          id: existingMakeup?.id ?? stableId,
          scheduleId: schedule.id,
          makeupId: key,
          customLeadMinutes: existingMakeup?.customLeadMinutes,
          dayType: makeup.makeUpDay!,
          dateStr: makeupDateStr,
          weekNumber: Number(weekNumber),
          year: Number(year),
          rowIndex:
            existingMakeup && existingMakeup.rowIndex !== undefined ? existingMakeup.rowIndex : -1,
          title: `[HỌC BÙ] ${sub.name} - ${makeup.overrideRoom || sub.room} (${sub.code})`,
          areaId: 'area-academic',
          categoryId: 'cat-schedule',
          startTime: makeup.makeUpStartTime || sub.startTime,
          endTime: makeup.makeUpEndTime || sub.endTime,
          isCompleted: existingMakeup ? existingMakeup.isCompleted : false,
          orderIndex: (schedule.subjects || []).length + mIdx,
          createdAt: existingMakeup ? existingMakeup.createdAt : new Date().toISOString(),
          isFromSchedule: true,
          isMakeUpClass: true,
          scheduleSubjectId: sub.id,
          classType: sub.classType,
          subjectName: sub.name,
          subjectCode: sub.code,
          subjectRoom: makeup.overrideRoom || sub.room,
          subjectPeriods: sub.periods,
          subjectTeacher: sub.teacher,
          subjectOnlineUrl: sub.classType === 'online' ? sub.onlineUrl : undefined,
        });
      });
  });

  // Allocate per-day rowIndex cleanly sorted by startTime and resolve collisions with regular tasks
  const scheduleByDay = new Map<DayType, GridTask[]>();
  generatedScheduleTasks.forEach(t => {
    const list = scheduleByDay.get(t.dayType) || [];
    list.push(t);
    scheduleByDay.set(t.dayType, list);
  });

  const scheduleOccupiedByDay = new Map<DayType, Set<number>>();
  scheduleByDay.forEach((daySchTasks, dayType) => {
    daySchTasks.sort((a, b) => {
      const aTime = a.startTime && a.startTime !== '--:--' ? a.startTime : '99:99';
      const bTime = b.startTime && b.startTime !== '--:--' ? b.startTime : '99:99';
      const cmp = aTime.localeCompare(bTime);
      return cmp !== 0 ? cmp : (a.orderIndex ?? 0) - (b.orderIndex ?? 0);
    });
    const usedRows = new Set<number>();
    daySchTasks.forEach((t, localIdx) => {
      if (t.rowIndex >= 0 && !usedRows.has(t.rowIndex)) {
        usedRows.add(t.rowIndex);
      } else {
        t.rowIndex = -1;
      }
      t.orderIndex = localIdx;
    });
    daySchTasks.forEach(t => {
      if (t.rowIndex < 0) {
        let r = 0;
        while (usedRows.has(r)) r++;
        t.rowIndex = r;
        usedRows.add(r);
      }
    });
    scheduleOccupiedByDay.set(dayType, usedRows);
  });

  const adjustedOtherTasks = otherTasks.map(t => ({ ...t }));
  const finalOccupiedByDay = new Map<DayType, Set<number>>();
  scheduleOccupiedByDay.forEach((schRows, dayType) => {
    finalOccupiedByDay.set(dayType, new Set(schRows));
  });
  adjustedOtherTasks.forEach(t => {
    if (t.isFromSchedule) return;
    if (Number(t.weekNumber) !== Number(weekNumber) || Number(t.year) !== Number(year)) return;
    const schRows = scheduleOccupiedByDay.get(t.dayType);
    if (!schRows) return;
    const daySet = finalOccupiedByDay.get(t.dayType)!;
    if (!schRows.has(t.rowIndex) && !daySet.has(t.rowIndex)) {
      daySet.add(t.rowIndex);
    }
  });
  adjustedOtherTasks.forEach(t => {
    if (t.isFromSchedule) return;
    if (Number(t.weekNumber) !== Number(weekNumber) || Number(t.year) !== Number(year)) return;
    const schRows = scheduleOccupiedByDay.get(t.dayType);
    if (!schRows) return;
    const daySet = finalOccupiedByDay.get(t.dayType)!;
    if (schRows.has(t.rowIndex)) {
      let r = 0;
      while (daySet.has(r)) r++;
      t.rowIndex = r;
      daySet.add(r);
    }
  });

  return [...adjustedOtherTasks, ...generatedScheduleTasks];
}

/**
 * Computes ISO dates that have at least one active task or non-suspended schedule session
 * (including makeup overrides and filtering by subject startWeek/endWeek and frequency).
 */
export function computeActiveTaskDates(
  allTasks: GridTask[],
  schedules: Schedule[],
  fallbackYear: number,
  customWeek1StartDate?: string
): string[] {
  const dates = new Set<string>();

  allTasks.forEach(t => {
    if (!t.title || t.title.trim().length === 0 || t.isSuspendedInstance) return;
    if (t.isFromSchedule) return; // Schedule sessions computed authoritatively below
    const dStr = getDateStrForTask(t);
    if (dStr) dates.add(dStr);
  });

  for (const t of occurrencesInRange(schedules, [], (fallbackYear - 1) + '-12-01', (fallbackYear + 1) + '-01-31', customWeek1StartDate)) {
    if (t.dateStr && !t.isSuspendedInstance) dates.add(t.dateStr);
  }
  return [...dates];
}

export function occurrencesInRange(schedules: Schedule[], tasks: GridTask[], start: string, end: string, anchor?: string) {
  const byWeek = new Map<string, GridTask[]>();
  const active = schedules.filter(s => s.isActive && s.subjects.length);
  if (!active.length) return [];
  for (const t of tasks) if (t.isFromSchedule) {
    const key = t.year + '-' + t.weekNumber;
    const list = byWeek.get(key) ?? [];
    list.push(t);
    byWeek.set(key, list);
  }
  const rows: GridTask[] = [];
  const last = getMondayOfDate(end).getTime();
  for (let ms = getMondayOfDate(start).getTime(); ms <= last; ms += 7 * 86400000) {
    const monday = new Date(ms);
    const { year, weekNumber } = getISOWeek(monday);
    const week = syncSchedulesToWeek(active, byWeek.get(year + '-' + weekNumber) ?? [], weekNumber, year,
      anchor ? calculateAcademicWeek(monday, anchor) : undefined);
    for (const task of week) if (task.dateStr && task.dateStr >= start && task.dateStr <= end) rows.push(task);
  }
  return rows;
}
