import { app, powerMonitor, BrowserWindow, Menu, shell, dialog, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import type { AppDatabase } from './db';
import { DailyBackups } from './backups';
import { openProfile } from './profile';
import { buildApplicationMenu } from './menu';
import { registerIpcHandlers } from './ipcHandlers';
import { configureWindowsAumid, NotificationDaemonManager } from './notifications';
import { TrayManager } from './tray';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Respect an explicit isolated Electron profile. Ordinary launches keep the existing data path.
const requestedProfile = app.commandLine.getSwitchValue('user-data-dir');
app.setPath('userData', path.isAbsolute(requestedProfile)
  ? requestedProfile : path.join(app.getPath('appData'), 'DailyPlan_V2_App'));
if (!app.commandLine.hasSwitch('lang')) app.commandLine.appendSwitch('lang', 'vi');
const primary = app.requestSingleInstanceLock();
if (!primary) app.quit();

app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');
app.commandLine.appendSwitch('disable-http-cache');
configureWindowsAumid();

let mainWindow: BrowserWindow | null = null;
let db: AppDatabase;
let notificationManager: NotificationDaemonManager;
let trayManager: TrayManager;
let isAppQuitting = false;
let hasShownTrayHintInSession = false;

function getAppIconPath(): string {
  return process.platform === 'win32'
    ? path.join(__dirname, '../resources/icon.ico')
    : path.join(__dirname, '../resources/icon.png');
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1450,
    height: 920,
    minWidth: 1050,
    minHeight: 700,
    title: 'DailyPlan V2 - Lịch tuần & Mục tiêu năm',
    icon: getAppIconPath(),
    backgroundColor: '#080c14',
    show: true,
    frame: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  Menu.setApplicationMenu(buildApplicationMenu(mainWindow));

  mainWindow.webContents.on('will-navigate', event => event.preventDefault());
  mainWindow.webContents.on('will-attach-webview', event => event.preventDefault());
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:') || url.startsWith('mailto:')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'deny' };
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    mainWindow?.focus();
  });

  mainWindow.on('maximize', () => mainWindow?.webContents.send('window:maximized-changed', true));
  mainWindow.on('unmaximize', () => mainWindow?.webContents.send('window:maximized-changed', false));

  const syncFocusState = () => {
    notificationManager?.handleMainWindowVisibilityChange(
      notificationManager.isMainWindowActive()
    );
  };
  mainWindow.on('focus', syncFocusState);
  mainWindow.on('blur', syncFocusState);
  mainWindow.on('minimize', syncFocusState);
  mainWindow.on('hide', syncFocusState);
  mainWindow.on('show', syncFocusState);
  mainWindow.on('restore', syncFocusState);

  const win = mainWindow;
  let allowClose = false;
  let waiting = false;
  mainWindow.on('close', e => {
    if (allowClose) return;
    const cfg = notificationManager?.getConfig();
    if (cfg?.minimizeToTray && !isAppQuitting) {
      e.preventDefault();
      if (!trayManager?.sync(true)) {
        dialog.showErrorBox('Không thể thu vào khay', 'Không tạo được biểu tượng khay. Hãy dùng Tệp → Thoát để đóng ứng dụng.');
        return;
      }
      mainWindow?.hide();
      if (!hasShownTrayHintInSession) {
        hasShownTrayHintInSession = true;
        notificationManager?.dispatchOsNotification({
          title: 'DailyPlan V2 đang chạy ngầm',
          body: 'Ứng dụng vẫn chạy ngầm ở góc phải dưới để tiếp tục nhắc lịch cho bạn.',
          silent: true,
        });
      }
      return;
    }
    e.preventDefault();
    if (waiting) return;
    waiting = true;
    const id = crypto.randomUUID();
    const receive = (event: Electron.IpcMainEvent, token: unknown, ok: unknown) => {
      if (!win.isDestroyed() && event.sender === win.webContents &&
          event.senderFrame === win.webContents.mainFrame && token === id) finish(ok === true);
    };
    const finish = (saved: boolean) => {
      clearTimeout(timeout);
      ipcMain.removeListener('window:flushed', receive);
      waiting = false;
      if (win.isDestroyed()) return;
      if (!saved) {
        win.show();
        const choice = dialog.showMessageBoxSync(win, {
          type: 'warning', buttons: ['Ở lại để thử lại', 'Thoát và bỏ thay đổi chưa lưu'], defaultId: 0, cancelId: 0,
          message: 'DailyPlan chưa xác nhận được việc lưu thay đổi.',
          detail: 'Hãy hoàn tất biểu mẫu đang mở, kiểm tra bản nháp TKB và nhấn Ctrl+S trước khi thoát.',
        });
        if (choice !== 1) { isAppQuitting = false; return; }
      }
      allowClose = true;
      if (isAppQuitting || process.platform !== 'darwin') app.quit();
      else win.close();
    };
    const timeout = setTimeout(() => finish(false), 8000);
    ipcMain.on('window:flushed', receive);
    if (win.webContents.isCrashed()) finish(false);
    else win.webContents.send('window:flush', id);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function bootstrap(): void {
  const profile = openProfile(app.getPath('userData'));
  if (!profile) {
    app.quit();
    return;
  }
  db = profile;
  trayManager = new TrayManager({
    getMainWindow: () => mainWindow,
    getIconPath: getAppIconPath,
    getConfig: () => notificationManager?.getConfig() || { enabled: true },
    onUpdateConfig: next => notificationManager?.updateConfig(next, true),
    onTestNotification: () => notificationManager?.triggerTestNotification(),
    onOpenSettings: () => mainWindow?.webContents.send('notification:action', { type: 'open_settings' }),
    onQuit: () => {
      isAppQuitting = true;
    },
  });
  notificationManager = new NotificationDaemonManager({
    db,
    getMainWindow: () => mainWindow,
    getIconPath: getAppIconPath,
    onConfigChanged: cfg => trayManager?.sync(Boolean(cfg.minimizeToTray)),
  });
  notificationManager.hydrateFromDb();
  const backups = new DailyBackups(db, app.getPath('userData'));
  const resume = () => backups.start();
  backups.start();
  powerMonitor.on('resume', resume);
  app.once('will-quit', () => {
    powerMonitor.removeListener('resume', resume);
    backups.stop();
  });
  registerIpcHandlers({ db, getMainWindow: () => mainWindow, notificationManager, backups });
  createWindow();
  notificationManager.start();
}

app.on('second-instance', () => {
  if (mainWindow?.isMinimized()) mainWindow.restore();
  mainWindow?.show();
  mainWindow?.focus();
});

if (primary) app.whenReady().then(() => {
  bootstrap();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  isAppQuitting = true;
});
app.on('will-quit', () => {
  notificationManager?.destroy();
  trayManager?.destroy();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
