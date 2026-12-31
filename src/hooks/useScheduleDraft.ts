import { useState } from 'react';
import type { Schedule } from '../types/domain';

interface Draft {
  original: Schedule;
  value: Schedule;
}

function validate(s: Schedule, original: Schedule) {
  if (!s.name.trim()) return 'Nhập tên thời khóa biểu.';
  if (!s.startDate && original.startDate) return 'Chọn ngày bắt đầu học kỳ.';
  if (s.applyMode === 'date') {
    return s.startDate && s.endDate && s.startDate <= s.endDate
      ? '' : 'Chọn đủ ngày bắt đầu và kết thúc theo đúng thứ tự.';
  }
  return Number.isInteger(s.startWeek) && Number.isInteger(s.endWeek) &&
    s.startWeek >= 1 && s.startWeek <= s.endWeek && s.endWeek <= 53
    ? '' : 'Khoảng tuần phải tăng dần trong phạm vi 1–53.';
}

// A timetable can stay open across tabs. Keep one draft outside the lazy page.
export function useScheduleDraft(schedules: Schedule[], persist: (s: Schedule) => Promise<boolean>,
  warn: (message: string, type: 'error') => void) {
  const [draft, setDraft] = useState<Draft>();
  const latest = schedules.find(s => s.id === draft?.value.id);
  const next = draft?.value.applyMode === 'week' && draft.value.endDate
    ? { ...draft.value, endDate: '' } : draft?.value;
  const alreadySaved = !!draft && latest !== draft.original && JSON.stringify(latest) === JSON.stringify(next);
  const error = !draft || alreadySaved ? '' : latest !== draft.original && JSON.stringify(latest) !== JSON.stringify(draft.original)
    ? 'Lịch đã thay đổi. Kiểm tra lại trước khi bỏ bản nháp.'
    : validate(draft.value, draft.original);

  function edit(value: Schedule) {
    const original = draft?.original ?? schedules.find(s => s.id === value.id);
    if (!original) return;
    setDraft(JSON.stringify(value) === JSON.stringify(original) ? undefined : { original, value });
  }

  function discard() {
    if (!draft) return true;
    if (!window.confirm('Bỏ thay đổi chưa lưu của “' + draft.value.name + '”? Chọn Hủy để tiếp tục chỉnh sửa.')) return false;
    setDraft(undefined);
    return true;
  }

  async function save() {
    if (!draft || !next) return true;
    if (error) {
      warn(error, 'error');
      return false;
    }
    if (!alreadySaved && JSON.stringify(next) !== JSON.stringify(draft.original) && !await persist(next)) return false;
    setDraft(current => {
      if (current === draft) return undefined;
      return current?.original === draft.original ? { ...current, original: next } : current;
    });
    return true;
  }

  return { value: draft?.value, edit, error, save, discard };
}

export type ScheduleDraft = ReturnType<typeof useScheduleDraft>;
