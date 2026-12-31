import React, { useId, useLayoutEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialogModal: React.FC<ConfirmDialogModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Xác nhận xóa',
  cancelLabel = 'Hủy',
  onConfirm,
  onCancel,
}) => {
  const id = useId();
  const cancel = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement;
    cancel.current?.focus();
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop-overlay" onClick={onCancel} style={{ zIndex: 10060 }}>
      <div className="modal-confirm-dialog" role="alertdialog" aria-modal="true"
        aria-labelledby={id} aria-describedby={id + '-description'}
        onClick={e => e.stopPropagation()}
        onKeyDown={e => {
          e.stopPropagation();
          if (e.nativeEvent.isComposing) return;
          if (e.key === 'Escape') {
            e.preventDefault();
            onCancel();
          } else if (e.key === 'Tab') {
            e.preventDefault();
            (document.activeElement === cancel.current ? confirm : cancel).current?.focus();
          }
        }}>
        <h3 id={id} className="modal-confirm-title">
          <AlertTriangle size={18} color="#f43f5e" />
          <span>{title}</span>
        </h3>
        <p id={id + '-description'} className="modal-confirm-desc">{message}</p>
        <div className="modal-confirm-actions">
          <button
            type="button"
            ref={cancel}
            onClick={onCancel}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              border: '1px solid var(--border-color)',
              background: 'var(--bg-subtle)',
              color: 'var(--text-main)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            ref={confirm}
            onClick={onConfirm}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              border: 'none',
              background: '#ef4444',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
