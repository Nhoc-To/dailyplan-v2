import { app, BrowserWindow, dialog, Notification, shell } from 'electron';
import fs from 'fs';
import path from 'path';
import type { AppDatabase } from './db';
import type { NotificationSettings, OverlayThemePalette } from '../src/types/domain';
import {
  evaluateUpcomingAlerts,
  canRepeatAlert,
  normalizeNotificationSettings,
  ReminderNotification,
  sanitizeCustomSoundFile,
} from '../src/utils/notificationScheduler';
import { calculateAcademicWeek, formatDateToISO, getISOWeek, getWeekDateRange } from '../src/utils/dateUtils';
import { syncSchedulesToWeek } from '../src/services/scheduleSync';
import {
  NotificationTestTarget,
  resolveNotificationDeliveryMode,
} from '../src/utils/notificationRouting';
import { DEFAULT_APPEARANCE_SETTINGS } from '../src/utils/themeApplier';
import { OverlayWindowManager } from './overlayWindow';

const DEFAULT_PALETTE: OverlayThemePalette = {
  isDark: true,
  bgCard: '#111a2e',
  textMain: '#f8fafc',
  textMuted: '#94a3b8',
  borderColor: '#1e293b',
  accent: '#38bdf8',
};

const MAX_CUSTOM_SOUND_BYTES = 8 * 1024 * 1024;
const MIME_MAP: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
};

export function configureWindowsAumid(): void {
  if (process.platform === 'win32') {
    const aumid =
      app.isPackaged && !process.env.PORTABLE_EXECUTABLE_DIR
        ? 'com.dailyplan.v2'
        : process.execPath;
    app.setAppUserModelId(aumid);
  }
}

export class NotificationDaemonManager {
  private db: AppDatabase;
  private getMainWindow: () => BrowserWindow | null;
  private getIconPath: () => string;
  private onConfigChanged: (cfg: NotificationSettings) => void;
  private overlay = new OverlayWindowManager();
  private timer: NodeJS.Timeout | null = null;
  private startTimeout: NodeJS.Timeout | null = null;
  private snoozeTimers = new Map<string, NodeJS.Timeout>();
  private notifiedKeys = new Set<string>();
  private lastDateStr = '';
  private overlayReminders: ReminderNotification[] = [];
  private forceOverlayPreview = false;
  private palette: OverlayThemePalette = DEFAULT_PALETTE;
  private config: ReturnType<typeof normalizeNotificationSettings>;

  constructor(opts: {
    db: AppDatabase;
    getMainWindow: () => BrowserWindow | null;
    getIconPath: () => string;
    onConfigChanged: (cfg: NotificationSettings) => void;
  }) {
    this.db = opts.db;
    this.getMainWindow = opts.getMainWindow;
    this.getIconPath = opts.getIconPath;
    this.onConfigChanged = opts.onConfigChanged;
    const savedAppearance = this.db.getAppearanceSettings();
    this.config = normalizeNotificationSettings(savedAppearance?.notificationSettings);
  }

  public resetAfterImport(): void {
    this.destroy();
    this.overlayReminders = [];
    this.notifiedKeys.clear();
    this.forceOverlayPreview = false;
    this.hydrateFromDb();
    this.start();
  }

  public getConfig(): NotificationSettings {
    return this.config;
  }

  public hydrateFromDb(): NotificationSettings {
    const savedAppearance = this.db.getAppearanceSettings();
    this.config = normalizeNotificationSettings(savedAppearance?.notificationSettings);
    this.onConfigChanged(this.config);
    return this.config;
  }

  public updateConfig(raw: NotificationSettings, broadcastToRenderer = false): NotificationSettings {
    this.config = normalizeNotificationSettings(raw);
    if (!this.config.channelDesktopOverlay) {
      this.overlay.hide();
    } else if (this.overlayReminders.length > 0) {
      this.overlay.update(this.overlayReminders, this.config, this.palette);
    }
    this.onConfigChanged(this.config);
    if (broadcastToRenderer) {
      const appearance = this.db.getAppearanceSettings() ?? DEFAULT_APPEARANCE_SETTINGS;
      this.db.saveAppearanceSettings({
        ...appearance,
        notificationSettings: this.config,
      });
      this.getMainWindow()?.webContents.send('notification:configChanged', this.config);
    }
    return this.config;
  }

  public ownsOverlay(sender: Electron.WebContents) {
    return this.overlay.owns(sender);
  }

  public isMainWindowActive(): boolean {
    const win = this.getMainWindow();
    return Boolean(win && !win.isDestroyed() && win.isVisible() && !win.isMinimized() && win.isFocused());
  }

  public handleMainWindowVisibilityChange(isActive: boolean): void {
    if (isActive) {
      this.forceOverlayPreview = false;
      this.overlay.hide();
      return;
    }
    if (this.overlayReminders.length > 0 && this.config.channelDesktopOverlay) {
      // Smooth handoff to desktop overlay without replaying sound
      this.overlay.update(this.overlayReminders, this.config, this.palette, null);
    }
  }

  public syncFromRendererOverlay(reminders: ReminderNotification[], palette?: OverlayThemePalette): void {
    if (palette) {
      this.palette = palette;
    }
    if (!this.forceOverlayPreview && this.config.channelInApp) {
      this.overlayReminders = Array.isArray(reminders) ? reminders : [];
    }
    if (this.forceOverlayPreview) {
      return;
    }
    if (this.isMainWindowActive()) {
      this.overlay.hide();
      return;
    }
    this.overlay.update(this.overlayReminders, this.config, this.palette);
  }

  public setOverlayMenuExpanded(expanded: boolean): void {
    this.overlay.setMenuExpanded(expanded);
  }

  public dismissAlert(alertId: string): void {
    this.overlayReminders = this.overlayReminders.filter(r => r.id !== alertId);
    if (this.overlayReminders.length === 0) {
      this.forceOverlayPreview = false;
      this.overlay.hide();
      return;
    }
    if (this.forceOverlayPreview || !this.isMainWindowActive()) {
      this.overlay.update(this.overlayReminders, this.config, this.palette);
    }
  }

  public resolveTasksForToday(now: Date) {
    const allTasks = this.db.getAllTasks();
    const schedules = this.db.getSchedules?.() || [];

    const { weekNumber: isoWeek, year: isoYear } = getISOWeek(now);
    const { startDate: wStart } = getWeekDateRange(isoWeek, isoYear);
    const appearance = this.db.getAppearanceSettings();
    const anchor = appearance?.customWeek1StartDate;
    const effectiveWeek = anchor ? calculateAcademicWeek(wStart, anchor) : undefined;
    return syncSchedulesToWeek(schedules, allTasks, isoWeek, isoYear, effectiveWeek);
  }

  public dispatchOsNotification(
    alert: Pick<ReminderNotification, 'title' | 'body' | 'onlineUrl'> & { silent?: boolean }
  ): void {
    if (!Notification.isSupported()) return;
    try {
      const iconPath = this.getIconPath();
      const shouldBeSilent =
        alert.silent !== undefined ? Boolean(alert.silent) : this.config.soundMode !== 'os_default';
      const nativeNotif = new Notification({
        title: alert.title,
        body: alert.body,
        icon: fs.existsSync(iconPath) ? iconPath : undefined,
        silent: shouldBeSilent,
      });
      nativeNotif.on('show', () => {
        // Native notification displayed
      });
      nativeNotif.on('failed', (_event, err) => {
        console.warn('[notifications] OS toast failed:', err);
      });
      nativeNotif.on('click', () => {
        const win = this.getMainWindow();
        if (win) {
          if (win.isMinimized()) win.restore();
          win.show();
          win.focus();
        }
        if (alert.onlineUrl && /^(https?:\/\/|mailto:)/i.test(alert.onlineUrl.trim())) {
          shell.openExternal(alert.onlineUrl.trim()).catch(() => {});
        }
      });
      nativeNotif.show();
    } catch (err) {
      console.error('[notifications] OS Notification error:', err);
    }
  }

  private emitAlert(alert: ReminderNotification, forceTarget: NotificationTestTarget = 'auto'): void {
    const win = this.getMainWindow();
    const decision = resolveNotificationDeliveryMode({
      isMainWindowActive: this.isMainWindowActive(),
      channelInApp: this.config.channelInApp,
      channelOs: this.config.channelOs,
      channelDesktopOverlay: this.config.channelDesktopOverlay,
      forceTarget,
    });

    if (forceTarget === 'overlay') {
      this.forceOverlayPreview = true;
    } else if (forceTarget === 'in_app') {
      this.forceOverlayPreview = false;
    }

    // Track in memory so Alt+Tab/hide hands off smoothly to desktop overlay
    const existing = this.overlayReminders.filter(r => r.id !== alert.id);
    this.overlayReminders = [alert, ...existing].slice(0, 6);

    if (decision.deliverOs) {
      this.dispatchOsNotification({
        title: alert.title,
        body: alert.body,
        onlineUrl: alert.onlineUrl,
        silent: this.config.soundMode !== 'os_default',
      });
    }

    if (decision.deliverInApp && win && !win.isDestroyed()) {
      win.webContents.send('notification:alert', { ...alert, soundOwner: decision.soundOwner });
    }

    if (decision.deliverOverlay) {
      const effectiveCfg =
        forceTarget === 'overlay'
          ? { ...this.config, channelDesktopOverlay: true }
          : this.config;
      const playSoundForId = decision.soundOwner === 'overlay' ? alert.id : null;
      this.overlay.update(this.overlayReminders, effectiveCfg, this.palette, playSoundForId);
    } else if (!this.forceOverlayPreview) {
      this.overlay.hide();
    }
  }

  public triggerTestNotification(payload?: {
    title?: string;
    body?: string;
    target?: NotificationTestTarget;
  }): void {
    const target: NotificationTestTarget =
      payload?.target === 'overlay' || payload?.target === 'in_app' ? payload.target : 'in_app';
    const testAlert: ReminderNotification = {
      id: `test-notif-${Date.now()}`,
      tier: 'task_reminder',
      title:
        payload?.title ||
        (target === 'overlay'
          ? 'Thử thẻ nổi ngoài màn hình'
          : 'Thông báo thử nghiệm DailyPlan V2'),
      body:
        payload?.body ||
        `Nhắc trước việc cá nhân ${this.config.leadMinutes}p • Lịch học ${this.config.scheduleLeadMinutes}p`,
      createdAt: Date.now(),
    };
    this.emitAlert(testAlert, target);
  }

  public scheduleSnooze(alert: ReminderNotification, minutes: number): void {
    const safeMins = [5, 10, 15, 30].includes(Number(minutes)) ? Number(minutes) : 5;
    const key = alert.taskId || alert.id;
    const existing = this.snoozeTimers.get(key);
    if (existing) clearTimeout(existing);

    this.dismissAlert(alert.id);

    const timer = setTimeout(() => {
      this.snoozeTimers.delete(key);
      const now = new Date();
      if (!canRepeatAlert(alert, this.resolveTasksForToday(now), now, this.config)) return;
      const snoozedAlert: ReminderNotification = {
        ...alert,
        id: `${alert.id}:snooze-${Date.now()}`,
        isSnoozed: true,
        createdAt: Date.now(),
      };
      this.emitAlert(snoozedAlert);
    }, safeMins * 60 * 1000);
    this.snoozeTimers.set(key, timer);
  }

  public handleOverlayAction(action: {
    type: string;
    taskId?: string;
    alertId?: string;
    minutes?: number;
    alert?: ReminderNotification;
  }): void {
    if (!action || !action.type) return;
    if (action.type === 'dismiss' && action.alertId) {
      this.dismissAlert(action.alertId);
      this.getMainWindow()?.webContents.send('notification:action', action);
      return;
    }
    if (action.type === 'snooze' && action.alert && action.minutes) {
      this.scheduleSnooze(action.alert, action.minutes);
      this.getMainWindow()?.webContents.send('notification:action', action);
      return;
    }
    if (action.alertId) {
      this.dismissAlert(action.alertId);
    }
    const win = this.getMainWindow();
    if (action.type === 'open_settings' && win) {
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    }
    win?.webContents.send('notification:action', action);
  }

  public start(): void {
    this.stopTimers();
    const runCheck = () => {
      try {
        const now = new Date();
        const todayISO = formatDateToISO(now);
        if (this.lastDateStr && this.lastDateStr !== todayISO) {
          this.notifiedKeys.clear();
        }
        this.lastDateStr = todayISO;

        const allTasks = this.resolveTasksForToday(now);
        const { upcoming, lateTasks, isCurfewActive } = evaluateUpcomingAlerts(
          allTasks,
          now,
          this.notifiedKeys,
          this.config
        );

        for (const alert of upcoming) {
          this.notifiedKeys.add(alert.id);
          this.emitAlert(alert);
        }

        const curfewKey = `${todayISO}:curfew-due`;
        const curfewLabel = this.config.curfewTime || '22:30';
        if (isCurfewActive && lateTasks.length > 0 && !this.notifiedKeys.has(curfewKey)) {
          this.notifiedKeys.add(curfewKey);
          this.emitAlert({
            id: curfewKey,
            tier: 'curfew',
            title: `Nhắc nghỉ ngơi tối (${lateTasks.length} việc sau ${curfewLabel})`,
            body: `Đã quá ${curfewLabel}, hãy nghỉ ngơi hoặc dời việc tồn sang 08:00 sáng mai!`,
            lateCount: lateTasks.length,
            createdAt: now.getTime(),
          });
        }
      } catch (err) {
        console.error('[notifications] Daemon tick error:', err);
      }
    };

    this.startTimeout = setTimeout(runCheck, 4000);
    this.timer = setInterval(runCheck, 30000);
  }

  private getSoundsDir(): string {
    const dir = path.join(app.getPath('userData'), 'sounds');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
  }

  public async pickCustomSound(): Promise<{
    canceled: boolean;
    customSoundName?: string;
    customSoundFile?: string;
    error?: string;
  }> {
    const win = this.getMainWindow();
    const res = win
      ? await dialog.showOpenDialog(win, {
          title: 'Chọn tệp âm báo nhắc lịch',
          properties: ['openFile'],
          filters: [{ name: 'Tệp âm thanh (*.mp3, *.wav, *.ogg, *.m4a)', extensions: ['mp3', 'wav', 'ogg', 'm4a'] }],
        })
      : await dialog.showOpenDialog({
          title: 'Chọn tệp âm báo nhắc lịch',
          properties: ['openFile'],
          filters: [{ name: 'Tệp âm thanh (*.mp3, *.wav, *.ogg, *.m4a)', extensions: ['mp3', 'wav', 'ogg', 'm4a'] }],
        });

    if (res.canceled || !res.filePaths?.[0]) {
      return { canceled: true };
    }

    const srcPath = res.filePaths[0];
    try {
      const stat = fs.statSync(srcPath);
      if (stat.size > MAX_CUSTOM_SOUND_BYTES) {
        return { canceled: false, error: 'Tệp âm báo vượt quá 8 MB. Vui lòng chọn tệp nhẹ hơn.' };
      }
      const ext = path.extname(srcPath).toLowerCase();
      if (!MIME_MAP[ext]) {
        return { canceled: false, error: 'Định dạng không hỗ trợ. Chỉ nhận .mp3, .wav, .ogg, .m4a.' };
      }
      const soundsDir = this.getSoundsDir();
      // Remove previous custom file to avoid disk clutter
      if (this.config.customSoundFile) {
        this.removeCustomSound(this.config.customSoundFile);
      }
      const storedFileName = `custom_alert_${Date.now()}${ext}`;
      fs.copyFileSync(srcPath, path.join(soundsDir, storedFileName));
      return {
        canceled: false,
        customSoundName: path.basename(srcPath),
        customSoundFile: storedFileName,
      };
    } catch (err) {
      return { canceled: false, error: err instanceof Error ? err.message : 'Không thể lưu tệp âm báo.' };
    }
  }

  public removeCustomSound(rawFile?: string): boolean {
    const safe = sanitizeCustomSoundFile(rawFile);
    if (!safe) return false;
    try {
      const target = path.join(this.getSoundsDir(), path.basename(safe));
      if (fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
      return true;
    } catch {
      return false;
    }
  }

  public getCustomSoundDataUrl(rawFile?: string): string | null {
    const safe = sanitizeCustomSoundFile(rawFile);
    if (!safe) return null;
    try {
      const filePath = path.join(this.getSoundsDir(), path.basename(safe));
      if (!fs.existsSync(filePath)) return null;
      const ext = path.extname(safe).toLowerCase();
      const mime = MIME_MAP[ext];
      if (!mime) return null;
      const buf = fs.readFileSync(filePath);
      return `data:${mime};base64,${buf.toString('base64')}`;
    } catch {
      return null;
    }
  }

  private stopTimers(): void {
    if (this.startTimeout) {
      clearTimeout(this.startTimeout);
      this.startTimeout = null;
    }
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  public destroy(): void {
    this.stopTimers();
    for (const t of this.snoozeTimers.values()) {
      clearTimeout(t);
    }
    this.snoozeTimers.clear();
    this.overlay.destroy();
  }
}
