import { DAY_NAMES } from '../../utils/productivityTypes';
import React, { useEffect, useState } from 'react';
import { AlertTriangle, Bell, BellOff, BellRing, Globe, Repeat } from 'lucide-react';
import { ColumnKeyType, DayType, GridTask } from '../../types/domain';
import { openExternalUrl } from '../../utils/urlUtils';
import { TaskLeadMinutesPopover } from './TaskLeadMinutesPopover';

interface GridRowTitleCellProps {
  task?: GridTask;
  dayType: DayType;
  slotIndex: number;
  isFilled: boolean;
  isUrgent: boolean;
  isLmsMode: boolean;
  isTargetCol: boolean;
  localTitle: string;
  conflict?: { message: string } | null;
  onSaveTask: (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => void;
  onToggleRecurring?: (task: GridTask) => void;
  registerInputRef: (slotIndex: number, el: HTMLInputElement | null) => void;
  handleTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleFocus: () => void;
  handleBlur: () => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  handlePaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  onOpenScheduleOverride?: (task: GridTask) => void;
  handleColDragStart: (e: React.DragEvent, colKey: ColumnKeyType) => void;
  handleColDragOver: (e: React.DragEvent, colKey: ColumnKeyType) => void;
  handleColDragLeave: () => void;
  handleColDrop: (e: React.DragEvent, targetColKey: ColumnKeyType) => void;
}

export const GridRowTitleCell: React.FC<GridRowTitleCellProps> = ({
  task, dayType, slotIndex, isFilled, isUrgent, isLmsMode, isTargetCol, localTitle, conflict,
  onSaveTask, onToggleRecurring, registerInputRef, handleTitleChange, handleFocus, handleBlur,
  handleKeyDown, handlePaste, onOpenScheduleOverride,
  handleColDragStart, handleColDragOver, handleColDragLeave, handleColDrop,
}) => {
  const [leadPopoverAnchor, setLeadPopoverAnchor] = useState<HTMLElement | null>(null);
  const showRowQuickActions = Boolean(task && isFilled && !isUrgent && !task.isFromSchedule);
  const isMuted = task?.customLeadMinutes === 0;
  const hasCustomLead = typeof task?.customLeadMinutes === 'number' && task.customLeadMinutes > 0;
  const hasActiveChips = Boolean(showRowQuickActions && (isMuted || hasCustomLead || task?.isRecurringDaily));

  useEffect(() => {
    if (!showRowQuickActions && leadPopoverAnchor) {
      setLeadPopoverAnchor(null);
    }
  }, [showRowQuickActions, leadPopoverAnchor]);

  return (
    <td
      key="title"
      className={`cell-title cell-part-title ${isTargetCol ? 'col-drop-highlight' : ''} ${leadPopoverAnchor ? 'has-open-popover' : ''}`}
      draggable={isLmsMode}
      onDragStart={e => handleColDragStart(e, 'title')}
      onDragOver={e => handleColDragOver(e, 'title')}
      onDragLeave={handleColDragLeave}
      onDrop={e => handleColDrop(e, 'title')}
      title={isLmsMode ? 'Kéo để đổi vị trí cột' : undefined}
    >
      <div className="cell-title-inner">
        <label className="grid-title-label">
        {task?.isFromSchedule && task.subjectName && (
          <span className="grid-subject-name" aria-hidden="true" title={localTitle}>
            {task.isSuspendedInstance ? 'Nghỉ · ' : task.title.startsWith('[HỌC BÙ]') ? 'Bù · ' : ''}
            {task.subjectName}
          </span>
        )}
        <input
          ref={el => registerInputRef(slotIndex, el)}
          type="text"
          aria-label={DAY_NAMES[dayType] + ', dòng ' + (slotIndex + 1) + ', tên việc' + (task?.isFromSchedule ? ', ' + localTitle + ', phím S để đổi buổi' : '')}
          data-report-id={task?.id}
          data-day-type={dayType}
          data-slot-index={slotIndex}
          data-col-key="title"
          draggable={false}
          readOnly={Boolean(task?.isFromSchedule)}
          onDragStart={e => e.stopPropagation()}
          className={`cell-input-title ${task?.isCompleted ? 'text-strikethrough' : ''} ${task?.isFromSchedule ? 'input-schedule-locked' : ''}`}
          style={{
            flex: 1, minWidth: 0,
            fontWeight: task?.isBold ? 700 : undefined,
            fontStyle: task?.isItalic ? 'italic' : undefined,
            textDecoration: [task?.isUnderline ? 'underline' : '', task?.isStrikethrough ? 'line-through' : '', task?.isCompleted ? 'line-through' : ''].filter(Boolean).join(' ') || undefined,
            color: task?.textColor || undefined,
            backgroundColor: task?.bgColor || undefined,
            fontFamily: task?.fontFamily || undefined,
            textAlign: task?.textAlign || undefined,
            cursor: task?.isFromSchedule ? 'default' : undefined,
          }}
          placeholder={slotIndex === 0 && !task ? (isUrgent ? 'Nhập việc cần làm...' : 'Nhập đầu việc...') : ''}
          value={localTitle}
          title={conflict ? `${localTitle} [CẢNH BÁO: ${conflict.message}]` : task?.isFromSchedule ? `${localTitle} (Môn Thời khoá biểu - Bấm phím S để báo nghỉ tuần này)` : localTitle}
          onChange={task?.isFromSchedule ? undefined : handleTitleChange}
          onFocus={handleFocus}
          onBlur={task?.isFromSchedule ? undefined : handleBlur}
          onKeyDown={handleKeyDown}
          onPaste={task?.isFromSchedule ? undefined : handlePaste}
        />

        </label>
        {hasActiveChips && task && (
          <div className="row-status-chips">
            {isMuted ? (
              <button
                type="button"
                className="row-status-chip is-muted"
                onClick={e => {
                  e.stopPropagation();
                  setLeadPopoverAnchor(prev => (prev ? null : e.currentTarget));
                }}
                title="Đã tắt thông báo cho việc này (bấm để đổi)"
                aria-label="Đã tắt thông báo"
              >
                <BellOff size={10} />
              </button>
            ) : hasCustomLead ? (
              <button
                type="button"
                className="row-status-chip is-reminder"
                onClick={e => {
                  e.stopPropagation();
                  setLeadPopoverAnchor(prev => (prev ? null : e.currentTarget));
                }}
                title={`Nhắc riêng trước ${task.customLeadMinutes} phút (bấm để đổi)`}
                aria-label={`Nhắc riêng trước ${task.customLeadMinutes} phút`}
              >
                <BellRing size={10} />
                <span>{task.customLeadMinutes}p</span>
              </button>
            ) : null}
            {task.isRecurringDaily && (
              <button
                type="button"
                className="row-status-chip is-recurring"
                onClick={e => {
                  e.stopPropagation();
                  onToggleRecurring?.(task);
                }}
                title="Đang lặp lại hàng ngày (T2 -> CN). Bấm để hủy"
                aria-label="Đang lặp lại hàng ngày"
              >
                <Repeat size={10} />
              </button>
            )}
          </div>
        )}

        {showRowQuickActions && task && (
          <div
            className={`row-quick-actions-overlay ${leadPopoverAnchor ? 'is-open' : ''}`}
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className={`row-action-btn is-reminder-btn ${isMuted ? 'is-muted' : hasCustomLead ? 'active' : ''}`}
              onClick={e => {
                e.stopPropagation();
                setLeadPopoverAnchor(prev => (prev ? null : e.currentTarget));
              }}
              title={
                isMuted
                  ? 'Đã tắt thông báo (bấm để bật lại)'
                  : hasCustomLead
                    ? `Nhắc riêng trước ${task.customLeadMinutes} phút (bấm để đổi)`
                    : 'Đặt nhắc riêng cho việc này'
              }
              aria-label="Đặt phút nhắc riêng"
            >
              {isMuted ? (
                <BellOff size={11} />
              ) : hasCustomLead ? (
                <>
                  <BellRing size={11} />
                  <span>{task.customLeadMinutes}p</span>
                </>
              ) : (
                <Bell size={11} />
              )}
            </button>
            <button
              type="button"
              className={`row-action-btn is-recurring-btn ${task.isRecurringDaily ? 'active' : ''}`}
              onClick={e => {
                e.stopPropagation();
                onToggleRecurring?.(task);
              }}
              title={task.isRecurringDaily ? 'Đang lặp lại hàng ngày (Bấm để hủy)' : 'Lặp lại hàng ngày (T2 -> CN)'}
              aria-label={task.isRecurringDaily ? 'Đang lặp lại hàng ngày (Bấm để hủy)' : 'Lặp lại hàng ngày'}
            >
              <Repeat size={11} />
            </button>
          </div>
        )}

        {showRowQuickActions && task && (
          <TaskLeadMinutesPopover
            isOpen={Boolean(leadPopoverAnchor)}
            anchorEl={leadPopoverAnchor}
            value={task.customLeadMinutes}
            taskTitle={task.title}
            onSelect={mins => onSaveTask({ ...task, customLeadMinutes: mins })}
            onClose={() => setLeadPopoverAnchor(null)}
          />
        )}

        {conflict && (
          <span className="badge-conflict-warning" title={conflict.message} style={{ display: 'inline-flex', alignItems: 'center', gap: 2, padding: '1px 5px', fontSize: '0.6rem', fontWeight: 700, color: '#d97706', backgroundColor: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.4)', borderRadius: 3, flexShrink: 0, lineHeight: '14px' }}>
            <AlertTriangle size={10} />
            <span>Trùng</span>
          </span>
        )}
        {task?.isFromSchedule && task.subjectOnlineUrl && (
          <button type="button" className="btn-open-online-class" onClick={e => { e.stopPropagation(); openExternalUrl(task.subjectOnlineUrl!); }} title={`Vào lớp trực tuyến: ${task.subjectOnlineUrl} (Phím O)`} aria-label={`Vào lớp trực tuyến: ${task.subjectOnlineUrl}`} style={{ alignItems: 'center', gap: 2, padding: '1px 5px', fontSize: '0.62rem', fontWeight: 700, color: '#0284c7', backgroundColor: 'rgba(2, 132, 199, 0.12)', border: '1px solid rgba(2, 132, 199, 0.3)', borderRadius: 3, cursor: 'pointer', flexShrink: 0, lineHeight: '14px' }}>
            <Globe size={10} />
            <span>Vào lớp</span>
          </button>
        )}
        {task?.isFromSchedule && (
          <button type="button" className="btn-schedule-override-trigger" onClick={e => { e.stopPropagation(); onOpenScheduleOverride?.(task); }} title={task.isSuspendedInstance ? 'Môn báo nghỉ tuần này (Bấm hoặc phím S để đổi)' : 'Báo nghỉ / Học bù tuần này (Phím S)'} aria-label={task.isSuspendedInstance ? 'Môn báo nghỉ tuần này' : 'Báo nghỉ hoặc học bù tuần này'} style={{ alignItems: 'center', padding: '1px 4px', marginRight: 2, fontSize: '0.62rem', fontWeight: 700, color: task.isSuspendedInstance ? '#ef4444' : '#64748b', backgroundColor: task.isSuspendedInstance ? 'rgba(239, 68, 68, 0.14)' : 'rgba(100, 116, 139, 0.1)', border: `1px solid ${task.isSuspendedInstance ? '#ef4444' : 'rgba(100, 116, 139, 0.25)'}`, borderRadius: 3, cursor: 'pointer', flexShrink: 0, lineHeight: '14px' }}>
            {task.isSuspendedInstance ? 'Nghỉ' : 'S'}
          </button>
        )}
      </div>
    </td>
  );
};
