export function WeekStartField({ value, onChange, exact = false, max, required = true }: {
  value: string; onChange: (value: string) => void; exact?: boolean; max?: string; required?: boolean;
}) {
  return <div className="week-start-field">
    <label>Ngày bắt đầu học kỳ
      <input className="field-date-input" type="date" value={value} required={required}
        min="1000-01-01" max={max || '9999-12-31'} onChange={e => onChange(e.target.value)} />
    </label>
    {(value || required) && <div aria-live="polite">
      Tuần chứa {value ? 'ngày ' + value.split('-').reverse().join('/') : 'ngày đã chọn'} là tuần 1 (thứ Hai – Chủ nhật).
      {exact && ' Chỉ xếp buổi học trong khoảng ngày đã chọn.'}
    </div>}
  </div>;
}
