import { newTaskAt, personalCategory, occupiedRows, reserveRow, type SaveRows } from '../../utils/gridTasks';
import React, { useRef,memo,useMemo } from 'react';
import { GridTask, Category, Area, DayType, ActiveCellCoordinate, ColumnKeyType } from '../../types/domain';
import { detectScheduleConflicts } from '../../utils/scheduleUtils';

import { GridSheetRow } from './GridSheetRow';

export interface GridSheetTableProps {
  dayType: DayType;
  weekNumber: number;
  year: number;
  tasks: GridTask[];
  categories: Category[];
  areas?: Area[];
  isUrgent?: boolean;
  onSaveRows: SaveRows;
  onSaveTask: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => void;
  onMoveTask: (taskId: string, targetDay: DayType, targetRowIndex: number) => void;
  onToggleRecurring?: (task: GridTask) => void;
  // Multi-Select, Drag Reordering & Cell Focus
  columnOrder?: ColumnKeyType[];
  onReorderColumns?: (sourceKey: ColumnKeyType, targetKey: ColumnKeyType) => void;
  selectedTaskIds?: Set<string>;
  onToggleSelectTask?: (taskId: string, isMulti: boolean) => void;
  onCellFocus?: (coord: ActiveCellCoordinate, text: string) => void;
  onResizeCol?: (colType: 'time' | 'cat', widthPx: number) => void;
  onInspectElement?: (target: string, rect?: { top: number; left: number; width: number; height: number }) => void;
  isLmsMode?: boolean;
  onOpenScheduleOverride?: (task: GridTask) => void;
}




export const GridSheetTable = memo<GridSheetTableProps>(({
  dayType,
  weekNumber,
  year,
  tasks,
  categories,
  areas = [],
  isUrgent = false,
  onSaveTask, onSaveRows,
  onMoveTask,
  onToggleRecurring,
  columnOrder = ['check', 'title', 'cat', 'time', 'timeEnd'],
  onReorderColumns,
  selectedTaskIds,
  onToggleSelectTask,
  onCellFocus,
  isLmsMode = false,
  onInspectElement,
  onOpenScheduleOverride,
}) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Detect schedule / time conflicts for tasks
  const scheduleConflicts = useMemo(() => {
    return detectScheduleConflicts(tasks);
  }, [tasks]);

  // Map tasks to rowIndex slots
  const taskByRowIndex = new Map<number, GridTask>();
  const unindexedTasks: GridTask[] = [];

  const validTasks = tasks.filter(
    t => t.title && t.title.trim().length > 0 && (t.weekNumber === undefined || Number(t.weekNumber) === Number(weekNumber))
  );

  validTasks.forEach(t => {
    if (t.rowIndex !== undefined && t.rowIndex !== null && t.rowIndex >= 0 && !taskByRowIndex.has(t.rowIndex)) {
      taskByRowIndex.set(t.rowIndex, t);
    } else {
      unindexedTasks.push(t);
    }
  });

  let freeSlot = 0;
  unindexedTasks.forEach(t => {
    while (taskByRowIndex.has(freeSlot)) {
      freeSlot++;
    }
    taskByRowIndex.set(freeSlot, t);
    freeSlot++;
  });

  const maxAssignedRow = Array.from(taskByRowIndex.keys()).reduce((max, r) => Math.max(max, r), -1);
  const totalRowCount = Math.max(24, maxAssignedRow + 4);
  const slotIndices = Array.from({ length: totalRowCount }, (_, i) => i);

  const ROW1_DAYS: DayType[] = ['urgent', 'mon', 'tue', 'wed'];
  const ROW2_DAYS: DayType[] = ['thu', 'fri', 'sat', 'sun'];

  const getAdjacentDay = (dir: 'left' | 'right' | 'up' | 'down', currentDay: DayType): DayType | null => {
    const isRow1 = ROW1_DAYS.includes(currentDay);
    const row = isRow1 ? ROW1_DAYS : ROW2_DAYS;
    const colIdx = row.indexOf(currentDay);

    if (dir === 'left') {
      return colIdx > 0 ? row[colIdx - 1] : null;
    }
    if (dir === 'right') {
      return colIdx < row.length - 1 ? row[colIdx + 1] : null;
    }
    if (dir === 'down' && isRow1) {
      return ROW2_DAYS[colIdx];
    }
    if (dir === 'up' && !isRow1) {
      return ROW1_DAYS[colIdx];
    }
    return null;
  };

  const focusCellInTargetDay = (targetDay: DayType, slotIdx: number, colKey: ColumnKeyType) => {
    // 1. Try exact element
    const exactEl = document.querySelector<HTMLElement>(
      `[data-day-type="${targetDay}"][data-slot-index="${slotIdx}"][data-col-key="${colKey}"]`
    );
    if (exactEl) {
      exactEl.focus();
      if (exactEl instanceof HTMLInputElement) exactEl.select();
      return true;
    }
    // 2. Fallback to title input
    const titleInput = targetDay === dayType
      ? inputRefs.current[slotIdx]
      : document.querySelector<HTMLInputElement>(
          `input[data-day-type="${targetDay}"][data-slot-index="${slotIdx}"][data-col-key="title"]`
        );
    if (titleInput) {
      titleInput.focus();
      titleInput.select();
      return true;
    }
    return false;
  };

  const handleNavigateKey = (
    e: React.KeyboardEvent,
    currentSlotIdx: number,
    currentColKey: ColumnKeyType = 'title'
  ) => {
    if (e.defaultPrevented || e.nativeEvent.isComposing) return;
    // 0. Alt + Arrow keys: Jump directly across matrix boxes (left/right in same row, up/down between rows)
    if (e.altKey) {
      if (e.key === 'ArrowRight') {
        const nextDay = getAdjacentDay('right', dayType);
        if (nextDay) {
          e.preventDefault();
          focusCellInTargetDay(nextDay, currentSlotIdx, currentColKey);
          return;
        }
      } else if (e.key === 'ArrowLeft') {
        const prevDay = getAdjacentDay('left', dayType);
        if (prevDay) {
          e.preventDefault();
          focusCellInTargetDay(prevDay, currentSlotIdx, currentColKey);
          return;
        }
      } else if (e.key === 'ArrowDown') {
        const downDay = getAdjacentDay('down', dayType);
        if (downDay) {
          e.preventDefault();
          focusCellInTargetDay(downDay, currentSlotIdx, currentColKey);
          return;
        }
      } else if (e.key === 'ArrowUp') {
        const upDay = getAdjacentDay('up', dayType);
        if (upDay) {
          e.preventDefault();
          focusCellInTargetDay(upDay, currentSlotIdx, currentColKey);
          return;
        }
      }
    }

    // 1. Tab / Shift+Tab navigates horizontally across the 8 matrix boxes
    if (e.key === 'Tab') {
      const order: DayType[] = ['urgent', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
      const targetDay = order[order.indexOf(dayType) + (e.shiftKey ? -1 : 1)];
      if (!targetDay) {
        const grid = (e.target as HTMLElement).closest('.grid-cell-card');
        const outside = Array.from(document.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), [tabindex="0"], select:not(:disabled)'))
          .filter(node => node.offsetParent && !node.closest('.grid-cell-card'));
        const direction = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
        const next = (e.shiftKey ? outside.reverse() : outside).find(node => grid && grid.compareDocumentPosition(node) & direction);
        if (next || outside[0]) {
          e.preventDefault();
          (next ?? outside[0]).focus();
        }
        return;
      }
      e.preventDefault();
      focusCellInTargetDay(targetDay, currentSlotIdx, currentColKey);
      return;
    }

    // Determine current effective columns for this day
    const effectiveCols = isUrgent
      ? columnOrder.filter(c => c !== 'time' && c !== 'timeEnd')
      : columnOrder;
    const colIdx = effectiveCols.indexOf(currentColKey);

    // 2. Enter / Shift+Enter: move down / up on title
    if (e.key === 'Enter') {
      e.preventDefault();
      if ((e.shiftKey && currentSlotIdx === 0) || (!e.shiftKey && currentSlotIdx === totalRowCount - 1)) {
        (e.target as HTMLElement).blur();
      } else if (e.shiftKey) {
        const prev = Math.max(0, currentSlotIdx - 1);
        focusCellInTargetDay(dayType, prev, 'title');
      } else {
        const next = currentSlotIdx + 1;
        focusCellInTargetDay(dayType, next, 'title');
      }
      return;
    }

    // 3. ArrowUp: move to same column on row above, or to row 1 box if at slot 0
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (currentSlotIdx > 0) {
        focusCellInTargetDay(dayType, currentSlotIdx - 1, currentColKey);
      } else {
        const upDay = getAdjacentDay('up', dayType);
        if (upDay) {
          focusCellInTargetDay(upDay, 23, currentColKey);
        }
      }
      return;
    }

    // 4. ArrowDown: move to same column on row below, or to row 2 box if at bottom
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (currentSlotIdx < totalRowCount - 1) {
        focusCellInTargetDay(dayType, currentSlotIdx + 1, currentColKey);
      } else {
        const downDay = getAdjacentDay('down', dayType);
        if (downDay) {
          focusCellInTargetDay(downDay, 0, currentColKey);
        }
      }
      return;
    }

    // 5. ArrowLeft: move to column to the left within the same row, or flow to previous day in the same row
    if (e.key === 'ArrowLeft') {
      if (currentColKey === 'title') {
        const input = e.target as HTMLInputElement;
        const valLen = input?.value?.length ?? 0;
        const start = input?.selectionStart ?? 0;
        const end = input?.selectionEnd ?? 0;
        // Jump to cell on the left if cursor is at position 0, or title is empty, or all text is cell-selected
        const isAtStartOrFullSelect = (start === 0 && end === 0) || (start === 0 && end === valLen);
        if (isAtStartOrFullSelect) {
          e.preventDefault();
          if (colIdx > 0) {
            focusCellInTargetDay(dayType, currentSlotIdx, effectiveCols[colIdx - 1]);
          } else if (colIdx === 0) {
            const prevDay = getAdjacentDay('left', dayType);
            if (prevDay) {
              const prevCols = prevDay === 'urgent'
                ? columnOrder.filter(c => c !== 'time' && c !== 'timeEnd')
                : columnOrder;
              focusCellInTargetDay(prevDay, currentSlotIdx, prevCols[prevCols.length - 1]);
            } else if (currentSlotIdx > 0) {
              focusCellInTargetDay(dayType, currentSlotIdx - 1, effectiveCols[effectiveCols.length - 1]);
            }
          }
          return;
        }
        return;
      }
      // For non-text cells (check, time, timeEnd, cat)
      e.preventDefault();
      if (colIdx > 0) {
        focusCellInTargetDay(dayType, currentSlotIdx, effectiveCols[colIdx - 1]);
      } else if (colIdx === 0) {
        const prevDay = getAdjacentDay('left', dayType);
        if (prevDay) {
          const prevCols = prevDay === 'urgent'
            ? columnOrder.filter(c => c !== 'time' && c !== 'timeEnd')
            : columnOrder;
          focusCellInTargetDay(prevDay, currentSlotIdx, prevCols[prevCols.length - 1]);
        } else if (currentSlotIdx > 0) {
          focusCellInTargetDay(dayType, currentSlotIdx - 1, effectiveCols[effectiveCols.length - 1]);
        }
      }
      return;
    }

    // 6. ArrowRight: move to column to the right within the same row, or flow to next day in the same row
    if (e.key === 'ArrowRight') {
      if (currentColKey === 'title') {
        const input = e.target as HTMLInputElement;
        const valLen = input?.value?.length ?? 0;
        const start = input?.selectionStart ?? 0;
        const end = input?.selectionEnd ?? 0;
        // Jump to cell on the right if cursor is at end of text, or title is empty, or all text is cell-selected
        const isAtEndOrFullSelect = (start === valLen && end === valLen) || (start === 0 && end === valLen);
        if (isAtEndOrFullSelect) {
          e.preventDefault();
          if (colIdx >= 0 && colIdx < effectiveCols.length - 1) {
            focusCellInTargetDay(dayType, currentSlotIdx, effectiveCols[colIdx + 1]);
          } else if (colIdx === effectiveCols.length - 1) {
            const nextDay = getAdjacentDay('right', dayType);
            if (nextDay) {
              const nextCols = nextDay === 'urgent'
                ? columnOrder.filter(c => c !== 'time' && c !== 'timeEnd')
                : columnOrder;
              focusCellInTargetDay(nextDay, currentSlotIdx, nextCols[0]);
            } else if (currentSlotIdx < totalRowCount - 1) {
              focusCellInTargetDay(dayType, currentSlotIdx + 1, effectiveCols[0]);
            }
          }
          return;
        }
        return;
      }
      // For non-text cells (check, time, timeEnd, cat)
      e.preventDefault();
      if (colIdx >= 0 && colIdx < effectiveCols.length - 1) {
        focusCellInTargetDay(dayType, currentSlotIdx, effectiveCols[colIdx + 1]);
      } else if (colIdx === effectiveCols.length - 1) {
        const nextDay = getAdjacentDay('right', dayType);
        if (nextDay) {
          const nextCols = nextDay === 'urgent'
            ? columnOrder.filter(c => c !== 'time' && c !== 'timeEnd')
            : columnOrder;
          focusCellInTargetDay(nextDay, currentSlotIdx, nextCols[0]);
        } else if (currentSlotIdx < totalRowCount - 1) {
          focusCellInTargetDay(dayType, currentSlotIdx + 1, effectiveCols[0]);
        }
      }
      return;
    }
  };

  const handlePasteLines = (lines: string[], startSlot: number) => {
    const target = { dayType, weekNumber, year };
    const used = occupiedRows(tasks, target);
    const category = personalCategory(categories);
    let cursor = startSlot;
    const rows = lines.map(title => {
      const rowIndex = reserveRow(used, cursor);
      cursor = rowIndex + 1;
      return newTaskAt({ ...target, rowIndex }, title, category);
    });
    if (rows.some((t, i) => t.rowIndex !== startSlot + i) &&
        !window.confirm('Dán vào các dòng trống ' + rows.map(t => t.rowIndex + 1).join(', ') + '?')) return;
    void onSaveRows([], rows, 'paste');
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetSlotIdx: number) => {
    e.preventDefault();
    const dragData = window.__dailyPlanDragTask;
    delete window.__dailyPlanDragTask;
    try {
      let taskId = '';
      const dataStr = e.dataTransfer.getData('application/json');
      if (dataStr) {
        const parsed = JSON.parse(dataStr);
        taskId = parsed.taskId;
      }
      if (!taskId) {
        taskId = e.dataTransfer.getData('text/gantt-task-id') || e.dataTransfer.getData('text/plain');
      }
      if (!taskId && dragData) taskId = dragData.id;
      if (taskId) {
        const sourceTask = tasks.find(t => t.id === taskId);
        if (sourceTask?.isFromSchedule) return; // Immune: schedule tasks cannot be moved

        // Target protection: cannot drop or overwrite onto a cell occupied by a schedule task
        const targetTask = tasks.find(
          t => t.dayType === dayType && t.rowIndex === targetSlotIdx
        );
        if (targetTask?.isFromSchedule) return; // Schedule immutability

        onMoveTask(taskId, dayType, targetSlotIdx);
      }
    } catch {
      // ignore
    }
  };

  const handleRowClick = (e: React.MouseEvent, taskId: string) => {
    if (onToggleSelectTask) {
      const isMulti = e.ctrlKey || e.metaKey || e.shiftKey;
      onToggleSelectTask(taskId, isMulti);
    }
  };

  return (
    <div className="grid-sheet-wrapper grid-sheet-table-container">
      <table className="grid-sheet-table">
        <tbody>
          {slotIndices.map(slotIdx => {
            const task = taskByRowIndex.get(slotIdx);
            const isSelected = task ? selectedTaskIds?.has(task.id) : false;

            return (
              <GridSheetRow
                key={`${year}-${weekNumber}-${dayType}-slot-${slotIdx}`}
                slotIndex={slotIdx}
                task={task}
                dayType={dayType}
                weekNumber={weekNumber}
                year={year}
                categories={categories}
                areas={areas}
                isUrgent={isUrgent}
                columnOrder={columnOrder}
                onSaveTask={onSaveTask}
                onToggleRecurring={onToggleRecurring}
                onNavigateKey={handleNavigateKey}
                onPasteLines={handlePasteLines}
                conflict={task ? scheduleConflicts.get(task.id)?.[0] : undefined}
                registerInputRef={(idx, el) => {
                  inputRefs.current[idx] = el;
                }}
                onDragOverRow={handleDragOver}
                onDropRow={handleDrop}
                isSelected={isSelected}
                onRowClick={handleRowClick}
                onCellFocus={onCellFocus}
                onToggleSelectTask={onToggleSelectTask}
                selectedTaskIds={selectedTaskIds}
                onReorderColumns={onReorderColumns}
                isLmsMode={isLmsMode}
                onInspectElement={onInspectElement}
                onOpenScheduleOverride={onOpenScheduleOverride}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
});

GridSheetTable.displayName = 'GridSheetTable';

