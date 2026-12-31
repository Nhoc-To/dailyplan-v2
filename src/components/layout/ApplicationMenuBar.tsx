import { BackupControls } from '../excel/BackupControls';
import React, { useState,useRef,useEffect } from 'react';
import { History, Search, Minus, Square, X, Copy } from 'lucide-react';

import { NavigationTabType } from '../../types/domain';
import { MenuBarMenus } from './MenuBarMenus';

interface ApplicationMenuBarProps {
  activeTab: NavigationTabType;
  onSelectTab: (tab: NavigationTabType) => void;
  onToggleTheme: () => void;
  isLmsMode: boolean;
  onToggleLmsMode: () => void;
  onOpenPdfModal: () => void;
  onExportCsv?: (scope: 'week' | 'all') => void;
  onExportXlsx?: (scope: 'week' | 'all') => void;
  onExportIcs?: (scope: 'week' | 'all') => void;
  saveStatus: 'saving' | 'saved' | 'error' | 'draft';
  onRetrySave: () => void;
  onExportBackup?: () => void;
  onImportBackup?: () => void;
  onResetAppearance: () => void;
  onResetExpandedDay: () => void;
  selectedCount?: number;
  onDeleteSelected?: () => void;
  onResetCheckboxes?: () => void;
  onOpenHistory?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onOpenCommandPalette?: () => void;
  onInspectElement?: (target: string, rect?: DOMRect) => void;
  onOpenShortcutsModal?: () => void;
  onShowAbout?: () => void;
}

export const ApplicationMenuBar: React.FC<ApplicationMenuBarProps> = ({
  activeTab,
  onSelectTab,
  onToggleTheme,
  isLmsMode,
  onToggleLmsMode,
  onOpenPdfModal,
  onExportCsv,
  onExportXlsx,
  onExportIcs,
  onExportBackup, saveStatus, onRetrySave,
  onImportBackup,
  onResetAppearance,
  onResetExpandedDay,
  selectedCount = 0,
  onDeleteSelected,
  onResetCheckboxes,
  onOpenHistory,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
  onOpenCommandPalette,
  onInspectElement,
  onOpenShortcutsModal,
  onShowAbout,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const menubarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.api?.isWindowMaximized) {
      window.api.isWindowMaximized().then(setIsMaximized).catch(() => {});
    }
    const unbindMax = window.api?.onWindowMaximizedChange?.(setIsMaximized);
    return () => {
      unbindMax?.();
    };
  }, []);

  const handleMinimize = () => {
    if (typeof window !== 'undefined' && window.api?.minimizeWindow) {
      window.api.minimizeWindow();
    }
  };

  const handleMaximize = () => {
    if (typeof window !== 'undefined' && window.api?.maximizeWindow) {
      window.api.maximizeWindow();
      setIsMaximized(prev => !prev);
    }
  };

  const handleClose = () => {
    if (typeof window !== 'undefined' && window.api?.closeWindow) {
      window.api.closeWindow();
    } else {
      window.close();
    }
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menubarRef.current && !menubarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  // Keyboard navigation: Escape closes menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && openMenu) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const toggleMenu = (menuName: string) => {
    setOpenMenu(prev => (prev === menuName ? null : menuName));
  };

  // VS Code desktop behavior: when one menu is open, hovering over adjacent items switches to them
  const handleMouseEnterMenu = (menuName: string) => {
    if (openMenu && openMenu !== menuName) {
      setOpenMenu(menuName);
    }
  };

  const handleAction = (cb?: () => void) => {
    setOpenMenu(null);
    if (cb) cb();
  };

  const backupDialog = React.useRef<HTMLDialogElement>(null);
  const [backupOpen, setBackupOpen] = React.useState(false);
  const searchLabel = 'Tìm việc trong tuần, môn học, mục tiêu và lệnh';

  return (
    <>
      <div
        className={`vscode-menubar ${isLmsMode ? 'lms-inspectable' : ''}`}
        data-inspect-label="Thanh Menu Trên (MenuBar)"
        ref={menubarRef}
        role="menubar"
        aria-label="Application Menu Bar"
        onDoubleClick={isLmsMode ? undefined : handleMaximize}
        onClickCapture={(e) => {
          if (isLmsMode && onInspectElement) {
            e.preventDefault();
            e.stopPropagation();
            onInspectElement('menuBar', e.currentTarget.getBoundingClientRect());
          }
        }}
      >
        {/* Left Section: App Logo & Classic Menu Items */}
        <div className="vscode-menu-left">
          {/* VS Code Style App Icon */}
          <div className="vscode-app-icon" title="DailyPlan V2">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
              <path d="m9 16 2 2 4-4"></path>
            </svg>
          </div>

          <dialog ref={backupDialog} aria-label="Sao lưu hằng ngày" onClose={() => setBackupOpen(false)}
            style={{ width: 440, maxWidth: '90vw', border: '1px solid var(--border-color)', borderRadius: 10, padding: 18,
              background: 'var(--bg-card)', color: 'var(--text-main)' }}>
            {backupOpen && <BackupControls />}
            <button type="button" className="drawer-secondary-btn" autoFocus onClick={() => backupDialog.current?.close()}>Đóng</button>
          </dialog>
          <MenuBarMenus onBackupSettings={() => { setBackupOpen(true); backupDialog.current?.showModal(); }}
            openMenu={openMenu} activeTab={activeTab} canUndo={canUndo} canRedo={canRedo} selectedCount={selectedCount}
            toggleMenu={toggleMenu} handleMouseEnterMenu={handleMouseEnterMenu} handleAction={handleAction}
            onSelectTab={onSelectTab} onToggleTheme={onToggleTheme} onToggleLmsMode={onToggleLmsMode}
            onOpenShortcutsModal={onOpenShortcutsModal} onShowAbout={onShowAbout} onOpenPdfModal={onOpenPdfModal}
            onExportCsv={onExportCsv} onExportXlsx={onExportXlsx} onExportIcs={onExportIcs}
            onExportBackup={onExportBackup} onImportBackup={onImportBackup} onResetAppearance={onResetAppearance}
            onResetExpandedDay={onResetExpandedDay} onDeleteSelected={onDeleteSelected}
            onResetCheckboxes={onResetCheckboxes} onOpenHistory={onOpenHistory} onUndo={onUndo} onRedo={onRedo}
          />
        </div>

        {/* Center Section: Contextual Search Pill */}
        <button type="button"
          className="vscode-command-center"
          onClick={() => {
            if (onOpenCommandPalette) onOpenCommandPalette();
          }}
          title={`Nhấp hoặc nhấn Ctrl+K để ${searchLabel.toLowerCase()}`}
          aria-label={searchLabel}
        >
          <Search size={12} className="command-search-icon" />
          <span className="command-subtitle">{searchLabel}</span>
          <span className="command-key-hint">Ctrl+K</span>
        </button>

        {/* Right Section: Compact VS Code Style Quick Actions & Desktop Window Controls */}
        <div className="vscode-menu-right">
          {saveStatus === 'error'
            ? <button type="button" className="vscode-history-pill-btn" role="alert" onClick={onRetrySave}>Chưa lưu · Thử lại</button>
            : <span role="status" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>{saveStatus === 'saving' ? 'Đang lưu…' : saveStatus === 'draft' ? 'TKB chưa lưu' : 'Đã lưu'}</span>}
          {/* Action History Quick Button */}
          {onOpenHistory && (
            <button
              type="button"
              className="vscode-history-pill-btn"
              onClick={onOpenHistory}
              title="Xem nhật ký lịch sử thao tác & hoàn tác (Ctrl+H)"
              aria-label="Lịch sử thao tác"
            >
              <History size={13} />
              <span>Lịch sử</span>
            </button>
          )}

          {/* Desktop Window Controls (Ngang hàng với MenuBar: Ẩn, Toàn màn, Tắt) */}
          <div className="vscode-window-controls" aria-label="Điều khiển cửa sổ">
            <button
              type="button"
              className="win-ctrl-btn minimize"
              onClick={handleMinimize}
              title="Ẩn xuống Taskbar"
              aria-label="Ẩn cửa sổ"
            >
              <Minus size={13} />
            </button>
            <button
              type="button"
              className="win-ctrl-btn maximize"
              onClick={handleMaximize}
              title={isMaximized ? 'Thu nhỏ cửa sổ' : 'Phóng to toàn màn hình'}
              aria-label={isMaximized ? 'Thu nhỏ' : 'Toàn màn hình'}
            >
              {isMaximized ? <Copy size={11} style={{ transform: 'rotate(180deg)' }} /> : <Square size={11} />}
            </button>
            <button
              type="button"
              className="win-ctrl-btn close"
              onClick={handleClose}
              title="Đóng ứng dụng (Alt+F4)"
              aria-label="Đóng ứng dụng"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
