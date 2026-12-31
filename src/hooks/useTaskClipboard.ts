import { pasteRows, type SaveRows } from '../utils/gridTasks';
import { useState, useCallback } from 'react';
import { GridTask, DayType, ActiveCellCoordinate } from '../types/domain';

interface UseTaskClipboardProps {
  allTasks: GridTask[];
  weekNumber: number;
  year: number;
  saveRows: SaveRows;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export function useTaskClipboard({
  allTasks,
  weekNumber,
  year,
  saveRows,
  addToast,
}: UseTaskClipboardProps) {
  // Multi-Selection State for Tasks across days
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());

  // Active Cell Coordinate for fx Formula Bar
  const [activeCell, setActiveCell] = useState<ActiveCellCoordinate | null>(null);
  const [activeCellText, setActiveCellText] = useState('');

  // Task Clipboard State (Ctrl+C, Ctrl+X, Ctrl+V)
  const [taskClipboard, setTaskClipboard] = useState<{ action: 'copy' | 'cut'; tasks: GridTask[] } | null>(null);

  const handleToggleSelectTask = useCallback((taskId: string, isMulti: boolean) => {
    setSelectedTaskIds(prev => {
      const next = new Set(isMulti ? prev : []);
      if (!taskId) return next;
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  }, []);

  const handleBatchSelectTasks = useCallback((taskIds: Set<string>) => {
    setSelectedTaskIds(new Set(taskIds));
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedTaskIds(new Set());
    setActiveCell(null);
    setActiveCellText('');
  }, []);

  const handlePasteTasks = useCallback(async (
    clip: { action: 'copy' | 'cut'; tasks: GridTask[] }, dayType: DayType, rowIndex: number
  ) => {
    const changes = pasteRows(clip, allTasks, { year, weekNumber, dayType, rowIndex });
    if (!changes) {
      addToast('Nguồn đã đổi hoặc là buổi học. Hãy chọn lại công việc.', 'error');
      return;
    }
    if (!changes.length) return;
    if (dayType === 'urgent' && clip.tasks.some(t => t.dayType !== 'urgent' || t.dateStr) &&
        !window.confirm('Dán vào ô Gấp sẽ bỏ ngày và nhắc theo ngày cũ. Tiếp tục?')) return;
    if (changes.some((t, i) => t.rowIndex !== rowIndex + i) &&
        !window.confirm('Có dòng đã dùng. Dán vào các dòng trống ' + changes.map(t => t.rowIndex + 1).join(', ') + '?')) return;
    const cut = clip.action === 'cut';
    if (!await saveRows(cut ? clip.tasks : [], changes, cut ? 'move' : 'paste')) return;
    if (cut) setTaskClipboard(null);
    setActiveCell(prev => prev && prev.dayType === dayType && prev.slotIndex === changes[0].rowIndex
      ? { ...prev, taskId: changes[0].id } : prev);
    if (changes[0].rowIndex === rowIndex) setActiveCellText(changes[0].title);
    addToast('Đã dán ' + changes.length + ' việc.', 'success');
  }, [allTasks, weekNumber, year, saveRows, addToast]);

  return {
    selectedTaskIds,
    setSelectedTaskIds,
    activeCell,
    setActiveCell,
    activeCellText,
    setActiveCellText,
    taskClipboard,
    setTaskClipboard,
    handleToggleSelectTask,
    handleBatchSelectTasks,
    handleClearSelection,
    handlePasteTasks, saveRows,
  };
}
