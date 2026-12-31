import { BackupControls } from '../BackupControls';
import type { DrawerContext } from '../AppearanceDrawer';
import React from 'react';
import { Bell, Calendar, Copy, Download, FileSpreadsheet, Printer, Upload } from 'lucide-react';
import { generateCustomThemeCss } from '../../../utils/themeApplier';

export const DataTab: React.FC<{ ctx: DrawerContext }> = ({ ctx }) => {
  const {
    settings, onOpenWeekAnchor, showToast, notifCfg, onOpenNotificationCenter, onTestNotification,
    exportScope, setExportScope, onOpenPdfModal, onExportCsv, onExportXlsx, onExportIcs,
    handleExportThemeJson, handleImportThemeJson,
  } = ctx;

  return (
    <>
            <span className="drawer-section-title">THÔNG BÁO & NHẮC LỊCH</span>
            <div className="control-item-card" style={{ gap: 8 }}>
              <div className="control-label-row" style={{ fontSize: '0.78rem' }}>
                <span>Trạng thái:</span>
                <strong>{notifCfg.enabled !== false ? 'Đang bật nhắc lịch' : 'Đang tắt'}</strong>
              </div>
              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                Nhắc trước việc cá nhân: <strong>{notifCfg.leadMinutes ?? 15}p</strong> · Lịch học:{' '}
                <strong>{notifCfg.scheduleLeadMinutes ?? 30}p</strong> · Nghỉ tối:{' '}
                <strong>{notifCfg.curfewTime || '22:30'}</strong>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {onOpenNotificationCenter && (
                  <button
                    type="button"
                    className="drawer-secondary-btn"
                    style={{ flex: 1 }}
                    onClick={onOpenNotificationCenter}
                  >
                    <Bell size={13} />
                    <span>Mở bảng tùy chỉnh thông báo...</span>
                  </button>
                )}
                {onTestNotification && (
                  <button
                    type="button"
                    className="drawer-secondary-btn"
                    onClick={() => {
                      onTestNotification();
                      showToast('Đã gửi thông báo thử nghiệm!', 'success');
                    }}
                  >
                    <span>Xem thử</span>
                  </button>
                )}
              </div>
            </div>

            <BackupControls />

            <button type="button" className="drawer-secondary-btn" onClick={onOpenWeekAnchor}>
              <Calendar size={14} /> Ngày bắt đầu học kỳ và cách hiển thị tuần
            </button>

            <span className="drawer-section-title" style={{ marginTop: 8 }}>XUẤT & SAO LƯU DỮ LIỆU</span>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 6, fontSize: '0.72rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Phạm vi xuất CSV, Excel, iCalendar</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button
                  type="button"
                  className={`lms-chip-btn ${exportScope === 'week' ? 'active' : ''}`}
                  style={{ padding: '2px 8px', fontSize: '0.68rem' }}
                  onClick={() => setExportScope('week')}
                >
                  Tuần đang xem
                </button>
                <button
                  type="button"
                  className={`lms-chip-btn ${exportScope === 'all' ? 'active' : ''}`}
                  style={{ padding: '2px 8px', fontSize: '0.68rem' }}
                  onClick={() => setExportScope('all')}
                >
                  Toàn bộ
                </button>
              </div>
            </div>
            <div className="export-action-grid">
              <button type="button" className="export-action-card" onClick={() => onExportXlsx?.(exportScope)}>
                <FileSpreadsheet size={18} color="#0284c7" />
                <span className="action-card-label">Xuất (.xlsx)</span>
              </button>

              <button type="button" className="export-action-card" onClick={() => onExportIcs?.(exportScope)}>
                <Calendar size={18} color="#f59e0b" />
                <span className="action-card-label">Xuất (.ics)</span>
              </button>

              <button type="button" className="export-action-card" onClick={() => (onExportCsv ? onExportCsv(exportScope) : showToast('Xuất CSV chưa gắn.', 'info'))}>
                <FileSpreadsheet size={18} color="#10b981" />
                <span className="action-card-label">Xuất (.csv)</span>
              </button>

              <button type="button" className="export-action-card" onClick={() => (onOpenPdfModal ? onOpenPdfModal() : window.print())}>
                <Printer size={18} color="#38bdf8" />
                <span className="action-card-label">Xuất PDF</span>
              </button>

              <button type="button" className="export-action-card" onClick={handleExportThemeJson}>
                <Download size={18} color="#c084fc" />
                <span className="action-card-label">Xuất Theme</span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
              <label className="drawer-secondary-btn" style={{ flex: 1, cursor: 'pointer', justifyContent: 'center' }}>
                <Upload size={13} />
                <span>Nạp Theme (.json)</span>
                <input type="file" accept=".json" style={{ display: 'none' }} onChange={handleImportThemeJson} />
              </label>

              <button
                type="button"
                className="drawer-secondary-btn"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={async () => {
                  const cssText = generateCustomThemeCss(settings);
                  try {
                    await navigator.clipboard.writeText(cssText);
                    showToast('Đã sao chép CSS Tokens (:root) vào Clipboard!', 'success');
                  } catch {
                    showToast('Trình duyệt chặn Clipboard — hãy dùng Xuất Theme (.json).', 'info');
                  }
                }}
                title="Sao chép toàn bộ mã CSS Variables (:root) hiện tại"
              >
                <Copy size={13} />
                <span>Sao chép CSS (:root)</span>
              </button>
            </div>
          </>
  );
};
