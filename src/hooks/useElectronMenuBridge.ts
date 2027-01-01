import { version } from '../../package.json';
import { hasOpenDialog, isEditing } from '../utils/keyboardScope';
import { useEffect } from 'react';
import { NavigationTabType } from '../types/domain';

interface UseElectronMenuBridgeProps {
  activeTab: NavigationTabType;
  handleTabChange: (tab: NavigationTabType) => void;
  setShowPdfModal: (open: boolean) => void;
  handleExportXlsx: (scope: 'week' | 'all') => void;
  handleExportIcs: (scope: 'week' | 'all') => void;
  handleManualSave: () => void;
  handleExportBackup: () => void;
  handleImportBackup: () => void;
  handleDeleteSelectedTasksSynced: () => void;
  handleClearSelection: () => void;
  handleResetWeekCheckboxesSynced: () => void;
  toggleLmsMode: () => void;
  toggleCompactHeader: () => void;
  handleToggleTheme: () => void;
  resetAppearanceSettings: () => void;
  setShowShortcutsModal: (open: boolean) => void;
  setSelectedTaskIds: React.Dispatch<React.SetStateAction<Set<string>>>;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export function useElectronMenuBridge({
  activeTab,
  handleTabChange,
  setShowPdfModal,
  handleExportXlsx,
  handleExportIcs,
  handleManualSave,
  handleExportBackup,
  handleImportBackup,
  handleDeleteSelectedTasksSynced,
  handleClearSelection,
  handleResetWeekCheckboxesSynced,
  toggleLmsMode,
  toggleCompactHeader,
  handleToggleTheme,
  resetAppearanceSettings,
  setShowShortcutsModal,
  setSelectedTaskIds,
  addToast,
}: UseElectronMenuBridgeProps) {
  // Auto-clear multi-selection when clicking outside interactive task areas
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;
      if (
        target.closest('.vscode-menubar') ||
        target.closest('.batch-action-bar') ||
        target.closest('.batch-dropup-popover') ||
        target.closest('.color-wheel-popover') ||
        target.closest('.excel-formatting-strip') ||
        target.closest('.grid-sheet-row') ||
        target.closest('.gantt-event-box') ||
        target.closest('.modal-backdrop-overlay') ||
        target.closest('.appearance-drawer')
      ) {
        return;
      }
      setSelectedTaskIds(new Set());
    };

    document.addEventListener('mousedown', handleDocumentClick);
    return () => document.removeEventListener('mousedown', handleDocumentClick);
  }, [setSelectedTaskIds]);

  // Native Electron Menu IPC listener
  useEffect(() => {
    if (typeof window === 'undefined' || !window.api) return;

    const unbindNavigate = window.api.onMenuNavigate?.((tab: NavigationTabType) => {
      if (!hasOpenDialog()) handleTabChange(tab);
    });

    const unbindTrigger = window.api.onMenuTrigger?.((action: string) => {
      if (hasOpenDialog()) return;
      if (!['weekly', 'gantt'].includes(activeTab) && ['delete-selected', 'clear-selection', 'reset-checkboxes'].includes(action)) return;
      if (isEditing(document.activeElement) && ['delete-selected', 'clear-selection', 'reset-checkboxes', 'backup-import'].includes(action)) return;
      switch (action) {
        case 'pdf':
          setShowPdfModal(true);
          break;
        case 'export-xlsx-week':
          handleExportXlsx('week');
          break;
        case 'export-xlsx-all':
          handleExportXlsx('all');
          break;
        case 'export-ics-week':
          handleExportIcs('week');
          break;
        case 'export-ics-all':
          handleExportIcs('all');
          break;
        case 'manual-save':
          handleManualSave();
          break;
        case 'backup-export':
          handleExportBackup();
          break;
        case 'backup-import':
          handleImportBackup();
          break;
        case 'delete-selected':
          handleDeleteSelectedTasksSynced();
          break;
        case 'clear-selection':
          handleClearSelection();
          break;
        case 'reset-checkboxes':
          handleResetWeekCheckboxesSynced();
          break;
        case 'toggle-lms':
          toggleLmsMode();
          break;
        case 'toggle-compact-header':
          toggleCompactHeader();
          break;
        case 'toggle-theme':
          handleToggleTheme();
          break;
        case 'reset-appearance':
          resetAppearanceSettings();
          break;
        case 'about':
          addToast(`DailyPlan V2 - Lịch tuần & Mục tiêu năm (Phiên bản ${version})`, 'info');
          break;
        case 'help-shortcuts':
          setShowShortcutsModal(true);
          break;
      }
    });

    return () => {
      unbindNavigate?.();
      unbindTrigger?.();
    };
  }, [
    activeTab, handleTabChange,
    setShowPdfModal,
    handleExportXlsx,
    handleExportIcs,
    handleManualSave,
    handleExportBackup,
    handleImportBackup,
    handleDeleteSelectedTasksSynced,
    handleClearSelection,
    handleResetWeekCheckboxesSynced,
    toggleLmsMode,
    toggleCompactHeader,
    handleToggleTheme,
    resetAppearanceSettings,
    setShowShortcutsModal,
    addToast,
  ]);
}
