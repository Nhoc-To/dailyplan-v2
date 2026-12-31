import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="toast-floating-container">
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onDismiss: (id: string) => void }> = ({
  toast,
  onDismiss,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 3200);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div role={toast.type === 'error' ? 'alert' : 'status'} className={`toast-card toast-${toast.type}`}>
      {toast.type === 'success' && <CheckCircle2 size={16} className="toast-icon icon-success" />}
      {toast.type === 'error' && <AlertCircle size={16} className="toast-icon icon-error" />}
      {toast.type === 'info' && <Info size={16} className="toast-icon icon-info" />}
      <span className="toast-text">{toast.text}</span>
      <button
        type="button"
        className="toast-close-btn"
        onClick={() => onDismiss(toast.id)}
        aria-label="Đóng thông báo"
      >
        <X size={14} />
      </button>
    </div>
  );
};
