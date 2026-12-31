import { semesterWeeks } from '../../utils/dateUtils';
import React, { useState } from 'react';
import { Schedule } from '../../types/domain';
import { ScheduleMatrixTable } from './ScheduleMatrixTable';
import { ConfirmDialogModal } from '../common/ConfirmDialogModal';
import { Calendar, Trash2, CheckCircle2, Circle, Layers, Maximize2, Edit3 } from 'lucide-react';

interface ScheduleCardProps {
  schedule: Schedule;
  completed: number;
  showRoomInfo?: boolean;
  onOpenDetail: (schedule: Schedule) => void;
  onToggleActive: (schedule: Schedule) => void;
  onDelete: (scheduleId: string) => void;
}

export const ScheduleCard: React.FC<ScheduleCardProps> = ({
  schedule, completed,
  showRoomInfo = true,
  onOpenDetail,
  onToggleActive,
  onDelete,
}) => {
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const totalSubjects = (schedule.subjects || []).length;

  return (
    <div
      className={`schedule-dashboard-card ${schedule.isActive ? 'card-active-schedule' : ''}`}
      onClick={() => onOpenDetail(schedule)}
    >
      {/* 1. Card Top Bar */}
      <div className="schedule-card-header">
        <div className="schedule-card-title-group">
          <div className="schedule-card-icon">
            <Layers size={16} color={schedule.isActive ? '#38bdf8' : '#94a3b8'} />
          </div>
          <div className="schedule-card-texts">
            <h3 className="schedule-card-title" title={schedule.name}>
              {schedule.name}
            </h3>
            <div className="schedule-card-meta">
              <span className="meta-semester">{schedule.semester || 'Học kỳ'}</span>
              <span className="meta-weeks">
                <Calendar size={11} />
                Tuần {schedule.endDate ? 1 : schedule.startWeek} – {semesterWeeks(schedule)}
              </span>
              {schedule.startDate && (
                <span className="meta-dates" title="Khoảng ngày áp dụng">
                  {schedule.startDate.split('-').reverse().join('/')}{schedule.endDate && ' – ' + schedule.endDate.split('-').reverse().join('/')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Active Toggle & Delete Buttons */}
        <div className="schedule-card-header-actions" onClick={e => e.stopPropagation()}>
          <button
            type="button"
            className={`btn-schedule-toggle-active ${schedule.isActive ? 'active' : ''}`}
            onClick={() => onToggleActive(schedule)}
            title={schedule.isActive ? 'Đang áp dụng đồng bộ (Bấm để tắt)' : 'Bấm để kích hoạt áp dụng TKB này'}
          >
            {schedule.isActive ? (
              <>
                <CheckCircle2 size={13} color="#4ade80" />
                <span className="toggle-text-active">ĐANG ÁP DỤNG</span>
              </>
            ) : (
              <>
                <Circle size={13} color="#94a3b8" />
                <span className="toggle-text-inactive">Kích hoạt</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="btn-schedule-expand"
            onClick={() => onOpenDetail(schedule)}
            title="Mở rộng bảng thời khoá biểu tại chỗ (⤢)"
          >
            <Maximize2 size={13} />
          </button>

          <button
            type="button"
            className="btn-schedule-delete"
            onClick={() => setConfirmDeleteOpen(true)}
            title="Xóa thời khoá biểu này"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* 2. Liveview 8-Column x 4-Row Matrix (Read-Only Preview) */}
      <div className="schedule-card-liveview-body">
        <div className="liveview-scale-container">
          <ScheduleMatrixTable
            schedule={schedule}
            isReadOnly={true}
            showRoomInfo={showRoomInfo}
            onCardClick={() => onOpenDetail(schedule)}
          />
        </div>
      </div>

      <ConfirmDialogModal
        isOpen={confirmDeleteOpen}
        title="Xác nhận xóa Thời khóa biểu"
        message={'Xóa “' + schedule.name + '” và các buổi đồng bộ của ' + schedule.subjects.length +
          ' môn? Lịch có ' + Object.values(schedule.weekScheduleOverrides ?? {}).flat().length +
          ' ngoại lệ và ' + completed + ' buổi đã đánh dấu. Mục tiêu năm được giữ lại.'}
        onConfirm={() => {
          setConfirmDeleteOpen(false);
          onDelete(schedule.id);
        }}
        onCancel={() => setConfirmDeleteOpen(false)}
      />

      {/* 3. Card Footer */}
      <div className="schedule-card-footer">
        <span className="schedule-stats-hint">
          {totalSubjects > 0 ? `${totalSubjects} môn học đã xếp lịch` : 'Chưa có môn học nào'}
        </span>
        <button
          type="button"
          className="btn-schedule-edit-full"
          onClick={e => {
            e.stopPropagation();
            onOpenDetail(schedule);
          }}
        >
          <Edit3 size={12} />
          <span>Chỉnh Sửa Chi Tiết (8x4)</span>
        </button>
      </div>
    </div>
  );
};
