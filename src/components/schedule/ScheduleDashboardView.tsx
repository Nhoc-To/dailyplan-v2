import type { ScheduleDraft } from '../../hooks/useScheduleDraft';
import React, { useState } from 'react';
import { GridTask, Schedule, ScheduleSubject, WeekInfo } from '../../types/domain';
import { ScheduleCard } from './ScheduleCard';
import { ScheduleDetailModal } from './ScheduleDetailModal';
import { ScheduleCreateModal } from './ScheduleCreateModal';
import { Plus, BookOpen, RefreshCw, Calendar, Sliders } from 'lucide-react';
import { formatScheduleRange, formatWeekLabel, getISOWeeksInYear } from '../../utils/dateUtils';

interface ScheduleDashboardViewProps {
  schedules: Schedule[];
  tasks: GridTask[];
  weekInfo: WeekInfo;
  customWeek1StartDate?: string;
  scheduleDraft: ScheduleDraft;
  showRoomInfo?: boolean;
  onOpenWeekAnchor: (scheduleId?: string) => void;
  onShowSemester: (schedule?: Schedule) => void;
  onSaveSchedule: (schedule: Schedule) => Promise<boolean>;
  onDeleteSchedule: (scheduleId: string) => void;
  onOpenScheduleOverride?: (subject: ScheduleSubject, schedule: Schedule) => void;
  isLmsMode?: boolean;
  onInspectElement?: (target: string, rect?: { top: number; left: number; width: number; height: number }) => void;
}

export const ScheduleDashboardView: React.FC<ScheduleDashboardViewProps> = ({
  schedules, tasks, scheduleDraft,
  weekInfo, customWeek1StartDate, showRoomInfo = true,
  onOpenWeekAnchor, onShowSemester,
  onSaveSchedule,
  onDeleteSchedule,
  onOpenScheduleOverride,
  isLmsMode = false,
  onInspectElement,
}) => {
  const [editingId, setEditingId] = useState(scheduleDraft.value?.id);
  const editingSchedule = scheduleDraft.value ?? schedules.find(s => s.id === editingId);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const isExpanded = Boolean(editingSchedule);
  const rangeLabel = (s: Schedule) => formatScheduleRange(s, weekInfo.year, customWeek1StartDate);

  const handleToggleActive = (sch: Schedule) => {
    const updated: Schedule = {
      ...sch,
      isActive: !sch.isActive,
    };
    onSaveSchedule(updated);
  };

  const handleSaveModal = async (show = false) => {
    if (await scheduleDraft.save() && show && editingSchedule) onShowSemester(editingSchedule);
  };

  const handleCreateNewSchedule = async (newSchedule: Schedule, setAsWeek1Anchor?: boolean) => {
    if (!await onSaveSchedule(newSchedule)) return;
    onShowSemester(setAsWeek1Anchor ? newSchedule : undefined);
    setShowCreateModal(false);
    setEditingId(newSchedule.id);
  };

  const handleCloseEditor = () => {
    if (scheduleDraft.discard()) setEditingId(undefined);
  };

  return (
    <div
      className={`schedule-dashboard-view-container ${isLmsMode ? 'lms-inspectable' : ''}`}
      data-inspect-label="Thời Khóa Biểu (Tiết học, phòng)"
      onClickCapture={e => {
        if (isLmsMode) {
          e.preventDefault();
          e.stopPropagation();
          onInspectElement?.('schedule', e.currentTarget.getBoundingClientRect());
        }
      }}
    >
      {/* 1. Dashboard Top Header */}
      <div className="schedule-dashboard-top-bar">
        <div className="dashboard-title-group">
          <div className="dashboard-icon-wrap">
            <BookOpen size={20} color="#38bdf8" />
          </div>
          <div>
            <h2 className="dashboard-main-title">Thời khóa biểu</h2>
            <div className="dashboard-sub-badges">
              <span className="badge-sync-hint">
                <RefreshCw size={11} className="spin-slow" />
                <span>Tự động đồng bộ</span>
              </span>
            </div>
          </div>
        </div>

        <button type="button"
          className="dashboard-week-dual-display"
          onClick={() => onOpenWeekAnchor(editingSchedule?.id)}
          title={editingSchedule ? 'Chọn tuần của ' + editingSchedule.name : 'Chọn tuần và học kỳ'}
        >
          <Calendar size={14} />
          <span>{formatWeekLabel(weekInfo)} · {weekInfo.formattedRange}</span>
          <Sliders size={13} color="#38bdf8" style={{ marginLeft: 2 }} />
        </button>

        {/* Action Button: Ở góc bên phải chỉ có nút thêm thời khoá biểu */}
        <div className="dashboard-top-actions">
          {!isExpanded && (
            <button
              type="button"
              className="btn-create-schedule"
              onClick={() => setShowCreateModal(true)}
              title="Tạo thời khoá biểu mới"
            >
              <Plus size={15} />
              <span>Thêm TKB</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. In-Place Expandable View / 3-Cards Grid Layout */}
      {editingSchedule ? (
        <div className="schedule-expanded-in-place-wrapper">
          <ScheduleDetailModal key={editingSchedule?.id}
            rangeLabel={rangeLabel(editingSchedule)}
            canJump={!!editingSchedule.startDate || !!customWeek1StartDate || editingSchedule.startWeek <= getISOWeeksInYear(weekInfo.year)}
            fallbackHint={customWeek1StartDate ? 'Theo mốc học kỳ chung.' :
              `Theo lịch ISO năm ${weekInfo.year} (${getISOWeeksInYear(weekInfo.year)} tuần).`}
            initialSchedule={editingSchedule} draft={scheduleDraft}
            showRoomInfo={showRoomInfo}
            onSave={handleSaveModal}
            onClose={handleCloseEditor}
            siblingSchedules={schedules}
            onSelectSibling={s => { if (s.id !== editingId && scheduleDraft.discard()) setEditingId(s.id); }}
            onNewSchedule={() => { if (scheduleDraft.discard()) setShowCreateModal(true); }}
            onOpenOverride={onOpenScheduleOverride}
          />
        </div>
      ) : (
        <div className="schedule-cards-grid">
          {schedules.map(sch => (
            <ScheduleCard
              key={sch.id}
              rangeLabel={rangeLabel(sch)}
              schedule={sch}
              completed={tasks.filter(t => t.isCompleted && t.isFromSchedule &&
                (t.id.startsWith('task-sch-' + sch.id + '-') || t.id.startsWith('task-sch-makeup-' + sch.id + '-'))).length}
              showRoomInfo={showRoomInfo}
              onOpenDetail={s => setEditingId(s.id)}
              onToggleActive={handleToggleActive}
              onDelete={onDeleteSchedule}
            />
          ))}

          {!schedules.length && <p>Chưa có thời khóa biểu. Chọn “Thêm TKB” để tạo lịch học đầu tiên.</p>}
        </div>
      )}

      {/* Modern Schedule Creation Modal */}
      {showCreateModal && (
        <ScheduleCreateModal
          onSave={handleCreateNewSchedule}
          onClose={() => setShowCreateModal(false)}
          currentSemesterName={weekInfo.semesterName}
        />
      )}

    </div>
  );
};
