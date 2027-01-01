import React, { useState } from 'react';
import { ScheduleSubject, SubjectClassType } from '../../types/domain';
import { openExternalUrl, extractAndNormalizeUrl } from '../../utils/urlUtils';
import { formatWeeksList, ScheduleConflict } from '../../utils/scheduleUtils';
import {
  Edit2,
  Trash2,
  Clock,
  MapPin,
  User,
  Copy,
  Scissors,
  Layers,
  Globe,
  ExternalLink,
  GripVertical,
  AlertTriangle,
  Activity,
  CalendarClock,
} from 'lucide-react';

interface SubjectBoxProps {
  subject: ScheduleSubject;
  isReadOnly?: boolean;
  isSelected?: boolean;
  showRoomInfo?: boolean;
  conflict?: ScheduleConflict;
  onSelect?: (subject: ScheduleSubject) => void;
  onCopy?: (subject: ScheduleSubject) => void;
  onCut?: (subject: ScheduleSubject) => void;
  onEdit?: (subject: ScheduleSubject) => void;
  onDelete?: (subjectId: string) => void;
  onOpenOverride?: (subject: ScheduleSubject) => void;
}

export const CLASS_TYPE_CONFIG: Record<
  SubjectClassType,
  {
    name: string;
    bgColor: string;
    borderColor: string;
    textColor: string;
    subTextColor: string;
  }
> = {
  theory: {
    name: 'Lý thuyết',
    bgColor: '#ffffff', // Trắng ngọc tinh tế
    borderColor: '#cbd5e1',
    textColor: '#0f172a',
    subTextColor: '#334155',
  },
  practice: {
    name: 'Thực hành',
    bgColor: '#f0fdf4', // Xanh lá tinh tế
    borderColor: '#22c55e',
    textColor: '#15803d',
    subTextColor: '#166534',
  },
  online: {
    name: 'Trực tuyến',
    bgColor: '#eff6ff', // Xanh dương tinh tế
    borderColor: '#3b82f6',
    textColor: '#1d4ed8',
    subTextColor: '#1e40af',
  },
  blearning: {
    name: 'B-Learning',
    bgColor: '#faf5ff', // Tím ngọc tinh tế
    borderColor: '#a855f7',
    textColor: '#7e22ce',
    subTextColor: '#6b21a8',
  },
  suspended: {
    name: 'Tạm dừng',
    bgColor: '#f8fafc',
    borderColor: '#cbd5e1',
    textColor: '#64748b',
    subTextColor: '#94a3b8',
  },
};

export const SubjectBox: React.FC<SubjectBoxProps> = ({
  subject,
  isReadOnly = false,
  isSelected = false,
  showRoomInfo = true,
  conflict,
  onSelect,
  onCopy,
  onCut,
  onEdit,
  onDelete,
  onOpenOverride,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const onlineLink =
    (subject.onlineUrl && subject.onlineUrl.trim() ? extractAndNormalizeUrl(subject.onlineUrl) : '') ||
    (subject.note &&
    (subject.note.includes('http') ||
      subject.note.includes('teams.microsoft') ||
      subject.note.includes('zoom.us') ||
      subject.note.includes('meet.google'))
      ? extractAndNormalizeUrl(subject.note)
      : (subject.classType === 'online' || subject.classType === 'blearning') && subject.note?.trim()
      ? extractAndNormalizeUrl(subject.note.trim())
      : '');

  const formatDisplayLink = (url: string) => {
    if (!url) return '';
    if (url.includes('teams.microsoft.com') || url.toLowerCase().includes('teams')) return 'MS Teams';
    if (url.includes('zoom.us') || url.toLowerCase().includes('zoom')) return 'Zoom Meet';
    if (url.includes('meet.google.com') || url.toLowerCase().includes('meet')) return 'Google Meet';
    try {
      const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
      return parsed.hostname.replace('www.', '');
    } catch {
      return url.length > 20 ? `${url.substring(0, 18)}...` : url;
    }
  };

  const handleOpenLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onlineLink) return;
    openExternalUrl(onlineLink);
  };

  return (
    <div
      tabIndex={-1} data-report-id={JSON.stringify([subject.scheduleId, subject.id])}
      draggable={!isReadOnly}
      onDragStart={e => {
        if (isReadOnly) return;
        setIsDragging(true);
        e.dataTransfer.setData('application/json', JSON.stringify({ type: 'schedule-subject', subject }));
        e.dataTransfer.setData('text/plain', subject.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragEnd={() => setIsDragging(false)}
      className={`subject-box subject-box-${subject.classType || 'theory'} ${
        isSelected ? 'subject-box-selected' : ''
      } ${conflict ? 'subject-box-conflict' : ''} ${isDragging ? 'is-dragging' : ''}`}
      onClick={e => {
        if (!isReadOnly) {
          e.stopPropagation();
          onSelect?.(subject);
        }
      }}
      title={`${subject.name} - ${subject.code || ''} ${conflict ? `[CẢNH BÁO: ${conflict.message}]` : ''} (Kéo thả để di chuyển Ca/Thứ)`}
    >
      {/* 1. Header: Subject Name on Left & Action Buttons on Top-Right */}
      <div className="subject-box-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1, minWidth: 0 }}>
          {!isReadOnly && (
            <span
              className="subject-drag-grip"
              title="Kéo thả để di chuyển môn sang Ca/Thứ khác"
              style={{ cursor: 'grab', opacity: 0.6, display: 'inline-flex', alignItems: 'center' }}
            >
              <GripVertical size={11} />
            </span>
          )}
          {conflict && (
            <span className="badge-conflict-warning" title={conflict.message}>
              <AlertTriangle size={9} />
              <span>Trùng ca</span>
            </span>
          )}
          <h4 className="subject-box-name">
            {subject.name}
          </h4>
        </div>

        {/* Copy, Cut, Edit & Delete Actions (Top-Right) */}
        {!isReadOnly && (
          <div className="subject-box-actions" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className="btn-subject-action btn-subject-copy"
              onClick={() => onCopy?.(subject)}
              title="Sao chép môn học này (Ctrl+C)"
            >
              <Copy size={11} />
            </button>
            <button
              type="button"
              className="btn-subject-action btn-subject-cut"
              onClick={() => onCut?.(subject)}
              title="Cắt môn học này (Ctrl+X)"
            >
              <Scissors size={11} />
            </button>
            {onOpenOverride && (
              <button
                type="button"
                className="btn-subject-action"
                onClick={() => onOpenOverride(subject)}
                title="Điều chỉnh buổi học, phòng hoặc link tuần này (phím S)"
                aria-label="Điều chỉnh buổi học tuần này"
              >
                <CalendarClock size={11} />
              </button>
            )}
            <button
              type="button"
              className="btn-subject-action btn-subject-edit"
              onClick={() => onEdit?.(subject)}
              title="Chỉnh sửa môn học"
            >
              <Edit2 size={11} />
            </button>
            <button
              type="button"
              className="btn-subject-action btn-subject-delete"
              onClick={() => onDelete?.(subject.id)}
              title="Xóa môn học này"
            >
              <Trash2 size={11} />
            </button>
          </div>
        )}
      </div>

      {/* 2. Details Grid */}
      <div className="subject-box-body">
        {/* Dòng 2: Mã Lớp & Badges (B-Learning, Frequency, Alternating) */}
        {(subject.code || subject.classType === 'blearning' || (subject.frequency && subject.frequency !== 'weekly') || (subject.practiceWeeks && subject.practiceWeeks.length > 0)) && (
          <div className="subject-info-row text-code" style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
            {subject.code && (
              <span className="subject-code-pill">
                [{subject.code}]
              </span>
            )}
            {subject.frequency === 'odd' && (
              <span
                className="subject-freq-pill"
                style={{ fontSize: '0.65rem', padding: '1px 5px', borderRadius: '4px', background: 'rgba(56, 189, 248, 0.15)', color: '#0284c7', border: '1px solid rgba(56, 189, 248, 0.3)', fontWeight: 600 }}
                title="Lớp học vào các tuần lẻ (1, 3, 5, 7...)"
              >
                Tuần lẻ
              </span>
            )}
            {subject.frequency === 'even' && (
              <span
                className="subject-freq-pill"
                style={{ fontSize: '0.65rem', padding: '1px 5px', borderRadius: '4px', background: 'rgba(56, 189, 248, 0.15)', color: '#0284c7', border: '1px solid rgba(56, 189, 248, 0.3)', fontWeight: 600 }}
                title="Lớp học vào các tuần chẵn (2, 4, 6, 8...)"
              >
                Tuần chẵn
              </span>
            )}
            {subject.frequency === 'custom' && subject.customWeeks && subject.customWeeks.length > 0 && (
              <span
                className="subject-freq-pill"
                style={{ fontSize: '0.65rem', padding: '1px 5px', borderRadius: '4px', background: 'rgba(56, 189, 248, 0.15)', color: '#0284c7', border: '1px solid rgba(56, 189, 248, 0.3)', fontWeight: 600 }}
                title={`Lớp học vào các tuần: ${subject.customWeeks.join(', ')}`}
              >
                T.{subject.customWeeks.join(', ')}
              </span>
            )}
            {subject.classType === 'blearning' && (
              <span
                className="subject-blearning-pill"
                title={subject.onlineWeeks && subject.onlineWeeks.length > 0
                  ? `Lớp B-Learning: Học Online các tuần ${subject.onlineWeeks.join(', ')}. Các tuần còn lại học trực tiếp tại phòng.`
                  : 'Lớp B-Learning (Học kết hợp)'}
              >
                B-Learning
              </span>
            )}
            {subject.practiceWeeks && subject.practiceWeeks.length > 0 && (
              <span
                className="subject-alternating-pill"
                style={{ fontSize: '0.65rem', padding: '1px 5px', borderRadius: '4px', background: 'rgba(34, 197, 94, 0.15)', color: '#16a34a', border: '1px solid rgba(34, 197, 94, 0.35)', fontWeight: 600 }}
                title={`Xen kẽ LT & TH: Thực hành tại ${subject.practiceRoom || 'Phòng Lab'} các tuần ${subject.practiceWeeks.join(', ')}. Các tuần còn lại học Lý thuyết.`}
              >
                Xen kẽ TH
              </span>
            )}
          </div>
        )}

        {/* Dòng 3: Tiết Học */}
        {subject.periods && (
          <div className="subject-info-row text-periods">
            <Layers size={10} className="info-icon" />
            <span className="subject-periods-text">
              Tiết {subject.periods}
            </span>
          </div>
        )}

        {/* Dòng 4: Giờ Học */}
        {subject.startTime && subject.endTime && (
          <div className="subject-info-row text-time">
            <Clock size={10} className="info-icon" />
            <span>{subject.startTime} - {subject.endTime}</span>
          </div>
        )}

        {/* Dòng 5: Phòng Học */}
        {showRoomInfo && subject.room && (
          <div className="subject-info-row text-room">
            <MapPin size={10} className="info-icon" />
            <span className="info-val">{subject.room}</span>
          </div>
        )}

        {/* Dòng 6: Giảng Viên */}
        {showRoomInfo && subject.teacher && (
          <div className="subject-info-row text-teacher">
            <User size={10} className="info-icon" />
            <span className="info-val">{subject.teacher}</span>
          </div>
        )}

        {/* Dòng 6b: Thông tin B-Learning (Tuần Online) */}
        {(subject.classType === 'blearning' || (subject.onlineWeeks && subject.onlineWeeks.length > 0)) && (
          <div className="subject-info-row text-blearning" title={`B-Learning: Tuần online ${subject.onlineWeeks?.join(', ') || 'Chưa định cấu hình'}`}>
            <Globe size={11} className="info-icon" />
            <span className="info-val">
              {subject.onlineWeeks?.length ? `Online tuần ${formatWeeksList(subject.onlineWeeks)}` : 'Chưa chọn tuần online'}
            </span>
          </div>
        )}

        {/* Dòng 6c: Thông tin Thực hành xen kẽ */}
        {subject.practiceWeeks && subject.practiceWeeks.length > 0 && (
          <div className="subject-info-row text-practice-alt" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.73rem', color: '#16a34a' }}>
            <Activity size={10} className="info-icon" style={{ color: '#22c55e' }} />
            <span className="info-val" style={{ fontWeight: 600 }}>
              TH: {subject.practiceRoom || 'Lab'} (T.{subject.practiceWeeks.join(', ')})
            </span>
          </div>
        )}

        {/* Dòng 7: Link Lớp Học Online */}
        {onlineLink ? (
          <div className="subject-info-row text-online-link" onClick={e => e.stopPropagation()}>
            <Globe size={10} className="info-icon text-online-icon" />
            <button
              type="button"
              className="subject-online-link-pill"
              onClick={handleOpenLink}
              title={`Mở trên trình duyệt (Chrome, Cốc Cốc...): ${onlineLink}`}
            >
              <span className="online-link-text">{formatDisplayLink(onlineLink)}</span>
              <ExternalLink size={9} className="online-link-ext-icon" />
            </button>
          </div>
        ) : subject.classType === 'online' ? (
          <div className="subject-info-row text-online-link">
            <Globe size={10} className="info-icon text-online-icon" />
            <span className="subject-online-badge-empty" title="Lớp học trực tuyến">
              Học Online
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
};
