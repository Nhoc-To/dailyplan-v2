import { ScheduleSubject, SubjectClassType } from '../types/domain';
import { timeToMinutes } from './ganttLayout';

export function parsePeriodCount(periodsStr?: string): number {
  if (!periodsStr) return 0;
  const str = periodsStr.trim();

  // Pattern "1 - 3", "1-3", "7 - 9"
  const rangeMatch = str.match(/(\d+)\s*[-–—]\s*(\d+)/);
  if (rangeMatch) {
    const start = parseInt(rangeMatch[1], 10);
    const end = parseInt(rangeMatch[2], 10);
    if (end >= start) return end - start + 1;
  }

  // Pattern "1, 2, 3"
  const commaMatches = str.split(/[,;]/).map(s => s.trim()).filter(s => /^\d+$/.test(s));
  if (commaMatches.length > 1) {
    return commaMatches.length;
  }

  // Pattern single number: "3" or "3 tiết"
  const singleMatch = str.match(/\b(\d+)\b/);
  if (singleMatch) {
    return 1;
  }

  return 0;
}

export function calculateSubjectEndTime(
  startTime?: string,
  periods?: string,
  lessonDurationMins: number = 45
): string {
  if (!startTime || startTime === '--:--') return '';
  const startMins = timeToMinutes(startTime);
  if (startMins < 0) return '';

  const count = parsePeriodCount(periods);
  if (count <= 0) return '';

  // Inter-period break duration:
  // 1 period: 0m
  // 2 periods: 10m
  // 3-4 periods: 15m
  // 5+ periods: 45m (long mid-morning or mid-afternoon break)
  const breakMins = count >= 5 ? 45 : count >= 3 ? 15 : count === 2 ? 10 : 0;
  const totalMins = count * lessonDurationMins + breakMins;

  const endMins = Math.min(24 * 60, startMins + totalMins);
  const endH = Math.floor(endMins / 60);
  const endM = endMins % 60;

  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
}

export function calculatePeriodTimeRange(
  periodsStr?: string,
  firstPeriodStartTime: string = '07:00',
  lessonDurationMins: number = 45
): { startTime: string; endTime: string } {
  const baseMins = timeToMinutes(firstPeriodStartTime);
  const safeBase = baseMins >= 0 ? baseMins : 7 * 60;
  const nums = (periodsStr || '').match(/\d+/g)?.map(n => parseInt(n, 10)) || [];
  if (nums.length === 0) {
    return {
      startTime: firstPeriodStartTime,
      endTime: calculateSubjectEndTime(firstPeriodStartTime, periodsStr, lessonDurationMins),
    };
  }
  const firstP = Math.max(1, nums[0]);
  const lastP = Math.max(firstP, nums[nums.length - 1]);
  const count = lastP - firstP + 1;

  // Offset from period 1 including 5m short breaks / 15m mid-session break
  const periodsBefore = firstP - 1;
  const priorBreaks = periodsBefore >= 3 ? Math.floor(periodsBefore / 3) * 15 : periodsBefore * 5;
  const startMins = Math.min(23 * 60 + 45, safeBase + periodsBefore * lessonDurationMins + priorBreaks);
  const startTime = `${String(Math.floor(startMins / 60)).padStart(2, '0')}:${String(startMins % 60).padStart(2, '0')}`;
  const endTime = calculateSubjectEndTime(startTime, `1-${count}`, lessonDurationMins);
  return { startTime, endTime };
}

export const STREAMLINED_CLASS_TYPES: { type: SubjectClassType; label: string; color: string }[] = [
  { type: 'theory', label: 'Lý thuyết', color: '#38bdf8' },
  { type: 'practice', label: 'Thực hành', color: '#22c55e' },
  { type: 'online', label: 'Trực tuyến', color: '#06b6d4' },
  { type: 'blearning', label: 'B-Learning', color: '#8b5cf6' },
];

/**
 * Phân tích chuỗi tuần tùy biến (ví dụ: "6, 8-12, 15") thành mảng các số nguyên tuần
 */
function weekTokens(input: string) {
  return input.replace(/\s*[-–—]\s*/g, '-').split(/[,;\s]+/).filter(Boolean);
}

export function invalidWeekToken(input: string, first: number, last: number) {
  return weekTokens(input).find(token => {
    const [start, end = start] = token.split('-').map(Number);
    return !/^\d+(-\d+)?$/.test(token) || start < first || end > last || start > end;
  });
}

export function parseCustomWeeksString(input: string, maxWeek = 53): number[] {
  if (!input || !input.trim()) return [];
  const result = new Set<number>();
  for (const part of weekTokens(input)) {
    const rangeMatch = part.match(/^(\d+)-(\d+)$/);
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1], 10);
      const end = parseInt(rangeMatch[2], 10);
      const last = Math.min(maxWeek, Math.max(start, end));
      for (let w = Math.max(1, Math.min(start, end)); w <= last; w++) result.add(w);
    } else if (/^\d+$/.test(part)) {
      const num = Number(part);
      if (!isNaN(num) && num >= 1 && num <= maxWeek) {
        result.add(num);
      }
    }
  }
  return Array.from(result).sort((a, b) => a - b);
}

/**
 * Định dạng mảng tuần [2, 3, 4, 6, 8] thành chuỗi gọn "2-4, 6, 8"
 */
export function formatWeeksList(weeks?: number[]): string {
  if (!weeks || weeks.length === 0) return '';
  const sorted = Array.from(new Set(weeks)).sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = sorted[0];
  let prev = start;

  for (let i = 1; i <= sorted.length; i++) {
    const curr = sorted[i];
    if (curr === prev + 1) {
      prev = curr;
    } else {
      if (start === prev) {
        ranges.push(`${start}`);
      } else if (prev === start + 1) {
        ranges.push(`${start}, ${prev}`);
      } else {
        ranges.push(`${start}-${prev}`);
      }
      start = curr;
      prev = curr;
    }
  }
  return ranges.join(', ');
}

export function generateEvenWeeks(startWeek = 1, endWeek = 20): number[] {
  const list: number[] = [];
  for (let w = Math.max(1, startWeek); w <= endWeek; w++) {
    if (w % 2 === 0) list.push(w);
  }
  return list;
}

export function generateOddWeeks(startWeek = 1, endWeek = 20): number[] {
  const list: number[] = [];
  for (let w = Math.max(1, startWeek); w <= endWeek; w++) {
    if (w % 2 !== 0) list.push(w);
  }
  return list;
}

export interface ScheduleClipboardItem {
  action: 'copy' | 'cut';
  subject: ScheduleSubject;
  sourceScheduleId: string;
  sourceScheduleName?: string;
}

const SCHEDULE_CLIPBOARD_STORAGE_KEY = 'dailyplan_schedule_clipboard';

export function getScheduleClipboard(): ScheduleClipboardItem | null {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SCHEDULE_CLIPBOARD_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setScheduleClipboard(item: ScheduleClipboardItem | null): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    if (!item) {
      localStorage.removeItem(SCHEDULE_CLIPBOARD_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('dailyplan_schedule_clipboard_change', { detail: null }));
    } else {
      localStorage.setItem(SCHEDULE_CLIPBOARD_STORAGE_KEY, JSON.stringify(item));
      window.dispatchEvent(new CustomEvent('dailyplan_schedule_clipboard_change', { detail: item }));
    }
  } catch {
    // ignore
  }
}

export interface ScheduleConflict {
  taskId: string;
  conflictingTaskId: string;
  taskTitle: string;
  conflictingTitle: string;
  overlapStart: string;
  overlapEnd: string;
  message: string;
}

export interface ConflictCheckCandidate {
  id: string;
  dayType: string;
  startTime?: string;
  endTime?: string;
  title?: string;
  name?: string;
  isCompleted?: boolean;
  isSuspendedInstance?: boolean;
  frequency?: 'weekly' | 'even' | 'odd' | 'custom';
  customWeeks?: number[];
  startWeek?: number;
  endWeek?: number;
}

/**
 * Kiểm tra xem 2 môn học / tác vụ có thể diễn ra trong cùng một tuần hay không.
 * Nếu một môn tuần lẻ và một môn tuần chẵn (hoặc tập customWeeks không giao nhau),
 * hai môn này không bao giờ diễn ra đồng thời nên không xung đột.
 */
export function canOccurInSameWeek(
  item1: ConflictCheckCandidate,
  item2: ConflictCheckCandidate
): boolean {
  const start = Math.max(item1.startWeek ?? 1, item2.startWeek ?? 1);
  const end = Math.min(item1.endWeek ?? 53, item2.endWeek ?? 53, 53);
  const matches = (s: ConflictCheckCandidate, w: number) => {
    if (s.frequency === 'custom') return s.customWeeks?.includes(w);
    if (s.frequency === 'odd') return w % 2 === 1;
    if (s.frequency === 'even') return w % 2 === 0;
    return true;
  };
  for (let week = Math.max(1, start); week <= end; week++) {
    if (matches(item1, week) && matches(item2, week)) return true;
  }
  return false;
}

/**
 * Phát hiện các môn học / tác vụ bị xung đột trùng giờ trong cùng 1 ngày
 */
export function detectScheduleConflicts(
  items: ConflictCheckCandidate[]
): Map<string, ScheduleConflict[]> {
  const conflictMap = new Map<string, ScheduleConflict[]>();
  if (!items || items.length < 2) return conflictMap;

  // Lọc các môn / tác vụ hợp lệ (có start, end, không bị hoàn thành, không bị tạm dừng)
  const candidates = items.filter(
    t =>
      Boolean(t.startTime) &&
      Boolean(t.endTime) &&
      !t.isCompleted &&
      !t.isSuspendedInstance
  );

  // Nhóm theo ngày (dayType)
  const byDay: Record<string, ConflictCheckCandidate[]> = {};
  for (const t of candidates) {
    if (!byDay[t.dayType]) byDay[t.dayType] = [];
    byDay[t.dayType].push(t);
  }

  for (const day in byDay) {
    const dayItems = byDay[day];
    for (let i = 0; i < dayItems.length; i++) {
      for (let j = i + 1; j < dayItems.length; j++) {
        const item1 = dayItems[i];
        const item2 = dayItems[j];

        // Nếu 2 môn không bao giờ diễn ra trong cùng một tuần (ví dụ: 1 môn tuần lẻ, 1 môn tuần chẵn) -> Không xung đột
        if (!canOccurInSameWeek(item1, item2)) {
          continue;
        }

        const start1 = timeToMinutes(item1.startTime);
        const end1 = timeToMinutes(item1.endTime);
        const start2 = timeToMinutes(item2.startTime);
        const end2 = timeToMinutes(item2.endTime);

        if (start1 < 0 || end1 <= start1 || start2 < 0 || end2 <= start2) {
          continue;
        }

        // Kiểm tra giao nhau: max(start1, start2) < min(end1, end2)
        const overlapStartMins = Math.max(start1, start2);
        const overlapEndMins = Math.min(end1, end2);

        if (overlapStartMins < overlapEndMins) {
          const overlapStartH = String(Math.floor(overlapStartMins / 60)).padStart(2, '0');
          const overlapStartM = String(overlapStartMins % 60).padStart(2, '0');
          const overlapEndH = String(Math.floor(overlapEndMins / 60)).padStart(2, '0');
          const overlapEndM = String(overlapEndMins % 60).padStart(2, '0');

          const overlapStartStr = `${overlapStartH}:${overlapStartM}`;
          const overlapEndStr = `${overlapEndH}:${overlapEndM}`;

          const title1 = item1.title || item1.name || 'Môn học 1';
          const title2 = item2.title || item2.name || 'Môn học 2';

          const conflict1: ScheduleConflict = {
            taskId: item1.id,
            conflictingTaskId: item2.id,
            taskTitle: title1,
            conflictingTitle: title2,
            overlapStart: overlapStartStr,
            overlapEnd: overlapEndStr,
            message: `Trùng giờ (${overlapStartStr} - ${overlapEndStr}) với "${title2}"`,
          };

          const conflict2: ScheduleConflict = {
            taskId: item2.id,
            conflictingTaskId: item1.id,
            taskTitle: title2,
            conflictingTitle: title1,
            overlapStart: overlapStartStr,
            overlapEnd: overlapEndStr,
            message: `Trùng giờ (${overlapStartStr} - ${overlapEndStr}) với "${title1}"`,
          };

          if (!conflictMap.has(item1.id)) conflictMap.set(item1.id, []);
          conflictMap.get(item1.id)!.push(conflict1);

          if (!conflictMap.has(item2.id)) conflictMap.set(item2.id, []);
          conflictMap.get(item2.id)!.push(conflict2);
        }
      }
    }
  }

  return conflictMap;
}


