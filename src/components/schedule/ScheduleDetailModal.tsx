import type { ScheduleDraft } from '../../hooks/useScheduleDraft';
import { hasOpenDialog, isEditing } from '../../utils/keyboardScope';
import React, { useState, useEffect, useCallback } from 'react';
import { Schedule, ScheduleSubject } from '../../types/domain';
import { ScheduleMatrixTable } from './ScheduleMatrixTable';
import { Save, Layers, Minimize2, Plus, Undo2, Redo2, Calendar } from 'lucide-react';
import { firstTeachingWeek } from '../../utils/dateUtils';
import { WeekStartField } from './WeekStartField';

interface ScheduleDetailModalProps {
  initialSchedule: Schedule;
  rangeLabel: string;
  canJump: boolean;
  fallbackHint: string;
  draft: ScheduleDraft;
  showRoomInfo?: boolean;
  onSave: (show?: boolean) => Promise<void>;
  onClose: () => void;
  siblingSchedules: Schedule[];
  onSelectSibling?: (sch: Schedule) => void;
  onNewSchedule?: () => void;
  onOpenOverride?: (subject: ScheduleSubject, schedule: Schedule) => void;
}

export const ScheduleDetailModal: React.FC<ScheduleDetailModalProps> = ({
  initialSchedule,
  rangeLabel, fallbackHint, canJump,
  showRoomInfo = true,
  onSave,
  onClose,
  draft,
  siblingSchedules,
  onSelectSibling,
  onNewSchedule,
  onOpenOverride,
}) => {
  const schedule = initialSchedule.applyMode ? initialSchedule : { ...initialSchedule,
    applyMode: initialSchedule.startDate && initialSchedule.endDate ? 'date' as const : 'week' as const };
  const rangeError = draft.error;
  const setSchedule = useCallback((next: React.SetStateAction<Schedule>) =>
    draft.edit(typeof next === 'function' ? next(schedule) : next), [draft.edit, schedule]);

  // Undo/Redo stacks for TKB subjects
  const [subjectHistory, setSubjectHistory] = useState<Schedule['subjects'][]>([]);
  const [subjectRedoHistory, setSubjectRedoHistory] = useState<Schedule['subjects'][]>([]);

  const handleUpdateScheduleWithHistory = useCallback((updated: Schedule) => {
    setSubjectHistory(prev => [...prev.slice(-30), schedule.subjects || []]);
    setSubjectRedoHistory([]);
    setSchedule(updated);
  }, [setSchedule, schedule]);

  const handleUndo = useCallback(() => {
    if (subjectHistory.length === 0) return;
    const prevSubjects = subjectHistory[subjectHistory.length - 1];
    setSubjectHistory(prev => prev.slice(0, prev.length - 1));
    setSubjectRedoHistory(prev => [...prev, schedule.subjects || []]);
    setSchedule(prev => ({ ...prev, subjects: prevSubjects }));
  }, [subjectHistory, schedule, setSchedule]);

  const handleRedo = useCallback(() => {
    if (subjectRedoHistory.length === 0) return;
    const nextSubjects = subjectRedoHistory[subjectRedoHistory.length - 1];
    setSubjectRedoHistory(prev => prev.slice(0, prev.length - 1));
    setSubjectHistory(prev => [...prev, schedule.subjects || []]);
    setSchedule(prev => ({ ...prev, subjects: nextSubjects }));
  }, [subjectRedoHistory, schedule, setSchedule]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      if (!isCtrlOrMeta) return;

      if (e.defaultPrevented || e.isComposing || hasOpenDialog() || isEditing(e.target)) return;

      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        handleUndo();
      } else if (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        e.stopPropagation();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [handleUndo, handleRedo]);

  return (
    <div className="schedule-inline-expanded-card" onClick={e => e.stopPropagation()}>
      {/* Sibling Switcher Bar (Only in expanded inline mode) */}
      <div className="schedule-inline-sibling-nav">
        <div className="sibling-nav-left">
          <span className="sibling-nav-label">Chuyển nhanh TKB:</span>
          {siblingSchedules.map(s => {
            const isCurrent = s.id === schedule.id;
            return (
              <button
                key={s.id}
                type="button"
                className={`btn-sibling-pill ${isCurrent ? 'active' : ''}`}
                onClick={() => onSelectSibling?.(s)}
                title={`Xem hoặc chỉnh sửa "${s.name}"`}
              >
                <Layers size={11} />
                <span>{s.name}</span>
                {isCurrent && <span className="pill-status-dot" />}
              </button>
            );
          })}
          <button
            type="button"
            className={`btn-sibling-pill btn-sibling-add ${!siblingSchedules.some(s => s.id === schedule.id) ? 'active' : ''}`}
            onClick={() => onNewSchedule?.()}
            title="Tạo thêm thời khoá biểu mới"
          >
            <Plus size={11} />
            <span>Thêm TKB</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn-modal-save"
            style={{ padding: '5px 12px', fontSize: '0.78rem', height: 28 }}
            onClick={() => onSave()} disabled={!!rangeError || !schedule.name.trim()}
            title="Lưu toàn bộ thay đổi thời khóa biểu"
          >
            <Save size={13} />
            <span>Lưu TKB</span>
          </button>
          <button
            type="button"
            className="btn-minimize-schedule"
            onClick={onClose}
            title="Quay lại danh sách thời khóa biểu"
          >
            <Minimize2 size={13} />
            <span>Thu nhỏ (⤡)</span>
          </button>
        </div>
      </div>

      {/* 1. Top Meta Inputs Bar */}
      <div className="schedule-modal-top-bar">
        <div className="schedule-meta-inputs-grid">
          <div className="input-group-name">
            <label className="meta-label">Tên Thời Khoá Biểu:</label>
            <div className="input-with-icon">
              <Layers size={14} color="#38bdf8" />
              <input
                type="text"
                className="input-schedule-name"
                placeholder="Ví dụ: Thời Khoá Biểu Học Kỳ 1 (2026-2027)..."
                value={schedule.name}
                onChange={e => setSchedule(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
          </div>

          <div className="semester-presets-row">
            <label><span className="meta-label">Học kỳ</span>
              <input className="input-meta-small" placeholder="Học kỳ 1" value={schedule.semester || ''}
                onChange={e => setSchedule(prev => ({ ...prev, semester: e.target.value }))} />
            </label>
            <label><span className="meta-label">Năm học</span>
              <input className="input-meta-small" aria-label="Năm học" value={schedule.academicYear || ''} placeholder="2026-2027"
                onChange={e => setSchedule(prev => ({ ...prev, academicYear: e.target.value }))} />
            </label>
          </div>

          <div className="input-group-range">
            <div className="meta-segmented-toggle">
              <button
                type="button"
                className={`btn-meta-pill ${schedule.applyMode !== 'date' ? 'active' : ''}`}
                onClick={() => setSchedule(prev => ({ ...prev, applyMode: 'week' }))}
              >
                Theo tuần học
              </button>
              <button
                type="button"
                className={`btn-meta-pill ${schedule.applyMode === 'date' ? 'active' : ''}`}
                onClick={() => setSchedule(prev => ({ ...prev, applyMode: 'date',
                  startWeek: Number.isInteger(prev.startWeek) && prev.startWeek >= 1 && prev.startWeek <= 53 ? prev.startWeek : 1,
                  endWeek: Number.isInteger(prev.endWeek) && prev.endWeek >= 1 && prev.endWeek <= 53 ? prev.endWeek : 53,
                }))}
              >
                Theo Khoảng Ngày
              </button>
            </div>
            <WeekStartField value={schedule.startDate || ''} exact={schedule.applyMode === 'date'}
              required={!!schedule.startDate || schedule.applyMode === 'date'}
              onChange={startDate => setSchedule(prev => ({ ...prev, startDate }))} />
            {schedule.applyMode === 'date' ? (
              <label>Ngày kết thúc <input className="input-meta-small" type="date" min={schedule.startDate}
                value={schedule.endDate || ''} onChange={e => setSchedule({ ...schedule, endDate: e.target.value })} /></label>
            ) : (
              <div className="weeks-range-inputs">
                <label>Từ tuần <input type="number" min="1" max="53" value={schedule.startWeek || ''}
                  onChange={e => setSchedule({ ...schedule, startWeek: Number(e.target.value) })} /></label>
                <label>đến tuần <input type="number" min={schedule.startWeek} max="53" value={schedule.endWeek || ''}
                  onChange={e => setSchedule({ ...schedule, endWeek: Number(e.target.value) })} /></label>
                {!schedule.startDate && <small>{fallbackHint}</small>}
              </div>
            )}
            <output className="schedule-range" aria-label="Thời gian áp dụng">{rangeLabel}</output>
            {rangeError && <small role="alert">{rangeError}</small>}
          </div>

          <div className="input-group-active">
            <label className="meta-label">Tiết 1 / Phút:</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <input
                type="time"
                className="input-meta-small"
                style={{ width: 88 }}
                value={schedule.firstPeriodStartTime || '07:00'}
                onChange={e => setSchedule(prev => ({ ...prev, firstPeriodStartTime: e.target.value || '07:00' }))}
                title="Giờ bắt đầu Tiết 1"
              />
              <select
                className="input-meta-small"
                style={{ width: 62 }}
                value={schedule.lessonDurationMins || 45}
                onChange={e => setSchedule(prev => ({ ...prev, lessonDurationMins: Number(e.target.value) }))}
                title="Thời lượng 1 tiết (phút)"
              >
                <option value={45}>45p</option>
                <option value={50}>50p</option>
                <option value={60}>60p</option>
              </select>
            </div>
          </div>

          <div className="input-group-active">
            <label className="meta-label">Trạng Thái Đồng Bộ:</label>
            <label className="toggle-active-checkbox-label">
              <input
                type="checkbox"
                checked={schedule.isActive}
                onChange={e => setSchedule(prev => ({ ...prev, isActive: e.target.checked }))}
              />
              <span>{schedule.isActive ? 'Đang kích hoạt (Đồng bộ)' : 'Tắt đồng bộ'}</span>
            </label>
          </div>

          <button type="button" className="btn-sync-week-anchor" onClick={() => onSave(true)}
            disabled={!canJump || !!rangeError || !schedule.name.trim()}>
            <Calendar size={13} /> Lưu và hiển thị tuần {firstTeachingWeek(schedule) || '…'}
          </button>
        </div>

      </div>

      {/* 2. Color Legend Guide */}
      <div className="schedule-color-legend-bar">
        <div className="legend-title">
          <Layers size={13} strokeWidth={1.75} color="#94a3b8" />
          <span>Phân loại lớp:</span>
        </div>
        <div className="legend-items-list">
          <span className="legend-item legend-theory">Lý thuyết (Trắng)</span>
          <span className="legend-item legend-practice">Thực hành (Xanh lá)</span>
          <span className="legend-item legend-online">Trực tuyến (Xanh dương)</span>
          <span className="legend-item legend-blearning">B-Learning (Tím)</span>
        </div>
        <span className="legend-note">Chọn Thêm môn trong ô tương ứng. Nhấn Ctrl+S để lưu TKB.</span>
      </div>

      {/* 3. Full Editable 8-Column x 4-Row Matrix */}
      <div className="schedule-modal-matrix-container">
        <ScheduleMatrixTable
          schedule={schedule}
          isReadOnly={false}
          showRoomInfo={showRoomInfo}
          onUpdateSchedule={handleUpdateScheduleWithHistory}
          onOpenOverride={subject => {
            if (draft.value) {
              window.alert('Lưu TKB trước khi đặt ngoại lệ cho môn học.');
              return;
            }
            onOpenOverride?.(subject, schedule);
          }}
        />
      </div>

      {/* 4. Footer Actions */}
      <div className="schedule-modal-footer">
        <div className="footer-left-info">
          <span className="total-subjects-count">
            Tổng số môn học: <strong>{(schedule.subjects || []).length}</strong> môn
          </span>
        </div>

        <div className="footer-right-buttons">
          <div className="footer-undo-redo-group">
            <button
              type="button"
              className="btn-footer-history"
              disabled={subjectHistory.length === 0}
              onClick={handleUndo}
              title="Hoàn tác môn học (Ctrl+Z)"
            >
              <Undo2 size={13} />
              <span>Hoàn tác {subjectHistory.length > 0 ? `(${subjectHistory.length})` : ''}</span>
            </button>
            <button
              type="button"
              className="btn-footer-history"
              disabled={subjectRedoHistory.length === 0}
              onClick={handleRedo}
              title="Làm lại môn học (Ctrl+Y)"
            >
              <Redo2 size={13} />
              <span>Làm lại {subjectRedoHistory.length > 0 ? `(${subjectRedoHistory.length})` : ''}</span>
            </button>
          </div>
          <button type="button" className="btn-modal-save" onClick={() => onSave()} disabled={!!rangeError || !schedule.name.trim()}>
            <Save size={14} />
            <span>Lưu TKB</span>
          </button>
        </div>
      </div>
    </div>
  );
};
