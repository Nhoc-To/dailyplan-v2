import { personalCategory } from '../../utils/gridTasks';
import { hasOpenDialog, isEditing } from '../../utils/keyboardScope';
import React from 'react';
import { ActiveCellCoordinate, Category, DayType, GridTask } from '../../types/domain';
import { DayColumnInfo } from '../../utils/dateUtils';
import { addMinutesToTime, timeToMinutes } from '../../utils/ganttLayout';
import { openExternalUrl } from '../../utils/urlUtils';

interface InlineDraft {
  dayType: DayType;
  dateStr: string;
  startTime: string;
  endTime: string;
  categoryId: string;
  title: string;
}

interface HandleGanttKeyDownParams {
  e: React.KeyboardEvent;
  weekDays: DayColumnInfo[];
  tasks: GridTask[];
  categories: Category[];
  focusableTasks: GridTask[];
  focusedDayIndex: number;
  focusedTaskId: string | null;
  focusedSlotMinutes: number;
  nowTop: number;
  slotHeight: number;
  baseMinutes: number;
  endLimitMinutes: number;
  scrollWrapperRef: React.RefObject<HTMLDivElement | null>;
  onSaveTask: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleTask: (task: GridTask) => void;
  onOpenScheduleOverride?: (task: GridTask) => void;
  onToggleSelectTask?: (taskId: string, isMulti: boolean) => void;
  onClearSelection?: () => void;
  onCellFocus?: (coord: ActiveCellCoordinate, text: string) => void;
  setShowUnscheduledTray: React.Dispatch<React.SetStateAction<boolean>>;
  setFocusedTaskId: React.Dispatch<React.SetStateAction<string | null>>;
  setFocusedDayIndex: (index: number) => void;
  setFocusedSlotMinutes: React.Dispatch<React.SetStateAction<number>>;
  setInlineDraft: React.Dispatch<React.SetStateAction<InlineDraft | null>>;
  setZoomLevel: React.Dispatch<React.SetStateAction<'compact' | 'normal' | 'detailed'>>;
  setWorkingHoursOnly: React.Dispatch<React.SetStateAction<boolean>>;
}

export function handleGanttKeyDownAction(p: HandleGanttKeyDownParams): void {
  const { e, weekDays, tasks, categories, focusableTasks, focusedDayIndex, focusedTaskId, focusedSlotMinutes, nowTop, scrollWrapperRef } = p;
  if (e.defaultPrevented || e.nativeEvent.isComposing || hasOpenDialog() || isEditing(e.target)) return;

  const currentDay = weekDays[focusedDayIndex] || weekDays[0];
  const sortByStart = (list: GridTask[]) =>
    list.sort((a, b) => (a.startTime ? timeToMinutes(a.startTime) : -1) - (b.startTime ? timeToMinutes(b.startTime) : -1));
  const currentDayTasks = sortByStart(tasks.filter(t => t.dayType === currentDay.dayType && t.title?.trim()));

  if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    if (focusedTaskId) {
      const t = tasks.find(item => item.id === focusedTaskId);
      if (t && !t.isFromSchedule) {
        e.preventDefault();
        const dayIdx = weekDays.findIndex(d => d.dayType === t.dayType);
        const nextDay = weekDays[e.key === 'ArrowLeft' ? Math.max(0, dayIdx - 1) : Math.min(weekDays.length - 1, dayIdx + 1)];
        if (nextDay && nextDay.dayType !== t.dayType) p.onSaveTask({ ...t, dayType: nextDay.dayType, dateStr: nextDay.dateStr });
      }
    }
    return;
  }

  if ((e.ctrlKey || e.metaKey) && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
    if (focusedTaskId) {
      const t = tasks.find(item => item.id === focusedTaskId);
      if (t && !t.isFromSchedule && t.startTime) {
        e.preventDefault();
        const stepMins = e.shiftKey ? 60 : 15;
        const delta = e.key === 'ArrowUp' ? -stepMins : stepMins;
        const sm = timeToMinutes(t.startTime);
        const em = t.endTime ? timeToMinutes(t.endTime) : sm + 60;
        const duration = Math.max(15, em - sm);
        const newSm = Math.max(0, Math.min(24 * 60 - duration, sm + delta));
        const newEm = newSm + duration;
        p.onSaveTask({
          ...t,
          startTime: `${String(Math.floor(newSm / 60)).padStart(2, '0')}:${String(newSm % 60).padStart(2, '0')}`,
          endTime: `${String(Math.floor(newEm / 60)).padStart(2, '0')}:${String(newEm % 60).padStart(2, '0')}`,
        });
      }
    }
    return;
  }

  if (e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    if (focusedTaskId) {
      const t = tasks.find(item => item.id === focusedTaskId);
      if (t && !t.isFromSchedule && t.startTime) {
        e.preventDefault();
        const sm = timeToMinutes(t.startTime);
        const em = t.endTime ? timeToMinutes(t.endTime) : sm + 60;
        const newEm = Math.max(sm + 15, Math.min(24 * 60, em + (e.key === 'ArrowDown' ? 15 : -15)));
        p.onSaveTask({ ...t, endTime: `${String(Math.floor(newEm / 60)).padStart(2, '0')}:${String(newEm % 60).padStart(2, '0')}` });
      }
    }
    return;
  }

  if (e.ctrlKey || e.metaKey || e.altKey) return;

  if ((e.key === 'b' || e.key === 'B') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); p.setShowUnscheduledTray(prev => !prev); return; }
  if ((e.key === 'u' || e.key === 'U') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const t = focusedTaskId ? tasks.find(item => item.id === focusedTaskId) : undefined;
    if (t && !t.isFromSchedule) { e.preventDefault(); p.onSaveTask({ ...t, startTime: '', endTime: '' }); p.setFocusedTaskId(null); }
    return;
  }
  if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const t = focusedTaskId ? tasks.find(item => item.id === focusedTaskId) : undefined;
    if (t && t.isFromSchedule) { e.preventDefault(); p.onOpenScheduleOverride?.(t); return; }
  }
  if ((e.key === 'o' || e.key === 'O') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const t = focusedTaskId ? tasks.find(item => item.id === focusedTaskId) : undefined;
    if (t?.subjectOnlineUrl) { e.preventDefault(); openExternalUrl(t.subjectOnlineUrl); return; }
  }
  if ((e.key === 't' || e.key === 'T') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    scrollWrapperRef.current?.scrollTo({ top: Math.max(0, nowTop - 120), behavior: 'smooth' });
    return;
  }

  const moveHorizontal = (nextDayIdx: number) => {
    p.setFocusedDayIndex(nextDayIdx);
    const targetDay = weekDays[nextDayIdx];
    const targetTasks = sortByStart(tasks.filter(t => t.dayType === targetDay.dayType && t.title?.trim()));
    if (targetTasks.length > 0) {
      let closest = targetTasks[0];
      let minDiff = Math.abs((closest.startTime ? timeToMinutes(closest.startTime) : 480) - focusedSlotMinutes);
      for (const t of targetTasks) {
        const diff = Math.abs((t.startTime ? timeToMinutes(t.startTime) : 480) - focusedSlotMinutes);
        if (diff < minDiff) { minDiff = diff; closest = t; }
      }
      p.setFocusedTaskId(closest.id);
      p.onToggleSelectTask?.(closest.id, false);
    } else {
      p.setFocusedTaskId(null);
      p.onClearSelection?.();
    }
  };

  if (e.key === 'ArrowLeft' || e.key === 'h' || e.key === 'H') { e.preventDefault(); moveHorizontal(Math.max(0, focusedDayIndex - 1)); return; }
  if (e.key === 'ArrowRight' || e.key === 'l' || e.key === 'L') { e.preventDefault(); moveHorizontal(Math.min(weekDays.length - 1, focusedDayIndex + 1)); return; }

  const scrollToSlot = (slot: number) => {
    slot = Math.max(p.baseMinutes, Math.min(p.endLimitMinutes - 15, slot));
    p.setFocusedSlotMinutes(slot);
    scrollWrapperRef.current?.scrollTo({ top: Math.max(0, ((slot - p.baseMinutes) / 15) * p.slotHeight - 120), behavior: 'smooth' });
  };

  if (e.key === 'ArrowUp' || e.key === 'k' || e.key === 'K') {
    e.preventDefault();
    if (focusedTaskId) {
      const curIdx = currentDayTasks.findIndex(t => t.id === focusedTaskId);
      if (curIdx > 0) {
        const prevTask = currentDayTasks[curIdx - 1];
        p.setFocusedTaskId(prevTask.id);
        p.setFocusedSlotMinutes(prevTask.startTime ? timeToMinutes(prevTask.startTime) : 480);
        p.onToggleSelectTask?.(prevTask.id, false);
      } else {
        const sm = currentDayTasks[curIdx]?.startTime ? timeToMinutes(currentDayTasks[curIdx].startTime) : focusedSlotMinutes;
        p.setFocusedTaskId(null); p.onClearSelection?.();
        scrollToSlot(Math.max(0, sm - 30));
      }
    } else {
      scrollToSlot(Math.max(0, focusedSlotMinutes - 30));
    }
    return;
  }

  if (e.key === 'ArrowDown' || e.key === 'j' || e.key === 'J') {
    e.preventDefault();
    if (focusedTaskId) {
      const curIdx = currentDayTasks.findIndex(t => t.id === focusedTaskId);
      if (curIdx >= 0 && curIdx < currentDayTasks.length - 1) {
        const nextTask = currentDayTasks[curIdx + 1];
        p.setFocusedTaskId(nextTask.id);
        p.setFocusedSlotMinutes(nextTask.startTime ? timeToMinutes(nextTask.startTime) : 480);
        p.onToggleSelectTask?.(nextTask.id, false);
      } else {
        const curTask = currentDayTasks[curIdx];
        const em = curTask?.endTime ? timeToMinutes(curTask.endTime) : (curTask?.startTime ? timeToMinutes(curTask.startTime) + 60 : focusedSlotMinutes);
        p.setFocusedTaskId(null); p.onClearSelection?.();
        scrollToSlot(Math.min(23 * 60 + 30, em + 30));
      }
    } else {
      scrollToSlot(Math.min(23 * 60 + 30, focusedSlotMinutes + 30));
    }
    return;
  }

  if (e.key === 'Enter') {
    e.preventDefault();
    if (focusedTaskId) {
      const t = tasks.find(item => item.id === focusedTaskId);
      if (t) {
        p.onCellFocus?.({
          dayType: t.dayType, slotIndex: t.rowIndex ?? 0, taskId: t.id, field: 'title',
          startTime: t.startTime, endTime: t.endTime, categoryId: t.categoryId,
          isBold: t.isBold, isItalic: t.isItalic, isUnderline: t.isUnderline, isFromSchedule: Boolean(t.isFromSchedule),
        }, t.title);
      }
    } else {
      const slotTimeStr = `${String(Math.floor(focusedSlotMinutes / 60)).padStart(2, '0')}:${String(focusedSlotMinutes % 60).padStart(2, '0')}`;
      p.setInlineDraft({ dayType: currentDay.dayType, dateStr: currentDay.dateStr, startTime: slotTimeStr, endTime: addMinutesToTime(slotTimeStr, 60), categoryId: personalCategory(categories)?.id ?? '', title: '' });
    }
    return;
  }

  if (e.key === ' ' || e.key === 'Spacebar') {
    const t = focusedTaskId ? tasks.find(item => item.id === focusedTaskId) : undefined;
    if (t) { e.preventDefault(); p.onToggleTask(t); }
    return;
  }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    const t = focusedTaskId ? tasks.find(item => item.id === focusedTaskId) : undefined;
    if (t && !t.isFromSchedule) { e.preventDefault(); p.onDeleteTask(t.id); p.setFocusedTaskId(null); p.onClearSelection?.(); }
    return;
  }
  if (e.key === 'Escape') { e.preventDefault(); p.setFocusedTaskId(null); p.onClearSelection?.(); p.setInlineDraft(null); return; }

  if (e.key === 'z' || e.key === 'Z') {
    const activeEl = document.activeElement;
    if (!(activeEl && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName))) {
      e.preventDefault();
      p.setZoomLevel(prev => e.shiftKey ? (prev === 'detailed' ? 'normal' : prev === 'normal' ? 'compact' : 'detailed') : (prev === 'compact' ? 'normal' : prev === 'normal' ? 'detailed' : 'compact'));
      return;
    }
  }
  if ((e.key === 'w' || e.key === 'W') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); p.setWorkingHoursOnly(prev => !prev); return; }

  if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey && focusableTasks.length > 0) {
    const curIdx = focusedTaskId ? focusableTasks.findIndex(t => t.id === focusedTaskId) : -1;
    const nextIdx = curIdx + (e.shiftKey ? -1 : 1);
    const targetTask = focusableTasks[nextIdx];
    if (targetTask) {
      e.preventDefault();
      p.setFocusedTaskId(targetTask.id);
      const dayIdx = weekDays.findIndex(d => d.dayType === targetTask.dayType);
      if (dayIdx >= 0) p.setFocusedDayIndex(dayIdx);
      requestAnimationFrame(() => {
        const el = scrollWrapperRef.current?.querySelector(`[data-task-id="${targetTask.id}"]`) as HTMLElement | null;
        el?.focus();
        el?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      });
    }
  }
}
