import { BrowserWindow, screen } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import type { NotificationSettings, OverlayThemePalette } from '../src/types/domain';
import { normalizeNotificationSettings, ReminderNotification } from '../src/utils/notificationScheduler';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface OverlayPayload {
  reminders: ReminderNotification[];
  settings: ReturnType<typeof normalizeNotificationSettings>;
  palette: OverlayThemePalette;
  playSoundForId?: string | null;
}

export class OverlayWindowManager {
  private win: BrowserWindow | null = null;
  private isReady = false;
  private pendingPayload: OverlayPayload | null = null;
  private lastPayload: OverlayPayload | null = null;
  private menuExpanded = false;

  owns(sender: Electron.WebContents) {
    return this.win && !this.win.isDestroyed() && this.win.webContents === sender;
  }

  private ensureWindow(): BrowserWindow {
    if (this.win && !this.win.isDestroyed()) {
      return this.win;
    }

    this.isReady = false;
    this.win = new BrowserWindow({
      width: 400,
      height: 160,
      frame: false,
      transparent: true,
      resizable: false,
      movable: false,
      focusable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      hasShadow: false,
      show: false,
      backgroundColor: '#00000000',
      webPreferences: {
        preload: path.join(__dirname, 'overlayPreload.cjs'),
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
      },
    });

    this.win.webContents.on('will-navigate', event => event.preventDefault());
    this.win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    this.win.setAlwaysOnTop(true, 'screen-saver');
    try {
      this.win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    } catch {
      // ignore unsupported platform flag
    }

    const htmlPath = path.join(__dirname, '../resources/notification-overlay.html');
    this.win.loadFile(htmlPath).catch(err => {
      console.error('[overlayWindow] Failed to load overlay HTML:', err);
    });

    this.win.webContents.on('did-finish-load', () => {
      this.isReady = true;
      if (this.pendingPayload) {
        const p = this.pendingPayload;
        this.pendingPayload = null;
        this.pushPayload(p);
      }
    });

    this.win.on('closed', () => {
      this.win = null;
      this.isReady = false;
    });

    return this.win;
  }

  public setMenuExpanded(expanded: boolean): void {
    this.menuExpanded = expanded;
    if (this.lastPayload && this.lastPayload.reminders.length > 0) {
      this.updateBounds(this.lastPayload);
    }
  }

  private updateBounds(payload: OverlayPayload): void {
    if (!this.win || this.win.isDestroyed()) return;
    const { workArea } = screen.getPrimaryDisplay();
    const cfg = payload.settings;
    const card = cfg.cardAppearance;
    const maxVisible = Math.max(1, Math.min(4, card.maxVisibleCards || 2));
    const visibleCount = Math.min(maxVisible, payload.reminders.length);
    const hasOverflow = payload.reminders.length > maxVisible;
    const isCompact = cfg.displayStyle === 'compact';

    const cardWidth = Math.max(300, Math.min(460, card.widthPx || 376));
    const width = cardWidth + 16; // small horizontal breathing room for shadow
    const singleHeight = isCompact ? 64 : 122;
    const gap = 8;
    const overflowHeight = hasOverflow ? 30 : 0;
    const extraMenuHeight = this.menuExpanded ? 116 : 0;
    const height = Math.max(
      70,
      visibleCount * singleHeight + Math.max(0, visibleCount - 1) * gap + overflowHeight + extraMenuHeight + 16
    );
    const offset = Math.max(8, Math.min(40, card.edgeOffsetPx || 16));

    const pos = cfg.position || 'bottom-right';
    const x = pos.endsWith('left')
      ? workArea.x + offset
      : workArea.x + workArea.width - width - offset;
    const y = pos.startsWith('top')
      ? workArea.y + offset
      : workArea.y + workArea.height - height - offset;

    this.win.setBounds({
      x: Math.round(x),
      y: Math.round(y),
      width: Math.round(width),
      height: Math.round(height),
    });
  }

  public update(
    reminders: ReminderNotification[],
    rawSettings: NotificationSettings,
    palette: OverlayThemePalette,
    playSoundForId?: string | null
  ): void {
    const settings = normalizeNotificationSettings(rawSettings);
    if (!settings.channelDesktopOverlay || reminders.length === 0) {
      this.menuExpanded = false;
      this.hide();
      return;
    }

    const payload: OverlayPayload = { reminders, settings, palette, playSoundForId };
    this.lastPayload = payload;
    this.pushPayload(payload);
  }

  private pushPayload(payload: OverlayPayload): void {
    const win = this.ensureWindow();
    this.updateBounds(payload);
    if (!this.isReady) {
      this.pendingPayload = payload;
      return;
    }
    win.webContents.send('overlay:update', payload);
    if (!win.isVisible()) {
      win.showInactive();
    }
  }

  public hide(): void {
    this.lastPayload = null;
    this.pendingPayload = null;
    if (this.win && !this.win.isDestroyed() && this.win.isVisible()) {
      this.win.hide();
    }
  }

  public destroy(): void {
    this.lastPayload = null;
    this.pendingPayload = null;
    if (this.win && !this.win.isDestroyed()) {
      this.win.destroy();
    }
    this.win = null;
    this.isReady = false;
  }
}
