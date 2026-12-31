import { app, BrowserWindow, Menu, Tray } from 'electron';
import fs from 'fs';
import type { NavigationTabType, NotificationSettings } from '../src/types/domain';
import { isDndActive } from '../src/utils/notificationScheduler';

export class TrayManager {
  private tray: Tray | null = null;
  private getMainWindow: () => BrowserWindow | null;
  private getIconPath: () => string;
  private getConfig: () => NotificationSettings;
  private onUpdateConfig: (next: NotificationSettings) => void;
  private onTestNotification: () => void;
  private onOpenSettings: () => void;
  private onQuit: () => void;

  constructor(opts: {
    getMainWindow: () => BrowserWindow | null;
    getIconPath: () => string;
    getConfig: () => NotificationSettings;
    onUpdateConfig: (next: NotificationSettings) => void;
    onTestNotification: () => void;
    onOpenSettings: () => void;
    onQuit: () => void;
  }) {
    this.getMainWindow = opts.getMainWindow;
    this.getIconPath = opts.getIconPath;
    this.getConfig = opts.getConfig;
    this.onUpdateConfig = opts.onUpdateConfig;
    this.onTestNotification = opts.onTestNotification;
    this.onOpenSettings = opts.onOpenSettings;
    this.onQuit = opts.onQuit;
  }

  private showMainWindow(): void {
    const win = this.getMainWindow();
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
  }

  private navigate(tab: NavigationTabType): void {
    this.showMainWindow();
    this.getMainWindow()?.webContents.send('menu:navigate', tab);
  }

  public sync(shouldEnable: boolean): boolean {
    if (!shouldEnable) {
      this.destroy();
      return false;
    }
    if (!this.tray) {
      const iconPath = this.getIconPath();
      if (!fs.existsSync(iconPath)) return false;
      try {
        this.tray = new Tray(iconPath);
        this.tray.setToolTip('DailyPlan V2');
        this.tray.on('double-click', () => this.showMainWindow());
      } catch (err) {
        console.error('[tray] Failed to create Tray:', err);
        return false;
      }
    }
    this.rebuildMenu();
    return true;
  }

  public rebuildMenu(): void {
    if (!this.tray) return;
    const cfg = this.getConfig();
    const dndOn = isDndActive(cfg);
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Mở DailyPlan V2',
        click: () => this.showMainWindow(),
      },
      {
        label: 'Nhắc lịch & Tùy chỉnh...',
        click: () => {
          this.showMainWindow();
          this.onOpenSettings();
        },
      },
      { type: 'separator' },
      {
        label: 'Bật nhắc lịch',
        type: 'checkbox',
        checked: cfg.enabled !== false,
        click: item => {
          this.onUpdateConfig({ ...cfg, enabled: item.checked });
          this.rebuildMenu();
        },
      },
      {
        label: 'Tạm dừng làm phiền',
        type: 'checkbox',
        checked: dndOn,
        click: item => {
          this.onUpdateConfig({
            ...cfg,
            dndEnabled: item.checked,
            dndUntilMs: undefined,
          });
          this.rebuildMenu();
        },
      },
      {
        label: 'Xem thử thông báo ngay',
        click: () => this.onTestNotification(),
      },
      { type: 'separator' },
      {
        label: 'Chuyển nhanh màn hình',
        submenu: [
          { label: 'Lịch tuần', click: () => this.navigate('weekly') },
          { label: 'Lịch theo giờ', click: () => this.navigate('gantt') },
          { label: 'Thời khóa biểu', click: () => this.navigate('schedule') },
          { label: 'Mục tiêu năm', click: () => this.navigate('yearly') },
          { label: 'Báo cáo tiến độ', click: () => this.navigate('analytics') },
        ],
      },
      { type: 'separator' },
      {
        label: 'Thoát hoàn toàn',
        click: () => {
          this.onQuit();
          app.quit();
        },
      },
    ]);
    this.tray.setContextMenu(contextMenu);
    this.tray.setToolTip(
      dndOn ? 'DailyPlan V2 (Đang tạm dừng làm phiền)' : 'DailyPlan V2'
    );
  }

  public destroy(): void {
    if (this.tray) {
      this.tray.destroy();
      this.tray = null;
    }
  }
}
