import { DAY_NAMES } from '../../utils/productivityTypes';
import React, { useState, useEffect, useRef } from 'react';
import { ScheduleSubject, DayType, ScheduleSessionType, SubjectClassType } from '../../types/domain';
import { X, Check, BookOpen, Activity, Globe, Hash, MapPin, Clock, User, Layers } from 'lucide-react';
import { calculateSubjectEndTime, calculatePeriodTimeRange, parseCustomWeeksString, invalidWeekToken, formatWeeksList } from '../../utils/scheduleUtils';
import { SubjectWeekSettingsSection } from './SubjectWeekSettingsSection';

interface SubjectInlineEditorProps {
  scheduleId: string;
  initialSubject?: Partial<ScheduleSubject>;
  dayType: DayType;
  sessionType: ScheduleSessionType;
  scheduleStartWeek?: number;
  scheduleEndWeek?: number;
  firstPeriodStartTime?: string;
  defaultLessonDuration?: number;
  onSave: (subject: ScheduleSubject) => void;
  onCancel: () => void;
}

const CLASS_TYPE_PILLS: { type: SubjectClassType; label: string; shortLabel: string; icon: React.ReactNode; color: string }[] = [
  { type: 'theory', label: 'Lý thuyết (Trắng)', shortLabel: 'Lý thuyết', icon: <BookOpen size={11} />, color: '#ffffff' },
  { type: 'practice', label: 'Thực hành (Xanh lá)', shortLabel: 'Thực hành', icon: <Activity size={11} />, color: '#22c55e' },
  { type: 'online', label: 'Online (Xanh dương)', shortLabel: 'Online', icon: <Globe size={11} />, color: '#3b82f6' },
  { type: 'blearning', label: 'B-Learning (Học kết hợp)', shortLabel: 'B-Learning', icon: <Layers size={11} />, color: '#a855f7' },
];

const SESSION_PERIOD_PRESETS: Record<ScheduleSessionType, { label: string; periods: string; start: string; end: string }[]> = {
  morning: [
    { label: 'Tiết 1-3 (07:00-09:30)', periods: '1 - 3', start: '07:00', end: '09:30' },
    { label: 'Tiết 4-6 (09:45-12:15)', periods: '4 - 6', start: '09:45', end: '12:15' },
    { label: 'Tiết 1-5 (07:00-11:30)', periods: '1 - 5', start: '07:00', end: '11:30' },
  ],
  afternoon: [
    { label: 'Tiết 7-9 (13:00-15:30)', periods: '7 - 9', start: '13:00', end: '15:30' },
    { label: 'Tiết 10-12 (15:45-18:15)', periods: '10 - 12', start: '15:45', end: '18:15' },
    { label: 'Tiết 7-11 (13:00-17:30)', periods: '7 - 11', start: '13:00', end: '17:30' },
  ],
  evening: [
    { label: 'Tiết 13-15 (18:00-20:30)', periods: '13 - 15', start: '18:00', end: '20:30' },
    { label: 'Tiết 13-16 (18:00-21:15)', periods: '13 - 16', start: '18:00', end: '21:15' },
  ],
};

export const SubjectInlineEditor: React.FC<SubjectInlineEditorProps> = ({
  scheduleId,
  initialSubject,
  dayType,
  sessionType,
  scheduleStartWeek = 1,
  scheduleEndWeek = 20,
  firstPeriodStartTime = '07:00',
  defaultLessonDuration = 45,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState(initialSubject?.name || '');
  const [code, setCode] = useState(initialSubject?.code || '');
  const [subStartWeek, setSubStartWeek] = useState<number>(
    initialSubject?.startWeek !== undefined ? initialSubject.startWeek : scheduleStartWeek
  );
  const [subEndWeek, setSubEndWeek] = useState<number>(
    initialSubject?.endWeek !== undefined ? initialSubject.endWeek : scheduleEndWeek
  );
  const [periods, setPeriods] = useState(
    initialSubject?.periods || (sessionType === 'morning' ? '1 - 3' : sessionType === 'afternoon' ? '7 - 9' : '13 - 15')
  );
  const [startTime, setStartTime] = useState(
    initialSubject?.startTime || (sessionType === 'morning' ? '07:00' : sessionType === 'afternoon' ? '13:00' : '18:00')
  );
  const [endTime, setEndTime] = useState(
    initialSubject?.endTime || (sessionType === 'morning' ? '09:30' : sessionType === 'afternoon' ? '15:30' : '20:30')
  );
  const [room, setRoom] = useState(initialSubject?.room || '');
  const [teacher, setTeacher] = useState(initialSubject?.teacher || '');
  const [classType, setClassType] = useState<SubjectClassType>(
    initialSubject?.classType || 'theory'
  );
  const [onlineUrl, setOnlineUrl] = useState(initialSubject?.onlineUrl || '');
  const [onlineWeeksStr, setOnlineWeeksStr] = useState(() =>
    formatWeeksList(initialSubject?.onlineWeeks || [])
  );
  const [frequency, setFrequency] = useState<'weekly' | 'even' | 'odd' | 'custom'>(
    initialSubject?.frequency || 'weekly'
  );
  const [customWeeksStr, setCustomWeeksStr] = useState(() =>
    formatWeeksList(initialSubject?.customWeeks || [])
  );
  const [practiceRoom, setPracticeRoom] = useState(initialSubject?.practiceRoom || '');
  const [practiceWeeksStr, setPracticeWeeksStr] = useState(() =>
    formatWeeksList(initialSubject?.practiceWeeks || [])
  );
  const [note, setNote] = useState(initialSubject?.note || '');
  const [lessonDuration, setLessonDuration] = useState<number>(defaultLessonDuration);

  const handlePeriodsChange = (val: string) => {
    setPeriods(val);
    if (!initialSubject?.startTime) {
      const range = calculatePeriodTimeRange(val, firstPeriodStartTime, lessonDuration);
      if (range.startTime && range.endTime) {
        setStartTime(range.startTime);
        setEndTime(range.endTime);
        return;
      }
    }
    const computed = calculateSubjectEndTime(startTime, val, lessonDuration);
    if (computed) setEndTime(computed);
  };

  const handleStartTimeChange = (val: string) => {
    setStartTime(val);
    const computed = calculateSubjectEndTime(val, periods, lessonDuration);
    if (computed) setEndTime(computed);
  };

  const handleDurationChange = (dur: number) => {
    setLessonDuration(dur);
    const computed = calculateSubjectEndTime(startTime, periods, dur);
    if (computed) setEndTime(computed);
  };

  const nameInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = editorRef.current!;
    dialog.showModal();
    nameInputRef.current?.focus();
    return () => dialog.close();
  }, []);

  const [keepOnline, setKeepOnline] = useState(initialSubject?.classType !== 'blearning');
  const mixed = classType === 'blearning' || classType === 'suspended';
  const onlineInput = mixed || keepOnline ? onlineWeeksStr : '';
  const invalidWeek = [frequency === 'custom' ? customWeeksStr : '', onlineInput, practiceWeeksStr]
    .map(value => invalidWeekToken(value, subStartWeek, subEndWeek)).find(Boolean);
  const rangeError = !startTime || !endTime || startTime >= endTime
    ? 'Giờ kết thúc phải sau giờ bắt đầu.' :
    !Number.isInteger(subStartWeek) || !Number.isInteger(subEndWeek) || subStartWeek < scheduleStartWeek ||
    subStartWeek > subEndWeek || subEndWeek > scheduleEndWeek
      ? `Chọn tuần trong phạm vi TKB từ tuần ${scheduleStartWeek} đến tuần ${scheduleEndWeek}.` :
      invalidWeek ? `Tuần “${invalidWeek}” không hợp lệ. Nhập tuần ${subStartWeek}–${subEndWeek} hoặc khoảng tăng dần.` :
      frequency === 'custom' && !parseCustomWeeksString(customWeeksStr, scheduleEndWeek).length
        ? 'Nhập ít nhất một tuần trong khoảng tuần của môn.' : '';
  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name.trim() || rangeError) return;

    const parsedOnlineWeeks = parseCustomWeeksString(onlineInput, scheduleEndWeek);
    const parsedCustomWeeks = parseCustomWeeksString(customWeeksStr, scheduleEndWeek);
    const parsedPracticeWeeks = parseCustomWeeksString(practiceWeeksStr, scheduleEndWeek);

    const savedSubject: ScheduleSubject = {
      ...initialSubject,
      id: initialSubject?.id || `subj-${Date.now()}`,
      scheduleId,
      dayType: initialSubject?.dayType || dayType,
      sessionType: initialSubject?.sessionType || sessionType,
      name: name.trim(),
      code: code.trim(),
      periods: periods.trim(),
      startTime: startTime.trim(),
      endTime: endTime.trim(),
      room: room.trim(),
      teacher: teacher.trim(),
      classType,
      onlineUrl: onlineUrl.trim(),
      note: note.trim(),
      frequency,
      startWeek: subStartWeek,
      endWeek: subEndWeek,
      customWeeks: frequency === 'custom' || parsedCustomWeeks.length > 0 ? parsedCustomWeeks : undefined,
      onlineWeeks: classType === 'blearning' || parsedOnlineWeeks.length > 0 ? parsedOnlineWeeks : undefined,
      practiceRoom: practiceRoom.trim() || undefined,
      practiceWeeks: parsedPracticeWeeks.length > 0 ? parsedPracticeWeeks : undefined,
    };

    onSave(savedSubject);
  };

  return (
    <dialog ref={editorRef} className="slot-inline-editor-card subject-dialog" aria-labelledby="subject-heading"
      onCancel={onCancel} onClick={e => e.stopPropagation()}>
      <div className="inline-editor-header">
        <div className="inline-editor-header-title">
          <BookOpen size={13} className="editor-icon" />
          <span id="subject-heading">{initialSubject?.id ? 'Sửa môn' : 'Thêm môn'} · {DAY_NAMES[dayType]} · {sessionType === 'morning' ? 'Sáng' : sessionType === 'afternoon' ? 'Chiều' : 'Tối'}</span>
        </div>
        <button
          type="button"
          className="btn-inline-editor-close"
          onClick={onCancel}
          title="Đóng (Esc)"
        >
          <X size={13} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="inline-editor-form">
        {/* Tên môn học */}
        <div className="inline-form-field">
          <div className="inline-input-wrapper input-hero">
            <input
              ref={nameInputRef}
              type="text"
              className="inline-input inline-input-name" aria-label="Tên môn học"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Tên môn học (bắt buộc) *"
              required
            />
          </div>
        </div>

        {/* Mã lớp & Phòng học */}
        <div className="inline-form-row">
          <div className="inline-input-wrapper">
            <Hash size={11} className="inline-field-icon" />
            <input
              type="text"
              className="inline-input"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="Mã lớp/học phần"
            />
          </div>
          <div className="inline-input-wrapper">
            <MapPin size={11} className="inline-field-icon" />
            <input
              type="text"
              className="inline-input"
              value={room}
              onChange={e => setRoom(e.target.value)}
              placeholder="Phòng học"
            />
          </div>
        </div>

        {/* Tiết học & Khung giờ (Tự động tính giờ kết thúc) */}
        <div className="inline-form-row">
          <div className="inline-input-wrapper">
            <span className="inline-field-label">Tiết:</span>
            <input
              type="text"
              className="inline-input inline-input-periods"
              value={periods}
              onChange={e => handlePeriodsChange(e.target.value)}
              placeholder="1 - 3"
              title="Nhập tiết học (VD: 1 - 3, 7 - 9)"
            />
          </div>
          <div className="inline-input-wrapper inline-time-range-group">
            <Clock size={11} className="inline-field-icon" />
            <input
              type="text"
              className="inline-input inline-input-time"
              value={startTime}
              onChange={e => handleStartTimeChange(e.target.value)}
              placeholder="07:00"
              title="Giờ bắt đầu"
            />
            <span className="inline-time-sep">–</span>
            <input
              type="text"
              className="inline-input inline-input-time"
              value={endTime}
              onChange={e => setEndTime(e.target.value)}
              placeholder="09:30"
              title="Giờ kết thúc (tự động tính)"
            />
          </div>
        </div>

        {/* Tùy chọn thời lượng 1 tiết */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2px' }}>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted, #94a3b8)' }}>Thời lượng/tiết:</span>
          <div style={{ display: 'flex', gap: 4 }}>
            {[45, 50, 60].map(dur => (
              <button
                key={dur}
                type="button"
                className={`btn-inline-preset ${lessonDuration === dur ? 'active' : ''}`}
                style={{
                  padding: '2px 7px',
                  fontSize: '0.75rem',
                  borderRadius: 4,
                  fontWeight: lessonDuration === dur ? 700 : 500,
                  background: lessonDuration === dur ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255, 255, 255, 0.05)',
                  border: `1px solid ${lessonDuration === dur ? '#38bdf8' : 'var(--border-color, #334155)'}`,
                  color: lessonDuration === dur ? '#38bdf8' : 'var(--text-muted, #94a3b8)',
                  cursor: 'pointer',
                }}
                onClick={() => handleDurationChange(dur)}
                title={`Đặt thời lượng 1 tiết học là ${dur} phút`}
              >
                {dur} phút
              </button>
            ))}
          </div>
        </div>

        {/* Quick Period Presets */}
        <div className="inline-presets-row">
          {(SESSION_PERIOD_PRESETS[sessionType] || []).map(preset => (
            <button
              key={preset.label}
              type="button"
              className="btn-inline-preset"
              onClick={() => {
                setPeriods(preset.periods);
                setStartTime(preset.start);
                setEndTime(preset.end);
              }}
              title={`Áp dụng ${preset.label}`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Giảng viên */}
        <div className="inline-form-field">
          <div className="inline-input-wrapper">
            <User size={11} className="inline-field-icon" />
            <input
              type="text"
              className="inline-input"
              value={teacher}
              onChange={e => setTeacher(e.target.value)}
              placeholder="Tên giảng viên / Trợ giảng"
            />
          </div>
        </div>

        {classType === 'suspended' && <small>Môn đang tạm nghỉ. Chọn loại lớp để học lại.</small>}
        <div className="inline-type-pills-row">
          {CLASS_TYPE_PILLS.map(p => (
            <button
              key={p.type} aria-pressed={classType === p.type}
              type="button"
              className={`inline-type-pill pill-${p.type} ${classType === p.type ? 'active' : ''}`}
              onClick={() => {
                if (classType === 'blearning' && p.type !== 'blearning') setKeepOnline(false);
                setClassType(p.type);
              }}
              title={`Chọn loại: ${p.label}`}
            >
              {p.icon}
              <span className="pill-label-full">{p.shortLabel}</span>
            </button>
          ))}
        </div>

        {/* Tần suất & Tuần bắt đầu môn/TKB */}
        <div className="inline-form-field" style={{ padding: '0 2px' }}>
          {/* Khoảng tuần của môn học */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-main, #f8fafc)', fontWeight: 600 }}>
              Tuần học (TKB {scheduleStartWeek}–{scheduleEndWeek})
            </span>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <input
                type="number"
                min={scheduleStartWeek}
                max={scheduleEndWeek}
                value={subStartWeek || ''}
                onChange={e => setSubStartWeek(Number(e.target.value))}
                style={{ width: '52px', padding: '1px 3px', borderRadius: '3px', border: '1px solid var(--border-color, #334155)', background: 'rgba(0,0,0,0.2)', color: 'inherit', fontSize: '0.75rem', textAlign: 'center' }}
                title="Tuần bắt đầu học môn này"
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted, #94a3b8)' }}>-</span>
              <input
                type="number"
                min={scheduleStartWeek}
                max={scheduleEndWeek}
                value={subEndWeek || ''}
                onChange={e => setSubEndWeek(Number(e.target.value))}
                style={{ width: '52px', padding: '1px 3px', borderRadius: '3px', border: '1px solid var(--border-color, #334155)', background: 'rgba(0,0,0,0.2)', color: 'inherit', fontSize: '0.75rem', textAlign: 'center' }}
                title="Tuần kết thúc học môn này"
              />
            </div>
          </div>
        </div>
        {!mixed && onlineWeeksStr && (
          <label><input type="checkbox" checked={keepOnline} onChange={e => setKeepOnline(e.target.checked)} />
            {' '}Giữ các tuần trực tuyến đã chọn ({onlineWeeksStr})
          </label>
        )}
        <SubjectWeekSettingsSection
          startWeek={subStartWeek} endWeek={Math.min(scheduleEndWeek, subEndWeek)}
          classType={classType}
          frequency={frequency}
          setFrequency={setFrequency}
          customWeeksStr={customWeeksStr}
          setCustomWeeksStr={setCustomWeeksStr}
          practiceRoom={practiceRoom}
          setPracticeRoom={setPracticeRoom}
          practiceWeeksStr={practiceWeeksStr}
          setPracticeWeeksStr={setPracticeWeeksStr}
          onlineWeeksStr={onlineInput}
          setOnlineWeeksStr={setOnlineWeeksStr}
          onlineUrl={onlineUrl}
          setOnlineUrl={setOnlineUrl}
          note={note}
          setNote={setNote}
        />

        <small>Chọn Lưu TKB hoặc nhấn Ctrl+S sau khi chỉnh sửa các môn.</small>
        <div className="inline-editor-actions">
          <button
            type="button"
            className="btn-inline-cancel"
            onClick={onCancel}
          >
            Hủy
          </button>
          {rangeError && <small role="alert">{rangeError}</small>}
          <button
            type="submit"
            className="btn-inline-save"
            disabled={!name.trim() || !!rangeError}
          >
            <Check size={12} />
            <span>{initialSubject?.id ? 'Cập nhật môn' : 'Thêm vào TKB'}</span>
          </button>
        </div>
      </form>
    </dialog>
  );
};
