import { personalCategory } from '../../utils/gridTasks';
import { allocateNextFreeRowIndex } from '../../services/taskService';
import type { SaveRows } from '../../utils/gridTasks';
import React, { useState,useEffect,useRef,useMemo } from 'react';
import { GridTask, Category, Area, WeekInfo, DayType, ActiveCellCoordinate, Schedule, ScheduleSubject } from '../../types/domain';
import { getDayColumnsForWeek, DayColumnInfo } from '../../utils/dateUtils';
import { timeToMinutes, countHiddenOutsideHours, sortGanttFocusableTasks } from '../../utils/ganttLayout';
import { GanttBacklogTray } from './GanttBacklogTray';
import { GanttHeaderToolbar } from './GanttHeaderToolbar';
import { GanttDayColumn } from './GanttDayColumn';
import { handleGanttKeyDownAction } from './ganttKeyDown';
import { useGanttResizeAndMarquee } from './useGanttResizeAndMarquee';

interface WeeklyGanttTimelineViewProps {
  weekInfo: WeekInfo;
  tasks: GridTask[];
  schedules?: Schedule[];
  categories: Category[];
  areas: Area[];
  onSaveRows: SaveRows;
  onSaveTask: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => void;
  onDeleteTask: (taskId: string) => void;
  isLmsMode?: boolean;
  onInspectElement?: (target: string, rect?: { top: number; left: number; width: number; height: number }) => void;
  ganttSlotHeightOverride?: number;
  showGanttGridLines?: boolean;
  showGanttTimeLabels?: boolean;
  onCellFocus?: (coord: ActiveCellCoordinate, text: string) => void;
  selectedTaskIds?: Set<string>;
  onToggleSelectTask?: (taskId: string, isMulti: boolean) => void;
  onBatchSelectTasks?: (taskIds: Set<string>) => void;
  onClearSelection?: () => void;
  onOpenScheduleOverride?: (task: GridTask) => void;
  selectedDateStr: string;
  onSelectDate: (dateStr: string) => void;
}

// 96 slots from 00:00 to 23:45 (every 15 mins)
const GANTT_SLOTS: string[] = [];
for (let h = 0; h <= 23; h++) {
  const hh = String(h).padStart(2, '0');
  GANTT_SLOTS.push(`${hh}:00`, `${hh}:15`, `${hh}:30`, `${hh}:45`);
}

export const WeeklyGanttTimelineView: React.FC<WeeklyGanttTimelineViewProps> = ({
  weekInfo,
  tasks,
  schedules,
  categories,
  onSaveTask, onSaveRows,
  onDeleteTask,
  isLmsMode = false,
  onInspectElement,
  ganttSlotHeightOverride,
  showGanttGridLines = true,
  showGanttTimeLabels = true,
  onCellFocus,
  selectedTaskIds,
  onToggleSelectTask,
  onBatchSelectTasks,
  onClearSelection,
  onOpenScheduleOverride,
  selectedDateStr,
  onSelectDate,
}) => {
  const weekDays = useMemo(() => getDayColumnsForWeek(weekInfo), [weekInfo]);

  // Fast Subject Lookup Map (to display full Schedule details on Gantt)
  const scheduleSubjectsMap = useMemo(() => {
    const map = new Map<string, ScheduleSubject>();
    schedules?.forEach(s => {
      s.subjects?.forEach(sub => {
        map.set(JSON.stringify([s.id, sub.id]), sub);
      });
    });
    return map;
  }, [schedules]);

  // Scroll Container Ref for Smart Auto-Scroll
  const scrollWrapperRef = useRef<HTMLDivElement>(null);

  // Realtime Clock (Tick every 60 seconds)
  const [currentTime, setCurrentTime] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Dynamic Zoom Levels: compact (10px/slot = 40px/h), normal (15px/slot = 60px/h), detailed (uses LMS ganttBarHeight or 22px)
  const [zoomLevel, setZoomLevel] = useState<'compact' | 'normal' | 'detailed'>('detailed');
  const slotHeight = zoomLevel === 'compact' ? 10 : zoomLevel === 'normal' ? 15 : (ganttSlotHeightOverride || 22);

  // FR-02: Working hours toggle (default FULL 24h; press W to collapse to 06:00–23:00)
  const [workingHoursOnly, setWorkingHoursOnly] = useState<boolean>(false);
  const startHour = workingHoursOnly ? 6 : 0;
  const endHour = workingHoursOnly ? 23 : 24;
  const baseMinutes = startHour * 60;
  const endLimitMinutes = endHour * 60;
  const visibleSlots = useMemo(() => {
    return GANTT_SLOTS.filter(slot => {
      const m = timeToMinutes(slot);
      return m >= baseMinutes && m < endLimitMinutes;
    });
  }, [baseMinutes, endLimitMinutes]);
  const hiddenNightCount = useMemo(
    () => (workingHoursOnly ? countHiddenOutsideHours(tasks, 6, 23) : 0),
    [tasks, workingHoursOnly]
  );
  const focusableTasks = useMemo(() => sortGanttFocusableTasks(tasks), [tasks]);

  const nowMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const isNowInVisibleWindow = nowMinutes >= baseMinutes && nowMinutes < endLimitMinutes;
  const nowTop = ((nowMinutes - baseMinutes) / 15) * slotHeight;
  const formattedNowTime = `${String(currentTime.getHours()).padStart(2, '0')}:${String(currentTime.getMinutes()).padStart(2, '0')}`;
  const hasTodayInView = weekDays.some(d => d.isToday);

  const scrollToNow = () => {
    if (!scrollWrapperRef.current) return;
    const targetMins = hasTodayInView && isNowInVisibleWindow ? nowMinutes : Math.max(baseMinutes, 8 * 60);
    const targetTop = ((targetMins - baseMinutes) / 15) * slotHeight;
    const scrollTarget = Math.max(0, targetTop - 120);

    // Auto-scroll horizontally to today's column if overflowing
    let scrollLeft = 0;
    const todayCol = scrollWrapperRef.current.querySelector('.gantt-day-column.is-today-col') as HTMLElement | null;
    if (todayCol && scrollWrapperRef.current.scrollWidth > scrollWrapperRef.current.clientWidth) {
      scrollLeft = Math.max(0, todayCol.offsetLeft - 60);
    }

    scrollWrapperRef.current.scrollTo({
      top: scrollTarget,
      left: scrollLeft,
      behavior: 'smooth',
    });
  };
  useEffect(scrollToNow, []);

  const {
    resizingState,
    marqueeState,
    suppressClickRef,
    handleTimelineMouseDown,
    handleStartResize,
  } = useGanttResizeAndMarquee({ slotHeight, selectedTaskIds, onBatchSelectTasks, onClearSelection, onSaveTask });

  // All views share one selected date, including keyboard navigation and event clicks.
  const focusedDayIndex = Math.max(0, weekDays.findIndex(day => day.dateStr === selectedDateStr));
  const setFocusedDayIndex = (index: number) => onSelectDate(weekDays[index].dateStr);
  const [focusedTaskId, setFocusedTaskId] = useState<string | null>(null);
  const [slotMinutes, setFocusedSlotMinutes] = useState(() => {
    const todayMins = currentTime.getHours() * 60 + currentTime.getMinutes();
    const rounded = Math.floor(todayMins / 30) * 30;
    return Math.max(0, Math.min(23 * 60 + 30, rounded));
  });

  const focusedSlotMinutes = Math.max(baseMinutes, Math.min(endLimitMinutes - 15, slotMinutes));

  // Docked Unscheduled Tray State (FR-02 & INV-03)
  const [showUnscheduledTray, setShowUnscheduledTray] = useState(true);

  // All unscheduled tasks across the entire week (including urgent)
  const allUnscheduledTasks = useMemo(() => {
    return tasks.filter(
      t => t.title && t.title.trim().length > 0 && (!t.startTime || t.startTime === '--:--')
    );
  }, [tasks]);

  // Direct Inline Task Creation on Timeline (Zero Popup Modal)
  const [inlineDraft, setInlineDraft] = useState<{
    dayType: DayType;
    dateStr: string;
    startTime: string;
    endTime: string;
    categoryId: string;
    title: string;
  } | null>(null);

  // Drag-and-drop live preview ghost box state
  const [ganttDragOver, setGanttDragOver] = useState<{
    dayType: DayType;
    slotTime: string;
    durationMins: number;
    title: string;
  } | null>(null);

  const fallbackCat: Category = {
    id: 'cat-default',
    areaId: 'area-career',
    name: 'Công việc',
    color: '#c084fc',
    icon: 'Briefcase',
    selfAssessment: '',
    isChecked: false,
  };

  const getCategory = (catId?: string) => {
    if (!categories || categories.length === 0) return fallbackCat;
    return categories.find(c => c.id === catId) || categories[0] || fallbackCat;
  };

  const handleToggleTask = (task: GridTask) => {
    onSaveTask({
      ...task,
      isCompleted: !task.isCompleted,
    });
  };

  const handleCreateQuickTask = (dayType: DayType, dateStr: string, slotTime?: string) => {
    if (suppressClickRef.current) return;
    onSelectDate(dateStr);
    const start = slotTime || '08:00';
    const [h, m] = start.split(':').map(Number);
    const endH = Math.min(24, h + 1);
    const end = endH === 24 ? '24:00' : `${String(endH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const catId = personalCategory(categories)?.id ?? '';

    setInlineDraft({
      dayType,
      dateStr,
      startTime: start,
      endTime: end,
      categoryId: catId,
      title: '',
    });

    onCellFocus?.(
      {
        dayType,
        slotIndex: 0,
        startTime: start,
        endTime: end,
        categoryId: catId,
      },
      ''
    );
  };

  const handleCommitDraft = () => {
    if (!inlineDraft || !inlineDraft.title.trim()) {
      setInlineDraft(null);
      return;
    }
    const cat = categories.find(c => c.id === inlineDraft.categoryId);
    const rowIndex = allocateNextFreeRowIndex(tasks.filter(t => t.dayType === inlineDraft.dayType));
    const newTask: Omit<GridTask, 'createdAt'> = {
      id: `task-${Date.now()}`,
      dayType: inlineDraft.dayType,
      dateStr: inlineDraft.dateStr,
      weekNumber: weekInfo.weekNumber,
      year: weekInfo.year,
      rowIndex,
      title: inlineDraft.title.trim(),
      categoryId: inlineDraft.categoryId,
      areaId: cat?.areaId,
      startTime: inlineDraft.startTime,
      endTime: inlineDraft.endTime,
      isCompleted: false,
      orderIndex: rowIndex,
    };
    onSaveTask(newTask);
    setInlineDraft(null);
  };

  const handleGanttKeyDown = (e: React.KeyboardEvent) => {
    handleGanttKeyDownAction({
      e, weekDays, tasks, categories, focusableTasks, focusedDayIndex, focusedTaskId, focusedSlotMinutes,
      nowTop, slotHeight, baseMinutes, endLimitMinutes, scrollWrapperRef, onSaveTask, onDeleteTask, onToggleTask: handleToggleTask,
      onOpenScheduleOverride, onToggleSelectTask, onClearSelection, onCellFocus,
      setShowUnscheduledTray, setFocusedTaskId, setFocusedDayIndex, setFocusedSlotMinutes,
      setInlineDraft, setZoomLevel, setWorkingHoursOnly,
    });
  };

  return (
    <div
      className={`gantt-timeline-view-container ${isLmsMode ? 'lms-inspectable' : ''}`}
      data-inspect-label="Tiến Độ Gantt (Vạch giờ, thanh task)"
      onClickCapture={e => {
        if (isLmsMode) {
          e.preventDefault();
          e.stopPropagation();
          onInspectElement?.('gantt', e.currentTarget.getBoundingClientRect());
        }
      }}
    >
      <GanttHeaderToolbar
        weekInfo={weekInfo} zoomLevel={zoomLevel} workingHoursOnly={workingHoursOnly}
        onNow={scrollToNow} hiddenNightCount={hiddenNightCount} showUnscheduledTray={showUnscheduledTray}
        unscheduledCount={allUnscheduledTasks.length} onSetZoomLevel={setZoomLevel}
        onToggleWorkingHours={() => setWorkingHoursOnly(prev => !prev)}
        onShowAllHours={() => setWorkingHoursOnly(false)}
        onToggleUnscheduledTray={() => setShowUnscheduledTray(prev => !prev)}
      />

      {/* Synchronized Timeline Grid & Docked Unscheduled Tray */}
      <div className="gantt-view-main-layout">
        <div
          className="gantt-grid-scroll-wrapper"
          ref={scrollWrapperRef}
          tabIndex={0}
          onKeyDown={handleGanttKeyDown}
          style={{ '--gantt-bar-height': `${slotHeight}px` } as React.CSSProperties}
        >
          <div className="gantt-grid-layout">
            {/* 1. Sticky Time Axis (Left Column) */}
            <div className="gantt-time-axis-col">
              <div className="gantt-corner-header">GIỜ</div>
              {/* Realtime Time Axis Now Marker */}
              {hasTodayInView && isNowInVisibleWindow && (
                <div
                  className="gantt-time-axis-now-marker"
                  style={{ top: `${nowTop + 38}px` }}
                  title={`Thời gian hiện tại: ${formattedNowTime}`}
                >
                  <span>{formattedNowTime}</span>
                </div>
              )}
            {/* Visible Time Slots (24h default or 06:00–23:00 when W toggled) */}
            {visibleSlots.map(slot => {
              const isHour = slot.endsWith(':00');
              const isHalf = slot.endsWith(':30');
              const slotClass = isHour ? 'is-hour-slot' : isHalf ? 'is-half-slot' : 'is-quarter-slot';
              const displayLabel = isHour ? slot : isHalf ? ':30' : slot.slice(3);
              return (
                <div key={slot} className={`gantt-time-axis-slot ${slotClass}`} title={slot}>
                  <span>{displayLabel}</span>
                </div>
              );
            })}
          </div>

          {/* 2. 7 Days Columns */}
          <div className="gantt-days-columns-grid" onMouseDown={isLmsMode ? undefined : handleTimelineMouseDown}>
            {weekDays.map((day: DayColumnInfo, dayIdx: number) => (
              <GanttDayColumn
                key={day.dayType} day={day} dayIdx={dayIdx} weekDays={weekDays} tasks={tasks}
                visibleSlots={visibleSlots} slotHeight={slotHeight} startHour={startHour} endHour={endHour}
                baseMinutes={baseMinutes} showGanttGridLines={showGanttGridLines} showGanttTimeLabels={showGanttTimeLabels}
                scheduleSubjectsMap={scheduleSubjectsMap} resizingState={resizingState} selectedTaskIds={selectedTaskIds}
                focusedTaskId={focusedTaskId} focusedDayIndex={focusedDayIndex} focusedSlotMinutes={focusedSlotMinutes}
                ganttDragOver={ganttDragOver} inlineDraft={inlineDraft} isNowInVisibleWindow={isNowInVisibleWindow}
                nowTop={nowTop} formattedNowTime={formattedNowTime} getCategory={getCategory} onSaveRows={onSaveRows}
                onCreateQuickTask={handleCreateQuickTask} onToggleTask={handleToggleTask} onStartResize={handleStartResize}
                onSetFocusedTaskId={setFocusedTaskId} onSetFocusedDayIndex={setFocusedDayIndex}
                onSetGanttDragOver={setGanttDragOver} onSetInlineDraft={setInlineDraft} onCommitDraft={handleCommitDraft}
                onToggleSelectTask={onToggleSelectTask} onCellFocus={onCellFocus}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Docked Unscheduled Tray */}
      {showUnscheduledTray && (
        <GanttBacklogTray
          tasks={allUnscheduledTasks} weekDays={weekDays}
          onSchedule={(task, day, startTime, endTime) => onSaveRows([task], [{
            ...task, dayType: day.dayType, dateStr: day.dateStr, startTime, endTime,
          }], 'move')}
          selectedTaskIds={selectedTaskIds}
          focusedTaskId={focusedTaskId}
          getCategory={getCategory}
          onFocusTask={setFocusedTaskId}
          onToggleSelectTask={onToggleSelectTask}
          onClose={() => setShowUnscheduledTray(false)}
        />
      )}
    </div>

      {/* Marquee Selection Rubber-band Box */}
      {marqueeState && marqueeState.active && (
        <div
          className="gantt-marquee-box"
          style={{
            position: 'fixed',
            left: Math.min(marqueeState.startX, marqueeState.currentX),
            top: Math.min(marqueeState.startY, marqueeState.currentY),
            width: Math.abs(marqueeState.currentX - marqueeState.startX),
            height: Math.abs(marqueeState.currentY - marqueeState.startY),
            backgroundColor: 'rgba(56, 189, 248, 0.22)',
            border: '1.5px dashed #0284c7',
            borderRadius: 4,
            pointerEvents: 'none',
            zIndex: 9999,
          }}
        />
      )}
    </div>
  );
};
