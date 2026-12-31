import type { SaveRows } from '../../utils/gridTasks';
import React from 'react';
import { ActiveCellCoordinate, Category, DayType, GridTask, ScheduleSubject } from '../../types/domain';
import { DayColumnInfo } from '../../utils/dateUtils';
import { calculateClusterDragOffsets, ganttRect, layoutEventsForDay, timeToMinutes } from '../../utils/ganttLayout';
import { GanttEventBlock } from './GanttEventBlock';

interface GanttDayColumnProps {
  day: DayColumnInfo;
  dayIdx: number;
  weekDays: DayColumnInfo[];
  tasks: GridTask[];
  visibleSlots: string[];
  slotHeight: number;
  startHour: number;
  endHour: number;
  baseMinutes: number;
  showGanttGridLines: boolean;
  showGanttTimeLabels: boolean;
  scheduleSubjectsMap: Map<string, ScheduleSubject>;
  resizingState: { taskId: string; currentEndMins: number } | null;
  selectedTaskIds?: Set<string>;
  focusedTaskId: string | null;
  focusedDayIndex: number;
  focusedSlotMinutes: number;
  ganttDragOver: { dayType: DayType; slotTime: string; durationMins: number; title: string } | null;
  inlineDraft: { dayType: DayType; dateStr: string; startTime: string; endTime: string; categoryId: string; title: string } | null;
  isNowInVisibleWindow: boolean;
  nowTop: number;
  formattedNowTime: string;
  getCategory: (catId?: string) => Category;
  onSaveRows: SaveRows;
  onCreateQuickTask: (dayType: DayType, dateStr: string, slotTime?: string) => void;
  onToggleTask: (task: GridTask) => void;
  onStartResize: (e: React.MouseEvent, task: GridTask, startMins: number, endMins: number) => void;
  onSetFocusedTaskId: (id: string) => void;
  onSetFocusedDayIndex: (idx: number) => void;
  onSetGanttDragOver: (val: GanttDayColumnProps['ganttDragOver']) => void;
  onSetInlineDraft: React.Dispatch<React.SetStateAction<{ dayType: DayType; dateStr: string; startTime: string; endTime: string; categoryId: string; title: string } | null>>;
  onCommitDraft: () => void;
  onToggleSelectTask?: (taskId: string, isMulti: boolean) => void;
  onCellFocus?: (coord: ActiveCellCoordinate, text: string) => void;
}

export const GanttDayColumn: React.FC<GanttDayColumnProps> = ({
  day, dayIdx, weekDays, tasks, visibleSlots, slotHeight, startHour, endHour, baseMinutes,
  showGanttGridLines, showGanttTimeLabels, scheduleSubjectsMap, resizingState, selectedTaskIds,
  focusedTaskId, focusedDayIndex, focusedSlotMinutes, ganttDragOver, inlineDraft,
  isNowInVisibleWindow, nowTop, formattedNowTime, getCategory, onSaveRows, onCreateQuickTask,
  onToggleTask, onStartResize, onSetFocusedTaskId, onSetFocusedDayIndex,
  onSetGanttDragOver, onSetInlineDraft, onCommitDraft, onToggleSelectTask, onCellFocus,
}) => {
  const dayTasks = tasks.filter(t => t.dayType === day.dayType && t.title && t.title.trim().length > 0);
  const positionedEvents = layoutEventsForDay(dayTasks, slotHeight, { startHour, endHour });

  const rect = (start: number, end: number) => ganttRect(start, end, slotHeight, baseMinutes, endHour * 60);

  const handleSlotDrop = (e: React.DragEvent, slotTime: string) => {
    if (!e.dataTransfer.types.includes('text/gantt-task-id') && !e.dataTransfer.types.includes('application/json') && !window.__dailyPlanDragTask) return;
    e.preventDefault();
    e.stopPropagation();
    onSetGanttDragOver(null);
    let taskId = e.dataTransfer.getData('text/gantt-task-id');
    if (!taskId) {
      try {
        const dataStr = e.dataTransfer.getData('application/json');
        if (dataStr) taskId = JSON.parse(dataStr).taskId;
      } catch {
        // ignore
      }
    }
    const dragData = window.__dailyPlanDragTask;
    if (!taskId && dragData?.id) taskId = dragData.id;
    delete window.__dailyPlanDragTask;

    if (dragData?.isCluster && dragData.cluster?.length) {
      const clusterResults = calculateClusterDragOffsets(
        dragData.cluster,
        {
          dayType: dragData.anchorDayType || day.dayType,
          startTime: dragData.anchorStartMins !== undefined && dragData.anchorStartMins >= 0
            ? `${String(Math.floor(dragData.anchorStartMins / 60)).padStart(2, '0')}:${String(dragData.anchorStartMins % 60).padStart(2, '0')}`
            : slotTime,
        },
        { dayType: day.dayType, startTime: slotTime, dateStr: day.dateStr },
        weekDays
      );
      const taskMap = new Map(tasks.map(t => [t.id, t]));
      const before: GridTask[] = [];
      const after: GridTask[] = [];
      clusterResults.forEach(res => {
        const original = taskMap.get(res.taskId);
        if (original && !original.isFromSchedule) {
          before.push(original);
          after.push({ ...original, dayType: res.dayType, dateStr: res.dateStr, startTime: res.startTime, endTime: res.endTime });
        }
      });
      void onSaveRows(before, after, 'move');
    } else {
      const targetTask = tasks.find(t => t.id === taskId);
      if (targetTask && !targetTask.isFromSchedule) {
        const oldStartMins = timeToMinutes(targetTask.startTime);
        const oldEndMins = timeToMinutes(targetTask.endTime);
        const durationMins = oldStartMins >= 0 && oldEndMins > oldStartMins ? oldEndMins - oldStartMins : 60;
        const newStartMins = timeToMinutes(slotTime);
        const newEndMins = Math.min(24 * 60, newStartMins + durationMins);
        const newEndTime = `${String(Math.floor(newEndMins / 60)).padStart(2, '0')}:${String(newEndMins % 60).padStart(2, '0')}`;
        void onSaveRows([targetTask], [{ ...targetTask, dayType: day.dayType, dateStr: day.dateStr, startTime: slotTime, endTime: newEndTime }], 'move');
      }
    }
  };

  return (
    <div
      className={`gantt-day-column ${day.isToday ? 'is-today-col' : ''} ${focusedDayIndex === dayIdx ? 'is-focused-col' : ''}`}
      onClick={() => onSetFocusedDayIndex(dayIdx)}
    >
      <div className={`gantt-day-header ${day.isToday ? 'is-today-header' : ''}`} title={`${day.name} ${day.formattedDisplay}`}>
        <span className={`day-name ${day.isToday ? 'day-name-today' : ''}`}>{day.name}</span>
        <span className={`day-date ${day.isToday ? 'day-date-today' : ''}`}>{day.formattedDisplay}</span>
      </div>

      <div className="gantt-canvas-body" onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) onSetGanttDragOver(null); }}>
        {visibleSlots.map(slotTime => {
          const slotClass = slotTime.endsWith(':00') ? 'is-hour-slot' : slotTime.endsWith(':30') ? 'is-half-slot' : 'is-quarter-slot';
          return (
            <div
              key={slotTime}
              className={`gantt-canvas-grid-line ${slotClass}`}
              style={!showGanttGridLines ? { borderBottomColor: 'transparent' } : undefined}
              onClick={() => onCreateQuickTask(day.dayType, day.dateStr, slotTime)}
              onDragOver={e => {
                const dragData = window.__dailyPlanDragTask;
                if (!e.dataTransfer.types.includes('text/gantt-task-id') && !e.dataTransfer.types.includes('application/json') && !dragData) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                let durationMins = dragData?.durationMins || 60;
                let title = dragData?.title || 'Công việc';
                if (!dragData?.title) {
                  const matched = tasks.find(t => t.id === dragData?.id);
                  if (matched) {
                    title = matched.title;
                    const sm = timeToMinutes(matched.startTime);
                    const em = timeToMinutes(matched.endTime);
                    if (sm >= 0 && em > sm) durationMins = em - sm;
                  }
                }
                onSetGanttDragOver({ dayType: day.dayType, slotTime, durationMins, title });
              }}
              onDrop={e => handleSlotDrop(e, slotTime)}
              title={`Click để thêm việc lúc ${slotTime}, hoặc kéo thả việc vào đây`}
            />
          );
        })}

        {ganttDragOver && ganttDragOver.dayType === day.dayType && (() => {
          const gSm = timeToMinutes(ganttDragOver.slotTime);
          const endMins = Math.min(24 * 60, gSm + ganttDragOver.durationMins);
          const { top: gTop, height: gHeight } = rect(gSm, endMins);
          const endSlotTime = `${String(Math.floor(endMins / 60)).padStart(2, '0')}:${String(endMins % 60).padStart(2, '0')}`;
          return (
            <div className="gantt-drop-ghost-box" style={{ top: `${gTop}px`, height: `${gHeight}px` }}>
              <div className="ghost-box-content">
                <span className="ghost-box-time">{ganttDragOver.slotTime} - {endSlotTime} (Thả vào đây)</span>
                <span className="ghost-box-title">{ganttDragOver.title}</span>
              </div>
            </div>
          );
        })()}

        {focusedDayIndex === dayIdx && !focusedTaskId && (
          <div className="gantt-keyboard-slot-indicator" style={{ position: 'absolute', left: 0, right: 0, ...rect(focusedSlotMinutes, focusedSlotMinutes + 30), border: '1.5px dashed #06b6d4', backgroundColor: 'rgba(6, 182, 212, 0.08)', pointerEvents: 'none', zIndex: 15, borderRadius: 4, display: 'flex', alignItems: 'center', paddingLeft: 8, fontSize: '0.68rem', color: '#0891b2', fontWeight: 600, userSelect: 'none' }}>
            <span>{String(Math.floor(focusedSlotMinutes / 60)).padStart(2, '0')}:{String(focusedSlotMinutes % 60).padStart(2, '0')} - Nhấn Enter để tạo việc</span>
          </div>
        )}

        {positionedEvents.map(ev => (
          <GanttEventBlock
            key={ev.task.id} ev={ev}
            height={resizingState?.taskId === ev.task.id ? rect(ev.startMins, resizingState.currentEndMins).height : ev.height}
            dayIdx={dayIdx} tasks={tasks} scheduleSubjectsMap={scheduleSubjectsMap}
            resizingState={resizingState} selectedTaskIds={selectedTaskIds} focusedTaskId={focusedTaskId}
            showGanttTimeLabels={showGanttTimeLabels} getCategory={getCategory} onToggleTask={onToggleTask}
            onStartResize={onStartResize} onSetFocusedTaskId={onSetFocusedTaskId} onSetFocusedDayIndex={onSetFocusedDayIndex}
            onSetGanttDragOver={onSetGanttDragOver} onToggleSelectTask={onToggleSelectTask} onCellFocus={onCellFocus}
          />
        ))}

        {inlineDraft && inlineDraft.dayType === day.dayType && (() => {
          const dSm = timeToMinutes(inlineDraft.startTime);
          const dEm = timeToMinutes(inlineDraft.endTime);
          return (
            <div className="gantt-event-box gantt-event-draft" style={{ ...rect(dSm, dEm), minHeight: 20, left: '2px', width: 'calc(100% - 4px)', zIndex: 35 }} onClick={e => e.stopPropagation()}>
              <input
                autoFocus type="text" className="gantt-inline-input" placeholder="Gõ tên việc & Enter..." value={inlineDraft.title}
                onChange={e => onSetInlineDraft(prev => (prev ? { ...prev, title: e.target.value } : null))}
                onKeyDown={e => {
                  if (e.nativeEvent.isComposing) return;
                  if (e.key === 'Enter') e.currentTarget.blur();
                  if (e.key === 'Escape') onSetInlineDraft(null);
                }}
                onBlur={() => { if (inlineDraft.title.trim()) onCommitDraft(); else onSetInlineDraft(null); }}
              />
            </div>
          );
        })()}

        {day.isToday && isNowInVisibleWindow && (
          <div className="gantt-now-line-indicator" style={{ top: `${nowTop}px` }} title={`Thời gian thực tế: ${formattedNowTime}`}>
            <div className="gantt-now-line-pulse-dot" />
            <div className="gantt-now-line-bar" />
            <span className="gantt-now-line-badge">{formattedNowTime}</span>
          </div>
        )}
      </div>
    </div>
  );
};
