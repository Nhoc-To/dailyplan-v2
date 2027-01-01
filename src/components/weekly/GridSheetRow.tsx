import React, { useState,useEffect,useRef,memo } from 'react';
import { GridTask, Category, Area, DayType, ActiveCellCoordinate, ColumnKeyType } from '../../types/domain';
import { timeToMinutes, addMinutesToTime, subtractMinutesFromTime } from '../../utils/ganttLayout';
import { ScheduleConflict } from '../../utils/scheduleUtils';
import { GridRowCheckCell } from './GridRowCheckCell';
import { GridRowTitleCell } from './GridRowTitleCell';
import { GridRowCatCell, GridRowTimeCell } from './GridRowMetaCells';
import { newTaskAt, personalCategory } from '../../utils/gridTasks';
import { handleGridRowKeyDown } from './gridRowKeyDown';



interface GridSheetRowProps {
  slotIndex: number;
  task?: GridTask;
  dayType: DayType;
  weekNumber: number;
  year: number;
  categories: Category[];
  areas: Area[];
  isUrgent: boolean;
  columnOrder: ColumnKeyType[];
  onSaveTask: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => void;
  onMoveTask?: (taskId: string, targetDay: DayType, targetRowIndex: number) => void;
  onToggleRecurring?: (task: GridTask) => void;
  onNavigateKey: (e: React.KeyboardEvent, slotIndex: number, colKey?: ColumnKeyType) => void;
  onPasteLines?: (lines: string[], startSlotIndex: number) => void;
  registerInputRef: (slotIndex: number, el: HTMLInputElement | null) => void;
  onDragOverRow?: (e: React.DragEvent, slotIndex: number) => void;
  onDropRow?: (e: React.DragEvent, slotIndex: number) => void;
  isSelected?: boolean;
  onRowClick?: (e: React.MouseEvent, taskId: string) => void;
  onCellFocus?: (coord: ActiveCellCoordinate, text: string) => void;
  onToggleSelectTask?: (taskId: string, isMulti: boolean) => void;
  selectedTaskIds?: Set<string>;
  onReorderColumns?: (sourceKey: ColumnKeyType, targetKey: ColumnKeyType) => void;
  isLmsMode?: boolean;
  onInspectElement?: (target: string, rect?: { top: number; left: number; width: number; height: number }) => void;
  onOpenScheduleOverride?: (task: GridTask) => void;
  conflict?: ScheduleConflict;
}

export const GridSheetRow: React.FC<GridSheetRowProps> = memo(({
  slotIndex,
  task,
  dayType,
  weekNumber,
  year,
  categories,
  areas,
  isUrgent,
  columnOrder,
  onSaveTask,
  onToggleRecurring,
  onNavigateKey,
  onPasteLines,
  registerInputRef,
  onDragOverRow,
  onDropRow,
  isSelected = false,
  onRowClick,
  onCellFocus,
  onToggleSelectTask,
  selectedTaskIds,
  onReorderColumns,
  isLmsMode = false,
  onInspectElement,
  onOpenScheduleOverride,
  conflict,
}) => {
  const [localTitle, setLocalTitle] = useState(task?.title || '');
  const [isDragOver, setIsDragOver] = useState(false);
  const [dragOverCol, setDragOverCol] = useState<ColumnKeyType | null>(null);
  const isFocusedRef = useRef(false);
  const isDraggingRowRef = useRef(false);

  useEffect(() => {
    setLocalTitle(task?.title || '');
  }, [task?.id, task?.title]);


  const fallbackCat: Category = {
    id: 'cat-default',
    areaId: 'area-career',
    name: 'Công việc',
    color: '#c084fc',
    icon: 'Briefcase',
    selfAssessment: '',
    isChecked: false,
  };

  const currentCat = task
    ? categories.find(c => c.id === task.categoryId) || fallbackCat
    : undefined;

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalTitle(e.target.value);
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    const title = localTitle.trim();
    if (!title || title === task?.title || task?.isFromSchedule) {
      setLocalTitle(task?.title ?? '');
      return;
    }
    const next = task ? { ...task, title, rowIndex: slotIndex } :
      newTaskAt({ dayType, year, weekNumber, rowIndex: slotIndex }, title, personalCategory(categories));
    onCellFocus?.({ dayType, slotIndex, taskId: next.id, field: 'title',
      startTime: next.startTime, endTime: next.endTime, categoryId: next.categoryId }, title);
    onSaveTask(next);
  };

  const handleFocus = () => {
    isFocusedRef.current = true;
    if (onCellFocus) {
      onCellFocus(
        {
          dayType,
          slotIndex,
          taskId: task?.id,
          field: 'title',
          startTime: task?.startTime,
          endTime: task?.endTime,
          categoryId: task?.categoryId,
          isBold: task?.isBold,
          isItalic: task?.isItalic,
          isUnderline: task?.isUnderline,
          isStrikethrough: task?.isStrikethrough,
          textColor: task?.textColor,
          bgColor: task?.bgColor,
          fontFamily: task?.fontFamily,
          textAlign: task?.textAlign,
          isFromSchedule: Boolean(task?.isFromSchedule),
        },
        localTitle
      );
    }
    // Auto-hide FloatingBatchActionBar when focusing on an empty cell
    if (!task || !task.title || !task.title.trim()) {
      if (onToggleSelectTask && selectedTaskIds && selectedTaskIds.size > 0) {
        onToggleSelectTask('', false);
      }
    } else if (task && task.title && task.title.trim().length > 0) {
      if (onToggleSelectTask && (!selectedTaskIds || selectedTaskIds.size <= 1)) {
        onToggleSelectTask(task.id, false);
      }
    }
  };

  const handleCategoryChange = (newCatId: string) => {
    if (!task) return;
    const cat = categories.find(c => c.id === newCatId);
    onSaveTask({
      ...task,
      categoryId: newCatId,
      areaId: cat?.areaId,
      rowIndex: slotIndex,
    });
    onCellFocus?.(
      {
        dayType,
        slotIndex,
        taskId: task.id,
        field: 'categoryId',
        startTime: task.startTime,
        endTime: task.endTime,
        categoryId: newCatId,
      },
      task.title
    );
  };

  const handleStartTimeChange = (newStart: string) => {
    if (!task) return;
    const startVal = newStart === '--:--' ? '' : newStart;
    let endVal = task.endTime;

    if (startVal) {
      const startMins = timeToMinutes(startVal);
      const endMins = timeToMinutes(endVal);
      if (endMins < 0 || endMins <= startMins) {
        endVal = addMinutesToTime(startVal, 60);
      }
    }

    onSaveTask({
      ...task,
      startTime: startVal,
      endTime: endVal,
      rowIndex: slotIndex,
    });
    onCellFocus?.(
      {
        dayType,
        slotIndex,
        taskId: task.id,
        field: 'startTime',
        startTime: startVal,
        endTime: endVal,
        categoryId: task.categoryId,
      },
      task.title
    );
  };

  const handleEndTimeChange = (newEnd: string) => {
    if (!task) return;
    const endVal = newEnd === '--:--' ? '' : newEnd;
    let startVal = task.startTime;

    if (endVal) {
      const endMins = timeToMinutes(endVal);
      const startMins = timeToMinutes(startVal);
      if (startMins < 0 || startMins >= endMins) {
        startVal = subtractMinutesFromTime(endVal, 60);
      }
    }

    onSaveTask({
      ...task,
      startTime: startVal,
      endTime: endVal,
      rowIndex: slotIndex,
    });
    onCellFocus?.(
      {
        dayType,
        slotIndex,
        taskId: task.id,
        field: 'endTime',
        startTime: startVal,
        endTime: endVal,
        categoryId: task.categoryId,
      },
      task.title
    );
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    if (text && text.includes('\n')) {
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length > 1) {
        e.preventDefault();
        onPasteLines?.(lines, slotIndex);
      }
    }
  };

  const handleToggleCheckbox = (e?: React.MouseEvent | React.SyntheticEvent) => {
    e?.stopPropagation();
    if (task) {
      onSaveTask({
        ...task,
        isCompleted: !task.isCompleted,
        rowIndex: slotIndex,
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    handleGridRowKeyDown({
      e, task, slotIndex,
      onSaveTask, onOpenScheduleOverride, onToggleCheckbox: handleToggleCheckbox,
      onNavigateKey, setLocalTitle,
    });
  };

  // Drag and drop to reorder columns directly by dragging column cell
  const handleColDragStart = (e: React.DragEvent, colKey: ColumnKeyType) => {
    e.stopPropagation();
    e.dataTransfer.setData('text/col-reorder', colKey);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleColDragOver = (e: React.DragEvent, colKey: ColumnKeyType) => {
    if (e.dataTransfer.types.includes('text/col-reorder')) {
      e.preventDefault();
      e.stopPropagation();
      setDragOverCol(colKey);
    }
  };

  const handleColDragLeave = () => {
    setDragOverCol(null);
  };

  const handleColDrop = (e: React.DragEvent, targetColKey: ColumnKeyType) => {
    const srcKey = e.dataTransfer.getData('text/col-reorder') as ColumnKeyType;
    setDragOverCol(null);
    if (srcKey && srcKey !== targetColKey && onReorderColumns) {
      e.preventDefault();
      e.stopPropagation();
      onReorderColumns(srcKey, targetColKey);
    }
  };

  const handleRowDragStart = (e: React.DragEvent) => {
    if (task && !task.isFromSchedule) {
      if (localTitle !== task.title) {
        e.preventDefault();
        return;
      }
      isDraggingRowRef.current = true;
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      const sMins = timeToMinutes(task.startTime);
      const eMins = timeToMinutes(task.endTime);
      const dur = sMins >= 0 && eMins > sMins ? eMins - sMins : 60;
      window.__dailyPlanDragTask = {
        id: task.id,
        durationMins: dur,
        title: task.title,
      };
      e.dataTransfer.setData('application/json', JSON.stringify({ taskId: task.id, fromDay: dayType, fromRowIndex: slotIndex }));
      e.dataTransfer.setData('text/gantt-task-id', task.id);
      e.dataTransfer.setData('text/plain', task.id);
      e.dataTransfer.effectAllowed = 'move';
    }
  };

  const handleRowDragEnd = () => {
    isDraggingRowRef.current = false;
    delete window.__dailyPlanDragTask;
  };

  const handleRowDragOver = (e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes('text/col-reorder')) {
      if (task?.isFromSchedule) return; // Immune: cannot drop onto schedule subject
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (!isDragOver) setIsDragOver(true);
      onDragOverRow?.(e, slotIndex);
    }
  };

  const handleRowDragLeave = () => {
    setIsDragOver(false);
  };

  const handleRowDrop = (e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes('text/col-reorder')) {
      if (task?.isFromSchedule) return; // Immune: cannot drop onto schedule subject
      e.preventDefault();
      setIsDragOver(false);
      onDropRow?.(e, slotIndex);
    }
  };

  const isFilled = Boolean(task && task.title && task.title.trim().length > 0);

  // Filter columns: Ô 1 does not render 'time' or 'timeEnd'
  const effectiveCols = isUrgent
    ? columnOrder.filter(c => c !== 'time' && c !== 'timeEnd')
    : columnOrder;

  return (
    <tr
      className={`grid-sheet-row task-sheet-row ${isFilled ? 'row-task-header' : 'row-empty'} ${
        task?.isCompleted ? 'row-completed' : ''
      } ${isSelected ? 'row-multi-selected' : ''} ${isDragOver ? 'row-drag-target' : ''} ${
        task?.isFromSchedule ? 'row-schedule-subject' : ''
      }`}
      data-lesson={task?.isFromSchedule ? task.classType ?? 'theory' : undefined}
      data-inspect-label="Dòng Công Việc (Task Row)"
      style={
        isFilled && currentCat && !task?.isFromSchedule
          ? {
              backgroundColor: `${currentCat.color}12`,
              borderLeft: `3px solid ${currentCat.color}`,
            }
          : undefined
      }
      draggable={isFilled && !isLmsMode && !task?.isFromSchedule}
      onDragStart={handleRowDragStart}
      onDragEnd={handleRowDragEnd}
      onDragOver={handleRowDragOver}
      onDragLeave={handleRowDragLeave}
      onDrop={handleRowDrop}
      onClickCapture={e => {
        if (isLmsMode && onInspectElement) {
          e.preventDefault();
          e.stopPropagation();
          onInspectElement('taskRow', e.currentTarget.getBoundingClientRect());
        }
      }}
      onClick={e => {
        if (task && onRowClick) {
          onRowClick(e, task.id);
        }
        if (onCellFocus) {
          onCellFocus(
            {
              dayType,
              slotIndex,
              taskId: task?.id,
              field: 'title',
              startTime: task?.startTime,
              endTime: task?.endTime,
              categoryId: task?.categoryId,
              isBold: task?.isBold,
              isItalic: task?.isItalic,
              isUnderline: task?.isUnderline,
              isFromSchedule: Boolean(task?.isFromSchedule),
            },
            localTitle
          );
        }
      }}
    >
      {effectiveCols.map(colKey => {
        const isTargetCol = dragOverCol === colKey;
        const common = { task, dayType, slotIndex, isFilled, isLmsMode, isTargetCol, onNavigateKey, handleColDragStart, handleColDragOver, handleColDragLeave, handleColDrop };

        if (colKey === 'check') {
          return <GridRowCheckCell key="check" {...common} onToggleCheckbox={handleToggleCheckbox} />;
        }
        if (colKey === 'title') {
          return <GridRowTitleCell key="title" task={task} dayType={dayType} slotIndex={slotIndex} isFilled={isFilled} isUrgent={isUrgent} isLmsMode={isLmsMode} isTargetCol={isTargetCol} localTitle={localTitle} conflict={conflict} onSaveTask={onSaveTask} onToggleRecurring={onToggleRecurring} registerInputRef={registerInputRef} handleTitleChange={handleTitleChange} handleFocus={handleFocus} handleBlur={handleBlur} handleKeyDown={handleKeyDown} handlePaste={handlePaste} onOpenScheduleOverride={onOpenScheduleOverride} handleColDragStart={handleColDragStart} handleColDragOver={handleColDragOver} handleColDragLeave={handleColDragLeave} handleColDrop={handleColDrop} />;
        }
        if (colKey === 'cat') {
          return <GridRowCatCell key="cat" {...common} currentCat={currentCat} categories={categories} areas={areas} onCategoryChange={handleCategoryChange} />;
        }
        if (colKey === 'time' && !isUrgent) {
          return <GridRowTimeCell key="time" {...common} kind="time" onTimeChange={handleStartTimeChange} />;
        }
        if (colKey === 'timeEnd' && !isUrgent) {
          return <GridRowTimeCell key="timeEnd" {...common} kind="timeEnd" onTimeChange={handleEndTimeChange} />;
        }
        return null;
      })}
    </tr>
  );
});

