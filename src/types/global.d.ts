import type { ReminderNotification } from '../utils/notificationScheduler';
import type { BackupStatus, ExportFile, ExportResult } from './files';
import type { Change } from '../services/planChanges';
import type { PlanData } from '../services/planSchema';
import { DayType, GridTask, AppearanceSettings, NotificationSettings, OverlayThemePalette } from './domain';

export interface NotificationAction {
  type: string;
  taskId?: string;
  alertId?: string;
  minutes?: number;
  alert?: ReminderNotification;
  tab?: string;
}

export interface DesktopAPI {
  onFlushRequested: (flush: () => Promise<boolean>) => () => void;
  commitChange: (change: Change) => Promise<void>;
  // Backup & Restore
  getAppearanceSettings?: () => Promise<AppearanceSettings | null>;
  saveAppearanceSettings?: (settings: AppearanceSettings) => Promise<AppearanceSettings>;
  getFullBackup: () => Promise<PlanData>;
  importFullBackup: () => Promise<boolean>;
  backupStatus: () => Promise<BackupStatus>;
  retryBackup: () => Promise<BackupStatus>;
  chooseBackupDirectory: (reset?: boolean) => Promise<BackupStatus>;
  exportFile: (payload: ExportFile) => Promise<ExportResult>;
  exportPdfVector?: (options: { orientation?: 'landscape' | 'portrait'; pageSize?: 'A4' | 'A3'; defaultFileName?: string; marginMode?: 'narrow' | 'normal' | 'wide' }) => Promise<{ success: boolean; canceled?: boolean; filePath?: string; error?: string }>;

  // Native Notifications & Dual Overlay Bridge
  showNativeNotification?: (payload: { title: string; body: string; onlineUrl?: string; silent?: boolean }) => Promise<boolean>;
  updateNotificationConfig?: (config: NotificationSettings) => Promise<boolean>;
  syncNotificationOverlay?: (payload: { reminders: ReminderNotification[]; palette: OverlayThemePalette }) => Promise<boolean>;
  scheduleNotificationSnooze?: (payload: { alert: ReminderNotification; minutes: number }) => Promise<boolean>;
  dismissNotificationAlert?: (alertId: string) => Promise<boolean>;
  triggerNotificationTest?: (payload?: { title?: string; body?: string; target?: 'auto' | 'in_app' | 'overlay' }) => Promise<boolean>;
  pickCustomSound?: () => Promise<{ canceled: boolean; customSoundName?: string; customSoundFile?: string; error?: string }>;
  removeCustomSound?: (customSoundFile?: string) => Promise<boolean>;
  getCustomSoundDataUrl?: (customSoundFile: string) => Promise<string | null>;
  onNotificationAlert?: (callback: (alert: ReminderNotification) => void) => () => void;
  onNotificationConfigChanged?: (callback: (config: NotificationSettings) => void) => () => void;
  onNotificationAction?: (callback: (action: NotificationAction) => void) => () => void;

  // External System Browser Links
  openExternal?: (url: string) => Promise<boolean>;

  // Desktop Window Controls
  minimizeWindow?: () => void;
  maximizeWindow?: () => void;
  closeWindow?: () => void;
  isWindowMaximized?: () => Promise<boolean>;
  onWindowMaximizedChange?: (callback: (maximized: boolean) => void) => () => void;

  // Native Menu Listeners
  onMenuTrigger?: (callback: (action: string) => void) => () => void;
  onMenuNavigate?: (callback: (tab: 'weekly' | 'gantt' | 'schedule' | 'yearly' | 'analytics') => void) => () => void;
}

declare global {
  interface Window {
    __dailyPlanDragTask?: {
      id: string;
      title: string;
      durationMins?: number;
      isCluster?: boolean;
      cluster?: GridTask[];
      anchorDayType?: DayType;
      anchorStartMins?: number;
      anchorDateStr?: string;
    };
    api?: DesktopAPI;
    queryLocalFonts?: () => Promise<Array<{ family: string }>>;
  }
}
