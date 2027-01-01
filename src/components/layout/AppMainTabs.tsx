import type { ScheduleDraft } from '../../hooks/useScheduleDraft';
import type { YearView } from '../yearly/YearlyPlanView';
import { newTaskAt, occupiedRows, reserveRow, type SaveRows } from '../../utils/gridTasks';
import React, { Suspense, lazy } from 'react';
import { ActiveCellCoordinate, DayStats, Area, Category, ColumnKeyType, DayType, GridTask, NavigationTabType, Schedule, WeekInfo } from '../../types/domain';
import { UrgentBox } from '../weekly/UrgentBox';
import { DayCell } from '../weekly/DayCell';
import { AppErrorBoundary } from '../common/AppErrorBoundary';
import { calculatePeriodTimeRange } from '../../utils/scheduleUtils';
import { type DayColumnInfo, formatDateToISO, getWeekDateRange } from '../../utils/dateUtils';

const WeeklyGanttTimelineView = lazy(() => import('../gantt/WeeklyGanttTimelineView').then(m => ({ default: m.WeeklyGanttTimelineView })));
const ScheduleDashboardView = lazy(() => import('../schedule/ScheduleDashboardView').then(m => ({ default: m.ScheduleDashboardView })));
const YearlyPlanView = lazy(() => import('../yearly/YearlyPlanView').then(m => ({ default: m.YearlyPlanView })));

const ViewLoadingFallback: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: 300, color: 'var(--text-muted)' }}>
    <div style={{ width: 28, height: 28, border: '2.5px solid rgba(56, 189, 248, 0.2)', borderTopColor: '#38bdf8', borderRadius: '50%', animation: 'spin-slow 0.8s linear infinite' }} />
  </div>
);

interface AppMainTabsProps {
  activeTab: NavigationTabType;
  yearView: YearView;
  weekInfo: WeekInfo;
  scheduleDraft: ScheduleDraft;
  weekStats: DayStats;
  weekTasks: GridTask[];
  allTasks: GridTask[];
  schedules: Schedule[];
  categories: Category[];
  areas: Area[];
  selectedDateStr: string;
  activeTaskDates: string[];
  expandedDay: string | null;
  hasExpandedRow1: boolean;
  hasExpandedRow2: boolean;
  selectedTaskIds: Set<string>;
  activeCellDayType?: DayType;
  isInspectPicking: boolean;
  columnOrder?: ColumnKeyType[];
  customWeek1StartDate?: string;
  showScheduleRoomInfo?: boolean;
  ganttBarHeight?: number;
  showGanttGridLines?: boolean;
  showGanttTimeLabels?: boolean;
  getDayInfo: (dt: DayType) => DayColumnInfo | undefined;
  onSetActiveTab: (tab: NavigationTabType) => void;
  onSelectDate: (dateStr: string) => void;
  onSaveRows: SaveRows;
  onSaveTask: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => Promise<void> | void;
  onDeleteTask: (taskId: string) => Promise<void> | void;
  onMoveTask: (taskId: string, toDayType: DayType, toRowIndex: number) => Promise<void> | void;
  onToggleRecurring: (task: GridTask) => void;
  onResetWeekCheckboxes: () => void;
  onClearWeekTasks: () => void;
  onToggleExpandDay: (dayId: string) => void;
  onToggleSelectTask: (taskId: string, isMulti: boolean) => void;
  onBatchSelectTasks: (ids: Set<string>) => void;
  onClearSelection: () => void;
  onCellFocus: (coord: ActiveCellCoordinate, text: string) => void;
  onResizeCol: (col: 'cat' | 'time', width: number) => void;
  onInspectElement: () => void;
  onReorderColumns: (src: ColumnKeyType, target: ColumnKeyType) => void;
  onOpenScheduleOverride: (task: GridTask) => void;
  onSaveSchedule: (s: Schedule) => Promise<boolean>;
  onDeleteSchedule: (id: string) => void;
  onOpenWeekAnchor: (scheduleId?: string) => void;
  onShowSemester: (schedule?: Schedule) => void;
  onSaveArea: (a: Area) => void;
  onDeleteArea: (id: string) => void;
  onSaveCategory: (c: Category) => void;
  onDeleteCategory: (id: string) => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const AppMainTabs: React.FC<AppMainTabsProps> = p => {
  const renderDayCell = (dt: DayType) => {
    const day = p.getDayInfo(dt);
    if (!day) return null;
    return (
      <DayCell
        key={dt} dayType={dt} dayName={day.name} formattedDisplay={day.formattedDisplay}
        isToday={day.isToday} isSelected={p.activeCellDayType ? p.activeCellDayType === dt : day.dateStr === p.selectedDateStr}
        onSelectDay={() => p.onSelectDate(day.dateStr)} weekInfo={p.weekInfo} tasks={p.weekTasks.filter(t => t.dayType === dt)}
        categories={p.categories} areas={p.areas} onSaveTask={p.onSaveTask} onSaveRows={p.onSaveRows}
        onMoveTask={p.onMoveTask} onToggleRecurring={p.onToggleRecurring} isExpanded={p.expandedDay === dt}
        onToggleExpand={() => p.onToggleExpandDay(dt)} selectedTaskIds={p.selectedTaskIds} onToggleSelectTask={p.onToggleSelectTask}
        onCellFocus={p.onCellFocus} onResizeCol={p.onResizeCol} onInspectElement={p.onInspectElement}
        isLmsMode={p.isInspectPicking} columnOrder={p.columnOrder} onReorderColumns={p.onReorderColumns}
        onOpenScheduleOverride={p.onOpenScheduleOverride}
      />
    );
  };

  if (p.activeTab === 'weekly') {
    return (
      <main className="grid-matrix-container">
        <div className={`grid-matrix-row ${p.hasExpandedRow1 ? 'has-expanded' : ''}`}>
          <UrgentBox
            weekInfo={p.weekInfo} weekStats={p.weekStats} selectedDateStr={p.selectedDateStr} onSelectDate={p.onSelectDate}
            isSelected={p.activeCellDayType === 'urgent'} tasks={p.weekTasks.filter(t => t.dayType === 'urgent')}
            categories={p.categories} areas={p.areas} onSaveTask={p.onSaveTask} onSaveRows={p.onSaveRows}
            onMoveTask={p.onMoveTask} onResetWeekCheckboxes={p.onResetWeekCheckboxes}
            onClearWeekTasks={p.onClearWeekTasks} activeTaskDates={p.activeTaskDates} isExpanded={p.expandedDay === 'urgent'}
            onToggleExpand={() => p.onToggleExpandDay('urgent')} selectedTaskIds={p.selectedTaskIds}
            onToggleSelectTask={p.onToggleSelectTask} onCellFocus={p.onCellFocus}
            onResizeCol={p.onResizeCol} onInspectElement={p.onInspectElement} isLmsMode={p.isInspectPicking}
            columnOrder={p.columnOrder} onReorderColumns={p.onReorderColumns} onOpenScheduleOverride={p.onOpenScheduleOverride}
          />
          {(['mon', 'tue', 'wed'] as DayType[]).map(renderDayCell)}
        </div>
        <div className={`grid-matrix-row ${p.hasExpandedRow2 ? 'has-expanded' : ''}`}>
          {(['thu', 'fri', 'sat', 'sun'] as DayType[]).map(renderDayCell)}
        </div>
      </main>
    );
  }

  if (p.activeTab === 'gantt') {
    return (
      <AppErrorBoundary onResetTab={() => p.onSetActiveTab('weekly')}>
        <Suspense fallback={<ViewLoadingFallback />}>
          <WeeklyGanttTimelineView
            weekInfo={p.weekInfo} tasks={p.weekTasks} schedules={p.schedules} categories={p.categories} areas={p.areas}
            onSaveTask={p.onSaveTask} onSaveRows={p.onSaveRows} onDeleteTask={p.onDeleteTask}
            isLmsMode={p.isInspectPicking} onInspectElement={p.onInspectElement} ganttSlotHeightOverride={p.ganttBarHeight}
            showGanttGridLines={p.showGanttGridLines} showGanttTimeLabels={p.showGanttTimeLabels}
            onCellFocus={p.onCellFocus} selectedTaskIds={p.selectedTaskIds} onToggleSelectTask={p.onToggleSelectTask}
            onBatchSelectTasks={p.onBatchSelectTasks} onClearSelection={p.onClearSelection}
            onOpenScheduleOverride={p.onOpenScheduleOverride} selectedDateStr={p.selectedDateStr} onSelectDate={p.onSelectDate}
          />
        </Suspense>
      </AppErrorBoundary>
    );
  }

  if (p.activeTab === 'schedule') {
    return (
      <AppErrorBoundary onResetTab={() => p.onSetActiveTab('weekly')}>
        <Suspense fallback={<ViewLoadingFallback />}>
          <ScheduleDashboardView scheduleDraft={p.scheduleDraft}
            schedules={p.schedules} tasks={p.allTasks} weekInfo={p.weekInfo} customWeek1StartDate={p.customWeek1StartDate}
            showRoomInfo={p.showScheduleRoomInfo !== false}
            onSaveSchedule={p.onSaveSchedule} onDeleteSchedule={p.onDeleteSchedule}
            onOpenScheduleOverride={(subject, schedule) => {
              const lesson = p.weekTasks.find(t => t.scheduleId === schedule.id &&
                t.scheduleSubjectId === subject.id && !t.isMakeUpClass);
              if (lesson) return p.onOpenScheduleOverride(lesson);
              const { startTime, endTime } = subject.startTime && subject.endTime
                ? { startTime: subject.startTime, endTime: subject.endTime }
                : calculatePeriodTimeRange(subject.periods, schedule.firstPeriodStartTime, schedule.lessonDurationMins);
              p.onOpenScheduleOverride({
                id: `task-sch-${schedule.id}-${subject.id}`, scheduleId: schedule.id, scheduleSubjectId: subject.id, isFromSchedule: true,
                dayType: subject.dayType, weekNumber: p.weekInfo.weekNumber, year: p.weekInfo.year, rowIndex: 0,
                title: subject.name, subjectName: subject.name, subjectCode: subject.code, subjectRoom: subject.room,
                subjectOnlineUrl: subject.onlineUrl, classType: subject.classType, categoryId: p.categories[0]?.id || 'cat-schedule',
                startTime, endTime, isCompleted: false, orderIndex: 0, createdAt: new Date().toISOString(),
              });
            }}
            isLmsMode={p.isInspectPicking} onInspectElement={p.onInspectElement}
            onOpenWeekAnchor={p.onOpenWeekAnchor} onShowSemester={p.onShowSemester}
          />
        </Suspense>
      </AppErrorBoundary>
    );
  }

  if (p.activeTab === 'yearly') {
    return (
      <AppErrorBoundary onResetTab={() => p.onSetActiveTab('weekly')}>
        <Suspense fallback={<ViewLoadingFallback />}>
          <YearlyPlanView customWeek1StartDate={p.customWeek1StartDate} yearView={p.yearView} weekInfo={p.weekInfo}
            areas={p.areas} categories={p.categories} tasks={p.allTasks} schedules={p.schedules}
            currentWeekNumber={p.weekInfo.weekNumber} currentYear={p.weekInfo.year}
            onJumpToWeek={(targetWeek, targetYear) => {
              p.onSelectDate(formatDateToISO(getWeekDateRange(targetWeek, targetYear).startDate));
              p.onSetActiveTab('weekly');
              p.onShowToast(`Đã chuyển đến Tuần ${targetWeek}/${targetYear}`, 'info');
            }}
            onPushCategoryToWeek={async (cat, dayType) => {
              const target = { dayType, weekNumber: p.weekInfo.weekNumber, year: p.weekInfo.year };
              const rowIndex = reserveRow(occupiedRows(p.weekTasks, target), 0);
              const task = newTaskAt({ ...target, rowIndex }, cat.name, cat);
              const saved = await p.onSaveRows([], [task], 'paste');
              if (saved) p.onShowToast('Đã thêm “' + cat.name + '” vào ' + (task.dateStr ?? 'Việc gấp'), 'success');
              return saved;
            }}
            onSaveArea={p.onSaveArea} onDeleteArea={p.onDeleteArea}
            onSaveCategory={p.onSaveCategory} onDeleteCategory={p.onDeleteCategory}
            onSaveTask={task => p.onSaveTask(task)} isLmsMode={p.isInspectPicking} onInspectElement={p.onInspectElement}
          />
        </Suspense>
      </AppErrorBoundary>
    );
  }

  return null;
};
