import { hasOpenDialog, isEditing } from '../../utils/keyboardScope';
import React, { useState, useEffect, useMemo } from 'react';
import { Schedule, ScheduleSubject, DayType, ScheduleSessionType } from '../../types/domain';
import { ScheduleMatrixSessionCell } from './ScheduleMatrixSessionCell';
import { Sun, Sunset, Moon, Clock, Copy, Scissors, X } from 'lucide-react';
import {
  getScheduleClipboard,
  setScheduleClipboard,
  ScheduleClipboardItem,
  detectScheduleConflicts,
} from '../../utils/scheduleUtils';

interface ScheduleMatrixTableProps {
  schedule: Schedule;
  isReadOnly?: boolean;
  showRoomInfo?: boolean;
  onUpdateSchedule?: (updated: Schedule) => void;
  onCardClick?: () => void;
  onOpenOverride?: (subject: ScheduleSubject) => void;
}

const WEEK_DAYS: { dayType: DayType; name: string; short: string }[] = [
  { dayType: 'mon', name: 'THỨ 2', short: 'T2' },
  { dayType: 'tue', name: 'THỨ 3', short: 'T3' },
  { dayType: 'wed', name: 'THỨ 4', short: 'T4' },
  { dayType: 'thu', name: 'THỨ 5', short: 'T5' },
  { dayType: 'fri', name: 'THỨ 6', short: 'T6' },
  { dayType: 'sat', name: 'THỨ 7', short: 'T7' },
  { dayType: 'sun', name: 'CHỦ NHẬT', short: 'CN' },
];

const SESSIONS: { type: ScheduleSessionType; label: string; subLabel: string; icon: React.ReactNode; color: string }[] = [
  { type: 'morning', label: 'CA SÁNG', subLabel: 'Tiết 1 - 6', icon: <Sun size={13} color="#fbbf24" />, color: '#fbbf24' },
  { type: 'afternoon', label: 'CA CHIỀU', subLabel: 'Tiết 7 - 12', icon: <Sunset size={13} color="#f97316" />, color: '#f97316' },
  { type: 'evening', label: 'CA TỐI', subLabel: 'Tiết 13 - 16', icon: <Moon size={13} color="#818cf8" />, color: '#818cf8' },
];

export const ScheduleMatrixTable: React.FC<ScheduleMatrixTableProps> = ({
  schedule,
  isReadOnly = false,
  showRoomInfo = true,
  onUpdateSchedule,
  onCardClick,
  onOpenOverride,
}) => {
  const [editingSubject, setEditingSubject] = useState<{
    subject?: ScheduleSubject;
    dayType: DayType;
    sessionType: ScheduleSessionType;
  } | null>(null);

  // Selected subject for keyboard shortcuts
  const [selectedSubject, setSelectedSubject] = useState<ScheduleSubject | null>(null);

  // Selected slot for keyboard paste
  const [selectedSlot, setSelectedSlot] = useState<{ dayType: DayType; sessionType: ScheduleSessionType } | null>(null);

  // Global / Cross-Schedule Clipboard state
  const [clipboard, setClipboard] = useState<ScheduleClipboardItem | null>(() => getScheduleClipboard());

  // Drag over slot state for visual drag & drop feedback
  const [dragOverSlot, setDragOverSlot] = useState<{ dayType: DayType; sessionType: ScheduleSessionType } | null>(null);

  // Sync with global schedule clipboard events
  useEffect(() => {
    const handleClipboardChange = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setClipboard(detail ?? getScheduleClipboard());
    };
    window.addEventListener('dailyplan_schedule_clipboard_change', handleClipboardChange);
    return () => {
      window.removeEventListener('dailyplan_schedule_clipboard_change', handleClipboardChange);
    };
  }, []);

  // Detect overlapping schedule conflicts
  const scheduleConflicts = useMemo(() => {
    return detectScheduleConflicts(schedule.subjects || []);
  }, [schedule.subjects]);

  // Filter subjects by session and day
  const getSubjects = (sessionType: ScheduleSessionType, dayType: DayType) => {
    return (schedule.subjects || []).filter(
      s => s.sessionType === sessionType && s.dayType === dayType
    );
  };

  // Copy Handler (Cross-Schedule capable)
  const handleCopy = (subject: ScheduleSubject) => {
    const item: ScheduleClipboardItem = {
      action: 'copy',
      subject,
      sourceScheduleId: schedule.id,
      sourceScheduleName: schedule.name,
    };
    setClipboard(item);
    setScheduleClipboard(item);
    setSelectedSubject(subject);
    setSelectedSlot({ dayType: subject.dayType, sessionType: subject.sessionType });
  };

  // Cut Handler (Cross-Schedule capable)
  const handleCut = (subject: ScheduleSubject) => {
    const item: ScheduleClipboardItem = {
      action: 'cut',
      subject,
      sourceScheduleId: schedule.id,
      sourceScheduleName: schedule.name,
    };
    setClipboard(item);
    setScheduleClipboard(item);
    setSelectedSubject(subject);
    setSelectedSlot({ dayType: subject.dayType, sessionType: subject.sessionType });
  };

  // Paste Handler (Dán môn học vào ô đích - hoạt động cả cùng TKB và dán sang TKB khác)
  const handlePaste = (targetDay: DayType, targetSession: ScheduleSessionType) => {
    const currentClip = clipboard || getScheduleClipboard();
    if (!currentClip) return;

    const move = currentClip.action === 'cut' && currentClip.sourceScheduleId === schedule.id;
    if (move && !schedule.subjects.some(s => s.id === currentClip.subject.id &&
        JSON.stringify(s) === JSON.stringify(currentClip.subject))) {
      window.alert('Môn nguồn đã thay đổi. Hãy cắt lại trước khi dán.');
      return;
    }
    // Adjust start and end times if pasting to a different session
    let startTime = currentClip.subject.startTime || '07:00';
    let endTime = currentClip.subject.endTime || '09:30';
    if (currentClip.subject.sessionType !== targetSession) {
      if (targetSession === 'morning') {
        startTime = '07:00';
        endTime = '09:30';
      } else if (targetSession === 'afternoon') {
        startTime = '13:00';
        endTime = '15:30';
      } else if (targetSession === 'evening') {
        startTime = '18:00';
        endTime = '20:30';
      }
    }

    const newSubj: ScheduleSubject = {
      ...currentClip.subject,
      id: move ? currentClip.subject.id : 'subj-' + crypto.randomUUID(),
      absentCount: move ? currentClip.subject.absentCount : 0,
      scheduleId: schedule.id,
      dayType: targetDay,
      sessionType: targetSession,
      startTime,
      endTime,
    };

    let newSubjects = [...(schedule.subjects || [])];

    if (currentClip.action === 'cut') {
      if (currentClip.sourceScheduleId === schedule.id) {
        newSubjects = newSubjects.filter(s => s.id !== currentClip.subject.id);
      }
      setClipboard(null);
      setScheduleClipboard(null);
    }

    newSubjects.push(newSubj);

    onUpdateSchedule?.({
      ...schedule,
      subjects: newSubjects,
    });
  };

  // Drag and Drop Handler (Kéo thả môn học trong cùng 1 TKB hoặc giữa các slot)
  const handleDropSubject = (
    e: React.DragEvent,
    targetDay: DayType,
    targetSession: ScheduleSessionType
  ) => {
    if (isReadOnly) return;
    setDragOverSlot(null);
    try {
      const rawData = e.dataTransfer.getData('application/json');
      if (!rawData) return;
      const data = JSON.parse(rawData);
      const draggedSubj: ScheduleSubject = data.subject || data;
      if (!draggedSubj || !draggedSubj.id) return;

      // If dropped on exact same slot in current schedule, skip
      if (
        draggedSubj.dayType === targetDay &&
        draggedSubj.sessionType === targetSession &&
        draggedSubj.scheduleId === schedule.id
      ) {
        return;
      }

      // Smart timing adjustment when switching session
      let newStartTime = draggedSubj.startTime;
      let newEndTime = draggedSubj.endTime;
      if (draggedSubj.sessionType !== targetSession) {
        if (targetSession === 'morning') {
          newStartTime = '07:00';
          newEndTime = '09:30';
        } else if (targetSession === 'afternoon') {
          newStartTime = '13:00';
          newEndTime = '15:30';
        } else if (targetSession === 'evening') {
          newStartTime = '18:00';
          newEndTime = '20:30';
        }
      }

      const updatedSubject: ScheduleSubject = {
        ...draggedSubj,
        id: draggedSubj.scheduleId === schedule.id ? draggedSubj.id : `subj-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        scheduleId: schedule.id,
        dayType: targetDay,
        sessionType: targetSession,
        startTime: newStartTime,
        endTime: newEndTime,
      };

      const currentSubjects = schedule.subjects || [];
      const existsInCurrent = currentSubjects.some(s => s.id === draggedSubj.id);
      const newSubjects = existsInCurrent
        ? currentSubjects.map(s => (s.id === draggedSubj.id ? updatedSubject : s))
        : [...currentSubjects, updatedSubject];

      onUpdateSchedule?.({
        ...schedule,
        subjects: newSubjects,
      });
    } catch (err) {
      console.error('Failed to handle subject drop', err);
    }
  };

  // Add / Edit subject handler
  const handleSaveSubject = (savedSubject: ScheduleSubject) => {
    const existingIdx = (schedule.subjects || []).findIndex(s => s.id === savedSubject.id);
    let newSubjects = [...(schedule.subjects || [])];

    if (existingIdx >= 0) {
      newSubjects[existingIdx] = savedSubject;
    } else {
      newSubjects.push(savedSubject);
    }

    onUpdateSchedule?.({
      ...schedule,
      subjects: newSubjects,
    });
    setEditingSubject(null);
  };

  // Delete subject handler
  const handleDeleteSubject = (subjectId: string) => {
    const subject = schedule.subjects.find(s => s.id === subjectId);
    if (!subject || !window.confirm('Xóa môn “' + subject.name + '” cùng các buổi và ngoại lệ khi lưu lịch?')) return;
    const newSubjects = schedule.subjects.filter(s => s.id !== subjectId);
    if (clipboard?.subject.id === subjectId) {
      setClipboard(null);
    }
    if (selectedSubject?.id === subjectId) {
      setSelectedSubject(null);
    }
    onUpdateSchedule?.({
      ...schedule,
      subjects: newSubjects,
    });
  };

  // Keyboard Shortcuts (Ctrl+C, Ctrl+X, Ctrl+V, Delete, Escape)
  useEffect(() => {
    if (isReadOnly) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || hasOpenDialog() || isEditing(e.target)) return;

      if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'C')) {
        if (selectedSubject) {
          e.preventDefault();
          handleCopy(selectedSubject);
        }
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'x' || e.key === 'X')) {
        if (selectedSubject) {
          e.preventDefault();
          handleCut(selectedSubject);
        }
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'v' || e.key === 'V')) {
        if (clipboard && selectedSlot) {
          e.preventDefault();
          handlePaste(selectedSlot.dayType, selectedSlot.sessionType);
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedSubject) {
          e.preventDefault();
          handleDeleteSubject(selectedSubject.id);
        }
      } else if (e.key === 'Escape') {
        setScheduleClipboard(null);
        setClipboard(null);
        setSelectedSubject(null);
      } else if ((e.key === 's' || e.key === 'S') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (selectedSubject && onOpenOverride) {
          e.preventDefault();
          onOpenOverride(selectedSubject);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedSubject, selectedSlot, clipboard, isReadOnly, schedule, onOpenOverride]);

  return (
    <div
      className={`schedule-matrix-wrapper ${isReadOnly ? 'matrix-readonly-liveview' : 'matrix-editable-full'}`}
      onClick={isReadOnly ? onCardClick : undefined}
    >
      {/* 1. Clipboard Active Notification Bar (Editable Mode) */}
      {!isReadOnly && clipboard && (
        <div className="schedule-clipboard-banner">
          <div className="clipboard-banner-info">
            <span className="clipboard-action-badge">
              {clipboard.action === 'cut' ? <Scissors size={12} /> : <Copy size={12} />}
              <span>{clipboard.action === 'cut' ? 'Đang Cắt' : 'Đã Sao Chép'}</span>
            </span>
            <span className="clipboard-subject-name">
              [{clipboard.subject.code || 'MÔN'}] {clipboard.subject.name}
              {clipboard.sourceScheduleName && clipboard.sourceScheduleId !== schedule.id
                ? ` (từ ${clipboard.sourceScheduleName})`
                : ''}
            </span>
            <span className="clipboard-hint">
              {clipboard.sourceScheduleId !== schedule.id
                ? 'Nhấp Dán môn để sao chép sang TKB này (Ctrl+V)'
                : 'Chọn một ca học để dán (Ctrl+V)'}
            </span>
          </div>
          <button
            type="button"
            className="btn-clipboard-cancel"
            onClick={() => {
              setClipboard(null);
              setScheduleClipboard(null);
            }}
            title="Hủy sao chép (Esc)"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 2. 8-Column x 4-Row Matrix Table */}
      <table className="schedule-matrix-table">
        {/* Row 1: Header Columns (8 Columns) */}
        <thead>
          <tr>
            <th className="col-session-header">
              <div className="session-header-cell">
                <Clock size={12} strokeWidth={1.75} color="#94a3b8" />
                <span>CA / THỨ</span>
              </div>
            </th>
            {WEEK_DAYS.map(day => (
              <th key={day.dayType} className="col-day-header">
                <span className="day-full-name">{day.name}</span>
                <span className="day-short-name">{day.short}</span>
              </th>
            ))}
          </tr>
        </thead>

        {/* Rows 2, 3, 4: Morning, Afternoon, Evening */}
        <tbody>
          {SESSIONS.map(session => (
            <tr key={session.type} className={`row-session row-session-${session.type}`}>
              {/* Column 1: Session Label Cell */}
              <td className="cell-session-label" style={{ borderLeft: `3px solid ${session.color}` }}>
                <div className="session-label-wrap">
                  <div className="session-icon-box">{session.icon}</div>
                  <span className="session-main-text">{session.label}</span>
                  <span className="session-sub-text">{session.subLabel}</span>
                </div>
              </td>

              {/* Columns 2..8: 7 Day Cells */}
              {WEEK_DAYS.map((day, dayIndex) => (
                <ScheduleMatrixSessionCell
                  key={`${session.type}-${day.dayType}`}
                  schedule={schedule}
                  session={session}
                  day={day}
                  dayIndex={dayIndex}
                  cellSubjects={getSubjects(session.type, day.dayType)}
                  isReadOnly={isReadOnly}
                  isEditingThisSlot={editingSubject?.dayType === day.dayType && editingSubject?.sessionType === session.type}
                  editingSubject={editingSubject}
                  selectedSlot={selectedSlot}
                  selectedSubject={selectedSubject}
                  dragOverSlot={dragOverSlot}
                  clipboard={clipboard}
                  showRoomInfo={showRoomInfo}
                  scheduleConflicts={scheduleConflicts}
                  onSetSelectedSlot={setSelectedSlot}
                  onSetSelectedSubject={setSelectedSubject}
                  onSetDragOverSlot={setDragOverSlot}
                  onDropSubject={handleDropSubject}
                  onCopy={handleCopy}
                  onCut={handleCut}
                  onPaste={handlePaste}
                  onSetEditingSubject={setEditingSubject}
                  onSaveSubject={handleSaveSubject}
                  onDeleteSubject={handleDeleteSubject}
                  onOpenOverride={onOpenOverride}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
