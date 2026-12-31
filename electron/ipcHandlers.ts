import { BrowserWindow, dialog, ipcMain, shell } from 'electron';
import fs from 'fs';
import path from 'path';
import { backupPayload, type DailyBackups } from './backups';
import type { ExportFile } from '../src/types/files';
import { writeAtomic, type AppDatabase } from './db';
import { confirmImport } from './profile';
import type { NotificationDaemonManager } from './notifications';
import type { ReminderNotification } from '../src/utils/notificationScheduler';
import type { AppearanceSettings, NotificationSettings, OverlayThemePalette } from '../src/types/domain';
import { formatDateToISO } from '../src/utils/dateUtils';
import { getPdfMarginInches, PdfMarginMode } from '../src/utils/pdfUtils';

export function registerIpcHandlers(deps: {
  db: AppDatabase;
  backups: DailyBackups;
  getMainWindow: () => BrowserWindow | null;
  notificationManager: NotificationDaemonManager;
}): void {
  const { db, getMainWindow, notificationManager, backups } = deps;
  const main = (event: Electron.IpcMainInvokeEvent | Electron.IpcMainEvent) =>
    event.sender === getMainWindow()?.webContents && event.senderFrame === event.sender.mainFrame;
  const overlay = (event: Electron.IpcMainInvokeEvent | Electron.IpcMainEvent) =>
    notificationManager.ownsOverlay(event.sender) && event.senderFrame === event.sender.mainFrame;
  const handle = (channel: string, listener: Parameters<typeof ipcMain.handle>[1]) => {
    const shared = channel === 'notification:getCustomSoundDataUrl' || channel === 'app:openExternal';
    ipcMain.handle(channel, (event, ...args) => {
      if (!main(event) && !(shared && overlay(event))) throw new Error('Cửa sổ không được phép thực hiện lệnh.');
      return listener(event, ...args);
    });
  };
  handle('db:commitChange', (_, change) => db.commitChange(change));

  // Appearance & Full Backup
  handle('db:getAppearanceSettings', async () => db.getAppearanceSettings());
  handle('db:saveAppearanceSettings', async (_, settings: AppearanceSettings) => db.saveAppearanceSettings(settings));
  handle('db:getFullBackup', async () => db.getFullBackup());
  handle('db:importFullBackup', async event => {
    const win = getMainWindow();
    if (!win || event.senderFrame !== win.webContents.mainFrame) throw new Error('Sai cửa sổ nhập.');
    try {
      const choice = await dialog.showOpenDialog(win, { title: 'Chọn bản sao DailyPlan',
        properties: ['openFile'], filters: [{ name: 'JSON', extensions: ['json'] }] });
      if (choice.canceled || !choice.filePaths[0]) return false;
      const data: unknown = JSON.parse(fs.readFileSync(choice.filePaths[0], 'utf8'));
      if (!confirmImport(win, db, data)) return false;
    } catch (error) {
      if (db.isReadOnly()) notificationManager.destroy();
      throw error;
    }
    notificationManager.resetAfterImport();
    return true;
  });

  handle('backup:status', () => backups.status);
  handle('backup:retry', () => backups.run());
  handle('backup:choose', async (_, reset: boolean) => {
    const win = getMainWindow();
    if (!win) return backups.status;
    if (reset === true) return backups.choose(null);
    const choice = await dialog.showOpenDialog(win, { title: 'Chọn thư mục sao lưu tự động',
      properties: ['openDirectory', 'createDirectory'] });
    if (choice.canceled || !choice.filePaths[0]) return backups.status;
    return backups.choose(choice.filePaths[0]);
  });

  handle('file:export', async (_, payload: ExportFile) => {
    const win = getMainWindow();
    if (!win || !['json', 'csv', 'ics', 'xlsx'].includes(payload?.format)) throw new Error('Định dạng không hợp lệ.');
    const format = payload.format;
    const label = payload.format === 'json' ? 'Backup' : payload.week ? 'Week' : 'All';
    const file = 'DailyPlan_' + label + '_' + formatDateToISO(new Date()) + '.' + format;
    const data = payload.format === 'json' ? JSON.stringify(backupPayload(db), null, 2) : payload.content;
    if (format === 'xlsx' ? !(data instanceof Uint8Array) : typeof data !== 'string') throw new Error('Sai kiểu dữ liệu.');
    const result = await dialog.showSaveDialog(win, {
      title: 'Xuất ' + format.toUpperCase(),
      defaultPath: path.join(backups.destination ?? '', file),
      filters: [{ name: format.toUpperCase(), extensions: [format] }],
    });
    if (result.canceled || !result.filePath) return { success: false, canceled: true };
    if (path.extname(result.filePath).toLowerCase() !== '.' + format) throw new Error('Đuôi tệp không khớp định dạng.');
    writeAtomic(result.filePath, typeof data === 'string' ? data : Buffer.from(data));
    return { success: true, filePath: result.filePath };
  });

  // PDF Export (supports A4 & A3)
  handle(
    'pdf:exportVector',
    async (
      _,
      opts: {
        orientation?: 'landscape' | 'portrait';
        pageSize?: 'A4' | 'A3';
        defaultFileName?: string;
        marginMode?: PdfMarginMode;
      }
    ) => {
      const win = getMainWindow();
      if (!win) return { success: false, error: 'Main window is not available' };
      try {
        const targetPageSize = opts?.pageSize === 'A3' ? 'A3' : 'A4';
        const dialogRes = await dialog.showSaveDialog(win, {
          title: `Xuất báo cáo PDF (${targetPageSize})`,
          defaultPath: path.basename(opts?.defaultFileName || 'DailyPlan_Report.pdf'),
          filters: [{ name: 'PDF Document (*.pdf)', extensions: ['pdf'] }],
        });
        if (dialogRes.canceled || !dialogRes.filePath) {
          return { success: false, canceled: true };
        }
        const marginIn = getPdfMarginInches(opts?.marginMode || 'normal');
        const previousBackground = win.getBackgroundColor();
        win.setBackgroundColor('#ffffff');
        const pdfBuffer = await win.webContents.printToPDF({
          landscape: opts?.orientation !== 'portrait',
          pageSize: targetPageSize,
          printBackground: true,
          preferCSSPageSize: true,
          margins: { top: marginIn, bottom: marginIn, left: marginIn, right: marginIn },
        }).finally(() => {
          if (!win.isDestroyed()) win.setBackgroundColor(previousBackground);
        });
        if (path.extname(dialogRes.filePath).toLowerCase() !== '.pdf') throw new Error('Hãy chọn tệp .pdf');
        writeAtomic(dialogRes.filePath, pdfBuffer);
        return { success: true, filePath: dialogRes.filePath };
      } catch (err) {
        console.error('[ipcHandlers] Failed printToPDF:', err);
        return { success: false, error: err instanceof Error ? err.message : String(err) };
      }
    }
  );

  // Dual Notifications, Overlay, Snooze & Custom Sound
  handle('notification:showNative', async (_, payload: { title: string; body: string; onlineUrl?: string; silent?: boolean }) => {
    notificationManager.dispatchOsNotification(payload);
    return true;
  });
  handle('notification:updateConfig', async (_, config: NotificationSettings) => {
    if (config && typeof config === 'object') notificationManager.updateConfig(config, false);
    return true;
  });
  handle('notification:syncOverlay', async (_, payload: { reminders: ReminderNotification[]; palette: OverlayThemePalette }) => {
    notificationManager.syncFromRendererOverlay(payload?.reminders || [], payload?.palette);
    return true;
  });
  handle('notification:scheduleSnooze', async (_, payload: { alert: ReminderNotification; minutes: number }) => {
    if (payload?.alert) notificationManager.scheduleSnooze(payload.alert, payload.minutes || 5);
    return true;
  });
  handle('notification:dismissAlert', async (_, alertId: string) => {
    if (alertId) notificationManager.dismissAlert(alertId);
    return true;
  });
  handle('notification:triggerTest', async (_, payload?: { title?: string; body?: string; target?: 'auto' | 'in_app' | 'overlay' }) => {
    notificationManager.triggerTestNotification(payload);
    return true;
  });
  handle('notification:pickCustomSound', async () => notificationManager.pickCustomSound());
  handle('notification:removeCustomSound', async (_, customSoundFile?: string) => notificationManager.removeCustomSound(customSoundFile));
  handle('notification:getCustomSoundDataUrl', async (_, customSoundFile?: string) => notificationManager.getCustomSoundDataUrl(customSoundFile));
  ipcMain.on('notification:overlayAction', (event, action) => { if (overlay(event)) notificationManager.handleOverlayAction(action); });
  ipcMain.on('overlay:menuExpanded', (event, expanded: boolean) => { if (overlay(event)) notificationManager.setOverlayMenuExpanded(Boolean(expanded)); });

  // External Links
  handle('app:openExternal', async (_, rawUrl: string) => {
    try {
      if (typeof rawUrl !== 'string' || !/^(https?:\/\/|mailto:)/i.test(rawUrl.trim())) return false;
      const url = new URL(rawUrl.trim()).href;
      await shell.openExternal(url);
      return true;
    } catch (err) {
      console.error('[ipcHandlers] Failed to open external URL:', err);
      return false;
    }
  });

  // Window Controls
  ipcMain.on('window:minimize', event => { if (main(event)) getMainWindow()?.minimize(); });
  ipcMain.on('window:maximize', event => {
    if (!main(event)) return;
    const win = getMainWindow();
    if (!win) return;
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  });
  ipcMain.on('window:close', event => { if (main(event)) getMainWindow()?.close(); });
  handle('window:isMaximized', () => getMainWindow()?.isMaximized() ?? false);
}
