import React, { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUT_GROUPS: Array<{ title: string; items: Array<{ keys: string; desc: string }> }> = [
  {
    title: 'Điều hướng & Hệ thống',
    items: [
      { keys: 'Alt + 1..5', desc: 'Chuyển nhanh 5 màn hình chính' },
      { keys: 'Alt + 0', desc: 'Quay về Tuần hiện tại (Hôm nay)' },
      { keys: 'Ctrl + K', desc: 'Tìm nhanh & mở lệnh' },
      { keys: 'F1 / ?', desc: 'Mở / Đóng bảng tra cứu phím tắt' },
      { keys: 'F2', desc: 'Bật / Tắt bảng Tùy biến Giao diện LMS' },
      { keys: 'Ctrl + T', desc: 'Chuyển nhanh Chế độ Sáng / Tối' },
      { keys: 'Ctrl + F1', desc: 'Ẩn / Hiện thanh công thức Excel' },
    ],
  },
  {
    title: 'Lưu trữ, Lịch sử & Xuất bản',
    items: [
      { keys: 'Ctrl + S', desc: 'Lưu nhanh toàn bộ dữ liệu' },
      { keys: 'Ctrl + Shift + S', desc: 'Lưu thành tệp sao lưu (.json)' },
      { keys: 'Ctrl + O', desc: 'Nạp khôi phục tệp sao lưu (.json)' },
      { keys: 'Ctrl + P', desc: 'Xem trước & Xuất PDF Vector A4' },
      { keys: 'Ctrl + Z / Ctrl + Y', desc: 'Hoàn tác / Làm lại thao tác' },
      { keys: 'Ctrl + H', desc: 'Mở nhật ký thao tác' },
    ],
  },
  {
    title: 'Ma trận 8 Ô (Weekly Grid)',
    items: [
      { keys: '↑ ↓ ← →', desc: 'Di chuyển giữa các dòng và cột trong ô' },
      { keys: 'Enter', desc: 'Lưu và nhảy xuống dòng tiếp theo' },
      { keys: 'Space', desc: 'Đánh dấu hoàn thành khi ở cột Checkbox' },
      { keys: 'Ctrl + B / I / U', desc: 'Đậm / Nghiêng / Gạch chân ô đang chọn' },
      { keys: 'Ctrl + C / X / V', desc: 'Sao chép / Cắt / Dán công việc' },
      { keys: 'S / O', desc: 'Ngoại lệ tuần TKB / Mở lớp Online' },
      { keys: 'Delete', desc: 'Xóa công việc đang chọn' },
    ],
  },
  {
    title: 'Biểu đồ Gantt & Thời khóa biểu',
    items: [
      { keys: 'W', desc: 'Thu gọn 06:00–23:00 / bung đủ 24h trên Gantt' },
      { keys: 'Tab / Shift + Tab', desc: 'Duyệt tuần tự các khối việc trên Gantt' },
      { keys: 'B', desc: 'Đóng / Mở Khay Chờ công việc trên Gantt' },
      { keys: 'Z / Shift + Z', desc: 'Thu phóng 3 mức (40px / 60px / 88px)' },
      { keys: 'U', desc: 'Gỡ giờ đưa công việc về Khay Chờ' },
      { keys: 'S (tại TKB)', desc: 'Mở nhanh Ngoại lệ tuần cho môn đang chọn' },
    ],
  },
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop-overlay" onClick={onClose} style={{ zIndex: 10050 }}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '92%',
          maxWidth: 740,
          maxHeight: '86vh',
          background: 'var(--bg-modal, var(--bg-card))',
          color: 'var(--text-main)',
          border: '1px solid var(--border-color)',
          borderRadius: 14,
          boxShadow: '0 24px 50px rgba(0, 0, 0, 0.4)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            background: 'var(--bg-header)',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Keyboard size={18} color="var(--accent-color, #38bdf8)" />
            <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800 }}>
              Bảng Tra Cứu Phím Tắt Nhanh (F1 / ?)
            </h3>
          </div>
          <button type="button" className="drawer-close-btn" onClick={onClose} title="Đóng (Esc)">
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            padding: 18,
            overflowY: 'auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 14,
          }}
        >
          {SHORTCUT_GROUPS.map(group => (
            <div
              key={group.title}
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                borderRadius: 10,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-color, #38bdf8)', textTransform: 'uppercase' }}>
                {group.title}
              </div>
              {group.items.map(item => (
                <div
                  key={item.keys}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    fontSize: '0.76rem',
                    paddingBottom: 5,
                    borderBottom: '1px dashed var(--border-table)',
                  }}
                >
                  <span style={{ color: 'var(--text-main)' }}>{item.desc}</span>
                  <kbd
                    style={{
                      padding: '2px 7px',
                      borderRadius: 5,
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      fontFamily: 'var(--font-mono, monospace)',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: 'var(--text-main)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.keys}
                  </kbd>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
