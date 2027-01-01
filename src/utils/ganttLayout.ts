import { GridTask, DayType } from '../types/domain';

export interface PositionedEvent {
  task: GridTask;
  startMins: number;
  endMins: number;
  top: number;
  height: number;
  left: number;  // percentage: 0..100
  width: number; // percentage: 0..100
  colIndex: number;
  totalCols: number;
}

export interface GanttLayoutOptions {
  startHour?: number;
  endHour?: number;
}

export const START_TIME_OPTIONS: string[] = ['--:--'];
for (let h = 0; h <= 23; h++) {
  const hh = String(h).padStart(2, '0');
  START_TIME_OPTIONS.push(`${hh}:00`, `${hh}:15`, `${hh}:30`, `${hh}:45`);
}

export const END_TIME_OPTIONS: string[] = ['--:--'];
for (let h = 0; h <= 24; h++) {
  const hh = String(h).padStart(2, '0');
  if (h === 24) {
    END_TIME_OPTIONS.push('24:00');
    break;
  }
  END_TIME_OPTIONS.push(`${hh}:00`, `${hh}:15`, `${hh}:30`, `${hh}:45`);
}

export function timeToMinutes(timeStr?: string): number {
  if (!timeStr || timeStr === '--:--') return -1;
  const parts = timeStr.split(':').map(Number);
  if (parts.length < 1 || isNaN(parts[0])) return -1;
  const h = parts[0];
  const m = isNaN(parts[1]) ? 0 : parts[1];
  return h * 60 + m;
}

// A saved end before the start denotes an overnight event. Missing or equal ends
// have the same one-hour default as iCalendar, without rewriting legacy tasks.
export function effectiveEndMinutes(start: number, end: number) {
  if (start < 0) return -1;
  if (end < 0 || end === start) return start + 60;
  return end < start ? end + 1440 : end;
}

export function editTaskTime(task: Pick<GridTask, 'startTime' | 'endTime'>, field: 'startTime' | 'endTime', value: string) {
  let { startTime, endTime } = task;
  const next = value === '--:--' ? '' : value;
  if (field === 'startTime') {
    startTime = next;
    if (next && timeToMinutes(endTime) <= timeToMinutes(next)) endTime = addMinutesToTime(next);
  } else {
    endTime = next === '00:00' ? '24:00' : next;
    if (endTime && (!startTime || timeToMinutes(startTime) >= timeToMinutes(endTime))) startTime = subtractMinutesFromTime(endTime);
  }
  return { startTime, endTime };
}

export function ganttRect(start: number, end: number, slotHeight: number, base: number, limit: number) {
  const visibleStart = Math.max(start, base);
  return {
    top: ((visibleStart - base) / 15) * slotHeight,
    height: Math.max(slotHeight - 2, ((Math.min(end, limit) - visibleStart) / 15) * slotHeight - 2),
  };
}

// Google Calendar Overlap Clustering Layout Algorithm (supports working-hours window FR-02)
export function layoutEventsForDay(
  tasks: GridTask[],
  slotHeight: number = 22,
  options?: GanttLayoutOptions
): PositionedEvent[] {
  const startHour = typeof options?.startHour === 'number' ? options.startHour : 0;
  const endHour = typeof options?.endHour === 'number' ? options.endHour : 24;
  const baseMins = Math.max(0, startHour * 60);
  const limitMins = Math.min(24 * 60, endHour * 60);

  const scheduled = tasks
    .filter(t => t.startTime && t.startTime !== '--:--')
    .map(t => {
      const sm = timeToMinutes(t.startTime);
      const em = effectiveEndMinutes(sm, timeToMinutes(t.endTime));
      return { task: t, startMins: sm, endMins: em };
    })
    .filter(ev => ev.endMins > baseMins && ev.startMins < limitMins)
    .sort((a, b) => a.startMins - b.startMins || (b.endMins - b.startMins) - (a.endMins - a.startMins));

  if (scheduled.length === 0) return [];

  // 1. Group into clusters of overlapping events
  const clusters: typeof scheduled[] = [];
  let currentCluster: typeof scheduled = [];
  let clusterEnd = -1;

  for (const ev of scheduled) {
    if (currentCluster.length === 0) {
      currentCluster.push(ev);
      clusterEnd = ev.endMins;
    } else if (ev.startMins < clusterEnd) {
      currentCluster.push(ev);
      clusterEnd = Math.max(clusterEnd, ev.endMins);
    } else {
      clusters.push(currentCluster);
      currentCluster = [ev];
      clusterEnd = ev.endMins;
    }
  }
  if (currentCluster.length > 0) {
    clusters.push(currentCluster);
  }

  const result: PositionedEvent[] = [];

  // 2. Assign column index inside each cluster
  for (const cluster of clusters) {
    const columns: (typeof scheduled)[] = [];
    for (const ev of cluster) {
      let placed = false;
      for (let colIdx = 0; colIdx < columns.length; colIdx++) {
        const lastEvInCol = columns[colIdx][columns[colIdx].length - 1];
        if (lastEvInCol.endMins <= ev.startMins) {
          columns[colIdx].push(ev);
          placed = true;
          break;
        }
      }
      if (!placed) {
        columns.push([ev]);
      }
    }

    const numCols = columns.length;
    for (let colIdx = 0; colIdx < numCols; colIdx++) {
      for (const ev of columns[colIdx]) {
        const { top, height } = ganttRect(ev.startMins, ev.endMins, slotHeight, baseMins, limitMins);
        const width = 100 / numCols;
        const left = (colIdx / numCols) * 100;

        result.push({
          task: ev.task,
          startMins: ev.startMins,
          endMins: ev.endMins,
          top,
          height,
          left,
          width,
          colIndex: colIdx,
          totalCols: numCols,
        });
      }
    }
  }

  return result;
}

/**
 * Counts scheduled tasks completely outside the visible [startHour, endHour) window.
 */
export function countHiddenOutsideHours(
  tasks: GridTask[],
  startHour: number = 6,
  endHour: number = 23
): number {
  const baseMins = Math.max(0, startHour * 60);
  const limitMins = Math.min(24 * 60, endHour * 60);
  return tasks.filter(t => {
    if (!t.title || !t.title.trim() || !t.startTime || t.startTime === '--:--') return false;
    const sm = timeToMinutes(t.startTime);
    if (sm < 0) return false;
    const em = effectiveEndMinutes(sm, timeToMinutes(t.endTime));
    return em <= baseMins || sm >= limitMins;
  }).length;
}

const GANTT_DAY_ORDER: DayType[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/**
 * Sorts scheduled Gantt tasks deterministically for Tab / Shift+Tab cycling (FR-02).
 */
export function sortGanttFocusableTasks(tasks: GridTask[]): GridTask[] {
  return tasks
    .filter(t => t.title && t.title.trim().length > 0 && t.startTime && t.startTime !== '--:--')
    .sort((a, b) => {
      const da = GANTT_DAY_ORDER.indexOf(a.dayType);
      const db = GANTT_DAY_ORDER.indexOf(b.dayType);
      if (da !== db) return da - db;
      const sa = timeToMinutes(a.startTime);
      const sb = timeToMinutes(b.startTime);
      if (sa !== sb) return sa - sb;
      const ea = timeToMinutes(a.endTime);
      const eb = timeToMinutes(b.endTime);
      if (ea !== eb) return ea - eb;
      return a.id.localeCompare(b.id);
    });
}

export interface MultiTaskDragResult {
  taskId: string;
  dayType: DayType;
  dateStr?: string;
  startTime: string;
  endTime: string;
}

export function calculateClusterDragOffsets(
  cluster: GridTask[],
  anchorTask: { dayType: DayType; startTime?: string },
  targetSlot: { dayType: DayType; startTime?: string; dateStr?: string },
  weekDays: Array<{ dayType: DayType; dateStr: string }>
): MultiTaskDragResult[] {
  const sourceDayIndex = weekDays.findIndex(d => d.dayType === anchorTask.dayType);
  const targetDayIndex = weekDays.findIndex(d => d.dayType === targetSlot.dayType);
  const deltaDays = sourceDayIndex >= 0 && targetDayIndex >= 0 ? targetDayIndex - sourceDayIndex : 0;

  const newStartMins = targetSlot.startTime ? timeToMinutes(targetSlot.startTime) : -1;
  const anchorOld = anchorTask.startTime ? timeToMinutes(anchorTask.startTime) : newStartMins;
  const deltaMins = newStartMins >= 0 && anchorOld >= 0 ? newStartMins - anchorOld : 0;

  return cluster.map(task => {
    const taskDayIndex = weekDays.findIndex(d => d.dayType === task.dayType);
    let targetDayCol = weekDays[targetDayIndex >= 0 ? targetDayIndex : 0];
    if (taskDayIndex >= 0) {
      const nextDayIndex = Math.max(0, Math.min(weekDays.length - 1, taskDayIndex + deltaDays));
      targetDayCol = weekDays[nextDayIndex];
    }

    if (newStartMins < 0) {
      return {
        taskId: task.id,
        dayType: targetDayCol.dayType,
        dateStr: targetDayCol.dateStr,
        startTime: '',
        endTime: '',
      };
    }

    const oldSm = timeToMinutes(task.startTime);
    const oldEm = timeToMinutes(task.endTime);
    const dur = oldSm >= 0 ? effectiveEndMinutes(oldSm, oldEm) - oldSm : 60;
    const baseSm = oldSm >= 0 ? oldSm : newStartMins;
    const shiftedSm = Math.max(0, Math.min(24 * 60 - dur, baseSm + deltaMins));
    const shiftedEm = Math.min(24 * 60, shiftedSm + dur);
    const shH = Math.floor(shiftedSm / 60);
    const shM = shiftedSm % 60;
    const ehH = Math.floor(shiftedEm / 60);
    const ehM = shiftedEm % 60;

    return {
      taskId: task.id,
      dayType: targetDayCol.dayType,
      dateStr: targetDayCol.dateStr,
      startTime: `${String(shH).padStart(2, '0')}:${String(shM).padStart(2, '0')}`,
      endTime: `${String(ehH).padStart(2, '0')}:${String(ehM).padStart(2, '0')}`,
    };
  });
}

export function addMinutesToTime(timeStr: string, mins: number = 60): string {
  const tm = timeToMinutes(timeStr);
  if (tm < 0) return '';
  const newMins = Math.min(24 * 60, tm + mins);
  const nh = Math.floor(newMins / 60);
  const nm = newMins % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

export function subtractMinutesFromTime(timeStr: string, mins: number = 60): string {
  const tm = timeToMinutes(timeStr);
  if (tm < 0) return '';
  const newMins = Math.max(0, tm - mins);
  const nh = Math.floor(newMins / 60);
  const nm = newMins % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

