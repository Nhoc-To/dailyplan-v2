import { makeupKey } from '../../services/scheduleSync';
import React, { useState } from 'react';
import { GridTask, Schedule, WeekScheduleOverride, DayType } from '../../types/domain';
import { X, AlertTriangle, Calendar, MapPin, CheckCircle, Ban, RefreshCw, Globe, BookOpen, Activity } from 'lucide-react';

interface ScheduleOverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: GridTask | null;
  schedule?: Schedule | null;
  onSaveOverride: (scheduleId: string, override: WeekScheduleOverride | null) => Promise<boolean>;
}

export const ScheduleOverrideModal: React.FC<ScheduleOverrideModalProps> = props => {
  const { isOpen, task, schedule } = props;
  if (!isOpen || !task || !schedule) return null;
  return <OverrideForm key={task.id} {...props} task={task} schedule={schedule} />;
};

function OverrideForm({ task, schedule, onSaveOverride, onClose }: ScheduleOverrideModalProps & { task: GridTask; schedule: Schedule }) {
  const currentOverrides = schedule.weekScheduleOverrides?.[task.weekNumber] || [];
  const existingOverride = currentOverrides.find(o => o.subjectId === task.scheduleSubjectId &&
    o.year === task.year && o.weekNumber === task.weekNumber &&
    (task.isMakeUpClass ? o.status === 'makeup' && makeupKey(o) === task.makeupId : o.status !== 'makeup'));
  const subject = schedule.subjects.find(s => s.id === task.scheduleSubjectId);
  const [overrideType, setOverrideType] = useState<WeekScheduleOverride['status'] | 'normal'>(existingOverride?.status ?? 'normal');
  const [makeUpDay, setMakeUpDay] = useState<Exclude<DayType, 'urgent'>>(
    existingOverride?.makeUpDay || (task.dayType !== 'urgent' ? task.dayType : 'sat')
  );
  const [makeUpStartTime, setMakeUpStartTime] = useState(existingOverride?.makeUpStartTime || task.startTime || '08:00');
  const [makeUpEndTime, setMakeUpEndTime] = useState(existingOverride?.makeUpEndTime || task.endTime || '10:00');
  const [overrideRoom, setOverrideRoom] = useState(existingOverride?.overrideRoom || task.subjectRoom || '');

  const absentCount = subject?.absentCount || 0;
  const totalSessions = subject?.totalSessions || 15;
  const projectedAbsents = overrideType === 'absent_personal' && existingOverride?.status !== 'absent_personal'
    ? absentCount + 1
    : absentCount;
  const absentRatio = projectedAbsents / totalSessions;
  const isHighAbsence = absentRatio >= 0.2;
  const fieldStyle: React.CSSProperties = {
    width: '100%', padding: '6px 8px', background: 'var(--bg-subtle)',
    border: '1px solid var(--border-color)', borderRadius: '4px',
    color: 'var(--text-main)', fontSize: '0.82rem',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.scheduleSubjectId) return;

    if (overrideType === 'normal') {
      // Clear override for this subject in current week
      if (!await onSaveOverride(schedule.id, null)) return;
    } else {
      const override: WeekScheduleOverride = {
        id: overrideType === 'makeup' ? task.makeupId || crypto.randomUUID() : undefined,
        subjectId: task.scheduleSubjectId,
        weekNumber: task.weekNumber,
        year: task.year,
        status: overrideType,
        overrideRoom: overrideRoom.trim() || undefined,
        makeUpDay: overrideType === 'makeup' ? makeUpDay : undefined,
        makeUpStartTime: overrideType === 'makeup' ? makeUpStartTime : undefined,
        makeUpEndTime: overrideType === 'makeup' ? makeUpEndTime : undefined,
      };
      if (!await onSaveOverride(schedule.id, override)) return;
    }
    onClose();
  };

  return (
    <div className="modal-backdrop-overlay" onClick={onClose} style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.65)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      backdropFilter: 'blur(3px)',
    }}>
      <div
        className="modal-card-content"
        onClick={e => e.stopPropagation()}
        style={{
          width: '90%',
          maxWidth: '520px',
          background: 'var(--bg-modal, var(--bg-card))',
          color: 'var(--text-main)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.4)',
          overflow: 'hidden',
        }}
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 18px',
          borderBottom: '1px solid var(--border-color)',
          background: 'var(--bg-header)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={18} color="var(--accent-color, #38bdf8)" />
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
              Ngoại lệ TKB · Tuần ISO {task.weekNumber} năm {task.year}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              padding: '4px',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '16px 18px' }}>
          {/* Subject Overview Card */}
          <div style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '16px',
          }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>
              {task.subjectName || task.title}
            </div>
            <div style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span>Mã HP: <strong>{task.subjectCode || 'N/A'}</strong></span>
              <span>Phòng: <strong>{task.subjectRoom || 'N/A'}</strong></span>
              <span>Giờ: <strong>{task.startTime}-{task.endTime}</strong></span>
            </div>
          </div>

          {/* Absence ratio alert */}
          {overrideType === 'absent_personal' && (
            <div style={{
              background: isHighAbsence ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
              border: `1px solid ${isHighAbsence ? '#ef4444' : '#f59e0b'}`,
              borderRadius: '8px',
              padding: '10px 12px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}>
              <AlertTriangle size={18} color={isHighAbsence ? '#ef4444' : '#f59e0b'} style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '0.82rem' }}>
                <div style={{ fontWeight: 700, color: isHighAbsence ? '#ef4444' : '#f59e0b' }}>
                  {isHighAbsence ? 'Cảnh báo nguy cơ cấm thi!' : 'Theo dõi chuyên cần cá nhân'}
                </div>
                <div>
                  Đã nghỉ dự kiến: <strong>{projectedAbsents}/{totalSessions} buổi</strong> ({Math.round(absentRatio * 100)}%).
                  {isHighAbsence && ' Tỷ lệ vắng mặt vượt ngưỡng 20%!'}
                </div>
              </div>
            </div>
          )}

          {/* Options Selection */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '8px', color: 'var(--text-muted, #94a3b8)' }}>
              Trạng thái buổi học tuần này:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setOverrideType('normal')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: `1.5px solid ${overrideType === 'normal' ? '#38bdf8' : 'var(--border-color, #334155)'}`,
                  background: overrideType === 'normal' ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
                  color: overrideType === 'normal' ? '#38bdf8' : 'var(--text-main, #f8fafc)',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textAlign: 'left',
                }}
              >
                <CheckCircle size={15} />
                <span>Học bình thường</span>
              </button>

              <button
                type="button"
                onClick={() => setOverrideType('suspended_by_school')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: `1.5px solid ${overrideType === 'suspended_by_school' ? '#f59e0b' : 'var(--border-color, #334155)'}`,
                  background: overrideType === 'suspended_by_school' ? 'rgba(245, 158, 11, 0.12)' : 'transparent',
                  color: overrideType === 'suspended_by_school' ? '#f59e0b' : 'var(--text-main, #f8fafc)',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textAlign: 'left',
                }}
              >
                <Ban size={15} />
                <span>Trường báo nghỉ</span>
              </button>

              <button
                type="button"
                onClick={() => setOverrideType('absent_personal')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: `1.5px solid ${overrideType === 'absent_personal' ? '#ef4444' : 'var(--border-color, #334155)'}`,
                  background: overrideType === 'absent_personal' ? 'rgba(239, 68, 68, 0.12)' : 'transparent',
                  color: overrideType === 'absent_personal' ? '#ef4444' : 'var(--text-main, #f8fafc)',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textAlign: 'left',
                }}
              >
                <AlertTriangle size={15} />
                <span>Nghỉ cá nhân</span>
              </button>

              <button
                type="button"
                onClick={() => setOverrideType('makeup')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: `1.5px solid ${overrideType === 'makeup' ? '#22c55e' : 'var(--border-color, #334155)'}`,
                  background: overrideType === 'makeup' ? 'rgba(34, 197, 94, 0.12)' : 'transparent',
                  color: overrideType === 'makeup' ? '#22c55e' : 'var(--text-main, #f8fafc)',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textAlign: 'left',
                }}
              >
                <RefreshCw size={15} />
                <span>Đăng ký học bù</span>
              </button>

              <button
                type="button"
                onClick={() => setOverrideType('switch_to_online')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: `1.5px solid ${overrideType === 'switch_to_online' ? '#38bdf8' : 'var(--border-color, #334155)'}`,
                  background: overrideType === 'switch_to_online' ? 'rgba(56, 189, 248, 0.15)' : 'transparent',
                  color: overrideType === 'switch_to_online' ? '#38bdf8' : 'var(--text-main, #f8fafc)',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textAlign: 'left',
                }}
              >
                <Globe size={15} />
                <span>Chuyển học Online tuần này</span>
              </button>

              <button
                type="button"
                onClick={() => setOverrideType('switch_to_offline')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: `1.5px solid ${overrideType === 'switch_to_offline' ? '#a855f7' : 'var(--border-color, #334155)'}`,
                  background: overrideType === 'switch_to_offline' ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
                  color: overrideType === 'switch_to_offline' ? '#c084fc' : 'var(--text-main, #f8fafc)',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textAlign: 'left',
                }}
              >
                <MapPin size={15} />
                <span>Chuyển học Trực tiếp tuần này</span>
              </button>

              <button
                type="button"
                onClick={() => setOverrideType('switch_to_practice')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: `1.5px solid ${overrideType === 'switch_to_practice' ? '#22c55e' : 'var(--border-color, #334155)'}`,
                  background: overrideType === 'switch_to_practice' ? 'rgba(34, 197, 94, 0.15)' : 'transparent',
                  color: overrideType === 'switch_to_practice' ? '#22c55e' : 'var(--text-main, #f8fafc)',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textAlign: 'left',
                }}
              >
                <Activity size={15} />
                <span>Chuyển học Thực hành (Lab)</span>
              </button>

              <button
                type="button"
                onClick={() => setOverrideType('switch_to_theory')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 12px',
                  borderRadius: '6px',
                  border: `1.5px solid ${overrideType === 'switch_to_theory' ? 'var(--accent-color, #38bdf8)' : 'var(--border-color)'}`,
                  background: overrideType === 'switch_to_theory' ? 'color-mix(in srgb, var(--accent-color, #38bdf8) 12%, transparent)' : 'transparent',
                  color: overrideType === 'switch_to_theory' ? 'var(--accent-color, #38bdf8)' : 'var(--text-main)',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textAlign: 'left',
                }}
              >
                <BookOpen size={15} />
                <span>Chuyển học Lý thuyết</span>
              </button>
            </div>
          </div>

          {/* Makeup details form */}
          {!task.isMakeUpClass && <button type="button" onClick={() => setOverrideType('room_changed')}>Đổi phòng</button>}
          {overrideType === 'room_changed' && <label>Phòng mới
            <input required value={overrideRoom} onChange={e => setOverrideRoom(e.target.value)} style={fieldStyle} />
          </label>}
          {overrideType === 'makeup' && (
            <div style={{
              background: 'rgba(34, 197, 94, 0.05)',
              border: '1px solid rgba(34, 197, 94, 0.25)',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#22c55e' }}>
                Thông tin lịch học bù trong tuần:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '4px', color: 'var(--text-muted)' }}>
                    Thứ trong tuần:
                  </label>
                  <select
                    value={makeUpDay}
                    onChange={e => setMakeUpDay(e.target.value as Exclude<DayType, 'urgent'>)}
                    style={fieldStyle}
                  >
                    <option value="mon">Thứ Hai</option>
                    <option value="tue">Thứ Ba</option>
                    <option value="wed">Thứ Tư</option>
                    <option value="thu">Thứ Năm</option>
                    <option value="fri">Thứ Sáu</option>
                    <option value="sat">Thứ Bảy</option>
                    <option value="sun">Chủ Nhật</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '4px', color: 'var(--text-muted)' }}>
                    Phòng học bù:
                  </label>
                  <input
                    type="text"
                    value={overrideRoom}
                    onChange={e => setOverrideRoom(e.target.value)}
                    placeholder="VD: C2-101"
                    style={fieldStyle}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '4px', color: 'var(--text-muted)' }}>
                    Giờ bắt đầu:
                  </label>
                  <input
                    type="time"
                    value={makeUpStartTime}
                    onChange={e => setMakeUpStartTime(e.target.value)}
                    style={fieldStyle}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', marginBottom: '4px', color: 'var(--text-muted)' }}>
                    Giờ kết thúc:
                  </label>
                  <input
                    type="time"
                    value={makeUpEndTime}
                    onChange={e => setMakeUpEndTime(e.target.value)}
                    style={fieldStyle}
                  />
                </div>
              </div>
            </div>
          )}

          {overrideType === 'makeup' && makeUpEndTime <= makeUpStartTime && <p role="alert">Giờ kết thúc phải sau giờ bắt đầu.</p>}
          {task.isMakeUpClass && !['normal', 'makeup'].includes(overrideType) &&
            <p role="alert">Chọn Học bù để sửa hoặc Bình thường để bỏ buổi bù. Đổi trạng thái khác tại buổi gốc.</p>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: '1px solid var(--border-color)',
                background: 'transparent',
                color: 'var(--text-main)',
                cursor: 'pointer',
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={(overrideType === 'makeup' && (!makeUpStartTime || makeUpEndTime <= makeUpStartTime)) ||
                (!!task.isMakeUpClass && !['normal', 'makeup'].includes(overrideType))}
              style={{
                padding: '8px 16px',
                borderRadius: '6px',
                border: 'none',
                background: 'var(--accent-color, #38bdf8)',
                color: '#ffffff',
                cursor: 'pointer',
                fontSize: '0.82rem',
                fontWeight: 700,
              }}
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
