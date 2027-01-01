import React, { useEffect, useRef, useState } from 'react';
import type { AppearanceSettings, Schedule, WeekInfo } from '../../types/domain';
import { firstTeachingWeek, formatScheduleRange, formatWeekLabel, getISOWeek, getISOWeeksInYear,
  getWeekInfoByOffset, semesterWeeks, teachingWeekDates } from '../../utils/dateUtils';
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
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const shared = settings.customWeek1StartDate || '';
  const [id, setId] = useState(selected?.id || '');
  const [date, setDate] = useState(selected ? selected.startDate || '' : shared);
  const [name, setName] = useState(settings.semesterName || '');
  const [mode, setMode] = useState(settings.weekDisplayMode || 'both');
  const [destination, setDestination] = useState<number>();
  const [busy, setBusy] = useState(false);
  const target = schedules.find(s => s.id === id);
  const anchor = date || (target && !target.startDate ? shared : '');
  const schedule = target && { ...target, startDate: anchor };
  const first = schedule ? firstTeachingWeek(schedule) : 1;
  const last = schedule ? semesterWeeks(schedule) : 53;
  const limit = anchor ? last : Math.min(last, getISOWeeksInYear(week.year));
  const number = destination ?? first;
  const needsDate = !!target?.startDate || (!anchor && (mode === 'semester' || (!target && !!shared && mode !== 'iso')));
  const valid = (!needsDate || !!date) && (!date || (date >= '1000-01-01' && date <= '9999-12-31')) && (!target?.endDate || date <= target.endDate);
  const preview = getWeekInfoByOffset(new Date(week.startDate), 0, anchor,
    target ? target.semester || target.name : name, mode, target && last);
  const canJump = valid && Number.isInteger(number) && number >= first && number <= limit;
  const dates = teachingWeekDates(canJump ? number : first, anchor || week.year, target?.endDate);
  const iso = getISOWeek(new Date(dates.start));
  const range = schedule && valid ? formatScheduleRange(schedule, week.year) : '';

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const jump = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('name') === 'jump';
    if (busy || !valid || (jump && !canJump)) return;
    setBusy(true);
    try {
      if (target && date !== (target.startDate || '') && !await onSave({ ...target, startDate: date })) return;
      onUpdate({ weekScheduleId: id, weekDisplayMode: mode,
        ...(!target && { customWeek1StartDate: date, semesterName: name.trim() }) });
      onClose();
      if (jump) onJump(number === 1 && anchor ? anchor : dates.start);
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
          const next = schedules.find(s => s.id === e.target.value);
          setId(e.target.value);
          setDate(next ? next.startDate || '' : shared);
          setDestination(undefined);
        }}>
          {schedules.map(s => <option key={s.id} value={s.id}>{s.name}{s.semester && ' · ' + s.semester}</option>)}
          <option value="">Mốc chung cho lịch chưa có ngày bắt đầu</option>
        </select>
      </label>
      {!target && <label>Tên học kỳ<input value={name} placeholder="Học kỳ 1" onChange={e => setName(e.target.value)} /></label>}
      <WeekStartField value={date} onChange={setDate} max={target?.endDate} exact={!!target?.endDate} required={needsDate} />
      {range && <output className="schedule-range" aria-label="Thời gian áp dụng">{range}</output>}
      <small>{!target ? 'Mốc chung áp dụng cho các TKB chưa có ngày riêng. Xóa ngày và chọn tuần ISO để bỏ mốc chung.' :
        !date && !target.startDate && !anchor ? 'Chưa đặt mốc học kỳ. Lịch này đang dùng tuần ISO năm ' + week.year + '.' :
        !date && anchor ? 'Đang dùng mốc chung ' + anchor.split('-').reverse().join('/') + '. Nhập ngày để đặt mốc riêng.' :
        'Ngày bắt đầu chỉ áp dụng cho TKB này. Các buổi đã điều chỉnh vẫn gắn với ngày thực tế.'}</small>
      <label>Cách hiển thị
        <select value={mode} onChange={e => setMode(e.target.value as typeof mode)}>
          <option value="both">Tuần học kỳ và tuần năm (ISO)</option>
          <option value="semester">Chỉ tuần học kỳ</option>
          <option value="iso">Chỉ tuần năm (ISO)</option>
        </select>
      </label>
      <output className="week-current">Đang xem · {week.formattedRange}<br /><strong>{formatWeekLabel(preview)}</strong></output>
      <div className="week-destination">
        <label>Đến tuần
          <input aria-label="Tuần muốn đến" type="number" min={first} max={limit} value={number || ''}
            onKeyDown={e => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              if (canJump) e.currentTarget.form?.querySelector<HTMLButtonElement>('[name=jump]')?.click();
            }}
            onChange={e => setDestination(Number(e.target.value))} />
        </label>
        <output>{canJump ? <>
          <strong>{dates.start.split('-').reverse().join('/')} – {dates.end.split('-').reverse().join('/')}</strong>
          <small>Tuần ISO {iso.weekNumber}/{getISOWeeksInYear(iso.year)} · {iso.year}</small>
        </> : !valid ? (date ? 'Ngày bắt đầu phải trước hoặc trùng ngày kết thúc.' : 'Chọn ngày bắt đầu hoặc dùng tuần ISO.') :
          first > limit ? 'Tuần này không có trong năm ISO đang xem.' : `Chọn tuần từ ${first} đến ${limit}.`}</output>
      </div>
      <div className="schedule-create-footer">
        <button className="btn-create-cancel" type="button" onClick={onClose} disabled={busy}>Hủy</button>
        <button className="btn-create-cancel" type="submit" formNoValidate disabled={busy || !valid}>Lưu</button>
        <button className="btn-create-submit" type="submit" name="jump" disabled={busy || !canJump}>Lưu và đến tuần {number || ''}</button>
      </div>
    </form>
  </dialog>;
}
