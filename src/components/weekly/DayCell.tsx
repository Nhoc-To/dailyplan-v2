import { sortDay, type SaveRows } from '../../utils/gridTasks';
﻿import React from 'react';
import { GridTask, Category, Area, DayType, WeekInfo, ActiveCellCoordinate, ColumnKeyType } from '../../types/domain';
import { DayHeaderStats } from './DayHeaderStats';
import { GridSheetTable } from './GridSheetTable';
import { calculateStats } from '../../utils/dateUtils';

interface DayCellProps {
  dayType: DayType;
  dayName: string;
  formattedDisplay: string;
  isToday: boolean;
  isSelected?: boolean;
  onSelectDay?: () => void;
  weekInfo: WeekInfo;
  tasks: GridTask[];
  categories: Category[];
  areas?: Area[];
  onSaveRows: SaveRows;
  onSaveTask: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => void;
  onMoveTask: (taskId: string, targetDay: DayType, targetRowIndex: number) => void;
  onToggleRecurring?: (task: GridTask) => void;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  selectedTaskIds?: Set<string>;
  onToggleSelectTask?: (taskId: string, isMulti: boolean) => void;
  onCellFocus?: (coord: ActiveCellCoordinate, text: string) => void;
  onResizeCol?: (colType: 'time' | 'cat', widthPx: number) => void;
  onInspectElement?: (target: string, rect?: { top: number; left: number; width: number; height: number }) => void;
  isLmsMode?: boolean;
  columnOrder?: ColumnKeyType[];
  onReorderColumns?: (sourceKey: ColumnKeyType, targetKey: ColumnKeyType) => void;
  onOpenScheduleOverride?: (task: GridTask) => void;
}

export const DayCell = React.memo<DayCellProps>(({
  dayType,
  dayName,
  formattedDisplay,
  isToday,
  isSelected = false,
  onSelectDay,
  weekInfo,
  tasks,
  categories,
  areas = [],
  onSaveTask, onSaveRows,
  onMoveTask,
  onToggleRecurring,
  isExpanded = false,
  onToggleExpand,
  selectedTaskIds,
  onToggleSelectTask,
  onCellFocus,
  onResizeCol,
  onInspectElement,
  isLmsMode = false,
  columnOrder,
  onReorderColumns,
  onOpenScheduleOverride,
}) => {
  const stats = calculateStats(tasks);

  const handleSortByTime = () => {
    const { before, after } = sortDay(tasks, 'time', categories);
    void onSaveRows(before, after, 'sort');
  };

  const handleSortByCategory = () => {
    const { before, after } = sortDay(tasks, 'category', categories);
    void onSaveRows(before, after, 'sort');
  };

  return (
    <div
      className={`grid-cell-card day-cell-card day-cell-${dayType} ${isToday ? 'cell-today' : ''} ${
        isSelected ? 'cell-selected' : ''
      } ${isExpanded ? 'is-expanded' : ''} ${isLmsMode ? 'lms-inspectable' : ''}`}
      data-inspect-label="Thẻ Ngày (Bo góc, viền)"
      onClick={e => {
        if (isLmsMode) {
          e.stopPropagation();
          const headerEl = (e.target as HTMLElement).closest('.day-header-container');
          if (headerEl) {
            onInspectElement?.('dayHeader', headerEl.getBoundingClientRect());
          } else {
            onInspectElement?.('card', e.currentTarget.getBoundingClientRect());
          }
        } else if (onSelectDay) {
          onSelectDay();
        }
      }}
    >
      <DayHeaderStats
        dayType={dayType}
        dayName={dayName}
        formattedDate={formattedDisplay}
        isToday={isToday}
        stats={stats}
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
        onSortByTime={handleSortByTime}
        onSortByCategory={handleSortByCategory}
      />
      <GridSheetTable
        dayType={dayType}
        weekNumber={weekInfo.weekNumber}
        year={weekInfo.year}
        tasks={tasks}
        categories={categories}
        areas={areas}
        isUrgent={false}
        onSaveRows={onSaveRows}
        onSaveTask={onSaveTask}
        onMoveTask={onMoveTask}
        onToggleRecurring={onToggleRecurring}
        selectedTaskIds={selectedTaskIds}
        onToggleSelectTask={onToggleSelectTask}
        onCellFocus={onCellFocus}
        onResizeCol={onResizeCol}
        onInspectElement={onInspectElement}
        isLmsMode={isLmsMode}
        columnOrder={columnOrder}
        onReorderColumns={onReorderColumns}
        onOpenScheduleOverride={onOpenScheduleOverride}
      />
      {/* Day Progress Footer Bar */}
      <div className="day-cell-footer-bar">
        <div className="day-footer-track">
          <div
            className="day-footer-fill"
            style={{ width: `${stats.percentage}%` }}
          />
        </div>
        <span className="day-footer-percent-text">{stats.percentage}%</span>
      </div>
    </div>
  );
});

DayCell.displayName = 'DayCell';
