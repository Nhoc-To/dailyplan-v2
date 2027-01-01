import { sortDay, type SaveRows } from '../../utils/gridTasks';
﻿import React from 'react';
import {
  GridTask,
  Category,
  Area,
  WeekInfo,
  DayStats,
  DayType,
  ActiveCellCoordinate,
  ColumnKeyType,
} from '../../types/domain';
import { SpecialUrgentHeader } from './SpecialUrgentHeader';
import { GridSheetTable } from './GridSheetTable';

interface UrgentBoxProps {
  weekInfo: WeekInfo;
  weekStats: DayStats;
  selectedDateStr?: string;
  onSelectDate?: (dateStr: string) => void;
  isSelected?: boolean;
  tasks: GridTask[];
  categories: Category[];
  areas?: Area[];
  onSaveRows: SaveRows;
  onSaveTask: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => void;
  onMoveTask: (taskId: string, targetDay: DayType, targetRowIndex: number) => void;
  onResetWeekCheckboxes: () => void;
  onClearWeekTasks: () => void;
  activeTaskDates?: string[];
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

export const UrgentBox: React.FC<UrgentBoxProps> = ({
  weekInfo,
  weekStats,
  selectedDateStr,
  onSelectDate,
  isSelected = false,
  tasks,
  categories,
  areas = [],
  onSaveTask, onSaveRows,
  onMoveTask,
  onResetWeekCheckboxes,
  onClearWeekTasks,
  activeTaskDates,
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
  const handleSortByCategory = () => {
    const { before, after } = sortDay(tasks, 'category', categories);
    void onSaveRows(before, after, 'sort');
  };

  return (
    <div
      className={`grid-cell-card special-urgent-cell day-cell-urgent ${isExpanded ? 'is-expanded' : ''} ${
        isSelected ? 'cell-selected' : ''
      } ${isLmsMode ? 'lms-inspectable' : ''}`}
      data-inspect-label="Ô Việc Gấp (UrgentBox)"
      onClickCapture={e => {
        if (isLmsMode && !(e.target as Element).closest('.grid-sheet-row')) {
          e.preventDefault();
          e.stopPropagation();
          onInspectElement?.('urgentBox', e.currentTarget.getBoundingClientRect());
        }
      }}
    >
      <SpecialUrgentHeader
        weekInfo={weekInfo}
        weekStats={weekStats}
        selectedDateStr={selectedDateStr}
        onSelectDate={onSelectDate}
        onResetWeekCheckboxes={onResetWeekCheckboxes}
        onClearWeekTasks={onClearWeekTasks}
        onSortByCategory={handleSortByCategory}
        activeTaskDates={activeTaskDates}
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
      />

      {/* Widget đã được ẩn hoàn toàn theo chỉ đạo Moderator (không render lên UI cho đến khi có yêu cầu) */}

      <GridSheetTable
        dayType="urgent"
        weekNumber={weekInfo.weekNumber}
        year={weekInfo.year}
        tasks={tasks}
        categories={categories}
        areas={areas}
        isUrgent={true}
        onSaveRows={onSaveRows}
        onSaveTask={onSaveTask}
        onMoveTask={onMoveTask}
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
    </div>
  );
};
