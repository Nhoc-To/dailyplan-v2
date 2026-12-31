import { contextBridge, ipcRenderer } from 'electron';
import type { AppearanceSettings } from '../src/types/domain';
import type { DesktopAPI } from '../src/types/global';
import type { BackupStatus, ExportFile, ExportResult } from '../src/types/files';
import type { Change } from '../src/services/planChanges';
import type { PlanData } from '../src/services/planSchema';

function listen<T>(channel: string, callback: (payload: T) => void) {
  const listener = (_event: Electron.IpcRendererEvent, data: T) => callback(data);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

const api = {
  commitChange: (change: Change): Promise<void> => ipcRenderer.invoke('db:commitChange', change),
  // Appearance & Backup / Restore
  getAppearanceSettings: (): Promise<AppearanceSettings | null> => ipcRenderer.invoke('db:getAppearanceSettings'),
  saveAppearanceSettings: (settings: AppearanceSettings): Promise<AppearanceSettings> => ipcRenderer.invoke('db:saveAppearanceSettings', settings),
  getFullBackup: (): Promise<PlanData> => ipcRenderer.invoke('db:getFullBackup'),
  importFullBackup: (): Promise<boolean> => ipcRenderer.invoke('db:importFullBackup'),
  backupStatus: (): Promise<BackupStatus> => ipcRenderer.invoke('backup:status'),
  retryBackup: (): Promise<BackupStatus> => ipcRenderer.invoke('backup:retry'),
  chooseBackupDirectory: (reset = false): Promise<BackupStatus> => ipcRenderer.invoke('backup:choose', reset),
  exportFile: (payload: ExportFile): Promise<ExportResult> => ipcRenderer.invoke('file:export', payload),
  exportPdfVector: (options: { orientation?: 'landscape' | 'portrait'; pageSize?: 'A4' | 'A3'; defaultFileName?: string; marginMode?: 'narrow' | 'normal' | 'wide' }): Promise<{ success: boolean; canceled?: boolean; filePath?: string; error?: string }> => ipcRenderer.invoke('pdf:exportVector', options),

  // Native Notifications Daemon & Dual Overlay Bridge
  showNativeNotification: (payload: { title: string; body: string; onlineUrl?: string; silent?: boolean }): Promise<boolean> => ipcRenderer.invoke('notification:showNative', payload),
  updateNotificationConfig: (config): Promise<boolean> =>
    ipcRenderer.invoke('notification:updateConfig', config),
  syncNotificationOverlay: (payload): Promise<boolean> =>
    ipcRenderer.invoke('notification:syncOverlay', payload),
  scheduleNotificationSnooze: (payload): Promise<boolean> =>
    ipcRenderer.invoke('notification:scheduleSnooze', payload),
  dismissNotificationAlert: (alertId: string): Promise<boolean> =>
    ipcRenderer.invoke('notification:dismissAlert', alertId),
  triggerNotificationTest: (payload?: { title?: string; body?: string; target?: 'auto' | 'in_app' | 'overlay' }): Promise<boolean> =>
    ipcRenderer.invoke('notification:triggerTest', payload),
  pickCustomSound: (): Promise<{ canceled: boolean; customSoundName?: string; customSoundFile?: string; error?: string }> =>
    ipcRenderer.invoke('notification:pickCustomSound'),
  removeCustomSound: (customSoundFile?: string): Promise<boolean> =>
    ipcRenderer.invoke('notification:removeCustomSound', customSoundFile),
  getCustomSoundDataUrl: (customSoundFile: string): Promise<string | null> =>
    ipcRenderer.invoke('notification:getCustomSoundDataUrl', customSoundFile),
  onNotificationAlert: callback => listen('notification:alert', callback),
  onNotificationConfigChanged: callback => listen('notification:configChanged', callback),
  onNotificationAction: callback => listen('notification:action', callback),

  // External System Browser Links
  openExternal: (url: string): Promise<boolean> => ipcRenderer.invoke('app:openExternal', url),

  // Window Controls (Minimize, Maximize / Restore, Close)
  minimizeWindow: (): void => ipcRenderer.send('window:minimize'),
  maximizeWindow: (): void => ipcRenderer.send('window:maximize'),
  onFlushRequested: (flush: () => Promise<boolean>) => listen<string>('window:flush', async id => {
    let ok = false;
    try { ok = await flush(); }
    finally { ipcRenderer.send('window:flushed', id, ok); }
  }),
  closeWindow: (): void => ipcRenderer.send('window:close'),
  isWindowMaximized: (): Promise<boolean> => ipcRenderer.invoke('window:isMaximized'),
  onWindowMaximizedChange: callback => listen('window:maximized-changed', callback),

  // Native Menu IPC Listeners
  onMenuTrigger: callback => listen('menu:trigger', callback),
  onMenuNavigate: callback => listen('menu:navigate', callback),
} satisfies DesktopAPI;

contextBridge.exposeInMainWorld('api', api);

export type ElectronAPI = typeof api;
