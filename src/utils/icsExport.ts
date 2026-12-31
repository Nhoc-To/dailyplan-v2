import { GridTask } from '../types/domain';
import { getDateStrForTask } from './dateUtils';
import { parseTimeToMinutes as timeToMinutes } from './productivityTypes';

const UTF8 = new TextEncoder();

export function escapeIcsText(val: string): string {
  return String(val || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Folds a single iCalendar content line so every physical line is <= 75 UTF-8 octets (RFC 5545 §3.1).
 */
export function foldIcsLine(line: string): string {
  if (UTF8.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;
  let limit = 75;

  for (const ch of line) {
    const chBytes = UTF8.encode(ch).length;
    if (currentBytes + chBytes > limit && current.length > 0) {
      parts.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + chBytes;
      limit = 75;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) parts.push(current);
  return parts.join('\r\n');
}

// Floating local wall clock. UTC arithmetic here only carries minutes across calendar days.
function formatIcsDateTime(dateISO: string, minutes: number): string {
  const date = new Date(dateISO + 'T00:00:00Z');
  date.setUTCMinutes(minutes);
  return formatUtcStamp(date).slice(0, -1);
}

function formatUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export interface IcsExportOptions {
  leadMinutes?: number;
  scheduleLeadMinutes?: number;
  calendarName?: string;
  now?: Date;
}

/**
 * Generates an RFC 5545 iCalendar (.ics) string:
 * - Timed tasks & schedule classes -> VEVENT (+ VALARM -PT{leadMinutes}M)
 * - Untimed or urgent tasks -> VTODO
 */
export function exportTasksToIcs(tasks: GridTask[], options?: IcsExportOptions): string {
  const calendarName = options?.calendarName || 'DailyPlan V2';
  const dtStamp = formatUtcStamp(options?.now || new Date());

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DailyPlan V2//Calendar Export//VN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
  ];

  const validTasks = tasks.filter(t => t && typeof t.title === 'string' && t.title.trim().length > 0);

  for (const task of validTasks) {
    const safeUid = encodeURIComponent(task.id) + '@dailyplan.local';
    const inherited = task.isFromSchedule ? options?.scheduleLeadMinutes ?? options?.leadMinutes : options?.leadMinutes;
    const leadMinutes = Math.max(0, Math.min(180, Math.round(task.customLeadMinutes ?? inherited ?? 15)));
    const dateISO = getDateStrForTask(task);
    const startMins = task.startTime && task.startTime !== '--:--' ? timeToMinutes(task.startTime) : -1;
    const isEvent = Boolean(dateISO && startMins >= 0 && startMins < 1440);

    const descParts: string[] = [];
    if (task.subjectTeacher) descParts.push(`GV: ${task.subjectTeacher}`);
    if (task.subjectPeriods) descParts.push(`Tiết: ${task.subjectPeriods}`);
    if (task.subjectOnlineUrl) descParts.push(`Online: ${task.subjectOnlineUrl}`);

    if (isEvent && dateISO) {
      const endMins = timeToMinutes(task.endTime);
      const effectiveEnd = endMins < 0 || endMins === startMins ? startMins + 60 :
        endMins + (endMins < startMins ? 1440 : 0);

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${safeUid}`);
      lines.push(`DTSTAMP:${dtStamp}`);
      lines.push(`DTSTART:${formatIcsDateTime(dateISO, startMins)}`);
      lines.push(`DTEND:${formatIcsDateTime(dateISO, effectiveEnd)}`);
      lines.push(`SUMMARY:${escapeIcsText(task.title.trim())}`);
      if (task.subjectRoom) lines.push(`LOCATION:${escapeIcsText(task.subjectRoom)}`);
      if (task.subjectOnlineUrl && /^https?:\/\/[^\s]+$/i.test(task.subjectOnlineUrl)) lines.push(`URL:${task.subjectOnlineUrl.trim()}`);
      if (descParts.length > 0) lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
      lines.push(
        `STATUS:${task.isSuspendedInstance ? 'CANCELLED' : 'CONFIRMED'}`
      );
      if (leadMinutes > 0 && !task.isCompleted && !task.isSuspendedInstance) {
        lines.push('BEGIN:VALARM');
        lines.push('ACTION:DISPLAY');
        lines.push(`TRIGGER:-PT${leadMinutes}M`);
        lines.push(`DESCRIPTION:${escapeIcsText(task.title.trim())}`);
        lines.push('END:VALARM');
      }
      lines.push('END:VEVENT');
    } else {
      lines.push('BEGIN:VTODO');
      lines.push(`UID:${safeUid}`);
      lines.push(`DTSTAMP:${dtStamp}`);
      if (dateISO) {
        lines.push(`DUE;VALUE=DATE:${dateISO.replace(/-/g, '').slice(0, 8)}`);
      }
      lines.push(`SUMMARY:${escapeIcsText(task.title.trim())}`);
      if (descParts.length > 0) lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
      lines.push(`STATUS:${task.isCompleted ? 'COMPLETED' : 'NEEDS-ACTION'}`);
      lines.push('END:VTODO');
    }
  }

  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}
