import React from 'react';
import { NavigationTabType } from '../../types/domain';

interface MenuBarMenusProps {
  openMenu: string | null;
  activeTab: NavigationTabType;
  canUndo?: boolean;
  canRedo?: boolean;
  selectedCount?: number;
  toggleMenu: (name: string) => void;
  handleMouseEnterMenu: (name: string) => void;
  handleAction: (cb?: () => void) => void;
  onSelectTab: (tab: NavigationTabType) => void;
  onToggleTheme?: () => void;
  onToggleLmsMode?: () => void;
  onOpenShortcutsModal?: () => void;
  onShowAbout?: () => void;
  onOpenPdfModal: () => void;
  onExportCsv?: (scope: 'week' | 'all') => void;
  onExportXlsx?: (scope: 'week' | 'all') => void;
  onExportIcs?: (scope: 'week' | 'all') => void;
  onBackupSettings: () => void;
  onExportBackup?: () => void;
  onImportBackup?: () => void;
  onResetAppearance?: () => void;
  onResetExpandedDay?: () => void;
  onDeleteSelected?: () => void;
  onResetCheckboxes?: () => void;
  onOpenHistory?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
}

export const MenuBarMenus: React.FC<MenuBarMenusProps> = ({
  openMenu,
  activeTab,
  canUndo = false,
  canRedo = false,
  selectedCount = 0,
  toggleMenu,
  handleMouseEnterMenu,
  handleAction,
  onSelectTab,
  onToggleTheme,
  onToggleLmsMode,
  onOpenShortcutsModal,
  onShowAbout,
  onOpenPdfModal,
  onExportCsv,
  onExportXlsx,
  onExportIcs,
  onBackupSettings, onExportBackup,
  onImportBackup,
  onResetAppearance,
  onResetExpandedDay,
  onDeleteSelected,
  onResetCheckboxes,
  onOpenHistory,
  onUndo,
  onRedo,
}) => {
  const trigger = (id: string, label: string) => (
    <button
      type="button"
      className={`vscode-menu-btn ${openMenu === id ? 'active' : ''}`}
      onClick={() => toggleMenu(id)}
      onMouseEnter={() => handleMouseEnterMenu(id)}
      aria-haspopup="true"
      aria-expanded={openMenu === id}
    >
      {label}
    </button>
  );

  return (
    <>
      <div className="vscode-menu-item-wrapper">
        {trigger('file', 'Tệp')}
        {openMenu === 'file' && (
          <div className="vscode-popup-menu" role="menu">
            <button type="button" className="vscode-menu-row" onClick={() => handleAction(onOpenPdfModal)}>
              <span className="row-label">Xuất bản in (PDF)...</span>
              <span className="row-shortcut">Ctrl+P</span>
            </button>
            {onExportXlsx && (
              <>
                <button type="button" className="vscode-menu-row" onClick={() => handleAction(() => onExportXlsx('week'))}>
                  <span className="row-label">Xuất Excel (.xlsx) — Tuần đang xem</span>
                </button>
                <button type="button" className="vscode-menu-row" onClick={() => handleAction(() => onExportXlsx('all'))}>
                  <span className="row-label">Xuất Excel (.xlsx) — Toàn bộ dữ liệu</span>
                </button>
              </>
            )}
            {onExportIcs && (
              <>
                <button type="button" className="vscode-menu-row" onClick={() => handleAction(() => onExportIcs('week'))}>
                  <span className="row-label">Xuất lịch iCalendar (.ics) — Tuần đang xem</span>
                </button>
                <button type="button" className="vscode-menu-row" onClick={() => handleAction(() => onExportIcs('all'))}>
                  <span className="row-label">Xuất lịch iCalendar (.ics) — Toàn bộ</span>
                </button>
              </>
            )}
            {onExportCsv && (
              <>
                <button type="button" className="vscode-menu-row" onClick={() => handleAction(() => onExportCsv('week'))}>
                  <span className="row-label">Xuất CSV UTF-8 (.csv) — Tuần đang xem</span>
                </button>
                <button type="button" className="vscode-menu-row" onClick={() => handleAction(() => onExportCsv('all'))}>
                  <span className="row-label">Xuất CSV UTF-8 (.csv) — Toàn bộ</span>
                </button>
              </>
            )}
            <div className="vscode-menu-separator" />
            <button type="button" className="vscode-menu-row" onClick={() => handleAction(onBackupSettings)}>
              <span className="row-label">Sao lưu hằng ngày và thư mục…</span>
            </button>
            {onExportBackup && (
              <button type="button" className="vscode-menu-row" onClick={() => handleAction(onExportBackup)}>
                <span className="row-label">Sao lưu toàn bộ dữ liệu (JSON)...</span>
                <span className="row-shortcut">Ctrl+Shift+S</span>
              </button>
            )}
            {onImportBackup && (
              <button type="button" className="vscode-menu-row" onClick={() => handleAction(onImportBackup)}>
                <span className="row-label">Nạp dữ liệu từ file JSON...</span>
                <span className="row-shortcut">Ctrl+O</span>
              </button>
            )}
            <div className="vscode-menu-separator" />
            <button
              type="button"
              className="vscode-menu-row"
              onClick={() => handleAction(() => {
                if (window.api?.closeWindow) window.api.closeWindow();
                else window.close();
              })}
            >
              <span className="row-label">Đóng ứng dụng</span>
              <span className="row-shortcut">Alt+F4</span>
            </button>
          </div>
        )}
      </div>

      <div className="vscode-menu-item-wrapper">
        {trigger('edit', 'Chỉnh sửa')}
        {openMenu === 'edit' && (
          <div className="vscode-popup-menu" role="menu">
            <button type="button" className="vscode-menu-row" disabled={!canUndo} onClick={() => handleAction(onUndo)}>
              <span className="row-label">Hoàn tác (Undo)</span>
              <span className="row-shortcut">Ctrl+Z</span>
            </button>
            <button type="button" className="vscode-menu-row" disabled={!canRedo} onClick={() => handleAction(onRedo)}>
              <span className="row-label">Làm lại (Redo)</span>
              <span className="row-shortcut">Ctrl+Y</span>
            </button>
            <div className="vscode-menu-separator" />
            {onDeleteSelected && (
              <button type="button" className="vscode-menu-row" disabled={selectedCount === 0} onClick={() => handleAction(onDeleteSelected)}>
                <span className="row-label">Xóa các việc đã chọn {selectedCount > 0 ? `(${selectedCount})` : ''}</span>
                <span className="row-shortcut">Delete</span>
              </button>
            )}
            {onResetCheckboxes && (activeTab === 'weekly' || activeTab === 'gantt') && (
              <button type="button" className="vscode-menu-row" onClick={() => handleAction(onResetCheckboxes)}>
                <span className="row-label">Đặt lại checkbox hoàn thành tuần này</span>
              </button>
            )}
            {onOpenHistory && (
              <>
                <div className="vscode-menu-separator" />
                <button type="button" className="vscode-menu-row" onClick={() => handleAction(onOpenHistory)}>
                  <span className="row-label">Mở Lịch sử thao tác...</span>
                  <span className="row-shortcut">Ctrl+H</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <div className="vscode-menu-item-wrapper">
        {trigger('view', 'Màn hình')}
        {openMenu === 'view' && (
          <div className="vscode-popup-menu" role="menu">
            {([
              ['weekly', 'Lịch tuần', 'Alt+1'],
              ['gantt', 'Lịch theo giờ', 'Alt+2'],
              ['schedule', 'Thời khóa biểu học kỳ', 'Alt+3'],
              ['yearly', 'Mục tiêu năm', 'Alt+4'],
              ['analytics', 'Báo cáo tiến độ', 'Alt+5'],
            ] as const).map(([tab, label, key]) => (
              <button
                key={tab}
                type="button"
                className={`vscode-menu-row ${activeTab === tab ? 'active-checked' : ''}`}
                onClick={() => handleAction(() => onSelectTab(tab))}
              >
                <span className="row-label">{label}</span>
                <span className="row-shortcut">{key}</span>
              </button>
            ))}
            <div className="vscode-menu-separator" />
            <button type="button" className="vscode-menu-row" onClick={() => handleAction(onResetExpandedDay)}>
              <span className="row-label">Chế độ hiển thị: Lưới 8 ô cân bằng</span>
            </button>
          </div>
        )}
      </div>

      <div className="vscode-menu-item-wrapper">
        {trigger('appearance', 'Giao diện')}
        {openMenu === 'appearance' && (
          <div className="vscode-popup-menu" role="menu">
            <button type="button" className="vscode-menu-row" onClick={() => handleAction(onToggleLmsMode)}>
              <span className="row-label">Bật/Tắt tùy chỉnh giao diện</span>
              <span className="row-shortcut">F2</span>
            </button>
            <button type="button" className="vscode-menu-row" onClick={() => handleAction(onToggleTheme)}>
              <span className="row-label">Chuyển Giao diện Sáng / Tối</span>
              <span className="row-shortcut">Ctrl+T</span>
            </button>
            <div className="vscode-menu-separator" />
            <button type="button" className="vscode-menu-row" onClick={() => handleAction(onResetAppearance)}>
              <span className="row-label">Khôi phục giao diện gốc mặc định</span>
            </button>
          </div>
        )}
      </div>

      <div className="vscode-menu-item-wrapper">
        {trigger('help', 'Trợ giúp')}
        {openMenu === 'help' && (
          <div className="vscode-popup-menu" role="menu">
            <button type="button" className="vscode-menu-row" onClick={() => handleAction(onOpenShortcutsModal)}>
              <span className="row-label">Tài liệu phím tắt & Hướng dẫn</span>
              <span className="row-shortcut">F1</span>
            </button>
            <div className="vscode-menu-separator" />
            <button type="button" className="vscode-menu-row" onClick={() => handleAction(onShowAbout)}>
              <span className="row-label">Về DailyPlan V2...</span>
            </button>
          </div>
        )}
      </div>
    </>
  );
};
