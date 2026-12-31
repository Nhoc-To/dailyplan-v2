import { DAY_NAMES } from '../../utils/productivityTypes';
import React from 'react';
import { CheckSquare, Square } from 'lucide-react';
import { ColumnKeyType, DayType, GridTask } from '../../types/domain';

interface GridRowCheckCellProps {
  task?: GridTask;
  dayType: DayType;
  slotIndex: number;
  isFilled: boolean;
  isLmsMode: boolean;
  isTargetCol: boolean;
  onToggleCheckbox: (e?: React.MouseEvent | React.SyntheticEvent) => void;
  onNavigateKey: (e: React.KeyboardEvent, slotIndex: number, colKey: ColumnKeyType) => void;
  handleColDragStart: (e: React.DragEvent, colKey: ColumnKeyType) => void;
  handleColDragOver: (e: React.DragEvent, colKey: ColumnKeyType) => void;
  handleColDragLeave: () => void;
  handleColDrop: (e: React.DragEvent, targetColKey: ColumnKeyType) => void;
}

export const GridRowCheckCell: React.FC<GridRowCheckCellProps> = ({
  task, dayType, slotIndex, isFilled, isLmsMode, isTargetCol,
  onToggleCheckbox, onNavigateKey,
  handleColDragStart, handleColDragOver, handleColDragLeave, handleColDrop,
}) => (
  <td
    key="check"
    className={`cell-check ${isTargetCol ? 'col-drop-highlight' : ''}`}
    onClick={task && isFilled && !task.isSuspendedInstance ? onToggleCheckbox : undefined}
    draggable={isLmsMode}
    onDragStart={e => handleColDragStart(e, 'check')}
    onDragOver={e => handleColDragOver(e, 'check')}
    onDragLeave={handleColDragLeave}
    onDrop={e => handleColDrop(e, 'check')}
    title={
      isLmsMode
        ? 'Kéo để đổi vị trí cột'
        : task && isFilled
          ? task.isCompleted ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu hoàn thành'
          : undefined
    }
  >
    {task && isFilled && !task.isSuspendedInstance && <div
      tabIndex={0}
      aria-label={DAY_NAMES[dayType] + ', dòng ' + (slotIndex + 1) + ', hoàn thành ' + (task?.title ?? '')}
      role="checkbox"
      aria-checked={Boolean(task?.isCompleted)}
      data-day-type={dayType}
      data-slot-index={slotIndex}
      data-col-key="check"
      className="cell-check-wrapper cell-check-focusable"
      onKeyDown={e => {
        if (e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          if (task && isFilled) onToggleCheckbox();
        } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key)) {
          onNavigateKey(e, slotIndex, 'check');
        }
      }}
    >
      {task.isCompleted ? <CheckSquare size={14} className="icon-checked" /> :
        <Square size={14} className="icon-unchecked visible-check" />}
    </div>}
  </td>
);
