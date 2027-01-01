import React, { useEffect, useRef, useState } from 'react';
import type { AppearanceSettings, Schedule, WeekInfo } from '../../types/domain';
import { formatWeekLabel, getWeekInfoByOffset, semesterWeeks } from '../../utils/dateUtils';
import { WeekStartField } from './WeekStartField';

interface Props {
  schedules: Schedule[];
  selected?: Schedule;
  settings: AppearanceSettings;
  week: WeekInfo;
  onSave: (schedule: Schedule) => Promise<boolean>;
  onUpdate: (patch: Partial<AppearanceSettings>) => void;
  onClose: () => void;
  onJump: (date: string) => void;
}

export default function WeekAnchorModal({ schedules, selected, settings, week, onSave, onUpdate, onClose, onJump }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const defaultSchedule = settings.weekScheduleId === undefined && !settings.customWeek1StartDate ? schedules[0] : undefined;
  const [id, setId] = useState((selected || defaultSchedule)?.id || '');
  const [date, setDate] = useState(schedules.find(s => s.id === id)?.startDate || settings.customWeek1StartDate || '');
  const [name, setName] = useState(settings.semesterName || '');
  const [mode, setMode] = useState(settings.weekDisplayMode || 'both');
  const [busy, setBusy] = useState(false);
  const target = schedules.find(s => s.id === id);
  const lastWeek = target && date ? semesterWeeks({ ...target, startDate: date }) : undefined;
  const preview = getWeekInfoByOffset(new Date(week.startDate), 0, date,
    target ? target.semester || target.name : name, mode, lastWeek);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    const jump = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('name') === 'jump';
    try {
      if (target && date !== (target.startDate || '') && !await onSave({ ...target, startDate: date })) return;
      onUpdate({ weekScheduleId: id, weekDisplayMode: mode,
        ...(!target && { customWeek1StartDate: date, semesterName: name.trim() }) });
      onClose();
      if (date && jump) onJump(date);
    } finally {
      setBusy(false);
    }
  }

  return <dialog ref={dialog} aria-labelledby="week-heading" className="week-anchor-dialog"
    onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}>
    <form onSubmit={save}>
      <h3 id="week-heading">Tuần học kỳ</h3>
      <label>Hiển thị tuần của
        <select value={id} onChange={e => {
          setId(e.target.value);
          setDate(schedules.find(s => s.id === e.target.value)?.startDate || settings.customWeek1StartDate || '');
        }}>
          {schedules.map(s => <option key={s.id} value={s.id}>{s.semester} · {s.name} {s.startDate || ''}</option>)}
          <option value="">Mốc chung cho lịch chưa có ngày bắt đầu</option>
        </select>
      </label>
      {!target && <label>Tên học kỳ<input value={name} placeholder="Học kỳ 1" onChange={e => setName(e.target.value)} /></label>}
      <WeekStartField showExamples value={date} onChange={setDate} max={target?.endDate} exact={!!target?.endDate}
        required={!!target?.startDate || mode !== 'iso'} />
      <small>{target ? 'Đổi ngày sẽ tính lại buổi học của riêng TKB này. Các ngoại lệ vẫn gắn với ngày thực tế.' :
        'Mốc chung áp dụng cho mọi TKB chưa có ngày riêng. Để trống khi dùng tuần năm để trở về lịch ISO.'}</small>
      <label>Cách hiển thị
        <select value={mode} onChange={e => setMode(e.target.value as typeof mode)}>
          <option value="both">Tuần học kỳ và tuần năm (ISO)</option>
          <option value="semester">Chỉ tuần học kỳ</option>
          <option value="iso">Chỉ tuần năm (ISO)</option>
        </select>
      </label>
      <output>Tuần đang xem · {week.formattedRange}<br /><strong>{formatWeekLabel(preview)}</strong></output>
      <div className="schedule-create-footer">
        <button className="btn-create-cancel" type="button" onClick={onClose} disabled={busy}>Hủy</button>
        <button className="btn-create-cancel" type="submit" disabled={busy}>Lưu</button>
        <button className="btn-create-submit" type="submit" name="jump" disabled={busy || !date}>Lưu và đến tuần 1</button>
      </div>
    </form>
  </dialog>;
}
