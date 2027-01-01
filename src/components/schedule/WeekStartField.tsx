import { formatWeekRange, getISOWeek, getISOWeeksInYear, getMondayOfDate } from '../../utils/dateUtils';

export function WeekStartField({ value, onChange, exact = false, max, required = true, showExamples }: {
  showExamples?: boolean;
  value: string; onChange: (value: string) => void; exact?: boolean; max?: string; required?: boolean;
}) {
  const monday = value && getMondayOfDate(value);
  const day = (n: number) => new Date(Number(monday) + n * 86400000);
  const preview = (n: number) => {
    const first = day((n - 1) * 7);
    const { weekNumber, year } = getISOWeek(first);
    return <span style={{ display: 'block' }}>Tuần {n} · {formatWeekRange(first, day(n * 7 - 1))} · ISO {weekNumber}/{getISOWeeksInYear(year)}</span>;
  };
  return <div className="week-start-field">
    <label>Ngày bắt đầu học kỳ
      <input className="field-date-input" type="date" value={value} required={required}
        min="1000-01-01" max={max || '9999-12-31'} onChange={e => onChange(e.target.value)} />
    </label>
    <div aria-live="polite">
      {showExamples && monday && <strong>{preview(1)}{preview(2)}</strong>}
      <div>Tuần chứa {value ? 'ngày ' + value.split('-').reverse().join('/') : 'ngày đã chọn'} là tuần 1 (thứ Hai – Chủ nhật).
        {exact && ' Chỉ xếp buổi học trong khoảng ngày đã chọn.'}</div>
    </div>
  </div>;
}
