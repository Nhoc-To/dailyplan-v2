import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GripHorizontal, X } from 'lucide-react';
import { ColorWheelPicker } from './ColorWheelPicker';

interface ColorWheelPopoverProps {
  isOpen: boolean;
  anchorEl: HTMLElement | null;
  label: string;
  value: string;
  onChange: (hex: string) => void;
  onClose: () => void;
}

const POPOVER_WIDTH = 286;
const POPOVER_EST_HEIGHT = 620;
const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

export const ColorWheelPopover: React.FC<ColorWheelPopoverProps> = ({
  isOpen,
  anchorEl,
  label,
  value,
  onChange,
  onClose,
}) => {
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 64, left: 64 });
  const dragStateRef = useRef<{ startX: number; startY: number; origLeft: number; origTop: number } | null>(null);

  useEffect(() => {
    if (!isOpen || !anchorEl || typeof window === 'undefined') return;
    const rect = anchorEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = rect.right + 8;
    if (left + POPOVER_WIDTH > vw - 12) left = rect.left - POPOVER_WIDTH - 8;
    left = clamp(left, 8, Math.max(8, vw - POPOVER_WIDTH - 8));
    const maxTop = Math.max(8, vh - Math.min(POPOVER_EST_HEIGHT, vh - 16) - 8);
    setPos({ top: clamp(rect.top - 24, 8, maxTop), left });
  }, [isOpen, anchorEl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest('[data-cwp-portal="true"]')) return;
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

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="cwp-floating-portal"
      data-cwp-portal="true"
      style={{ top: pos.top, left: pos.left, width: POPOVER_WIDTH }}
      onClick={e => e.stopPropagation()}
      onMouseDown={e => e.stopPropagation()}
    >
      <div
        className="cwp-popover-drag-bar"
        title="Kéo để di chuyển bảng màu"
        onPointerDown={e => {
          if ((e.target as HTMLElement).closest('button')) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          dragStateRef.current = { startX: e.clientX, startY: e.clientY, origLeft: pos.left, origTop: pos.top };
        }}
        onPointerMove={e => {
          const drag = dragStateRef.current;
          if (!drag) return;
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          setPos({
            left: clamp(drag.origLeft + (e.clientX - drag.startX), 8, Math.max(8, vw - POPOVER_WIDTH - 8)),
            top: clamp(drag.origTop + (e.clientY - drag.startY), 8, Math.max(8, vh - 48)),
          });
        }}
        onPointerUp={() => { dragStateRef.current = null; }}
        onPointerCancel={() => { dragStateRef.current = null; }}
      >
        <span className="cwp-popover-drag-title">
          <GripHorizontal size={13} />
          <span>{label}</span>
        </span>
        <button type="button" className="control-reset-mini-btn" onClick={onClose} title="Đóng bảng màu">
          <X size={11} />
        </button>
      </div>
      <ColorWheelPicker label={label} value={value} onChange={onChange} onClose={onClose} />
    </div>,
    document.body
  );
};
