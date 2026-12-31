import React, { useEffect, useState, useMemo, useRef } from 'react';
import { BellOff, Check, Clock, Settings, Sparkles, X } from 'lucide-react';
import { GridTask, NotificationSettings } from '../../types/domain';
import { ReminderNotification, taskDateFilter, isDndActive } from '../../utils/notificationScheduler';
import { timeToMinutes } from '../../utils/ganttLayout';

interface QuickBellPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: GridTask[];
  notificationHistory: ReminderNotification[];
  settings?: NotificationSettings;
  onSetDndDuration: (choice: 'off' | '30m' | '1h' | '2h' | 'today') => void;
  onCompleteTask: (taskId: string) => void;
  onSnooze: (alert: ReminderNotification, minutes: number) => void;
  onTestNotification: (target?: 'in_app' | 'overlay') => void;
  onOpenSettings: () => void;
}

export const QuickBellPopover: React.FC<QuickBellPopoverProps> = ({
  isOpen,
  onClose,
  tasks,
  notificationHistory,
  settings,
  onSetDndDuration,
  onCompleteTask,
  onSnooze,
  onTestNotification,
  onOpenSettings,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (ref.current?.contains(target) || target.closest('.header-bell-wrap')) return;
      onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const [clock, setClock] = useState(Date.now);
  useEffect(() => {
    if (!isOpen) return;
    const refresh = () => setClock(Date.now());
    refresh();
    window.addEventListener('focus', refresh);
    const timer = setInterval(refresh, 30_000);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [isOpen]);

  const upcomingToday = useMemo(() => {
    if (!isOpen) return [];
    const now = new Date(clock);
    const isToday = taskDateFilter(now);
    const nowMins = now.getHours() * 60 + now.getMinutes();

    return tasks
      .filter(t => {
        if (!t.title?.trim() || t.isCompleted || t.isSuspendedInstance || t.customLeadMinutes === 0 || !t.startTime) return false;
        if (!isToday(t)) return false;
        return timeToMinutes(t.startTime) >= nowMins;
      })
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
      .slice(0, 4);
  }, [tasks, isOpen, clock]);

  if (!isOpen) return null;

  const dndOn = isDndActive(settings);
  const dndUntilLabel =
    settings?.dndUntilMs && settings.dndUntilMs > Date.now()
      ? `đến ${new Date(settings.dndUntilMs).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
      : settings?.dndEnabled
      ? 'đang bật'
      : '';

  return (
    <div ref={ref} className="quick-bell-popover" role="dialog" aria-label="Hộp chuông nhanh">
      <div className="quick-bell-header">
        <div className="quick-bell-title">
          <Clock size={14} />
          <span>Nhắc lịch hôm nay</span>
        </div>
        <button type="button" className="notif-btn" style={{ height: 24, padding: '0 6px' }} onClick={onClose} aria-label="Đóng">
          <X size={13} />
        </button>
      </div>

      <div className="quick-bell-dnd-bar">
        <div className="quick-bell-dnd-label">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <BellOff size={12} />
            Tạm dừng làm phiền
          </span>
          {dndOn && <span style={{ color: '#f59e0b' }}>{dndUntilLabel}</span>}
        </div>
        <div className="quick-bell-dnd-pills">
          <button type="button" className="qb-chip" onClick={() => onSetDndDuration('30m')}>30 phút</button>
          <button type="button" className="qb-chip" onClick={() => onSetDndDuration('1h')}>1 giờ</button>
          <button type="button" className="qb-chip" onClick={() => onSetDndDuration('2h')}>2 giờ</button>
          <button type="button" className="qb-chip" onClick={() => onSetDndDuration('today')}>Hết hôm nay</button>
          {dndOn && (
            <button type="button" className="qb-chip active" onClick={() => onSetDndDuration('off')}>
              Bật lại
            </button>
          )}
        </div>
      </div>

      <div className="quick-bell-body">
        <div>
          <div className="qb-section-title">Sắp tới hôm nay ({upcomingToday.length})</div>
          {upcomingToday.length === 0 ? (
            <div className="qb-empty">Không còn lịch hẹn có giờ nào sắp tới hôm nay.</div>
          ) : (
            <div className="qb-list">
              {upcomingToday.map(task => (
                <div key={task.id} className="qb-item">
                  <div className="qb-item-top">
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.title}</span>
                    <span className="qb-item-time">{task.startTime}</span>
                  </div>
                  {task.subjectRoom && <div className="qb-item-sub">Phòng: {task.subjectRoom}</div>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="qb-section-title">Vừa nhắc gần đây ({Math.min(notificationHistory.length, 4)})</div>
          {notificationHistory.length === 0 ? (
            <div className="qb-empty">Chưa có nhắc nhở nào trong phiên này.</div>
          ) : (
            <div className="qb-list">
              {notificationHistory.slice(0, 4).map(item => (
                <div key={item.id} className="qb-item">
                  <div className="qb-item-top">
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</span>
                  </div>
                  <div className="qb-item-sub">{item.body}</div>
                  <div className="qb-item-actions">
                    {item.taskId && (
                      <button
                        type="button"
                        className="qb-chip"
                        onClick={() => onCompleteTask(item.taskId!)}
                      >
                        <Check size={10} /> Xong
                      </button>
                    )}
                    <button
                      type="button"
                      className="qb-chip"
                      onClick={() => onSnooze(item, settings?.snoozeDefaultMinutes || 5)}
                    >
                      Nhắc lại {settings?.snoozeDefaultMinutes || 5}p
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="quick-bell-footer" style={{ flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 5 }}>
          <button type="button" className="notif-btn" onClick={() => onTestNotification('in_app')}>
            <Sparkles size={12} />
            <span>Xem thử</span>
          </button>
          <button type="button" className="notif-btn" onClick={() => onTestNotification('overlay')} title="Hiện thử thẻ nổi ngoài màn hình">
            <span>Thử ngoài</span>
          </button>
        </div>
        <button
          type="button"
          className="notif-btn primary"
          onClick={() => {
            onClose();
            onOpenSettings();
          }}
        >
          <Settings size={12} />
          <span>Tùy chỉnh thẻ...</span>
        </button>
      </div>
    </div>
  );
};
