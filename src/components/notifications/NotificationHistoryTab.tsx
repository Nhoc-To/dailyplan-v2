import React from 'react';
import { Check, ExternalLink, Trash2 } from 'lucide-react';
import { ReminderNotification } from '../../utils/notificationScheduler';
import { openExternalUrl } from '../../utils/urlUtils';

interface NotificationHistoryTabProps {
  history: ReminderNotification[];
  snoozeDefaultMinutes: number;
  onCompleteTask: (taskId: string) => void;
  onSnooze: (alert: ReminderNotification, minutes: number) => void;
  onClearHistory: () => void;
}

export const NotificationHistoryTab: React.FC<NotificationHistoryTabProps> = ({
  history, snoozeDefaultMinutes, onCompleteTask, onSnooze, onClearHistory,
}) => (
  <div className="notif-section">
    <div className="notif-section-title">
      <span>Nhắc nhở gần đây trong phiên ({history.length}/20)</span>
      {history.length > 0 && (
        <button type="button" className="qb-chip" onClick={onClearHistory}><Trash2 size={11} /> Xóa lịch sử</button>
      )}
    </div>
    {history.length === 0 ? (
      <div className="qb-empty">Chưa có lịch sử nhắc nào trong phiên này.</div>
    ) : (
      <div className="qb-list">
        {history.map(item => (
          <div key={item.id} className="qb-item">
            <div className="qb-item-top">
              <span>{item.title}</span>
              <span className="qb-item-time">{new Date(item.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="qb-item-sub">{item.body}</div>
            <div className="qb-item-actions">
              {item.taskId && (
                <button type="button" className="qb-chip" onClick={() => onCompleteTask(item.taskId!)}><Check size={10} /> Đã xong</button>
              )}
              <button type="button" className="qb-chip" onClick={() => onSnooze(item, snoozeDefaultMinutes)}>Nhắc lại {snoozeDefaultMinutes}p</button>
              {item.onlineUrl && (
                <button type="button" className="qb-chip" onClick={() => openExternalUrl(item.onlineUrl!)}><ExternalLink size={10} /> Vào lớp</button>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
