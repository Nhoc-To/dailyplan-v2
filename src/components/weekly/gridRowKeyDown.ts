import React from 'react';
import { ColumnKeyType, GridTask } from '../../types/domain';
import { openExternalUrl } from '../../utils/urlUtils';

interface HandleGridRowKeyDownParams {
  e: React.KeyboardEvent<HTMLInputElement>;
  task?: GridTask;
  slotIndex: number;
  onSaveTask: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => void;
  onOpenScheduleOverride?: (task: GridTask) => void;
  onToggleCheckbox: (e?: React.MouseEvent | React.SyntheticEvent) => void;
  onNavigateKey: (e: React.KeyboardEvent, slotIndex: number, colKey: ColumnKeyType) => void;
  setLocalTitle: (v: string) => void;
}

export function handleGridRowKeyDown({
  e, task, slotIndex,
  onSaveTask, onOpenScheduleOverride, onToggleCheckbox, onNavigateKey, setLocalTitle,
}: HandleGridRowKeyDownParams): void {
  if (e.nativeEvent.isComposing || e.defaultPrevented) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    setLocalTitle(task?.title ?? '');
    return;
  }
  if (task?.isFromSchedule && !e.ctrlKey && !e.metaKey && !e.altKey) {
    if (e.key === 's' || e.key === 'S') {
      e.preventDefault();
      onOpenScheduleOverride?.(task);
      return;
    }
    if ((e.key === 'o' || e.key === 'O') && task.subjectOnlineUrl) {
      e.preventDefault();
      openExternalUrl(task.subjectOnlineUrl);
      return;
    }
    if (e.key === ' ') {
      e.preventDefault();
      onToggleCheckbox(e);
      return;
    }
  }

  if (e.ctrlKey || e.metaKey) {
    if (task && !task.isFromSchedule) {
      if (e.key === 'b' || e.key === 'B') { e.preventDefault(); onSaveTask({ ...task, isBold: !task.isBold, rowIndex: slotIndex }); return; }
      if (e.key === 'i' || e.key === 'I') { e.preventDefault(); onSaveTask({ ...task, isItalic: !task.isItalic, rowIndex: slotIndex }); return; }
      if (e.key === 'u' || e.key === 'U') { e.preventDefault(); onSaveTask({ ...task, isUnderline: !task.isUnderline, rowIndex: slotIndex }); return; }
    }
  }

  onNavigateKey(e, slotIndex, 'title');
}
