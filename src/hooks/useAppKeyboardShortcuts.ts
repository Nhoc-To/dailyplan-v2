import { useEffect } from 'react';
import { GridTask, DayType, ActiveCellCoordinate, NavigationTabType } from '../types/domain';
import { hasOpenDialog, isEditing } from '../utils/keyboardScope';

interface UseAppKeyboardShortcutsProps {
  activeTab: NavigationTabType;
  handleTabChange: (tab: NavigationTabType) => void;
  handleQuickUndo: () => void;
  handleQuickRedo: () => void;
  setIsOpenHistory: React.Dispatch<React.SetStateAction<boolean>>;
  setShowCommandPalette: React.Dispatch<React.SetStateAction<boolean>>;
  setShowPdfModal: (open: boolean) => void;
  handleManualSave: () => Promise<void>;
  handleImportBackup: () => void;
  allTasks: GridTask[];
  selectedTaskIds: Set<string>;
  activeCell: ActiveCellCoordinate | null;
  taskClipboard: { action: 'copy' | 'cut'; tasks: GridTask[] } | null;
  setTaskClipboard: React.Dispatch<React.SetStateAction<{ action: 'copy' | 'cut'; tasks: GridTask[] } | null>>;
  handlePasteTasks: (clip: { action: 'copy' | 'cut'; tasks: GridTask[] }, targetDay: DayType, targetSlot: number) => Promise<void>;
  handleDeleteSelectedTasks: () => Promise<void>;
  handleDeleteTaskWithHistory: (taskId: string) => Promise<void>;
  toggleCompactHeader?: () => void;
  toggleLmsMode?: () => void;
  handleToggleTheme?: () => void;
  handleSaveAs?: () => void;
  setShowShortcutsModal?: React.Dispatch<React.SetStateAction<boolean>>;
  handleCurrentWeek?: () => void;
  onToggleActiveFormat?: (format: 'bold' | 'italic' | 'underline') => void;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export function useAppKeyboardShortcuts({
  activeTab,
  handleTabChange,
  handleQuickUndo,
  handleQuickRedo,
  setIsOpenHistory,
  setShowCommandPalette,
  setShowPdfModal,
  handleManualSave,
  handleImportBackup,
  allTasks,
  selectedTaskIds,
  activeCell,
  taskClipboard,
  setTaskClipboard,
  handlePasteTasks,
  handleDeleteSelectedTasks,
  handleDeleteTaskWithHistory,
  toggleCompactHeader,
  toggleLmsMode,
  handleToggleTheme,
  handleSaveAs,
  setShowShortcutsModal,
  handleCurrentWeek,
  onToggleActiveFormat,
  addToast,
}: UseAppKeyboardShortcutsProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229 || hasOpenDialog()) return;
      // Escape inside a grid input also cancels a pending cut, even when the input reverted its text.
      if (e.key === 'Escape' && taskClipboard && (!e.defaultPrevented ||
          e.target instanceof HTMLInputElement && e.target.matches('.cell-input-title'))) {
        setTaskClipboard(null);
        return;
      }
      if (e.defaultPrevented) return;
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      const target = e.target as HTMLElement;
      const isInput = isEditing(target);
      const gridCursor = target instanceof HTMLInputElement && target.matches('.cell-input-title') &&
        target.selectionStart === target.selectionEnd && !target.readOnly &&
        target.value === (allTasks.find(t => t.id === activeCell?.taskId)?.title ?? '');

      // Alt+0: Jump back to current week immediately
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.key === '0') {
        e.preventDefault();
        handleCurrentWeek?.();
        return;
      }

      // Alt+1..5 or Ctrl+1..5 (Switch tabs)
      if (
        (e.altKey && !e.ctrlKey && !e.metaKey) ||
        (isCtrlOrMeta && !e.altKey && !e.shiftKey)
      ) {
        if (e.key === '1') {
          e.preventDefault();
          handleTabChange('weekly');
          return;
        } else if (e.key === '2') {
          e.preventDefault();
          handleTabChange('gantt');
          return;
        } else if (e.key === '3') {
          e.preventDefault();
          handleTabChange('schedule');
          return;
        } else if (e.key === '4') {
          e.preventDefault();
          handleTabChange('yearly');
          return;
        } else if (e.key === '5') {
          e.preventDefault();
          handleTabChange('analytics');
          return;
        }
      }

      // Ctrl+K (Command Palette)
      if (isCtrlOrMeta && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
        return;
      }

      // Ctrl+O (Import Backup)
      if (isCtrlOrMeta && !e.altKey && e.key.toLowerCase() === 'o') {
        if (!isInput) {
          e.preventDefault();
          handleImportBackup();
          return;
        }
      }

      // Ctrl+P (Print / PDF)
      if (isCtrlOrMeta && !e.altKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setShowPdfModal(true);
        return;
      }

      // F2 (Toggle LMS Visual Customization Mode)
      if (!isCtrlOrMeta && !e.altKey && !e.shiftKey && e.key === 'F2') {
        e.preventDefault();
        toggleLmsMode?.();
        return;
      }

      // F1 or '?' outside inputs (Keyboard Shortcuts Help Modal)
      if (
        (!isCtrlOrMeta && !e.altKey && e.key === 'F1') ||
        (!isInput && !isCtrlOrMeta && !e.altKey && e.key === '?')
      ) {
        e.preventDefault();
        setShowShortcutsModal?.(prev => !prev);
        return;
      }

      // Ctrl+T (Toggle Dark / Light Theme)
      if (isCtrlOrMeta && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        handleToggleTheme?.();
        return;
      }

      // Ctrl+F1 (Toggle Compact Header)
      if (isCtrlOrMeta && (e.key === 'F1' || e.key === 'f1')) {
        e.preventDefault();
        toggleCompactHeader?.();
        return;
      }

      // Ctrl+Shift+S (Export Full Backup JSON - Save As)
      if (isCtrlOrMeta && !e.altKey && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveAs?.();
        return;
      }

      // Ctrl+S (Manual Save to Storage)
      if (isCtrlOrMeta && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleManualSave();
        return;
      }

      // Global Undo/Redo & History Drawer
      if (isCtrlOrMeta && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        if (!isInput) {
          e.preventDefault();
          handleQuickRedo();
          return;
        }
      }

      if (isCtrlOrMeta && !e.shiftKey && e.key.toLowerCase() === 'z') {
        if (!isInput) {
          e.preventDefault();
          handleQuickUndo();
          return;
        }
      }

      if (isCtrlOrMeta && e.key.toLowerCase() === 'h') {
        if (!isInput) {
          e.preventDefault();
          setIsOpenHistory(prev => !prev);
          return;
        }
      }

      // Ctrl+B / Ctrl+I / Ctrl+U (Text Formatting on active 8-Grid cell)
      if (isCtrlOrMeta && !e.altKey && !e.shiftKey && activeTab === 'weekly' && activeCell && !isInput) {
        const lower = e.key.toLowerCase();
        if (lower === 'b' || lower === 'i' || lower === 'u') {
          e.preventDefault();
          onToggleActiveFormat?.(lower === 'b' ? 'bold' : lower === 'i' ? 'italic' : 'underline');
          return;
        }
      }

      // Only handle 8-grid cell editing shortcuts when on weekly tab
      if (activeTab === 'weekly' && (!isInput || gridCursor)) {
        // Ctrl+C (Copy Task)
        if (isCtrlOrMeta && (e.key === 'c' || e.key === 'C')) {
          let tasksToCopy: GridTask[] = [];
          if (selectedTaskIds.size > 0) {
            tasksToCopy = allTasks.filter(t => selectedTaskIds.has(t.id) && !t.isFromSchedule && !t.scheduleSubjectId);
          } else if (activeCell?.taskId) {
            const t = allTasks.find(item => item.id === activeCell.taskId);
            if (t && !t.isFromSchedule && !t.scheduleSubjectId) tasksToCopy = [t];
          }
          if (tasksToCopy.length > 0) {
            e.preventDefault();
            setTaskClipboard({ action: 'copy', tasks: tasksToCopy });
            addToast(`Đã sao chép ${tasksToCopy.length} công việc (Ctrl+C)`, 'info');
          }
          return;
        }

        // Ctrl+X (Cut Task)
        if (isCtrlOrMeta && (e.key === 'x' || e.key === 'X')) {
          let tasksToCut: GridTask[] = [];
          if (selectedTaskIds.size > 0) {
            tasksToCut = allTasks.filter(t => selectedTaskIds.has(t.id) && !t.isFromSchedule && !t.scheduleSubjectId);
          } else if (activeCell?.taskId) {
            const t = allTasks.find(item => item.id === activeCell.taskId);
            if (t && !t.isFromSchedule && !t.scheduleSubjectId) tasksToCut = [t];
          }
          if (tasksToCut.length > 0) {
            e.preventDefault();
            setTaskClipboard({ action: 'cut', tasks: tasksToCut });
            addToast(`Đã cắt ${tasksToCut.length} công việc (Ctrl+X)`, 'info');
          }
          return;
        }

        // Ctrl+V (Paste Task)
        if (isCtrlOrMeta && (e.key === 'v' || e.key === 'V')) {
          if (activeCell && taskClipboard?.tasks.length) {
            e.preventDefault();
            const targetDay = activeCell.dayType;
            const targetSlot: number = activeCell?.slotIndex ?? 0;
            handlePasteTasks(taskClipboard, targetDay, targetSlot);
          }
          return;
        }

        // Delete Key
        if (e.key === 'Delete' && !isInput) {
          if (selectedTaskIds.size > 0) {
            e.preventDefault();
            handleDeleteSelectedTasks();
          } else if (activeCell?.taskId) {
            e.preventDefault();
            handleDeleteTaskWithHistory(activeCell.taskId);
          }
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    handleTabChange,
    handleQuickUndo,
    handleQuickRedo,
    setIsOpenHistory,
    setShowCommandPalette,
    setShowPdfModal,
    handleManualSave,
    handleImportBackup,
    allTasks,
    selectedTaskIds,
    activeCell,
    taskClipboard,
    setTaskClipboard,
    handlePasteTasks,
    handleDeleteSelectedTasks,
    handleDeleteTaskWithHistory,
    toggleCompactHeader, toggleLmsMode, handleToggleTheme, handleSaveAs, setShowShortcutsModal,
    handleCurrentWeek, onToggleActiveFormat, addToast,
  ]);
}
