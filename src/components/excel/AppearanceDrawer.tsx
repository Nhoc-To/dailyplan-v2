import React from 'react';
import { Palette, X, RotateCcw, Undo2, Search, PanelLeft, PanelRight, Crosshair, Layers, Eye, Sliders, Type, Database } from 'lucide-react';
import { AppearanceSettings, ElementCustomStyle, NavigationTabType } from '../../types/domain';
import { LMS_INSPECT_LABELS } from '../../utils/lmsCapabilities';
import { useAppearanceDrawerState } from './drawer/useAppearanceDrawerState';
import { ThemeTab } from './drawer/ThemeTab';
import { GeometryTab } from './drawer/GeometryTab';
import { ElementsTab } from './drawer/ElementsTab';
import { TypographyTab } from './drawer/TypographyTab';
import { DataTab } from './drawer/DataTab';

interface AppearanceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppearanceSettings;
  historyCount?: number;
  onUndoSettings?: () => void;
  onUpdateSettings: (partial: Partial<AppearanceSettings>) => void;
  onResetSettings: () => void;
  onPreviewOriginal?: (active: boolean) => void;
  onUpdateElementStyle?: (elementKey: string, partial: Partial<ElementCustomStyle>) => void;
  onResetElementStyle?: (elementKey: string) => void;
  onSaveProfile?: (name: string) => void;
  onApplyProfile?: (profileId: string) => void;
  onDeleteProfile?: (profileId: string) => void;
  onUpdateProfile?: (profileId: string) => void;
  onRenameProfile?: (profileId: string, newName: string) => void;
  isInspectPicking?: boolean;
  onToggleInspectPicking?: () => void;
  activeInspectTarget?: string | null;
  onSelectInspectTarget?: (target: string) => void;
  onClearInspectTarget?: () => void;
  activeViewTab?: NavigationTabType;
  onNavigateTab?: (tab: NavigationTabType) => void;
  onApplyHarmonicPalette?: (areaColors: string[]) => void;
  onOpenPdfModal?: () => void;
  onExportCsv?: (scope?: 'week' | 'all') => void;
  onExportXlsx?: (scope: 'week' | 'all') => void;
  onExportIcs?: (scope: 'week' | 'all') => void;
  onTestNotification?: (target?: 'in_app' | 'overlay') => void;
  onOpenWeekAnchor: () => void;
  onOpenNotificationCenter?: () => void;
}

export type DrawerContext = AppearanceDrawerProps & ReturnType<typeof useAppearanceDrawerState>;

export const AppearanceDrawer: React.FC<AppearanceDrawerProps> = props => {
  const { isOpen, onClose, historyCount = 0, onUndoSettings, onResetSettings, onPreviewOriginal,
    isInspectPicking = false, onToggleInspectPicking, activeInspectTarget, onClearInspectTarget, onUpdateSettings } = props;
  const state = useAppearanceDrawerState(props);
  const ctx = { ...props, ...state, isInspectPicking };
  const { activeTab, searchQuery, setSearchQuery, isDraggingSlider, toastMessage, handleSwitchDrawerTab,
    matchingControls, setShowAdvancedGeo, dockSide, confirmResetPending, setConfirmResetPending, showToast } = state;

  return (
    <div
      className={`appearance-drawer ${isOpen ? 'open' : ''} ${dockSide === 'left' ? 'dock-left' : ''} ${isDraggingSlider ? 'is-dragging-slider' : ''}`}
    >
      {/* Header */}
      <div className="drawer-header">
        <div className="drawer-title-box">
          <Palette size={17} color="var(--accent-color, #38bdf8)" />
          <span>Tùy chỉnh giao diện</span>
        </div>
        <div className="drawer-header-actions">
          {onToggleInspectPicking && (
            <button
              type="button"
              className={`drawer-inspect-pill-btn ${isInspectPicking ? 'active' : ''}`}
              onClick={onToggleInspectPicking}
              title={isInspectPicking ? 'Tắt chọn trực tiếp (Esc)' : 'Chọn phần tử trực tiếp trên màn hình'}
            >
              <Crosshair size={13} />
              <span>Chọn khối</span>
            </button>
          )}
          <button
            type="button"
            className="drawer-close-btn"
            onClick={() => onUpdateSettings({ drawerDockSide: dockSide === 'right' ? 'left' : 'right' })}
            title={dockSide === 'right' ? 'Ghim bảng sang Trái' : 'Ghim bảng sang Phải'}
          >
            {dockSide === 'right' ? <PanelLeft size={14} /> : <PanelRight size={14} />}
          </button>
          <button type="button" className="drawer-close-btn" onClick={onClose} title="Đóng bảng cài đặt (F2)">
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Pinned Control Search Bar */}
      <div className="drawer-search-bar">
        <Search size={13} color="var(--text-muted)" />
        <input
          type="text"
          className="drawer-search-input"
          placeholder="Tìm nhanh cài đặt (màu sắc, bo góc, thông báo...)"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button type="button" className="control-reset-mini-btn" onClick={() => setSearchQuery('')} title="Xóa tìm kiếm">
            <X size={11} />
          </button>
        )}
      </div>

      {matchingControls.length > 0 && (
        <div className="drawer-search-results">
          {matchingControls.map(ctrl => (
            <button
              key={ctrl.label}
              type="button"
              className="drawer-search-chip"
              onClick={() => {
                handleSwitchDrawerTab(ctrl.tab);
                if (ctrl.expandAdv && ctrl.tab === 'geometry') {
                  setShowAdvancedGeo(true);
                }
                setSearchQuery('');
              }}
            >
              {ctrl.label}
            </button>
          ))}
        </div>
      )}

      {/* Inspector Picking Mode Banner */}
      {isInspectPicking && (
        <div className="drawer-inspect-banner">
          <span>Đang bật chọn trực tiếp — bấm vào bất kỳ khối nào để chỉnh, nhấn Esc để tắt</span>
          {onToggleInspectPicking && (
            <button type="button" className="drawer-search-chip" onClick={onToggleInspectPicking}>
              Tắt
            </button>
          )}
        </div>
      )}

      {/* Level 3: Active Inspect Target Callout */}
      {activeInspectTarget && (
        <div className="drawer-inspect-callout">
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Crosshair size={13} color="var(--accent-color, #38bdf8)" />
            Đang chỉnh: <strong>{LMS_INSPECT_LABELS[activeInspectTarget] || activeInspectTarget}</strong>
          </span>
          {onClearInspectTarget && (
            <button type="button" className="control-reset-mini-btn" onClick={onClearInspectTarget} title="Bỏ chọn">
              <X size={11} />
            </button>
          )}
        </div>
      )}

      {toastMessage && (
        <div className={`drawer-toast-banner toast-${toastMessage.type}`}>
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* 5 Groups Navigation */}
      <div className="drawer-tabs-nav">
        <button type="button" className={`drawer-tab-btn ${activeTab === 'themes' ? 'active' : ''}`} onClick={() => handleSwitchDrawerTab('themes')}>
          <Palette size={12} style={{ marginRight: 3 }} />
          Màu
        </button>
        <button type="button" className={`drawer-tab-btn ${activeTab === 'geometry' ? 'active' : ''}`} onClick={() => handleSwitchDrawerTab('geometry')}>
          <Sliders size={12} style={{ marginRight: 3 }} />
          Khối
        </button>
        <button type="button" className={`drawer-tab-btn ${activeTab === 'elements' ? 'active' : ''}`} onClick={() => handleSwitchDrawerTab('elements')}>
          <Layers size={12} style={{ marginRight: 3 }} />
          Phần tử
        </button>
        <button type="button" className={`drawer-tab-btn ${activeTab === 'typography' ? 'active' : ''}`} onClick={() => handleSwitchDrawerTab('typography')}>
          <Type size={12} style={{ marginRight: 3 }} />
          Chữ
        </button>
        <button type="button" className={`drawer-tab-btn ${activeTab === 'data' ? 'active' : ''}`} onClick={() => handleSwitchDrawerTab('data')}>
          <Database size={12} style={{ marginRight: 3 }} />
          Dữ liệu
        </button>
      </div>

      {/* Drawer Body */}
      <div className="drawer-body-content">

        {activeTab === 'themes' && <ThemeTab ctx={ctx} />}
        {activeTab === 'geometry' && <GeometryTab ctx={ctx} />}
        {activeTab === 'data' && <DataTab ctx={ctx} />}
        {activeTab === 'elements' && <ElementsTab ctx={ctx} />}
        {activeTab === 'typography' && <TypographyTab ctx={ctx} />}
      </div>

      {/* Sticky Footer: 2-Step Safe Reset, Hold-to-Compare & Persistent Undo */}
      <div className="drawer-sticky-footer">
        <button
          type="button"
          className={`drawer-footer-btn btn-reset ${confirmResetPending ? 'is-confirm-active' : ''}`}
          style={
            confirmResetPending
              ? { borderColor: '#ef4444', background: 'rgba(239, 68, 68, 0.18)', color: '#ef4444', fontWeight: 700 }
              : undefined
          }
          onClick={() => {
            if (!confirmResetPending) {
              setConfirmResetPending(true);
              setTimeout(() => setConfirmResetPending(false), 3000);
              return;
            }
            setConfirmResetPending(false);
            onResetSettings();
            showToast('Đã khôi phục toàn bộ giao diện về mặc định!', 'info');
          }}
          title={confirmResetPending ? 'Nhấn thêm lần nữa để xác nhận đặt lại gốc' : 'Khôi phục toàn bộ giao diện về mặc định'}
        >
          <RotateCcw size={12} />
          <span>{confirmResetPending ? 'Xác nhận?' : 'Đặt lại'}</span>
        </button>

        {onPreviewOriginal && (
          <button
            type="button"
            className="drawer-footer-btn"
            onPointerDown={() => onPreviewOriginal(true)}
            onPointerUp={() => onPreviewOriginal(false)}
            onPointerLeave={() => onPreviewOriginal(false)}
            title="Nhấn giữ để so sánh với giao diện gốc mặc định"
          >
            <Eye size={12} />
            <span>So sánh</span>
          </button>
        )}

        <button
          type="button"
          className="drawer-footer-btn btn-undo"
          disabled={historyCount === 0}
          onClick={() => onUndoSettings?.()}
          title="Hoàn tác cấu hình giao diện vừa thay đổi"
        >
          <Undo2 size={12} />
          <span>Hoàn tác ({historyCount})</span>
        </button>
      </div>
    </div>
  );
};

