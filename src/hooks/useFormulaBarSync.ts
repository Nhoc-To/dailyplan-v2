import { editTaskTime } from '../utils/ganttLayout';
import { useCallback } from 'react';
import { ActiveCellCoordinate, GridTask, Category, WeekInfo } from '../types/domain';
import { newTaskAt, personalCategory, sortDay, type SaveRows } from '../utils/gridTasks';
import { getTodayDayType } from '../utils/dateUtils';

interface UseFormulaBarSyncProps {
  allTasks: GridTask[];
  weekTasks: GridTask[];
  activeCell: ActiveCellCoordinate | null;
  setActiveCell: React.Dispatch<React.SetStateAction<ActiveCellCoordinate | null>>;
  setActiveCellText: React.Dispatch<React.SetStateAction<string>>;
  handleSaveTaskWithHistory: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => Promise<void>;
  saveRows: SaveRows;
  categories: Category[];
  weekInfo: WeekInfo;
}

export function useFormulaBarSync({
  allTasks,
  weekTasks,
  activeCell,
  setActiveCell,
  setActiveCellText,
  handleSaveTaskWithHistory,
  saveRows, categories, weekInfo,
}: UseFormulaBarSyncProps) {
  const handleCellFocus = useCallback(
    (coord: ActiveCellCoordinate, text: string) => {
      if (coord.taskId) {
        const task = allTasks.find(t => t.id === coord.taskId);
        if (task) {
          coord = {
            ...coord,
            startTime: coord.startTime ?? task.startTime ?? '',
            endTime: coord.endTime ?? task.endTime ?? '',
            categoryId: coord.categoryId ?? task.categoryId ?? '',
            isBold: task.isBold,
            isItalic: task.isItalic,
            isUnderline: task.isUnderline,
            isStrikethrough: task.isStrikethrough,
            textColor: task.textColor,
            bgColor: task.bgColor,
            fontFamily: task.fontFamily,
            textAlign: task.textAlign,
          };
          coord.isFromSchedule = Boolean(task.isFromSchedule);
        }
      }
      setActiveCell(coord);
      setActiveCellText(text);
    },
    [allTasks, setActiveCell, setActiveCellText]
  );

  const handleToggleActiveTaskFormat = useCallback(
    (format: 'bold' | 'italic' | 'underline' | 'strikethrough') => {
      if (!activeCell?.taskId) return;
      const task = allTasks.find(t => t.id === activeCell.taskId);
      if (!task || task.isFromSchedule) return;
      const updated = {
        ...task,
        isBold: format === 'bold' ? !task.isBold : task.isBold,
        isItalic: format === 'italic' ? !task.isItalic : task.isItalic,
        isUnderline: format === 'underline' ? !task.isUnderline : task.isUnderline,
        isStrikethrough: format === 'strikethrough' ? !task.isStrikethrough : task.isStrikethrough,
      };
      handleSaveTaskWithHistory(updated);
      setActiveCell(prev =>
        prev
          ? {
              ...prev,
              isBold: updated.isBold,
              isItalic: updated.isItalic,
              isUnderline: updated.isUnderline,
              isStrikethrough: updated.isStrikethrough,
            }
          : null
      );
    },
    [activeCell, allTasks, handleSaveTaskWithHistory, setActiveCell]
  );

  const handleSortActiveDay = useCallback(async () => {
    const dayType = activeCell?.dayType || getTodayDayType();
    const { before, after } = sortDay(weekTasks.filter(t => t.dayType === dayType), 'time', categories);
    await saveRows(before, after, 'sort');
  }, [activeCell, weekTasks, saveRows, categories]);

  const handleUpdateActiveCellTitle = useCallback(async (newText: string) => {
    if (!activeCell || activeCell.isFromSchedule) return;
    const current = activeCell.taskId
      ? weekTasks.find(t => t.id === activeCell.taskId)
      : weekTasks.find(t => t.dayType === activeCell.dayType && t.rowIndex === activeCell.slotIndex);
    if (current?.isFromSchedule || (activeCell.taskId && !current)) return;
    const title = newText.trim();
    if (!title || title === current?.title) {
      setActiveCellText(current?.title ?? '');
      return;
    }
    const category = categories.find(c => c.id === activeCell.categoryId && c.id !== 'cat-schedule') ?? personalCategory(categories);
    const next = current ? { ...current, title } : {
      ...newTaskAt({ year: weekInfo.year, weekNumber: weekInfo.weekNumber,
        dayType: activeCell.dayType, rowIndex: activeCell.slotIndex }, title, category),
      startTime: activeCell.startTime || '', endTime: activeCell.endTime || '',
    };
    setActiveCellText(title);
    await handleSaveTaskWithHistory(next);
    setActiveCell(prev => prev === activeCell ? { ...prev, taskId: next.id } : prev);
  }, [activeCell, weekInfo, weekTasks, categories, handleSaveTaskWithHistory, setActiveCell, setActiveCellText]);

  const handleUpdateActiveTaskMeta = useCallback(
    (meta: {
      startTime?: string;
      endTime?: string;
      categoryId?: string;
      textColor?: string;
      bgColor?: string;
      fontFamily?: string;
      textAlign?: 'left' | 'center' | 'right';
    }) => {
      if (!activeCell) return;
      if (activeCell.taskId) {
        const task = allTasks.find(t => t.id === activeCell.taskId);
        if (!task || task.isFromSchedule) return;
        const patch = meta.startTime !== undefined ? editTaskTime(task, 'startTime', meta.startTime)
          : meta.endTime !== undefined ? editTaskTime(task, 'endTime', meta.endTime) : meta;
        setActiveCell(prev => (prev ? { ...prev, ...patch } : null));
        handleSaveTaskWithHistory({ ...task, ...patch });
        return;
      }
      setActiveCell(prev => (prev ? { ...prev, ...meta } : null));
    },
    [activeCell, allTasks, handleSaveTaskWithHistory, setActiveCell]
  );

  return {
    handleCellFocus,
    handleToggleActiveTaskFormat,
    handleSortActiveDay,
    handleUpdateActiveCellTitle,
    handleUpdateActiveTaskMeta,
  };
}
