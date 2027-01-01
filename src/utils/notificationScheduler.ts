import { DayType, GridTask, NotificationSettings } from '../types/domain';
import { formatDateToISO, getISOWeek } from './dateUtils';
import { timeToMinutes } from './ganttLayout';
import { DAY_ORDER, clampLeadMinutes, isDndActive, isWithinQuietHours, normalizeNotificationSettings } from './notificationDefaults';
export { DEFAULT_NOTIFICATION_CARD_APPEARANCE, DEFAULT_NOTIFICATION_SETTINGS, clampLeadMinutes, sanitizeCustomSoundFile, normalizeNotificationSettings, isDndActive, isWithinQuietHours, applyNotificationPreset } from './notificationDefaults';

export type ReminderTier =
  | 'class_alert'
  | 'task_reminder'
  | 'deadline_reminder'
  | 'curfew_pre'
  | 'curfew';

export interface ReminderNotification {
  id: string;
  tier: ReminderTier;
  title: string;
  body: string;
  taskId?: string;
  taskTitle?: string;
  taskDate?: string;
  onlineUrl?: string;
  startTime?: string;
  endTime?: string;
  room?: string;
  lateCount?: number;
  createdAt: number;
  isSnoozed?: boolean;
  soundOwner?: 'renderer' | 'overlay' | 'none';
}
export function getTodayDayTypeFromDate(now: Date): DayType {
  const idx = (now.getDay() + 6) % 7;
  return DAY_ORDER[idx] || 'mon';
}

export type NotificationEvalOptions = NotificationSettings;

/**
 * Computes postponed task patch for "Tomorrow 08:00" safely across Sunday -> Monday & year/53-week boundaries.
 */
export function computePostponedTaskPatch(
  task: GridTask,
  now: Date,
  slotOffsetIndex: number = 0,
  occupiedRowsOnTomorrow?: Set<number>
): GridTask {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrowISO = formatDateToISO(tomorrow);
  const tomorrowDayType = getTodayDayTypeFromDate(tomorrow);
  const { weekNumber: nextWeek, year: nextYear } = getISOWeek(tomorrow);

  let rowIndex = task.rowIndex;
  if (occupiedRowsOnTomorrow) {
    let r = 0;
    while (occupiedRowsOnTomorrow.has(r)) r++;
    rowIndex = r;
    occupiedRowsOnTomorrow.add(r);
  }

  const startMins = Math.min(22 * 60, 8 * 60 + slotOffsetIndex * 60);
  const endMins = Math.min(23 * 60 + 45, startMins + 60);
  const fmt = (m: number) =>
    `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  return {
    ...task,
    dayType: tomorrowDayType,
    dateStr: tomorrowISO,
    weekNumber: nextWeek,
    year: nextYear,
    rowIndex,
    startTime: fmt(startMins),
    endTime: fmt(endMins),
  };
}

export function taskDateFilter(now: Date) {
  const today = formatDateToISO(now);
  const day = getTodayDayTypeFromDate(now);
  const { weekNumber, year } = getISOWeek(now);
  return (task: GridTask) => task.dayType === 'urgent'
    ? task.dateStr === today
    : task.dayType === day && Number(task.weekNumber) === weekNumber && Number(task.year) === year;
}

export function canRepeatAlert(
  alert: ReminderNotification, tasks: GridTask[], now: Date, settings?: NotificationSettings
): boolean {
  const cfg = normalizeNotificationSettings(settings);
  if (!cfg.enabled || !cfg.snoozeEnabled || isDndActive(cfg, now.getTime()) ||
      (cfg.quietHoursEnabled && isWithinQuietHours(now, cfg.quietHoursStart, cfg.quietHoursEnd)) ||
      (!alert.taskDate && formatDateToISO(new Date(alert.createdAt)) !== formatDateToISO(now))) return false;
  if (!alert.taskId) {
    const state = evaluateUpcomingAlerts(tasks, now, new Set(), cfg);
    return alert.tier === 'curfew' ? state.isCurfewActive :
      alert.tier === 'curfew_pre' && state.isCurfewPreActive;
  }
  const task = tasks.find(t => t.id === alert.taskId);
  const date = alert.taskDate || formatDateToISO(now);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const target = date === formatDateToISO(now) ? now : tomorrow;
  return Boolean(task && task.title.trim() && date === formatDateToISO(target) && taskDateFilter(target)(task)
    && task.subjectOnlineUrl === alert.onlineUrl && task.subjectRoom === alert.room
    && (!alert.taskTitle || task.title === alert.taskTitle) && !task.isCompleted &&
    !task.isSuspendedInstance && task.customLeadMinutes !== 0 &&
    (task.isFromSchedule || task.scheduleSubjectId ? cfg.notifyScheduleEnabled : cfg.notifyPersonalTasksEnabled) &&
    task.startTime === alert.startTime && task.endTime === alert.endTime);
}

export function evaluateUpcomingAlerts(
  tasks: GridTask[],
  now: Date,
  alreadyNotifiedIds: Set<string>,
  options?: NotificationEvalOptions
): {
  upcoming: ReminderNotification[];
  lateTasks: GridTask[];
  isCurfewActive: boolean;
  isCurfewPreActive: boolean;
} {
  const cfg = normalizeNotificationSettings(options);
  if (
    !cfg.enabled ||
    isDndActive(cfg, now.getTime()) ||
    (cfg.quietHoursEnabled && isWithinQuietHours(now, cfg.quietHoursStart, cfg.quietHoursEnd))
  ) {
    return { upcoming: [], lateTasks: [], isCurfewActive: false, isCurfewPreActive: false };
  }

  const curfewMinutes = (() => {
    const m = timeToMinutes(cfg.curfewTime || '22:30');
    return m >= 0 ? m : 22 * 60 + 30;
  })();
  const curfewLabel = cfg.curfewTime || '22:30';

  const nowMins = now.getHours() * 60 + now.getMinutes();
  const todayISO = formatDateToISO(now);
  const isTaskToday = taskDateFilter(now);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const isTaskTomorrow = taskDateFilter(tomorrow);

  const upcoming: ReminderNotification[] = [];

  for (const task of tasks) {
    if (!task.title || !task.title.trim() || task.isCompleted || task.isSuspendedInstance || task.customLeadMinutes === 0) {
      continue;
    }
    const nextDay = !isTaskToday(task);
    if (nextDay && !isTaskTomorrow(task)) continue;
    const taskDate = nextDay ? formatDateToISO(tomorrow) : todayISO;

    const isTkb = Boolean(task.isFromSchedule || task.scheduleSubjectId);
    if (isTkb && !cfg.notifyScheduleEnabled) continue;
    if (!isTkb && !cfg.notifyPersonalTasksEnabled) continue;

    const effectiveLeadMinutes =
      typeof task.customLeadMinutes === 'number' && task.customLeadMinutes > 0
        ? clampLeadMinutes(task.customLeadMinutes, cfg.leadMinutes)
        : isTkb
        ? cfg.scheduleLeadMinutes
        : cfg.leadMinutes;

    const startMins = task.startTime ? timeToMinutes(task.startTime) : -1;
    const endMins = task.endTime ? timeToMinutes(task.endTime) : -1;

    // 1. Before Start Time alert
    if (cfg.beforeStartEnabled && startMins >= 0) {
      const diffStart = startMins + (nextDay ? 1440 : 0) - nowMins;
      if (diffStart > 0 && diffStart <= effectiveLeadMinutes) {
        const startKey = `${taskDate}:start:${task.id}@${task.startTime}`;
        const legacyKey = `${taskDate}:${task.id}`;
        if (
          !alreadyNotifiedIds.has(startKey) &&
          !alreadyNotifiedIds.has(legacyKey) &&
          !alreadyNotifiedIds.has(task.id)
        ) {
          const title = isTkb ? `Sắp vào ca học: ${task.title}` : `Sắp tới giờ: ${task.title}`;
          const timeRange = task.endTime ? `${task.startTime} - ${task.endTime}` : task.startTime;
          const roomPart = task.subjectRoom ? ` • Phòng: ${task.subjectRoom}` : '';
          upcoming.push({
            id: startKey,
            tier: isTkb ? 'class_alert' : 'task_reminder',
            title,
            body: `${timeRange}${roomPart}`,
            taskId: task.id, taskTitle: task.title, taskDate,
            onlineUrl: task.subjectOnlineUrl,
            startTime: task.startTime,
            endTime: task.endTime,
            room: task.subjectRoom,
            createdAt: now.getTime(),
          });
        }
      }
    }

    if (nextDay) continue;

    // 1b. Exact start time (0 minute) alert when atStartEnabled is on
    if (cfg.atStartEnabled && startMins >= 0 && startMins === nowMins) {
      const atStartKey = `${todayISO}:at-start:${task.id}@${task.startTime}`;
      if (!alreadyNotifiedIds.has(atStartKey)) {
        const title = isTkb ? `Đến giờ vào ca: ${task.title}` : `Bắt đầu ngay: ${task.title}`;
        const timeRange = task.endTime ? `${task.startTime} - ${task.endTime}` : task.startTime;
        const roomPart = task.subjectRoom ? ` • Phòng: ${task.subjectRoom}` : '';
        upcoming.push({
          id: atStartKey,
          tier: isTkb ? 'class_alert' : 'task_reminder',
          title,
          body: `${timeRange}${roomPart}`,
          taskId: task.id, taskTitle: task.title, taskDate,
          onlineUrl: task.subjectOnlineUrl,
          startTime: task.startTime,
          endTime: task.endTime,
          room: task.subjectRoom,
          createdAt: now.getTime(),
        });
      }
    }

    // 2. Before Deadline (endTime) alert
    if (cfg.beforeDeadlineEnabled && endMins >= 0 && (startMins < 0 || nowMins >= startMins)) {
      const diffEnd = endMins - nowMins;
      if (diffEnd > 0 && diffEnd <= cfg.deadlineLeadMinutes) {
        const deadlineKey = `${todayISO}:deadline:${task.id}@${task.endTime}`;
        if (!alreadyNotifiedIds.has(deadlineKey)) {
          upcoming.push({
            id: deadlineKey,
            tier: 'deadline_reminder',
            title: `Sắp hết giờ (${diffEnd}p): ${task.title}`,
            body: `Hạn kết thúc lúc ${task.endTime}. Hãy hoàn tất hoặc dời giờ phù hợp.`,
            taskId: task.id, taskTitle: task.title, taskDate,
            onlineUrl: task.subjectOnlineUrl,
            startTime: task.startTime,
            endTime: task.endTime,
            room: task.subjectRoom,
            createdAt: now.getTime(),
          });
        }
      }
    }
  }

  const lateTasks = tasks.filter(t => {
    if (!t.title || !t.title.trim() || t.isCompleted || t.isSuspendedInstance || t.isFromSchedule || t.customLeadMinutes === 0) return false;
    if (!isTaskToday(t)) return false;
    const endMins = t.endTime
      ? timeToMinutes(t.endTime)
      : t.startTime
      ? timeToMinutes(t.startTime) + 60
      : -1;
    return endMins > curfewMinutes;
  });

  // 3. Curfew Pre-Alert (uses independent curfewPreLeadMinutes)
  const isCurfewPreActive =
    cfg.curfewEnabled &&
    cfg.curfewPreAlertEnabled &&
    lateTasks.length > 0 &&
    nowMins >= curfewMinutes - cfg.curfewPreLeadMinutes &&
    nowMins < curfewMinutes;

  if (isCurfewPreActive) {
    const preKey = `${todayISO}:curfew-pre`;
    if (!alreadyNotifiedIds.has(preKey)) {
      upcoming.push({
        id: preKey,
        tier: 'curfew_pre',
        title: `Sắp tới giờ nghỉ ngơi ${curfewLabel}`,
        body: `Còn ${lateTasks.length} công việc sau ${curfewLabel}. Cân nhắc làm sớm hoặc dời sang sáng mai.`,
        lateCount: lateTasks.length,
        createdAt: now.getTime(),
      });
    }
  }

  // 4. Curfew Due Alert
  const isCurfewActive = cfg.curfewEnabled && lateTasks.length > 0 && nowMins >= curfewMinutes;

  return { upcoming, lateTasks, isCurfewActive, isCurfewPreActive };
}
