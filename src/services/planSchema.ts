import { makeupKey } from './scheduleSync';
import { classMeetingUrl } from '../utils/urlUtils';
import { normalizeColumnOrder, type FullDatabaseBackup } from '../types/domain';
import { getDateStrForTask, getISOWeeksInYear, semesterWeeks } from '../utils/dateUtils';

export type PlanData = Omit<FullDatabaseBackup, 'version' | 'exportedAt'>;
const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const statuses = ['suspended_by_school', 'absent_personal', 'makeup', 'room_changed',
  'switch_to_online', 'switch_to_offline', 'switch_to_practice', 'switch_to_theory'];
const string = (v: unknown): v is string => typeof v === 'string';
const text = (v: unknown): v is string => string(v) && Boolean(v.trim());
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const integer = (v: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;
const date = (v: unknown) => {
  if (!string(v) || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v;
};
const time = (v: unknown) => string(v) && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const end = (v: unknown) => v === '24:00' || time(v);

function requireField(ok: unknown, path: string): asserts ok {
  if (!ok) throw new Error('Dữ liệu sao lưu không hợp lệ tại ' + path);
}

function ids(rows: unknown, key: string) {
  requireField(Array.isArray(rows), key);
  const set = new Set<string>();
  rows.forEach((row, i) => {
    requireField(object(row) && text(row.id) && !set.has(row.id), key + '[' + i + '].id');
    set.add(row.id);
  });
  return set;
}

// Normalize only known placeholders, and only in a preview that requires confirmation.
export function previewPlan(value: unknown, current?: PlanData) {
  let normalized = 0;
  if (object(value) && Array.isArray(value.tasks)) {
    const tasks = value.tasks.map(t => {
      if (!object(t) || (t.startTime !== '--:--' && t.endTime !== '--:--')) return t;
      normalized++;
      return { ...t, startTime: t.startTime === '--:--' ? '' : t.startTime,
        endTime: t.endTime === '--:--' ? '' : t.endTime };
    });
    if (normalized) value = { ...value, tasks };
  }
  return { plan: readPlan(value, current), normalized };
}

// Internal files may predate the export envelope. Never discard malformed records.
export function readPlan(value: unknown, current?: PlanData, importing = true): PlanData {
  requireField(object(value), 'JSON');
  if (value.version !== undefined) {
    requireField(value.version === '2.0' || value.version === '2.0.0', 'version');
    requireField(text(value.exportedAt) && Number.isFinite(Date.parse(value.exportedAt)), 'exportedAt');
  }
  const areas = ids(value.areas, 'areas');
  const categories = ids(value.categories, 'categories');
  ids(value.tasks, 'tasks');
  const schedules = value.schedules === undefined ? current?.schedules ?? [] : value.schedules;
  ids(schedules, 'schedules');
  const appearanceSettings = value.appearanceSettings === undefined ? current?.appearanceSettings : value.appearanceSettings;
  if (appearanceSettings !== undefined) {
    requireField(object(appearanceSettings), 'appearanceSettings');
    for (const key of ['savedProfiles', 'customFonts', 'columnOrder']) {
      requireField(appearanceSettings[key] === undefined || Array.isArray(appearanceSettings[key]), 'appearanceSettings.' + key);
    }
    for (const key of ['notificationSettings', 'customElementStyles', 'columnWidths']) {
      requireField(appearanceSettings[key] === undefined || object(appearanceSettings[key]), 'appearanceSettings.' + key);
    }
    requireField(appearanceSettings.weekDisplayMode === undefined ||
      (string(appearanceSettings.weekDisplayMode) && ['iso', 'both', 'semester'].includes(appearanceSettings.weekDisplayMode)), 'weekDisplayMode');
    requireField(appearanceSettings.semesterName === undefined || string(appearanceSettings.semesterName), 'semesterName');
    requireField(appearanceSettings.weekScheduleId === undefined || typeof appearanceSettings.weekScheduleId === 'string', 'weekScheduleId');
    requireField(!appearanceSettings.customWeek1StartDate || date(appearanceSettings.customWeek1StartDate), 'customWeek1StartDate');
  }
  const data = { areas: value.areas, categories: value.categories, tasks: value.tasks,
    schedules, ...(appearanceSettings === undefined ? {} : { appearanceSettings: appearanceSettings.columnOrder === undefined
      ? appearanceSettings : { ...appearanceSettings, columnOrder: normalizeColumnOrder(appearanceSettings.columnOrder) } }) } as PlanData;
  data.areas.forEach((a, i) => {
    requireField(text(a.name) && string(a.icon) && string(a.color) && Number.isFinite(a.orderIndex), 'areas[' + i + ']');
  });
  data.categories.forEach((c, i) => {
    const p = 'categories[' + i + ']';
    requireField(text(c.name) && string(c.color) && string(c.icon) && string(c.selfAssessment) &&
      typeof c.isChecked === 'boolean', p);
    requireField(text(c.areaId) && (!importing || areas.has(c.areaId)), p + '.areaId');
    for (const key of ['targetValue', 'currentValue'] as const) {
      requireField(c[key] === undefined || Number.isFinite(c[key]), p + '.' + key);
    }
  });
  const subjects = new Set<string>();
  const occurrenceKeys = new Set<string>();
  data.schedules.forEach((s, i) => {
    const p = 'schedules[' + i + ']';
    requireField(text(s.name) && typeof s.isActive === 'boolean' && string(s.createdAt) &&
      integer(s.startWeek, 1, 53) && integer(s.endWeek, 1, 53) && (s.applyMode === 'date' || s.startWeek <= s.endWeek), p);
    requireField(!s.applyMode || s.applyMode === 'week' || s.applyMode === 'date', p + '.applyMode');
    requireField((!s.startDate || date(s.startDate)) && (!s.endDate || date(s.endDate)) &&
      (!s.endDate || (s.startDate && s.startDate <= s.endDate)) &&
      (s.applyMode !== 'date' || (s.startDate && s.endDate)), p + '.startDate');
    const maxWeek = Math.max(53, semesterWeeks(s));
    const local = ids(s.subjects, p + '.subjects');
    s.subjects.forEach((sub, j) => {
      const q = p + '.subjects[' + j + ']';
      requireField(text(sub.name) && sub.scheduleId === s.id && days.includes(sub.dayType) &&
        ['morning','afternoon','evening'].includes(sub.sessionType) &&
        ['online','practice','suspended','theory','blearning'].includes(sub.classType) &&
        [sub.code, sub.room, sub.teacher, sub.periods].every(string), q);
      requireField(time(sub.startTime) && end(sub.endTime) && sub.startTime < sub.endTime, q + '.startTime');
      for (const key of ['customWeeks','onlineWeeks','practiceWeeks'] as const) {
        const weeks = sub[key];
        requireField(weeks === undefined || (Array.isArray(weeks) && weeks.every(w => integer(w, 1, maxWeek))), q + '.' + key);
      }
      // Existing task IDs concatenate these two identifiers before the ISO week.
      const key = s.id + '-' + sub.id;
      requireField(!importing || !occurrenceKeys.has(key), q + '.id (trùng mã buổi học)');
      occurrenceKeys.add(key);
      subjects.add(sub.id);
    });
    if (s.weekScheduleOverrides === undefined) return;
    requireField(object(s.weekScheduleOverrides), p + '.weekScheduleOverrides');
    for (const [week, rows] of Object.entries(s.weekScheduleOverrides)) {
      const q = p + '.weekScheduleOverrides[' + week + ']';
      requireField(Array.isArray(rows), q);
      const seen = new Set<string>();
      rows.forEach((o, j) => {
        requireField(o && local.has(o.subjectId) && statuses.includes(o.status) &&
          integer(o.weekNumber, 1, 53) && String(o.weekNumber) === week && integer(o.year, 1000, 9999) &&
          o.weekNumber <= getISOWeeksInYear(o.year), q + '[' + j + ']');
        requireField(o.onlineUrl === undefined || (text(o.onlineUrl) && /^https?:\/\//i.test(o.onlineUrl) &&
          classMeetingUrl(o.onlineUrl)), q + '.onlineUrl');
        requireField(o.makeUpOnline === undefined || typeof o.makeUpOnline === 'boolean', q + '.makeUpOnline');
        if (o.status === 'makeup') requireField(o.makeUpDay && days.includes(o.makeUpDay) &&
          time(o.makeUpStartTime) && end(o.makeUpEndTime) && o.makeUpStartTime! < o.makeUpEndTime! &&
          (!o.id || text(o.id)), q + '.makeup');
        const key = JSON.stringify([o.subjectId, o.year, o.status === 'makeup' ? makeupKey(o) : null]);
        requireField(!seen.has(key), q + '[' + j + '] trùng buổi');
        seen.add(key);
      });
    }
  });
  const slots = new Map<string, string>();
  const weeks = new Map<number, number>();
  data.tasks.forEach((t, i) => {
    const p = 'tasks[' + i + ']';
    requireField(text(t.title), p + '.title');
    requireField(integer(t.year, 1000, 9999), p + '.year');
    if (!weeks.has(t.year)) weeks.set(t.year, getISOWeeksInYear(t.year));
    requireField(integer(t.weekNumber, 1, weeks.get(t.year)) &&
      (t.dayType === 'urgent' || days.includes(t.dayType)), p + '.weekNumber');
    requireField(integer(t.rowIndex) && Number.isFinite(t.orderIndex), p + '.rowIndex');
    if (importing && !t.isFromSchedule) {
      const slot = [t.year, t.weekNumber, t.dayType, t.rowIndex].join('/');
      requireField(!slots.has(slot), p + ' trùng dòng ' + slot + ' với ' + slots.get(slot));
      slots.set(slot, p);
    }
    requireField(typeof t.isCompleted === 'boolean' && string(t.createdAt), p + '.isCompleted');
    requireField((t.startTime === '' || time(t.startTime)) && (t.endTime === '' || end(t.endTime)), p + '.startTime');
    requireField(t.customLeadMinutes === undefined || integer(t.customLeadMinutes, 0, 180), p + '.customLeadMinutes');
    requireField(!t.dateStr || (date(t.dateStr) && (!importing || t.dateStr === getDateStrForTask(t))), p + '.dateStr');
    requireField(string(t.categoryId) && (!importing || !t.categoryId || categories.has(t.categoryId)), p + '.categoryId');
    requireField(!importing || !t.areaId || areas.has(t.areaId), p + '.areaId');
    requireField(!importing || !t.scheduleSubjectId || (subjects.has(t.scheduleSubjectId) &&
      (!t.scheduleId || data.schedules.some(s => s.id === t.scheduleId && s.subjects.some(sub => sub.id === t.scheduleSubjectId)))),
      p + '.scheduleSubjectId');
    for (const key of ['isFromSchedule', 'isSuspendedInstance', 'isRecurringDaily', 'isMakeUpClass'] as const) {
      requireField(t[key] === undefined || typeof t[key] === 'boolean', p + '.' + key);
    }
  });
  return data;
}

export function validateBackupSchema(data: unknown): boolean {
  try {
    readPlan(data);
    return true;
  } catch {
    return false;
  }
}
