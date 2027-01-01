import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { GridTask, NotificationSettings, OverlayThemePalette } from '../types/domain';
import { formatDateToISO } from '../utils/dateUtils';
import { openExternalUrl } from '../utils/urlUtils';
import {
  evaluateUpcomingAlerts,
  taskDateFilter,
  canRepeatAlert,
  computePostponedTaskPatch,
  normalizeNotificationSettings,
  isDndActive,
  ReminderNotification,
} from '../utils/notificationScheduler';
import { playNotificationSound } from '../utils/notificationSound';
import { timeToMinutes } from '../utils/ganttLayout';

interface UseDesktopNotificationsProps {
  today?: string;
  tasks: GridTask[];
  onSaveTask: (task: GridTask) => void;
  onSaveBatchTasks: (tasks: GridTask[]) => Promise<boolean>;
  onShowToast?: (message: string) => void;
  onOpenSettings?: () => void;
  onUpdateNotificationSettings?: (next: NotificationSettings) => void;
  notificationSettings?: NotificationSettings;
  overlayPalette?: OverlayThemePalette;
}

export function useDesktopNotifications({
  today,
  tasks,
  onSaveTask,
  onSaveBatchTasks,
  onShowToast,
  onOpenSettings,
  onUpdateNotificationSettings,
  notificationSettings,
  overlayPalette,
}: UseDesktopNotificationsProps) {
  const notifiedTaskIdsRef = useRef<Set<string>>(new Set());
  const localSnoozeTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const [reminders, setReminders] = useState<ReminderNotification[]>([]);
  const [notificationHistory, setNotificationHistory] = useState<ReminderNotification[]>([]);
  const [showCurfewBanner, setShowCurfewBanner] = useState(false);
  const [curfewLateCount, setCurfewLateCount] = useState(0);
  const [dismissedCurfewToday, setDismissedCurfewToday] = useState(false);

  const cfg = useMemo(() => normalizeNotificationSettings(notificationSettings), [notificationSettings]);
  const latest = useRef({ tasks, cfg });
  useEffect(() => { latest.current = { tasks, cfg }; }, [tasks, cfg]);
  const allowInApp = cfg.channelInApp;
  const allowOs = cfg.channelOs;
  const dndActive = isDndActive(cfg);

  useEffect(() => {
    for (const key of notifiedTaskIdsRef.current) {
      if (!key.startsWith(formatDateToISO(new Date()) + ':')) notifiedTaskIdsRef.current.delete(key);
    }
    setDismissedCurfewToday(false);
    setShowCurfewBanner(false);
    setReminders(prev => prev.length ? [] : prev);
  }, [today]);

  const playAlertAudio = useCallback(
    async (mode = cfg.soundMode, volume = cfg.soundVolume, customFile = cfg.customSoundFile) => {
      if (mode === 'silent' || mode === 'os_default' || volume <= 0) return;
      let dataUrl: string | null = null;
      if (mode === 'custom_file' && customFile && window.api?.getCustomSoundDataUrl) {
        dataUrl = await window.api.getCustomSoundDataUrl(customFile).catch(() => null);
      }
      playNotificationSound(mode, volume, dataUrl);
    },
    [cfg.soundMode, cfg.soundVolume, cfg.customSoundFile]
  );

  const recordHistory = useCallback((alert: ReminderNotification) => {
    setNotificationHistory(prev => {
      const deduped = prev.filter(item => item.id !== alert.id);
      return [alert, ...deduped].slice(0, 20);
    });
  }, []);

  const clearNotificationHistory = useCallback(() => {
    setNotificationHistory([]);
  }, []);

  const pushReminder = useCallback(
    (alert: ReminderNotification, shouldPlaySound = false) => {
      recordHistory(alert);
      if (allowInApp) {
        setReminders(prev => {
          if (prev.some(r => r.id === alert.id)) return prev;
          return [alert, ...prev].slice(0, 6);
        });
      }
      if (shouldPlaySound) {
        playAlertAudio();
      }
    },
    [allowInApp, recordHistory, playAlertAudio]
  );

  const dismissReminder = useCallback((id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
    window.api?.dismissNotificationAlert?.(id).catch(() => {});
    if (id.endsWith(':curfew') || id.endsWith(':curfew-due')) {
      setShowCurfewBanner(false);
      setDismissedCurfewToday(true);
    }
  }, []);

  const snoozeReminder = useCallback(
    (alert: ReminderNotification, minutes?: number) => {
      const safeMins = [5, 10, 15, 30].includes(Number(minutes)) ? Number(minutes) : cfg.snoozeDefaultMinutes;
      dismissReminder(alert.id);
      onShowToast?.(`Đã hẹn nhắc lại sau ${safeMins} phút`);

      if (window.api?.scheduleNotificationSnooze) {
        window.api.scheduleNotificationSnooze({ alert, minutes: safeMins }).catch(() => {});
        return;
      }

      // Web fallback snooze timer
      const key = alert.taskId || alert.id;
      const old = localSnoozeTimersRef.current.get(key);
      if (old) clearTimeout(old);
      const timer = setTimeout(() => {
        localSnoozeTimersRef.current.delete(key);
        if (!canRepeatAlert(alert, latest.current.tasks, new Date(), latest.current.cfg)) return;
        pushReminder(
          {
            ...alert,
            id: `${alert.id}:snooze-${Date.now()}`,
            isSnoozed: true,
            createdAt: Date.now(),
          },
          true
        );
      }, safeMins * 60 * 1000);
      localSnoozeTimersRef.current.set(key, timer);
    },
    [cfg.snoozeDefaultMinutes, dismissReminder, onShowToast, pushReminder]
  );

  const setDndForDuration = useCallback(
    (choice: 'off' | '30m' | '1h' | '2h' | 'today') => {
      if (!onUpdateNotificationSettings) return;
      if (choice === 'off') {
        onUpdateNotificationSettings({ ...cfg, dndEnabled: false, dndUntilMs: undefined });
        onShowToast?.('Đã bật lại nhắc lịch');
        return;
      }
      let untilMs: number;
      const now = new Date();
      if (choice === '30m') untilMs = now.getTime() + 30 * 60 * 1000;
      else if (choice === '1h') untilMs = now.getTime() + 60 * 60 * 1000;
      else if (choice === '2h') untilMs = now.getTime() + 2 * 60 * 60 * 1000;
      else {
        const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
        untilMs = endOfDay.getTime();
      }
      onUpdateNotificationSettings({ ...cfg, dndEnabled: false, dndUntilMs: untilMs });
      const labels: Record<string, string> = {
        '30m': '30 phút',
        '1h': '1 giờ',
        '2h': '2 giờ',
        today: 'hết hôm nay',
      };
      onShowToast?.(`Đã tạm dừng làm phiền trong ${labels[choice]}`);
    },
    [cfg, onUpdateNotificationSettings, onShowToast]
  );

  // Sync overlay window whenever reminders or theme palette change
  useEffect(() => {
    if (typeof window === 'undefined' || !window.api?.syncNotificationOverlay || !overlayPalette) return;
    window.api.syncNotificationOverlay({ reminders, palette: overlayPalette }).catch(() => {});
  }, [reminders, overlayPalette]);

  // Clear local timers on unmount
  useEffect(() => {
    return () => {
      for (const t of localSnoozeTimersRef.current.values()) {
        clearTimeout(t);
      }
      localSnoozeTimersRef.current.clear();
    };
  }, []);

  // Request Web Notification Permission only when outside Electron native daemon
  useEffect(() => {
    if (allowOs && typeof window !== 'undefined' && !window.api?.showNativeNotification && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
    }
  }, [allowOs]);

  // Clear in-app cards immediately when user turns off in-app cards
  useEffect(() => {
    if (!allowInApp) {
      setReminders(prev => prev.length ? [] : prev);
      setShowCurfewBanner(false);
    }
  }, [allowInApp]);

  // Auto-dismiss active reminders when linked task is completed, deleted, suspended, or rescheduled
  useEffect(() => {
    setReminders(prev => {
      if (prev.length === 0) return prev;
      const next = prev.filter(r => {
        if (!r.taskId) return true;
        const task = tasks.find(t => t.id === r.taskId);
        if (!task || task.isCompleted || task.isSuspendedInstance || task.customLeadMinutes === 0) {
          window.api?.dismissNotificationAlert?.(r.id).catch(() => {});
          return false;
        }
        if (r.startTime && task.startTime !== r.startTime && r.tier !== 'deadline_reminder') return false;
        if (r.endTime && task.endTime !== r.endTime && r.tier === 'deadline_reminder') return false;
        return true;
      });
      return next.length === prev.length ? prev : next;
    });
  }, [tasks]);

  // Subscribe to Electron Main background daemon alerts
  useEffect(() => {
    if (typeof window === 'undefined' || !window.api?.onNotificationAlert) return;
    const unbind = window.api.onNotificationAlert((alert: ReminderNotification) => {
      if (!alert || !alert.id) return;
      notifiedTaskIdsRef.current.add(alert.id);
      pushReminder(alert, alert.soundOwner === 'renderer');
      if (alert.tier === 'curfew' && allowInApp) {
        setCurfewLateCount(alert.lateCount ?? 0);
        setShowCurfewBanner(true);
      }
    });
    return () => {
      unbind?.();
    };
  }, [pushReminder, allowInApp]);

  // Postpone late tasks to tomorrow 08:00+ (handles Sunday & year boundary safely)
  const handlePostponeCurfewTasks = useCallback(async () => {
    const now = new Date();
    const isToday = taskDateFilter(now);
    const curfewMins = (() => {
      const m = timeToMinutes(cfg.curfewTime || '22:30');
      return m >= 0 ? m : 22 * 60 + 30;
    })();

    const lateTasks = tasks.filter(t => {
      if (!t.title || !t.title.trim() || t.isCompleted || t.isFromSchedule || t.customLeadMinutes === 0) return false;
      if (t.isSuspendedInstance || !isToday(t)) return false;
      const endMins = t.endTime
        ? timeToMinutes(t.endTime)
        : t.startTime
        ? timeToMinutes(t.startTime) + 60
        : -1;
      return endMins > curfewMins;
    });

    if (lateTasks.length === 0) return;

    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const isTomorrow = taskDateFilter(tomorrow);
    const occupiedTomorrow = new Set<number>(
      tasks
        .filter(isTomorrow)
        .map(t => t.rowIndex)
        .filter((r): r is number => typeof r === 'number' && r >= 0)
    );

    const patches = lateTasks.map((task, idx) =>
      computePostponedTaskPatch(task, now, idx, occupiedTomorrow)
    );

    if (!await onSaveBatchTasks(patches)) return;

    setShowCurfewBanner(false);
    setDismissedCurfewToday(true);
    setReminders(prev => prev.filter(r => r.tier !== 'curfew' && r.tier !== 'curfew_pre'));
    onShowToast?.(`Đã dời ${patches.length} công việc muộn sang 08:00 sáng mai`);
  }, [tasks, cfg.curfewTime, onSaveBatchTasks, onShowToast]);

  // Listen to actions triggered from the Always-on-Top desktop overlay window or Tray
  useEffect(() => {
    if (typeof window === 'undefined' || !window.api?.onNotificationAction) return;
    const unbind = window.api.onNotificationAction(action => {
      if (!action?.type) return;
      if (action.type === 'open_settings') {
        onOpenSettings?.();
      } else if (action.type === 'dismiss' && action.alertId) {
        setReminders(prev => prev.filter(r => r.id !== action.alertId));
      } else if (action.type === 'complete_task' && action.taskId) {
        const target = tasks.find(t => t.id === action.taskId);
        if (target) {
          onSaveTask({ ...target, isCompleted: true });
        }
        if (action.alertId) {
          setReminders(prev => prev.filter(r => r.id !== action.alertId));
        }
      } else if (action.type === 'postpone_curfew') {
        handlePostponeCurfewTasks();
      } else if (action.type === 'snooze' && action.alertId) {
        setReminders(prev => prev.filter(r => r.id !== action.alertId));
      }
    });
    return () => {
      unbind?.();
    };
  }, [tasks, onSaveTask, onOpenSettings, handlePostponeCurfewTasks]);

  // Only the web renderer needs a scheduler. Desktop receives main's decisions.
  useEffect(() => {
    if (window.api?.onNotificationAlert || !cfg.enabled) return;
    const checkUpcomingAndCurfew = () => {
      const now = new Date();
      const todayISO = formatDateToISO(now);
      const { upcoming, lateTasks, isCurfewActive } = evaluateUpcomingAlerts(
        tasks,
        now,
        notifiedTaskIdsRef.current,
        cfg
      );

      upcoming.forEach(alert => {
        notifiedTaskIdsRef.current.add(alert.id);
        pushReminder(alert, true);

        const isBrowserTabActive = document.visibilityState === 'visible' && document.hasFocus();
        if (allowOs && !isBrowserTabActive && 'Notification' in window && Notification.permission === 'granted') {
          try {
            const notif = new Notification(alert.title, {
              body: alert.body,
              icon: '/favicon.ico',
              silent: cfg.soundMode !== 'os_default',
            });
            notif.onclick = () => {
              window.focus();
              if (alert.onlineUrl) openExternalUrl(alert.onlineUrl);
            };
          } catch {
            // fallback ignored
          }
        }
      });

      const curfewDueId = `${todayISO}:curfew-due`;
      const curfewLabel = cfg.curfewTime || '22:30';
      if (isCurfewActive && lateTasks.length > 0 && !dismissedCurfewToday) {
        setCurfewLateCount(lateTasks.length);
        setShowCurfewBanner(true);
        if (notifiedTaskIdsRef.current.has(curfewDueId)) return;
        notifiedTaskIdsRef.current.add(curfewDueId);
        pushReminder(
          {
            id: curfewDueId,
            tier: 'curfew',
            title: `Nhắc nghỉ ngơi tối (${lateTasks.length} việc sau ${curfewLabel})`,
            body: 'Hãy nghỉ ngơi để giữ năng lượng cho ngày mai!',
            lateCount: lateTasks.length,
            createdAt: now.getTime(),
          },
          true
        );
      } else {
        setShowCurfewBanner(false);
        setReminders(prev => prev.some(r => r.tier === 'curfew') ? prev.filter(r => r.tier !== 'curfew') : prev);
      }
    };

    checkUpcomingAndCurfew();
    const interval = setInterval(checkUpcomingAndCurfew, 30000);
    return () => clearInterval(interval);
  }, [tasks, today, dismissedCurfewToday, pushReminder, cfg, allowOs]);

  const dismissCurfewBanner = useCallback(() => {
    setShowCurfewBanner(false);
    setDismissedCurfewToday(true);
    setReminders(prev => prev.some(r => r.tier === 'curfew') ? prev.filter(r => r.tier !== 'curfew') : prev);
  }, []);

  const triggerTestNotification = useCallback((target: 'in_app' | 'overlay' = 'in_app') => {
    const title =
      target === 'overlay'
        ? 'Thử thẻ nổi ngoài màn hình'
        : 'Thông báo thử nghiệm DailyPlan V2';
    const body = `Nhắc trước việc cá nhân ${cfg.leadMinutes}p • Lịch học ${cfg.scheduleLeadMinutes}p`;

    if (window.api?.triggerNotificationTest) {
      window.api.triggerNotificationTest({ title, body, target }).catch(() => {});
      onShowToast?.(
        target === 'overlay'
          ? 'Đã bật thử thẻ nổi ngoài màn hình'
          : 'Đã gửi thông báo thử nghiệm trong ứng dụng'
      );
      return;
    }

    const sampleAlert: ReminderNotification = {
      id: `test-notif-${Date.now()}`,
      tier: 'task_reminder',
      title,
      body,
      createdAt: Date.now(),
    };
    pushReminder(sampleAlert, true);

    const isBrowserTabActive =
      typeof document !== 'undefined' &&
      document.visibilityState === 'visible' &&
      document.hasFocus();

    if (allowOs && !isBrowserTabActive && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(sampleAlert.title, {
          body: sampleAlert.body,
          silent: cfg.soundMode !== 'os_default',
        });
      } catch {
        // ignore web Notification error
      }
    }
    onShowToast?.('Đã gửi thông báo thử nghiệm');
  }, [cfg.leadMinutes, cfg.scheduleLeadMinutes, cfg.soundMode, allowOs, pushReminder, onShowToast]);

  return {
    reminders,
    notificationHistory,
    clearNotificationHistory,
    dndActive,
    setDndForDuration,
    dismissReminder,
    snoozeReminder,
    showCurfewBanner,
    curfewLateCount,
    handlePostponeCurfewTasks,
    dismissCurfewBanner,
    triggerTestNotification,
  };
}
