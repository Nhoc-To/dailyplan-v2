import React, { useEffect, useState } from 'react';
import { Bell, BookOpen, Check, ChevronDown, Clock, ExternalLink, Moon, X } from 'lucide-react';
import { NotificationSettings } from '../../types/domain';
import { normalizeNotificationSettings, ReminderNotification } from '../../utils/notificationScheduler';
import { openExternalUrl } from '../../utils/urlUtils';

interface FloatingReminderStackProps {
  reminders: ReminderNotification[];
  onDismiss: (id: string) => void;
  onPostponeCurfew: () => void;
  onCompleteTask?: (taskId: string) => void;
  onSnooze?: (alert: ReminderNotification, minutes: number) => void;
  notificationSettings?: NotificationSettings;
  displayStyle?: 'full' | 'compact';
  isLmsMode?: boolean;
  onInspectElement?: (target: string, rect?: { top: number; left: number; width: number; height: number }) => void;
}

export const FloatingReminderStack: React.FC<FloatingReminderStackProps> = ({
  reminders,
  onDismiss,
  onPostponeCurfew,
  onCompleteTask,
  onSnooze,
  notificationSettings,
  displayStyle,
  isLmsMode = false,
  onInspectElement,
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [hoveredIds, setHoveredIds] = useState<Record<string, boolean>>({});

  const cfg = normalizeNotificationSettings(notificationSettings);
  const card = cfg.cardAppearance;
  const maxVisible = card.maxVisibleCards || 2;
  const visible = reminders.slice(0, maxVisible);
  const isCompact = (displayStyle || cfg.displayStyle) === 'compact';

  // Auto-dismiss timers respecting hover pause
  useEffect(() => {
    if (!cfg.autoDismissSeconds || cfg.autoDismissSeconds <= 0) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (const item of visible) {
      if (hoveredIds[item.id]) continue;
      timers.push(
        setTimeout(() => {
          onDismiss(item.id);
        }, cfg.autoDismissSeconds * 1000)
      );
    }
    return () => {
      timers.forEach(t => clearTimeout(t));
    };
  }, [visible.map(v => v.id).join('|'), cfg.autoDismissSeconds, hoveredIds, onDismiss]);

  if (visible.length === 0) return null;

  const accentForTier = (tier: ReminderNotification['tier']): string => {
    if (tier === 'class_alert') return card.accentColors.classAlert;
    if (tier === 'deadline_reminder') return card.accentColors.deadlineReminder;
    if (tier === 'curfew' || tier === 'curfew_pre') return card.accentColors.curfew;
    return card.accentColors.taskReminder;
  };

  return (
    <div
      className={`reminder-stack-container pos-${cfg.position} ${isCompact ? 'is-compact' : ''}`}
      style={{ ['--notif-card-offset' as any]: `${card.edgeOffsetPx}px` }}
      aria-live="polite"
    >
      {visible.map(item => {
        const tierClass =
          item.tier === 'class_alert'
            ? 'tier-class'
            : item.tier === 'curfew' || item.tier === 'curfew_pre'
            ? 'tier-curfew'
            : item.tier === 'deadline_reminder'
            ? 'tier-deadline'
            : 'tier-task';

        const accent = accentForTier(item.tier);
        const iconNode =
          item.tier === 'class_alert' ? (
            <BookOpen size={isCompact ? 13 : 16} />
          ) : item.tier === 'curfew' || item.tier === 'curfew_pre' ? (
            <Moon size={isCompact ? 13 : 16} />
          ) : item.tier === 'deadline_reminder' ? (
            <Clock size={isCompact ? 13 : 16} />
          ) : (
            <Bell size={isCompact ? 13 : 16} />
          );

        const customStyle: React.CSSProperties = {
          ['--notif-card-width' as any]: `${card.widthPx}px`,
          ['--notif-card-font-size' as any]: `${card.fontSizePx}px`,
          ['--notif-card-radius' as any]: `${card.borderRadiusPx}px`,
          ['--notif-card-blur' as any]: `${card.backdropBlurPx}px`,
          borderLeftColor: accent,
          opacity: `var(--lms-notificationCard-opacity, ${card.opacityPercent / 100})`,
          ...(card.colorMode === 'custom'
            ? {
                ...(card.bgColor ? { background: `var(--lms-notificationCard-bg, ${card.bgColor})` } : {}),
                ...(card.textColor ? { color: `var(--lms-notificationCard-color, ${card.textColor})` } : {}),
                ...(card.borderColor ? { borderColor: `var(--lms-notificationCard-border-color, ${card.borderColor})` } : {}),
              }
            : {}),
        };

        return (
          <div
            key={item.id}
            className={`reminder-floating-card has-custom-appearance ${tierClass} ${isCompact ? 'is-compact' : ''} ${isLmsMode ? 'lms-inspectable' : ''}`}
            data-inspect-label="Thẻ thông báo"
            style={customStyle}
            onMouseEnter={() => setHoveredIds(prev => ({ ...prev, [item.id]: true }))}
            onMouseLeave={() => setHoveredIds(prev => ({ ...prev, [item.id]: false }))}
            onClickCapture={e => {
              if (isLmsMode) {
                e.preventDefault();
                e.stopPropagation();
                onInspectElement?.('notificationCard', e.currentTarget.getBoundingClientRect());
              }
            }}
          >
            <div className="reminder-card-icon" style={{ color: accent }}>
              {iconNode}
            </div>

            <div className="reminder-card-body">
              <div className="reminder-card-title">{item.title}</div>
              {!isCompact && <div className="reminder-card-desc">{item.body}</div>}

              {!isCompact && (
                <div className="reminder-card-actions">
                  {item.tier === 'class_alert' && item.onlineUrl && (
                    <button
                      type="button"
                      className="reminder-action-btn primary"
                      onClick={() => openExternalUrl(item.onlineUrl!)}
                    >
                      <ExternalLink size={12} />
                      <span>Vào lớp</span>
                    </button>
                  )}

                  {(item.tier === 'task_reminder' || item.tier === 'deadline_reminder') &&
                    item.taskId &&
                    onCompleteTask && (
                      <button
                        type="button"
                        className="reminder-action-btn primary"
                        onClick={() => {
                          onCompleteTask(item.taskId!);
                          onDismiss(item.id);
                        }}
                      >
                        <Check size={12} />
                        <span>Đã xong</span>
                      </button>
                    )}

                  {(item.tier === 'curfew' || item.tier === 'curfew_pre') && (
                    <button
                      type="button"
                      className="reminder-action-btn curfew-btn"
                      onClick={onPostponeCurfew}
                    >
                      <span>Dời sang 08:00 mai</span>
                    </button>
                  )}

                  {cfg.snoozeEnabled && onSnooze && (
                    <div className="reminder-split-snooze">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onSnooze(item, cfg.snoozeDefaultMinutes);
                        }}
                      >
                        <span>Nhắc lại {cfg.snoozeDefaultMinutes}p</span>
                      </button>
                      <button
                        type="button"
                        className="reminder-split-caret"
                        aria-label="Chọn thời gian nhắc lại"
                        onClick={e => {
                          e.stopPropagation();
                          setOpenMenuId(prev => (prev === item.id ? null : item.id));
                        }}
                      >
                        <ChevronDown size={11} />
                      </button>
                      {openMenuId === item.id && (
                        <div className="reminder-snooze-menu">
                          {[5, 10, 15, 30].map(m => (
                            <button
                              key={m}
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                setOpenMenuId(null);
                                onSnooze(item, m);
                              }}
                            >
                              Nhắc lại {m} phút
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="reminder-close-btn"
              onClick={() => onDismiss(item.id)}
              aria-label="Đóng nhắc nhở"
              title="Đóng nhắc nhở"
            >
              <X size={isCompact ? 12 : 14} />
            </button>

            {card.showCountdownBar && cfg.autoDismissSeconds > 0 && (
              <div className="reminder-countdown-track">
                <div
                  className="reminder-countdown-fill"
                  style={{
                    background: accent,
                    animationDuration: `${cfg.autoDismissSeconds}s`,
                  }}
                />
              </div>
            )}
          </div>
        );
      })}

      {reminders.length > maxVisible && (
        <div className="reminder-overflow-pill">
          +{reminders.length - maxVisible} nhắc nhở khác
        </div>
      )}
    </div>
  );
};
