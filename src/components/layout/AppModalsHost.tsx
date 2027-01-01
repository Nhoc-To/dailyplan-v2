import type { InspectPopoverAnchor } from '../../hooks/useAppearanceSettings';
import type { ActionHistoryEntry, DayType, OverlayThemePalette } from '../../types/domain';
import React from 'react';
import { AppearanceSettings, Area, Category, ElementCustomStyle, GridTask, NavigationTabType, Schedule, WeekScheduleOverride } from '../../types/domain';
import { LmsElementPopover } from '../excel/LmsElementPopover';
import { FloatingBatchActionBar } from '../excel/FloatingBatchActionBar';
import { ActionHistoryDrawer } from '../common/ActionHistoryDrawer';
import { ToastContainer, ToastMessage } from '../common/Toast';
import { FloatingReminderStack } from '../notifications/FloatingReminderStack';
import { ReminderNotification } from '../../utils/notificationScheduler';

const AppearanceDrawer = React.lazy(() => import('../excel/AppearanceDrawer').then(m => ({ default: m.AppearanceDrawer })));
const NotificationCenterModal = React.lazy(() => import('../notifications/NotificationCenterModal').then(m => ({ default: m.NotificationCenterModal })));
const ScheduleOverrideModal = React.lazy(() => import('../schedule/ScheduleOverrideModal').then(m => ({ default: m.ScheduleOverrideModal })));
const CommandPaletteModal = React.lazy(() => import('../common/CommandPaletteModal').then(m => ({ default: m.CommandPaletteModal })));
const KeyboardShortcutsModal = React.lazy(() => import('../common/KeyboardShortcutsModal').then(m => ({ default: m.KeyboardShortcutsModal })));

interface AppModalsHostProps {
  selectedTaskIdsSize: number;
  areas: Area[];
  categories: Category[];
  weekTasks: GridTask[];
  schedules: Schedule[];
  theme: 'dark' | 'light';
  activeTab: NavigationTabType;
  isLmsMode: boolean;
  isInspectPicking: boolean;
  appearanceSettings: AppearanceSettings;
  historyCount: number;
  inspectPopover: InspectPopoverAnchor | null;
  activeInspectTarget: string | null;
  showShortcutsModal: boolean;
  showCommandPalette: boolean;
  showOverrideModal: boolean;
  overrideModalTask: GridTask | null;
  showNotificationCenter: boolean;
  isOpenHistory: boolean;
  actionHistory: ActionHistoryEntry[];
  reminders: ReminderNotification[];
  notificationHistory: ReminderNotification[];
  overlayPalette: OverlayThemePalette;
  toasts: ToastMessage[];
  onCloseLmsMode: () => void;
  onOpenLmsMode: () => void;
  onUndoAppearance: () => void;
  onUpdateAppearance: (partial: Partial<AppearanceSettings>) => void;
  onResetAppearance: () => void;
  onPreviewOriginal: (active: boolean) => void;
  onUpdateElementStyle: (key: string, partial: Partial<ElementCustomStyle>) => void;
  onResetElementStyle: (key: string) => void;
  onSaveProfile: (name: string) => void;
  onApplyProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onUpdateProfile: (id: string) => void;
  onRenameProfile: (id: string, name: string) => void;
  onToggleInspectPicking: () => void;
  onSetActiveInspectTarget: (target: string | null) => void;
  onSetInspectPopover: (val: InspectPopoverAnchor | null) => void;
  onTabChange: (tab: NavigationTabType, target?: string) => void;
  onApplyHarmonicColors: (colors: string[]) => void;
  onOpenPdfModal: () => void;
  onExportCsv: (scope?: 'week' | 'all') => void;
  onExportXlsx: (scope: 'week' | 'all') => void;
  onExportIcs: (scope: 'week' | 'all') => void;
  onExportBackup: () => void;
  onImportBackup: () => void;
  onToggleTheme: () => void;
  onJumpCurrentWeek: () => void;
  onSelectCommandTask: (task: GridTask) => void;
  onOpenShortcuts: () => void;
  onCloseShortcuts: () => void;
  onCloseCommandPalette: () => void;
  onCloseOverrideModal: () => void;
  onSaveOverride: (scheduleId: string, override: WeekScheduleOverride | null) => Promise<boolean>;
  onCloseHistory: () => void;
  onUndoAction: (entry: ActionHistoryEntry) => void;
  onClearHistory: () => void;
  onDeleteSelected: () => void;
  onClearSelection: () => void;
  onToggleCompleteSelected: () => void;
  onBatchMoveToDay: (dayType: DayType) => void;
  onBatchAssignCategory: (catId: string) => void;
  onBatchApplyColor: (patch: { bgColor?: string | null; textColor?: string | null }) => void;
  onBatchToggleRecurring: () => void;
  onDismissReminder: (id: string) => void;
  onPostponeCurfew: () => void;
  onSnoozeReminder: (alert: ReminderNotification, minutes?: number) => void;
  onCompleteTaskById: (taskId: string) => void;
  onTestNotification: (target?: 'in_app' | 'overlay') => void;
  onOpenWeekAnchor: () => void;
  onOpenNotificationCenter: () => void;
  onCloseNotificationCenter: () => void;
  onClearNotificationHistory: () => void;
  onShowToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onRemoveToast: (id: string) => void;
}

export const AppModalsHost: React.FC<AppModalsHostProps> = p => (
  <>
    <FloatingBatchActionBar
      selectedCount={p.selectedTaskIdsSize} areas={p.areas} categories={p.categories}
      onDeleteSelected={p.onDeleteSelected} onClearSelection={p.onClearSelection}
      onToggleCompleteSelected={p.onToggleCompleteSelected} onBatchMoveToDay={p.onBatchMoveToDay}
      onBatchAssignCategory={p.onBatchAssignCategory} onBatchApplyColor={p.onBatchApplyColor}
      onBatchToggleRecurring={p.onBatchToggleRecurring}
    />
    {p.isLmsMode && <React.Suspense fallback={null}><AppearanceDrawer
      isOpen={p.isLmsMode} onClose={p.onCloseLmsMode} settings={p.appearanceSettings} historyCount={p.historyCount}
      onUndoSettings={p.onUndoAppearance} onUpdateSettings={p.onUpdateAppearance} onResetSettings={p.onResetAppearance}
      onPreviewOriginal={p.onPreviewOriginal} onUpdateElementStyle={p.onUpdateElementStyle} onResetElementStyle={p.onResetElementStyle}
      onSaveProfile={p.onSaveProfile} onApplyProfile={p.onApplyProfile} onDeleteProfile={p.onDeleteProfile}
      onUpdateProfile={p.onUpdateProfile} onRenameProfile={p.onRenameProfile} isInspectPicking={p.isInspectPicking}
      onToggleInspectPicking={p.onToggleInspectPicking} activeInspectTarget={p.activeInspectTarget}
      onSelectInspectTarget={key => { p.onSetInspectPopover(null); p.onSetActiveInspectTarget(key); }}
      onClearInspectTarget={() => { p.onSetInspectPopover(null); p.onSetActiveInspectTarget(null); }}
      activeViewTab={p.activeTab} onNavigateTab={p.onTabChange} onApplyHarmonicPalette={p.onApplyHarmonicColors}
      onOpenPdfModal={p.onOpenPdfModal} onExportCsv={p.onExportCsv} onExportXlsx={p.onExportXlsx} onExportIcs={p.onExportIcs}
      onOpenWeekAnchor={p.onOpenWeekAnchor} onTestNotification={p.onTestNotification} onOpenNotificationCenter={p.onOpenNotificationCenter}
    /></React.Suspense>}
    {p.isLmsMode && p.inspectPopover && (
      <LmsElementPopover
        anchor={p.inspectPopover} styleValue={p.appearanceSettings.customElementStyles?.[p.inspectPopover.target]}
        onUpdate={p.onUpdateElementStyle} onReset={p.onResetElementStyle}
        onOpenDrawerElementsTab={key => { p.onSetActiveInspectTarget(key); p.onSetInspectPopover(null); }}
        onClose={() => p.onSetInspectPopover(null)}
      />
    )}
    {p.showShortcutsModal && <React.Suspense fallback={null}><KeyboardShortcutsModal isOpen={p.showShortcutsModal} onClose={p.onCloseShortcuts} /></React.Suspense>}
    <ActionHistoryDrawer isOpen={p.isOpenHistory} onClose={p.onCloseHistory} history={p.actionHistory} onUndoAction={p.onUndoAction} onClearHistory={p.onClearHistory} />
    {p.showCommandPalette && <React.Suspense fallback={null}><CommandPaletteModal
      isOpen={p.showCommandPalette} onClose={p.onCloseCommandPalette} tasks={p.weekTasks} schedules={p.schedules} areas={p.areas} categories={p.categories} currentTheme={p.theme}
      onSelectTask={p.onSelectCommandTask} onNavigateTab={p.onTabChange} onToggleTheme={p.onToggleTheme} onOpenAppearance={p.onOpenLmsMode}
      onOpenPdf={p.onOpenPdfModal} onExportBackup={p.onExportBackup} onImportBackup={p.onImportBackup} onOpenShortcuts={p.onOpenShortcuts}
      onExportCsv={p.onExportCsv} onExportXlsx={p.onExportXlsx} onExportIcs={p.onExportIcs} onJumpCurrentWeek={p.onJumpCurrentWeek}
    /></React.Suspense>}
    {p.showOverrideModal && <React.Suspense fallback={null}><ScheduleOverrideModal
      isOpen={p.showOverrideModal} onClose={p.onCloseOverrideModal} task={p.overrideModalTask}
      schedule={p.schedules.find(s => s.id === p.overrideModalTask?.scheduleId)}
      sharedStart={p.appearanceSettings.customWeek1StartDate}
      onSaveOverride={p.onSaveOverride}
    /></React.Suspense>}
    <FloatingReminderStack
      reminders={p.reminders} onDismiss={p.onDismissReminder} onPostponeCurfew={p.onPostponeCurfew}
      onSnooze={p.onSnoozeReminder} notificationSettings={p.appearanceSettings.notificationSettings}
      isLmsMode={p.isInspectPicking} onInspectElement={p.onOpenLmsMode} displayStyle={p.appearanceSettings.notificationSettings?.displayStyle || 'full'}
      onCompleteTask={p.onCompleteTaskById}
    />
    {p.showNotificationCenter && <React.Suspense fallback={null}><NotificationCenterModal
      isOpen={p.showNotificationCenter} onClose={p.onCloseNotificationCenter}
      settings={p.appearanceSettings.notificationSettings} palette={p.overlayPalette} history={p.notificationHistory}
      onChangeSettings={next => p.onUpdateAppearance({ notificationSettings: next })}
      onTestNotification={p.onTestNotification} onCompleteTask={p.onCompleteTaskById}
      onSnooze={p.onSnoozeReminder} onClearHistory={p.onClearNotificationHistory}
      onShowToast={(msg, type = 'info') => p.onShowToast(msg, type)}
    /></React.Suspense>}
    <ToastContainer toasts={p.toasts} onDismiss={p.onRemoveToast} />
  </>
);
