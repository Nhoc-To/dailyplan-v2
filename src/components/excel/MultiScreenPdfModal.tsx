import React, { useState, useEffect } from 'react';
import {
  Printer,
  X,
  LayoutGrid,
  Check,
  FileText,
  Sliders,
  Download,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from 'lucide-react';
import {
  Area,
  Category,
  DayStats,
  GridTask,
  MultiScreenPdfOptions,
  Schedule,
  WeekInfo,
} from '../../types/domain';
import { PrintDocumentView } from './PrintDocumentView';
import { ReportPeriodSelection } from '../../utils/periodAnalytics';

interface MultiScreenPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteExport: (options: MultiScreenPdfOptions) => void;
  onExecuteVectorPdf?: (options: MultiScreenPdfOptions) => Promise<void>;
  goalYear?: number;
  weekInfo?: WeekInfo;
  weekStats?: DayStats;
  weekTasks?: GridTask[];
  allTasks?: GridTask[];
  categories?: Category[];
  areas?: Area[];
  schedules?: Schedule[];
  reportSelection?: ReportPeriodSelection;
  customWeek1StartDate?: string;
}

export const MultiScreenPdfModal: React.FC<MultiScreenPdfModalProps> = ({
  isOpen,
  onClose,
  onExecuteExport,
  onExecuteVectorPdf,
  goalYear, weekInfo,
  weekStats,
  weekTasks = [],
  allTasks = [],
  categories = [],
  areas = [],
  schedules = [],
  reportSelection,
  customWeek1StartDate,
}) => {
  const [options, setOptions] = useState<MultiScreenPdfOptions>({
    screens: {
      weekly: true,
      gantt: false,
      schedule: true,
      yearly: false,
      analytics: false,
    },
    layoutMode: 'multi',
    pageSize: 'A4',
    scalingMode: 'fit-columns',
    orientation: 'landscape',
    marginMode: 'normal',
    printScale: 100,
    inkSaver: false,
    includeStats: true,
    includeTimestamp: true,
  });

  const [previewZoom, setPreviewZoom] = useState<'fit' | 75 | 100>('fit');
  const [previewPageMode, setPreviewPageMode] = useState<'single' | 'all'>('single');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  const selectedCount = Object.values(options.screens).filter(Boolean).length;

  useEffect(() => {
    if (currentPage > selectedCount) {
      setCurrentPage(Math.max(1, selectedCount));
    }
  }, [selectedCount, currentPage]);

  if (!isOpen) return null;

  const toggleScreen = (screenKey: keyof MultiScreenPdfOptions['screens']) => {
    setOptions(prev => {
      const nextScreens = {
        ...prev.screens,
        [screenKey]: !prev.screens[screenKey],
      };
      const hasAny = Object.values(nextScreens).some(Boolean);
      if (!hasAny) return prev;
      return { ...prev, screens: nextScreens };
    });
  };

  const execute = async (vector: boolean) => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      await (vector && onExecuteVectorPdf ? onExecuteVectorPdf(options) : onExecuteExport(options));
    } finally {
      setIsExportingPdf(false);
    }
  };

  const activePageSize = options.pageSize || 'A4';
  const baseFitScale = options.orientation === 'portrait' ? 0.62 : 0.56;
  const previewScale =
    previewZoom === 'fit'
      ? activePageSize === 'A3'
        ? Number((baseFitScale * 0.86).toFixed(2))
        : baseFitScale
      : previewZoom / 100;

  return (
    <div role="dialog" aria-modal="true" aria-label="Xuất PDF" className="pdf-redesigned-backdrop"
      onKeyDown={e => { if (e.key === 'Escape' && !isExportingPdf) onClose(); }} onClick={onClose}>
      <div className="pdf-redesigned-card pdf-split-card" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="pdf-card-header">
          <div className="pdf-header-info">
            <div className="pdf-header-icon-box">
              <Printer size={20} color="var(--accent-color, #0284c7)" />
            </div>
            <div>
              <h2 className="pdf-header-title">Xuất Bản In & Tạo PDF Vector Đa Màn Hình</h2>
              <p className="pdf-header-subtitle">
                Xem trước trực tiếp khổ {activePageSize} tỷ lệ thật • Xuất PDF chất lượng cao chuẩn ấn phẩm
              </p>
            </div>
          </div>
          <button type="button" className="drawer-close-btn" onClick={onClose} title="Đóng hộp thoại">
            <X size={18} />
          </button>
        </div>

        {/* Split-Screen Backstage Body */}
        <div className="pdf-split-body">
          {/* Left Configuration Sidebar (320px) */}
          <aside className="pdf-config-sidebar">
            <div>
              <div className="pdf-section-title">
                <LayoutGrid size={13} />
                <span>1. Màn hình cần xuất</span>
              </div>
              <div className="pdf-screen-selector-stack">
                {[
                  { key: 'weekly' as const, name: 'Kế hoạch tuần (8 ô)', desc: 'Việc gấp + 7 ngày & tiến độ' },
                  { key: 'gantt' as const, name: 'Tiến độ theo giờ (Gantt)', desc: 'Bảng khung giờ 24h tuần' },
                  { key: 'schedule' as const, name: 'Thời khóa biểu học kỳ', desc: 'Lịch ca học & B-Learning' },
                  { key: 'yearly' as const, name: 'Kế hoạch năm & Lĩnh vực', desc: 'Năm ' + goalYear + ' • ' + categories.length + ' mục tiêu' },
                  { key: 'analytics' as const, name: 'Báo cáo tổng hợp (biểu đồ sắc nét)', desc: `Xuất theo chu kỳ: ${reportSelection ? ({ week: 'Tuần', month: 'Tháng', quarter: 'Quý', semester: 'Học kỳ', year: 'Năm' }[reportSelection.periodType]) : 'Tuần đang xem'}` },
                ].map(item => (
                  <div
                    key={item.key}
                    className={`pdf-screen-toggle-card ${options.screens[item.key] ? 'selected' : ''}`}
                    onClick={() => toggleScreen(item.key)}
                  >
                    <div className="pdf-toggle-checkbox">
                      {options.screens[item.key] && <Check size={12} strokeWidth={3} />}
                    </div>
                    <div className="pdf-toggle-content">
                      <span className="pdf-toggle-name">{item.name}</span>
                      <span className="pdf-toggle-desc">{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="pdf-section-title">
                <Sliders size={13} />
                <span>2. Khổ giấy & Hướng trang</span>
              </div>
              <div className="pdf-chip-group" style={{ marginBottom: 6 }}>
                {(['A4', 'A3'] as const).map(sz => (
                  <button
                    key={sz}
                    type="button"
                    className={`pdf-chip-btn ${activePageSize === sz ? 'active' : ''}`}
                    onClick={() => setOptions(prev => ({ ...prev, pageSize: sz }))}
                  >
                    <span>Khổ {sz}{sz === 'A3' ? ' (Cỡ lớn)' : ' (Chuẩn)'}</span>
                  </button>
                ))}
              </div>
              <div className="pdf-chip-group">
                <button
                  type="button"
                  className={`pdf-chip-btn ${options.orientation === 'landscape' ? 'active' : ''}`}
                  onClick={() => setOptions(prev => ({ ...prev, orientation: 'landscape' }))}
                >
                  <FileText size={13} style={{ transform: 'rotate(90deg)' }} />
                  <span>{activePageSize} Ngang</span>
                </button>
                <button
                  type="button"
                  className={`pdf-chip-btn ${options.orientation === 'portrait' ? 'active' : ''}`}
                  onClick={() => setOptions(prev => ({ ...prev, orientation: 'portrait' }))}
                >
                  <FileText size={13} />
                  <span>{activePageSize} Dọc</span>
                </button>
              </div>
            </div>

            <div>
              <div className="pdf-section-title">
                <Printer size={13} />
                <span>3. Chế độ mực, Lề & Co giãn</span>
              </div>
              <div className="pdf-chip-group">
                <button
                  type="button"
                  className={`pdf-chip-btn ${!options.inkSaver ? 'active' : ''}`}
                  onClick={() => setOptions(prev => ({ ...prev, inkSaver: false }))}
                >
                  <span>Màu chuẩn</span>
                </button>
                <button
                  type="button"
                  className={`pdf-chip-btn ${options.inkSaver ? 'active' : ''}`}
                  onClick={() => setOptions(prev => ({ ...prev, inkSaver: true }))}
                >
                  <span>Tiết kiệm mực</span>
                </button>
              </div>
              <div className="pdf-chip-group" style={{ marginTop: 6 }}>
                {(
                  [
                    { key: 'narrow', label: 'Lề hẹp' },
                    { key: 'normal', label: 'Lề chuẩn' },
                    { key: 'wide', label: 'Lề rộng' },
                  ] as const
                ).map(m => (
                  <button
                    key={m.key}
                    type="button"
                    className={`pdf-chip-btn ${(options.marginMode || 'normal') === m.key ? 'active' : ''}`}
                    onClick={() => setOptions(prev => ({ ...prev, marginMode: m.key }))}
                  >
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
              <div className="pdf-chip-group" style={{ marginTop: 6 }}>
                {(
                  [
                    { key: 'fit-columns', label: 'Vừa chiều ngang' },
                    { key: 'fit-page', label: 'Vừa 1 trang' },
                    { key: 'custom', label: 'Thủ công' },
                  ] as const
                ).map(sm => (
                  <button
                    key={sm.key}
                    type="button"
                    className={`pdf-chip-btn ${(options.scalingMode || 'custom') === sm.key ? 'active' : ''}`}
                    onClick={() => setOptions(prev => ({ ...prev, scalingMode: sm.key }))}
                  >
                    <span>{sm.label}</span>
                  </button>
                ))}
              </div>
              {(options.scalingMode || 'custom') === 'custom' && (
                <div className="pdf-chip-group" style={{ marginTop: 6 }}>
                  {([100, 90, 80] as const).map(scale => (
                    <button
                      key={scale}
                      type="button"
                      className={`pdf-chip-btn ${(options.printScale || 100) === scale ? 'active' : ''}`}
                      onClick={() => setOptions(prev => ({ ...prev, printScale: scale }))}
                    >
                      <span>Tỉ lệ {scale}%</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="pdf-section-title">
                <FileText size={13} />
                <span>4. Thông tin đính kèm</span>
              </div>
              <div className="pdf-checkbox-list">
                <label className="pdf-inline-checkbox">
                  <input
                    type="checkbox"
                    checked={options.includeStats}
                    onChange={e => setOptions(prev => ({ ...prev, includeStats: e.target.checked }))}
                  />
                  <span>In kèm bảng tiến độ tuần (%)</span>
                </label>
                <label className="pdf-inline-checkbox">
                  <input
                    type="checkbox"
                    checked={options.includeTimestamp}
                    onChange={e => setOptions(prev => ({ ...prev, includeTimestamp: e.target.checked }))}
                  />
                  <span>In kèm thời gian & mã tuần</span>
                </label>
              </div>
            </div>

            <div className="pdf-summary-banner">
              <span>Tổng số trang xuất:</span>
              <span className="pdf-summary-pages-badge">{selectedCount} trang {activePageSize}</span>
            </div>
          </aside>

          {/* Right Live A4 Preview Pane */}
          <section className="pdf-preview-pane">
            <div className="pdf-preview-toolbar">
              <div className="pdf-preview-pager" style={{ gap: '8px' }}>
                <div className="pdf-preview-zoom-group">
                  <button
                    type="button"
                    className={`pdf-zoom-chip ${previewPageMode === 'single' ? 'active' : ''}`}
                    onClick={() => setPreviewPageMode('single')}
                  >
                    Từng trang
                  </button>
                  <button
                    type="button"
                    className={`pdf-zoom-chip ${previewPageMode === 'all' ? 'active' : ''}`}
                    onClick={() => setPreviewPageMode('all')}
                  >
                    Tất cả trang
                  </button>
                </div>

                {previewPageMode === 'single' && (
                  <>
                    <button
                      type="button"
                      className="pdf-pager-btn"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      title="Trang trước"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <span>
                      Trang <strong>{currentPage}</strong> / {selectedCount}
                    </span>
                    <button
                      type="button"
                      className="pdf-pager-btn"
                      disabled={currentPage >= selectedCount}
                      onClick={() => setCurrentPage(p => Math.min(selectedCount, p + 1))}
                      title="Trang sau"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </>
                )}
              </div>

              <div className="pdf-preview-zoom-group">
                <ZoomIn size={13} color="var(--text-muted)" />
                {(['fit', 75, 100] as const).map(z => (
                  <button
                    key={String(z)}
                    type="button"
                    className={`pdf-zoom-chip ${previewZoom === z ? 'active' : ''}`}
                    onClick={() => setPreviewZoom(z)}
                  >
                    {z === 'fit' ? 'Vừa khung' : `${z}%`}
                  </button>
                ))}
              </div>
            </div>

            <div className="pdf-preview-stage">
              {weekInfo && weekStats ? (
                <div
                  className="pdf-preview-scale-box"
                  style={{
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top center',
                  }}
                >
                  <PrintDocumentView
                    previewMode={true}
                    activePreviewPage={previewPageMode === 'single' ? currentPage : undefined}
                    goalYear={goalYear} weekInfo={weekInfo}
                    weekStats={weekStats}
                    weekTasks={weekTasks}
                    allTasks={allTasks}
                    categories={categories}
                    areas={areas}
                    schedules={schedules}
                    reportSelection={reportSelection}
                    customWeek1StartDate={customWeek1StartDate}
                    options={options}
                  />
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', padding: 32 }}>
                  Đang chuẩn bị bản xem trước...
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="pdf-card-footer">
          <button type="button" autoFocus className="pdf-btn-cancel" onClick={onClose}>
            Hủy bỏ
          </button>
          <button type="button" className="pdf-btn-secondary" disabled={isExportingPdf} onClick={() => execute(false)}>
            <Printer size={14} />
            <span>Mở hộp thoại in máy tính</span>
          </button>
          <button
            type="button"
            className="pdf-btn-submit"
            disabled={isExportingPdf}
            onClick={() => execute(true)}
          >
            <Download size={15} />
            <span>{isExportingPdf ? 'Đang xuất PDF...' : 'Xuất File PDF Vector (.pdf)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
