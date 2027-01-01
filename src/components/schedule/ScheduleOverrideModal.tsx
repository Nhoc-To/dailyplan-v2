import { resolveSemesterDates } from '../../utils/periodRangeResolver';
import { changeOverride } from '../../services/planChanges';
import { attendanceForSubject, makeupKey, occurrencesInRange } from '../../services/scheduleSync';
import React, { useEffect, useRef, useState } from 'react';
import { GridTask, Schedule, WeekScheduleOverride, DayType } from '../../types/domain';
import { DAY_NAMES } from '../../utils/productivityTypes';
import { getDateStrForTask } from '../../utils/dateUtils';
import { classMeetingUrl } from '../../utils/urlUtils';
import { X, UserMinus, CalendarCheck, MapPin, Ban, RefreshCw, Globe, BookOpen, FlaskConical, School, Link2 } from 'lucide-react';
import '../../styles/schedule/override.css';

type Choice = WeekScheduleOverride['status'] | 'normal';
const options = [
  ['normal', 'Theo TKB', CalendarCheck],
  ['switch_to_online', 'Trực tuyến', Globe],
  ['switch_to_offline', 'Trực tiếp', School],
  ['room_changed', 'Đổi phòng', MapPin],
  ['switch_to_theory', 'Lý thuyết', BookOpen],
  ['switch_to_practice', 'Thực hành', FlaskConical],
  ['suspended_by_school', 'Trường báo nghỉ', Ban],
  ['absent_personal', 'Nghỉ cá nhân', UserMinus],
  ['makeup', 'Học bù', RefreshCw],
] as const;

interface ScheduleOverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: GridTask | null;
  schedule?: Schedule | null;
  sharedStart?: string;
  onSaveOverride: (scheduleId: string, override: WeekScheduleOverride | null) => Promise<boolean>;
}

export const ScheduleOverrideModal: React.FC<ScheduleOverrideModalProps> = props => {
  const { isOpen, task, schedule } = props;
  if (!isOpen || !task || !schedule) return null;
  return <OverrideForm key={task.id} {...props} task={task} schedule={schedule} />;
};

function OverrideForm({ task, schedule, sharedStart, onSaveOverride, onClose }: ScheduleOverrideModalProps & { task: GridTask; schedule: Schedule }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    el.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
    return () => el.close();
  }, []);
  const overrides = schedule.weekScheduleOverrides?.[task.weekNumber]?.filter(o =>
    o.subjectId === task.scheduleSubjectId && o.year === task.year) ?? [];
  const existing = overrides.find(o => task.isMakeUpClass ?
    o.status === 'makeup' && makeupKey(o) === task.makeupId : o.status !== 'makeup');
  const subject = schedule.subjects.find(s => s.id === task.scheduleSubjectId);
  const [choice, setChoice] = useState<Choice>(existing?.status ?? 'normal');
  const [day, setDay] = useState(existing?.makeUpDay ?? (task.dayType === 'urgent' ? 'sat' : task.dayType));
  const [start, setStart] = useState(existing?.makeUpStartTime || task.startTime);
  const [end, setEnd] = useState(existing?.makeUpEndTime || task.endTime);
  const [room, setRoom] = useState(existing?.overrideRoom === 'Học Online' ? '' : existing?.overrideRoom || '');
  const [url, setUrl] = useState(existing?.onlineUrl || '');
  const [makeUpOnline, setMakeUpOnline] = useState(task.classType === 'online');
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const makeup = choice === 'makeup';
  const online = choice === 'switch_to_online' || (makeup && makeUpOnline);
  const inPerson = !online && (makeup || ['room_changed', 'switch_to_offline', 'switch_to_theory', 'switch_to_practice'].includes(choice));
  const link = online && url.trim() ? classMeetingUrl(url) : undefined;
  const makeupDate = makeup && getDateStrForTask({ weekNumber: task.weekNumber, year: task.year, dayType: day });
  const duplicate = makeup && overrides.some(o => o !== existing && o.status === 'makeup' &&
    o.makeUpDay === day && o.makeUpStartTime === start && o.makeUpEndTime === end);
  const error = online && url.trim() && !link ? 'Hãy nhập đường dẫn lớp học hợp lệ, ví dụ https://meet.google.com/abc-defg-hij.' :
    makeup && (!start || !end || start >= end) ? 'Giờ kết thúc phải sau giờ bắt đầu.' :
    makeupDate && schedule.startDate && schedule.endDate && (makeupDate < schedule.startDate || makeupDate > schedule.endDate)
      ? 'Ngày học bù nằm ngoài thời gian áp dụng TKB.' :
    duplicate ? 'Môn này đã có buổi bù vào giờ đã chọn.' :
    makeup && !task.isMakeUpClass && !task.isSuspendedInstance && task.dayType === day && task.startTime === start && task.endTime === end
      ? 'Chọn ngày hoặc giờ học bù khác buổi gốc.' :
    choice === 'room_changed' && !room.trim() ? 'Nhập phòng học mới.' : '';
  const attendance = React.useMemo(() => {
    if (choice !== 'absent_personal' || !subject) return null;
    const { weekNumber, year } = task;
    const trial = changeOverride(schedule, subject.id, weekNumber, year,
      { status: 'absent_personal', subjectId: subject.id, weekNumber, year });
    const { startISO, endISO } = resolveSemesterDates(trial, year, sharedStart);
    const lessons = occurrencesInRange([{ ...trial, isActive: true, subjects: [subject] }], [], startISO, endISO, sharedStart);
    return attendanceForSubject(trial, subject, lessons);
  }, [choice, schedule, subject, task, sharedStart]);
  const date = getDateStrForTask(task)?.split('-').reverse().join('/');
  const removing = task.isMakeUpClass && choice === 'normal';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || error || !task.scheduleSubjectId) return;
    const next: WeekScheduleOverride | null = choice === 'normal' ? null : {
      subjectId: task.scheduleSubjectId, weekNumber: task.weekNumber, year: task.year, status: choice,
      ...(inPerson && room.trim() ? { overrideRoom: room.trim() } : {}),
      ...(link ? { onlineUrl: link } : {}),
      ...(makeup ? { id: task.makeupId || crypto.randomUUID(), makeUpDay: day,
        makeUpStartTime: start, makeUpEndTime: end, makeUpOnline } : {}),
    };
    if (!next && !existing) return onClose();
    if (existing && next && Object.keys({ ...existing, ...next }).every(key =>
      Reflect.get(existing, key) === Reflect.get(next, key))) return onClose();
    setSaving(true);
    try {
      if (await onSaveOverride(schedule.id, next)) return onClose();
    } finally {
      setSaving(false);
    }
    setFailed(true);
  };

  return (
    <dialog ref={dialog} className="lesson-dialog" aria-labelledby="lesson-heading"
      onKeyDown={e => e.stopPropagation()}
      onCancel={e => { e.preventDefault(); if (!saving) onClose(); }}
      onClick={e => { if (e.target === e.currentTarget && !saving) onClose(); }}>
      <form onSubmit={submit} onChange={() => setFailed(false)}>
        <header>
          <h2 id="lesson-heading">{task.isMakeUpClass ? 'Điều chỉnh buổi bù' : 'Điều chỉnh buổi học'}</h2>
          <span>Tuần {task.weekNumber} / {task.year}</span>
          <button type="button" aria-label="Đóng" disabled={saving} onClick={onClose}><X size={17} /></button>
        </header>
        <div className="lesson-body">
          <div className="lesson-summary" data-lesson={task.classType}>
            <strong>{task.subjectName || task.title}{task.subjectCode && ' · ' + task.subjectCode}</strong>
            <p>{[DAY_NAMES[task.dayType] + (date ? ', ' + date : ''), task.startTime + '–' + task.endTime, task.subjectRoom].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="lesson-options" role="group" aria-label="Thay đổi cho tuần này">
            {options.map(([key, label, Icon]) => {
              if (task.isMakeUpClass && key !== 'normal' && key !== 'makeup') return null;
              return <button type="button" key={key} aria-pressed={choice === key} disabled={saving}
                onClick={() => { setChoice(key); setFailed(false); }}>
                <Icon size={15} aria-hidden="true" />
                {task.isMakeUpClass ? (key === 'normal' ? 'Bỏ buổi bù' : 'Sửa buổi bù') : label}
              </button>;
            })}
          </div>
          {makeup && <div className="lesson-times">
            <label>Ngày học bù
              <select value={day} onChange={e => setDay(e.target.value as Exclude<DayType, 'urgent'>)}>
                {Object.entries(DAY_NAMES).filter(([key]) => key !== 'urgent').map(([key, name]) =>
                  <option key={key} value={key}>{name}</option>)}
              </select>
            </label>
            <label>Bắt đầu<input type="time" required value={start} onChange={e => setStart(e.target.value)} /></label>
            <label>Kết thúc<input type="time" required value={end} onChange={e => setEnd(e.target.value)} /></label>
            <label className="lesson-check"><input type="checkbox" checked={makeUpOnline}
              onChange={e => setMakeUpOnline(e.target.checked)} /> Học bù trực tuyến</label>
          </div>}
          {online && <label>
            <span><Link2 size={15} /> Link lớp học</span>
            <input type="text" inputMode="url" autoComplete="off" spellCheck={false} placeholder="Dán link Meet, Teams hoặc Zoom"
              value={url} onChange={e => setUrl(e.target.value)} aria-invalid={!!url.trim() && !link} />
            {!url.trim() && <small>{subject?.onlineUrl ? 'Để trống để dùng link có sẵn của môn học.' : 'Có thể bổ sung link sau.'}</small>}
          </label>}
          {inPerson && <label>{choice === 'room_changed' ? 'Phòng mới' : 'Phòng học'}
            <input value={room} onChange={e => setRoom(e.target.value)} required={choice === 'room_changed'}
              placeholder={choice === 'switch_to_practice' && subject?.practiceRoom || subject?.room || 'Ví dụ B2-301'} />
          </label>}
          {attendance && <p role="status">Sau khi lưu, bạn sẽ nghỉ {attendance.absentCount}/{attendance.total} buổi ({attendance.absenceRate}%).
            {attendance.isWarning && <strong> Đã đạt ngưỡng cảnh báo 20%.</strong>}</p>}
          {makeup && !task.isMakeUpClass && <small>Buổi bù được thêm riêng. Buổi gốc vẫn giữ nguyên.</small>}
          {removing && <p role="status">Chỉ xóa buổi bù này, giữ nguyên buổi gốc.</p>}
          {(error || failed) && <p role="alert">{error || 'Chưa lưu được. Kiểm tra lại thông tin và thử lại.'}</p>}
        </div>
        <footer>
          <button type="button" disabled={saving} onClick={onClose}>Hủy</button>
          <button type="submit" disabled={saving || !!error}>{saving ? 'Đang lưu…' : removing ? 'Bỏ buổi bù' :
            choice === 'normal' && existing ? 'Khôi phục lịch gốc' : makeup && !task.isMakeUpClass ? 'Thêm buổi bù' : 'Lưu thay đổi'}</button>
        </footer>
      </form>
    </dialog>
  );
}
