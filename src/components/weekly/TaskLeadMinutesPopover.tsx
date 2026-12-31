import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BellOff, BellRing, X } from 'lucide-react';

interface TaskLeadMinutesPopoverProps {
  isOpen: boolean;
  anchorEl: HTMLElement | null;
  value?: number;
  taskTitle?: string;
  onSelect: (minutes: number | undefined) => void;
  onClose: () => void;
}

const POPOVER_WIDTH = 228;
const POPOVER_EST_HEIGHT = 182;
const MINUTE_PRESETS: { label: string; value: number }[] = [
  { label: '5p', value: 5 },
  { label: '15p', value: 15 },
  { label: '30p', value: 30 },
  { label: '60p', value: 60 },
];

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

export const TaskLeadMinutesPopover: React.FC<TaskLeadMinutesPopoverProps> = ({
  isOpen,
  anchorEl,
  value,
  taskTitle,
  onSelect,
  onClose,
}) => {
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [customDraft, setCustomDraft] = useState<string>(typeof value === 'number' && value > 0 ? String(value) : '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCustomDraft(typeof value === 'number' && value > 0 ? String(value) : '');
  }, [isOpen, value]);

  useEffect(() => {
    if (!isOpen || !anchorEl || typeof window === 'undefined') return;
    const rect = anchorEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = rect.right - POPOVER_WIDTH;
    left = clamp(left, 8, Math.max(8, vw - POPOVER_WIDTH - 8));
    let top = rect.bottom + 6;
    if (top + POPOVER_EST_HEIGHT > vh - 8) {
      top = Math.max(8, rect.top - POPOVER_EST_HEIGHT - 6);
    }
    setPos({ top, left });
  }, [isOpen, anchorEl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest('[data-task-lead-popover="true"]')) return;
      if (anchorEl && anchorEl.contains(target)) return;
      onClose();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, anchorEl, onClose]);

  if (!isOpen || !anchorEl || typeof document === 'undefined') return null;

  const commitCustom = () => {
    const trimmed = customDraft.trim();
    if (!trimmed) {
      onSelect(undefined);
      onClose();
      return;
    }
    const parsed = Math.round(Number(trimmed));
    if (!Number.isFinite(parsed)) return;
    onSelect(clamp(parsed, 1, 180));
    onClose();
  };

  return createPortal(
    <div
      className="task-lead-popover"
      data-task-lead-popover="true"
      role="dialog"
      aria-label="Chọn thời gian nhắc riêng"
      style={{ top: pos.top, left: pos.left, width: POPOVER_WIDTH }}
      onClick={e => e.stopPropagation()}
      onMouseDown={e => e.stopPropagation()}
    >
      <div className="task-lead-popover-head">
        <span className="task-lead-popover-title" title={taskTitle || undefined}>
          <BellRing size={12} />
          <span>Nhắc riêng việc này</span>
        </span>
        <button type="button" className="task-lead-close-btn" onClick={onClose} title="Đóng (Esc)" aria-label="Đóng">
          <X size={12} />
        </button>
      </div>

      <div className="task-lead-mode-row">
        <button
          type="button"
          className={`task-lead-chip ${value === undefined ? 'active' : ''}`}
          onClick={() => { onSelect(undefined); onClose(); }}
        >
          Mặc định
        </button>
        <button
          type="button"
          className={`task-lead-chip is-mute ${value === 0 ? 'active' : ''}`}
          onClick={() => { onSelect(0); onClose(); }}
        >
          <BellOff size={11} />
          <span>Không báo</span>
        </button>
      </div>

      <div className="task-lead-preset-row">
        {MINUTE_PRESETS.map(opt => (
          <button
            key={opt.label}
            type="button"
            className={`task-lead-chip ${value === opt.value ? 'active' : ''}`}
            onClick={() => { onSelect(opt.value); onClose(); }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="task-lead-custom-row">
        <input
          ref={inputRef}
          type="number"
          min={1}
          max={180}
          className="task-lead-custom-input"
          placeholder="Tùy chỉnh..."
          value={customDraft}
          onChange={e => setCustomDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commitCustom();
            } else if (e.key === 'Escape') {
              e.stopPropagation();
              onClose();
            }
          }}
        />
        <span className="task-lead-unit">phút</span>
        <button type="button" className="task-lead-save-btn" onClick={commitCustom}>
          Lưu
        </button>
      </div>
    </div>,
    document.body
  );
};
