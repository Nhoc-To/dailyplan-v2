import { useEffect, useRef, useState } from 'react';
import type { ClassRange } from '../../utils/exportRows';

export function ExportRangeDialog({ year, choose }: { year: number; choose: (range?: ClassRange) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [start, setStart] = useState(year + '-01-01');
  const [end, setEnd] = useState(year + '-12-31');
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return <dialog ref={dialog} aria-labelledby="range-title" onCancel={() => choose()}
    style={{ background: 'var(--bg-card)', color: 'var(--text-main)', padding: 20, borderRadius: 10, maxWidth: 430 }}>
    <form onSubmit={e => { e.preventDefault(); choose({ start, end }); }}>
      <h3 id="range-title">Khoảng xuất cho lịch học lặp</h3>
      <p>Khoảng này chỉ áp dụng cho lịch chưa có ngày bắt đầu. Tệp vẫn gồm toàn bộ việc cá nhân và các học kỳ đã có mốc riêng.</p>
      <label>Từ <input required type="date" value={start} onChange={e => setStart(e.target.value)} /></label>
      <label> đến <input required type="date" min={start} value={end} onChange={e => setEnd(e.target.value)} /></label>
      <footer style={{ marginTop: 16, display: 'flex', gap: 10 }}>
        <button type="button" onClick={() => choose()}>Hủy</button>
        <button type="submit">Xuất tệp</button>
      </footer>
    </form>
  </dialog>;
}
