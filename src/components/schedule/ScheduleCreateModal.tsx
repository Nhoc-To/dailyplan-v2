import { WeekStartField } from './WeekStartField';
import { calculateAcademicWeek, formatScheduleRange } from '../../utils/dateUtils';
import React, { useState, useRef, useEffect } from 'react';
import { Schedule } from '../../types/domain';
import { X, CalendarPlus, Layers, Check } from 'lucide-react';

interface ScheduleCreateModalProps {
  onSave: (schedule: Schedule, setAsWeek1Anchor?: boolean) => void;
  onClose: () => void;
  currentSemesterName?: string;
}

const SEMESTER_PRESETS = [
  'Học kỳ 1',
  'Học kỳ 2',
  'Học kỳ Hè',
  'Cả năm',
];

export const ScheduleCreateModal: React.FC<ScheduleCreateModalProps> = ({
  onSave,
  onClose,
  currentSemesterName,
}) => {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const [customName, setName] = useState<string>();
  const [customYear, setYear] = useState<string>();
  const [semester, setSemester] = useState(currentSemesterName || 'Học kỳ 1');
  const [applyMode, setApplyMode] = useState<'week' | 'date'>('week');
  const [startWeek, setStartWeek] = useState(1);
  const [endWeek, setEndWeek] = useState(25);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const rangeLabel = formatScheduleRange({ startDate, endDate, startWeek, endWeek, applyMode });
  const year = startDate ? Number(startDate.slice(0, 4)) : new Date().getFullYear();
  const yearFrom = startDate && Number(startDate.slice(5, 7)) <= 6 &&
    (semester === 'Học kỳ 2' || semester === 'Học kỳ Hè') ? year - 1 : year;
  const academicYear = customYear ?? yearFrom + '-' + (yearFrom + 1);
  const name = customName ?? ('TKB ' + semester + ' ' + academicYear).trim();
  const [isActive, setIsActive] = useState(true);
  const [setAsWeek1Anchor, setSetAsWeek1Anchor] = useState(true);
  const [firstPeriodStartTime, setFirstPeriodStartTime] = useState('07:00');
  const [lessonDurationMins, setLessonDurationMins] = useState<number>(45);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (!rangeLabel) return;
    const newSchedule: Schedule = {
      id: `sch-${Date.now()}`,
      name: name.trim(),
      semester: semester.trim(),
      academicYear: academicYear.trim(),
      startWeek: applyMode === 'date' ? 1 : startWeek,
      endWeek: applyMode === 'date' ? Math.min(53, calculateAcademicWeek(endDate, startDate)) : endWeek,
      startDate,
      endDate: applyMode === 'date' ? endDate : '',
      applyMode,
      isActive,
      createdAt: new Date().toISOString(),
      subjects: [],
      firstPeriodStartTime,
      lessonDurationMins,
    };

    onSave(newSchedule, setAsWeek1Anchor);
  };

  return (
    <dialog className="schedule-create-dialog" ref={dialog} aria-labelledby="create-heading"
      onCancel={e => { e.preventDefault(); onClose(); }}>
        {/* Header */}
        <div className="schedule-create-header">
          <div className="create-header-title-group">
            <div className="create-header-icon-box">
              <CalendarPlus size={20} color="#38bdf8" />
            </div>
            <div>
              <h3 className="create-header-title" id="create-heading">Tạo thời khóa biểu</h3>
              <p className="create-header-sub">Chọn ngày bắt đầu để tính tuần học cho lịch này</p>
            </div>
          </div>
          <button
            type="button"
            className="btn-modal-close"
            onClick={onClose}
            title="Đóng cửa sổ"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="schedule-create-form" id="create-schedule">
          {/* Tên thời khóa biểu */}
          <div className="form-group-field">
            <label htmlFor="schedule-name" className="field-label">
              <span>Tên thời khóa biểu</span>
              <span className="field-required">*</span>
            </label>
            <div className="field-input-icon-wrap">
              <Layers size={15} className="field-prefix-icon" />
              <input
                type="text"
                id="schedule-name" className="field-text-input hero-input"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ví dụ: TKB Học Kỳ 1 (2026-2027)..."
                required
                autoFocus
              />
            </div>
          </div>

          {/* Chọn nhanh Học Kỳ */}
          <div className="form-group-field">
            <span className="field-label">Học kỳ</span>
            <div className="semester-presets-row">
              {SEMESTER_PRESETS.map(preset => (
                <button
                  key={preset} aria-pressed={semester === preset}
                  type="button"
                  className={`btn-semester-chip ${semester === preset ? 'active' : ''}`}
                  onClick={() => setSemester(preset)}
                >
                  {preset}
                </button>
              ))}
              <label className="field-label">Năm học
                <input className="input-meta-small" aria-label="Năm học" value={academicYear}
                  onChange={e => setYear(e.target.value)} placeholder="2026-2027" />
              </label>
            </div>
          </div>

          {/* Chế độ áp dụng: Theo Tuần hoặc Theo Ngày */}
          <div className="form-group-field">
            <label className="field-label">Phạm vi áp dụng:</label>
            <div className="apply-mode-segmented-control">
              <button
                type="button"
                className={`btn-segmented-pill ${applyMode === 'week' ? 'active' : ''}`}
                onClick={() => setApplyMode('week')}
              >
                <span>Theo số tuần học</span>
              </button>
              <button
                type="button"
                className={`btn-segmented-pill ${applyMode === 'date' ? 'active' : ''}`}
                onClick={() => setApplyMode('date')}
              >
                <span>Theo khoảng ngày cụ thể</span>
              </button>
            </div>

            <WeekStartField value={startDate} onChange={setStartDate} exact={applyMode === 'date'} />
            {applyMode === 'week' ? (
              <div className="apply-mode-content-box">
                <span className="mode-hint-text">Chọn các tuần có lớp, tính từ tuần 1 của học kỳ.</span>
                <div className="weeks-selector-row">
                  <div className="week-input-col">
                    <span className="sub-label">Từ tuần học</span>
                    <input
                      type="number"
                      min="1"
                      max="53"
                      className="field-number-input"
                      aria-label="Từ tuần học" required value={startWeek || ''}
                      onChange={e => setStartWeek(Number(e.target.value))}
                    />
                  </div>
                  <span>–</span>
                  <div className="week-input-col">
                    <span className="sub-label">Tuần kết thúc</span>
                    <input
                      type="number"
                      min={startWeek}
                      max="53"
                      className="field-number-input"
                      aria-label="Tuần kết thúc" required value={endWeek || ''}
                      onChange={e => setEndWeek(Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="apply-mode-content-box">
                <label>Ngày kết thúc học kỳ
                  <input type="date" className="field-date-input" min={startDate}
                    value={endDate} onChange={e => setEndDate(e.target.value)} required />
                </label>
              </div>
            )}
            <output className="schedule-range" aria-label="Thời gian áp dụng">
              {rangeLabel}
            </output>
          </div>

          {/* Khung giờ tiết học tùy chỉnh */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6 }}>
            <div className="form-group-field">
              <label className="field-label">Tiết 1 bắt đầu lúc:</label>
              <input
                type="time"
                className="field-date-input"
                value={firstPeriodStartTime}
                onChange={e => setFirstPeriodStartTime(e.target.value || '07:00')}
              />
            </div>
            <div className="form-group-field">
              <label className="field-label">Thời lượng 1 tiết (phút):</label>
              <select
                className="field-date-input"
                value={lessonDurationMins}
                onChange={e => setLessonDurationMins(Number(e.target.value))}
              >
                <option value={45}>45 phút (Chuẩn ĐH/THPT)</option>
                <option value={50}>50 phút (Cao đẳng / Tín chỉ)</option>
                <option value={60}>60 phút</option>
              </select>
            </div>
          </div>

          {/* Toggle Tự động kích hoạt */}
          <div className="form-toggle-row">
            <label className="toggle-switch-label">
              <input
                type="checkbox"
                checked={isActive}
                onChange={e => setIsActive(e.target.checked)}
                className="toggle-checkbox"
              />
              <span className="toggle-slider" />
              <span className="toggle-text">
                Đồng bộ môn học vào Lịch tuần
              </span>
            </label>
          </div>

          <label className="semester-display-choice">
            <input type="checkbox" checked={setAsWeek1Anchor} onChange={e => setSetAsWeek1Anchor(e.target.checked)} />
            Hiển thị học kỳ này và chuyển lịch đến tuần {applyMode === 'date' ? 1 : startWeek || '…'}
          </label>

        </form>
          <div className="schedule-create-footer">
            <button
              type="button"
              className="btn-create-cancel"
              onClick={onClose}
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              form="create-schedule"
              className="btn-create-submit"
              disabled={!name.trim() || !rangeLabel}
            >
              <Check size={15} />
              <span>Tạo và xếp môn</span>
            </button>
          </div>
    </dialog>
  );
};
