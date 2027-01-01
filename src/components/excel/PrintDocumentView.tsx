import { formatWeekLabel } from '../../utils/dateUtils';
import React from 'react';
import { WeekInfo, DayStats, GridTask, Category, Area, Schedule, MultiScreenPdfOptions } from '../../types/domain';
import { getDayColumnsForWeek } from '../../utils/dateUtils';
import { getPdfPageMarginMm, getPdfPageDimensionsMm, resolveEffectivePrintScale } from '../../utils/pdfUtils';
import { buildPeriodAnalyticsReport, ReportPeriodSelection } from '../../utils/periodAnalytics';
import { PrintAnalyticsPage } from './PrintAnalyticsPage';

interface PrintDocumentViewProps {
  goalYear?: number;
  weekInfo: WeekInfo;
  weekStats: DayStats;
  weekTasks: GridTask[];
  allTasks?: GridTask[];
  categories: Category[];
  areas: Area[];
  schedules: Schedule[];
  options: MultiScreenPdfOptions;
  reportSelection?: ReportPeriodSelection;
  customWeek1StartDate?: string;
  previewMode?: boolean;
  activePreviewPage?: number;
}

export const PrintDocumentView: React.FC<PrintDocumentViewProps> = ({
  weekInfo, goalYear = weekInfo.year,
  weekStats,
  weekTasks,
  allTasks = [],
  categories,
  areas,
  schedules,
  options,
  reportSelection,
  customWeek1StartDate,
  previewMode = false,
  activePreviewPage,
}) => {
  const dayColumns = getDayColumnsForWeek(weekInfo);
  const now = new Date();
  const printDateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const catMap = new Map<string, Category>(categories.map(c => [c.id, c]));

  const urgentTasks = weekTasks.filter(t => t.dayType === 'urgent' && t.title?.trim());

  const totalPages =
    (options.screens.weekly ? 1 : 0) +
    (options.screens.gantt ? 1 : 0) +
    (options.screens.schedule ? 1 : 0) +
    (options.screens.yearly ? 1 : 0) +
    (options.screens.analytics ? 1 : 0);

  let curPage = 0;
  const weeklyPageNum = options.screens.weekly ? ++curPage : 0;
  const ganttPageNum = options.screens.gantt ? ++curPage : 0;
  const schedulePageNum = options.screens.schedule ? ++curPage : 0;
  const yearlyPageNum = options.screens.yearly ? ++curPage : 0;
  const analyticsPageNum = options.screens.analytics ? ++curPage : 0;

  const shouldRenderPage = (pageNum: number) =>
    !previewMode || !activePreviewPage || activePreviewPage === pageNum;

  const pageSize = options.pageSize || 'A4';
  const orientation = options.orientation || 'landscape';
  const containerClassName = previewMode
    ? `print-preview-document orientation-${orientation} page-size-${pageSize.toLowerCase()} ${options.inkSaver ? 'print-preview-ink-saver' : ''}`
    : `print-document-container page-size-${pageSize.toLowerCase()}`;

  const marginMm = getPdfPageMarginMm(options.marginMode);
  const effectiveScale = resolveEffectivePrintScale(
    options.scalingMode || 'custom',
    options.printScale || 100,
    pageSize,
    orientation
  );
  const scaleFactor = effectiveScale / 100;
  const dims = getPdfPageDimensionsMm(pageSize, orientation);
  const pageSheetStyle: React.CSSProperties | undefined = previewMode
    ? {
        padding: `${Math.round(marginMm * 1.4)}px ${Math.round(marginMm * 1.7)}px`,
        zoom: scaleFactor,
        aspectRatio: `${dims.widthMm} / ${dims.heightMm}`,
        width: pageSize === 'A3' ? '1220px' : undefined,
      }
    : scaleFactor !== 1
    ? { zoom: scaleFactor }
    : undefined;

  const effectiveSelection: ReportPeriodSelection = reportSelection || {
    periodType: 'week',
    weekNumber: Number(weekInfo.weekNumber),
    year: Number(weekInfo.year),
  };
  const biPeriodReport = options.screens.analytics
    ? buildPeriodAnalyticsReport(
        effectiveSelection,
        allTasks && allTasks.length > 0 ? allTasks : weekTasks,
        categories,
        areas,
        schedules,
        customWeek1StartDate,
        { includePrevDelta: false }
      )
    : null;
  const biReport = biPeriodReport?.productivity || null;

  return (
    <div id={previewMode ? undefined : 'print-document-container'} className={containerClassName} style={pageSheetStyle}>
      {/* 1. WEEKLY MATRIX PAGE */}
      {options.screens.weekly && shouldRenderPage(weeklyPageNum) && (
        <section className="print-page-sheet">
          <header className="print-header-banner">
            <div className="print-title-group">
              <h1 className="print-main-title">
                DAILYPLAN V2 - KẾ HOẠCH {formatWeekLabel(weekInfo).toUpperCase()}
              </h1>
              <span className="print-sub-title">Khoảng thời gian: {weekInfo.formattedRange} (Năm {weekInfo.year})</span>
            </div>
            <div className="print-meta-badge-group">
              {options.includeStats && (
                <div>
                  <strong>Tiến độ tuần:</strong> {weekStats.completed}/{weekStats.total} việc ({weekStats.percentage}%)
                </div>
              )}
              {options.includeTimestamp && <div>Xuất bản: {printDateStr}</div>}
            </div>
          </header>

          <div className="print-matrix-grid">
            {/* Urgent Box */}
            <div className="print-day-card">
              <div className="print-day-header">
                <span className="print-day-name" style={{ color: '#e11d48' }}>VIỆC GẤP & ƯU TIÊN</span>
                <span className="print-day-stats-badge">{urgentTasks.length} việc</span>
              </div>
              <div className="print-task-list">
                {urgentTasks.length === 0 ? (
                  <span style={{ fontSize: '7pt', color: '#94a3b8', fontStyle: 'italic', padding: '6px 0' }}>
                    (Không có việc gấp tuần này)
                  </span>
                ) : (
                  urgentTasks.map(task => {
                    const cat = task.categoryId ? catMap.get(task.categoryId) : undefined;
                    return (
                      <div
                        key={task.id}
                        className={`print-task-item ${task.isCompleted ? 'is-completed' : ''}`}
                      >
                        <span className={`print-checkbox-box ${task.isCompleted ? 'checked' : ''}`}>
                          {task.isCompleted ? '✓' : ''}
                        </span>
                        <span className="print-task-title">{task.title}</span>
                        {cat && <span className="print-task-category">{cat.name}</span>}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 7 Days: Mon through Sun */}
            {dayColumns.map(col => {
              const dayTasks = weekTasks.filter(t => t.dayType === col.dayType && t.title?.trim());
              const counted = dayTasks.filter(t => !t.isSuspendedInstance);
              const completedCount = counted.filter(t => t.isCompleted).length;

              return (
                <div key={col.dayType} className="print-day-card">
                  <div className="print-day-header">
                    <span className="print-day-name">
                      {col.name} ({col.dateStr.slice(8, 10)}/{col.dateStr.slice(5, 7)})
                    </span>
                    <span className="print-day-stats-badge">
                      {completedCount}/{counted.length}
                    </span>
                  </div>
                  <div className="print-task-list">
                    {dayTasks.length === 0 ? (
                      <span style={{ fontSize: '7pt', color: '#94a3b8', fontStyle: 'italic', padding: '6px 0' }}>
                        (Trống)
                      </span>
                    ) : (
                      dayTasks.map(task => {
                        const cat = task.categoryId ? catMap.get(task.categoryId) : undefined;
                        return (
                          <div
                            key={task.id}
                            data-lesson={task.isFromSchedule ? task.classType : undefined}
                            className={`print-task-item ${task.isCompleted ? 'is-completed' : ''}`}
                          >
                            <span className={`print-checkbox-box ${task.isCompleted ? 'checked' : ''}`}>
                              {task.isCompleted ? '✓' : ''}
                            </span>
                            <span className="print-task-title">{task.title}</span>
                            {task.startTime && (
                              <span style={{ fontSize: '6.5pt', color: '#64748b', marginRight: 2 }}>
                                {task.startTime}
                              </span>
                            )}
                            {cat && <span className="print-task-category">{cat.name}</span>}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <footer className="print-footer-banner">
            <span className="print-footer-left">DailyPlan V2 • Hệ Thống Kế Hoạch & Học Tập Cá Nhân</span>
            <span className="print-footer-center">Bảo mật nội bộ • Lưu trữ Local</span>
            <span className="print-footer-right">Trang {weeklyPageNum} / {totalPages}</span>
          </footer>
        </section>
      )}

      {/* 2. GANTT TIMELINE SCHEDULE PAGE */}
      {options.screens.gantt && shouldRenderPage(ganttPageNum) && (
        <section className="print-page-sheet">
          <header className="print-header-banner">
            <div className="print-title-group">
              <h1 className="print-main-title">DAILYPLAN V2 - TIẾN ĐỘ THEO GIỜ (GANTT)</h1>
              <span className="print-sub-title">{formatWeekLabel(weekInfo)} ({weekInfo.formattedRange})</span>
            </div>
            <div className="print-meta-badge-group">
              <div>Phân bổ khung giờ & thời gian thực hiện</div>
              {options.includeTimestamp && <div>Xuất bản: {printDateStr}</div>}
            </div>
          </header>

          <table className="print-schedule-table">
            <thead>
              <tr>
                <th style={{ width: '12%' }}>Thứ / Ngày</th>
                <th style={{ width: '15%' }}>Khung Giờ</th>
                <th>Nội Dung Công Việc</th>
                <th style={{ width: '18%' }}>Danh Mục</th>
                <th style={{ width: '14%' }}>Trạng Thái</th>
              </tr>
            </thead>
            <tbody>
              {dayColumns.map(col => {
                const dayTasks = weekTasks.filter(t => t.dayType === col.dayType && t.title?.trim());
                if (dayTasks.length === 0) {
                  return (
                    <tr key={col.dayType}>
                      <td><strong>{col.name}</strong><br />({col.dateStr})</td>
                      <td colSpan={4} style={{ color: '#94a3b8', fontStyle: 'italic' }}>Không có lịch trình</td>
                    </tr>
                  );
                }
                return dayTasks.map((t, idx) => {
                  const cat = t.categoryId ? catMap.get(t.categoryId) : undefined;
                  return (
                    <tr key={t.id} data-lesson={t.isFromSchedule ? t.classType : undefined}>
                      {idx === 0 && (
                        <td rowSpan={dayTasks.length}>
                          <strong>{col.name}</strong><br />({col.dateStr})
                        </td>
                      )}
                      <td>{t.startTime && t.endTime ? `${t.startTime} - ${t.endTime}` : (t.startTime || 'Chưa đặt giờ')}</td>
                      <td>
                        <strong>{t.title}</strong>
                        {t.isFromSchedule && t.subjectRoom ? (
                          <span style={{ fontSize: '0.78rem', color: '#475569', marginLeft: '6px' }}>
                            ({t.subjectRoom})
                          </span>
                        ) : null}
                      </td>
                      <td>{cat?.name || 'Mặc định'}</td>
                      <td>{t.isCompleted ? 'Đã hoàn thành' : 'Đang thực hiện'}</td>
                    </tr>
                  );
                });
              })}
            </tbody>
          </table>

          <footer className="print-footer-banner">
            <span className="print-footer-left">DailyPlan V2 • Hệ Thống Kế Hoạch & Học Tập Cá Nhân</span>
            <span className="print-footer-center">Bảo mật nội bộ • Lưu trữ Local</span>
            <span className="print-footer-right">Trang {ganttPageNum} / {totalPages}</span>
          </footer>
        </section>
      )}

      {/* 3. SCHEDULE TIMETABLE MATRIX PAGE */}
      {options.screens.schedule && shouldRenderPage(schedulePageNum) && (
        <section className="print-page-sheet">
          <header className="print-header-banner">
            <div className="print-title-group">
              <h1 className="print-main-title">DAILYPLAN V2 - THỜI KHÓA BIỂU HỌC KỲ</h1>
              <span className="print-sub-title">Lịch học & Ca học chính khóa (Học kỳ hiện tại)</span>
            </div>
            <div className="print-meta-badge-group">
              <div>Tổng số thời khóa biểu: {schedules.length}</div>
              {options.includeTimestamp && <div>Xuất bản: {printDateStr}</div>}
            </div>
          </header>

          {schedules.length === 0 ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', color: '#64748b', fontSize: '9pt', border: '1px dashed #cbd5e1', borderRadius: 6 }}>
              Chưa có thời khóa biểu học kỳ nào được thiết lập.
            </div>
          ) : (
            schedules.map(sch => (
            <div key={sch.id} style={{ marginBottom: 12 }}>
              <h3 style={{ fontSize: '9pt', fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>
                {sch.name} {sch.applyMode === 'date' && sch.startDate ? `(${sch.startDate} đến ${sch.endDate})` : `(Tuần ${sch.startWeek} - ${sch.endWeek})`}
              </h3>
              <table className="print-schedule-table">
                <thead>
                  <tr>
                    <th style={{ width: '12%' }}>Thứ</th>
                    <th style={{ width: '25%' }}>Môn Học</th>
                    <th style={{ width: '14%' }}>Mã Môn</th>
                    <th style={{ width: '14%' }}>Phòng Học</th>
                    <th style={{ width: '15%' }}>Khung Giờ</th>
                    <th>Hình Thức</th>
                  </tr>
                </thead>
                <tbody>
                  {sch.subjects.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ color: '#94a3b8', fontStyle: 'italic' }}>Chưa có môn học trong lịch</td>
                    </tr>
                  ) : (
                    sch.subjects.map(sub => {
                      const dayNameMap: Record<string, string> = {
                        mon: 'Thứ Hai',
                        tue: 'Thứ Ba',
                        wed: 'Thứ Tư',
                        thu: 'Thứ Năm',
                        fri: 'Thứ Sáu',
                        sat: 'Thứ Bảy',
                        sun: 'Chủ Nhật',
                      };
                      return (
                        <tr key={sub.id} data-lesson={sub.classType}>
                          <td><strong>{dayNameMap[sub.dayType] || sub.dayType}</strong></td>
                          <td><strong>{sub.name}</strong></td>
                          <td>{sub.code || '-'}</td>
                          <td>{sub.room || '-'}</td>
                          <td>{sub.startTime} - {sub.endTime}</td>
                          <td>
                            {sub.practiceWeeks && sub.practiceWeeks.length > 0
                              ? `Xen kẽ LT & TH (TH: T${sub.practiceWeeks.join(', ')} - ${sub.practiceRoom || 'Lab'})`
                              : sub.classType === 'theory'
                              ? (sub.frequency === 'odd' ? 'Lý thuyết (Tuần lẻ)' : sub.frequency === 'even' ? 'Lý thuyết (Tuần chẵn)' : 'Lý thuyết')
                              : sub.classType === 'practice'
                              ? (sub.frequency === 'odd' ? 'Thực hành (Tuần lẻ)' : sub.frequency === 'even' ? 'Thực hành (Tuần chẵn)' : 'Thực hành')
                              : sub.classType === 'online'
                              ? 'Online'
                              : sub.classType === 'blearning'
                              ? (sub.onlineWeeks && sub.onlineWeeks.length > 0 ? `B-Learning (Online: T${sub.onlineWeeks.join(', ')})` : 'B-Learning')
                              : 'Khác'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          ))
          )}

          <footer className="print-footer-banner">
            <span className="print-footer-left">DailyPlan V2 • Hệ Thống Kế Hoạch & Học Tập Cá Nhân</span>
            <span className="print-footer-center">Bảo mật nội bộ • Lưu trữ Local</span>
            <span className="print-footer-right">Trang {schedulePageNum} / {totalPages}</span>
          </footer>
        </section>
      )}

      {/* 4. YEARLY PLAN & AREAS PAGE */}
      {options.screens.yearly && shouldRenderPage(yearlyPageNum) && (
        <section className="print-page-sheet">
          <header className="print-header-banner">
            <div className="print-title-group">
              <h1 className="print-main-title">DAILYPLAN V2 - BỨC TRANH TOÀN CẢNH NĂM {goalYear}</h1>
              <span className="print-sub-title">Danh mục lĩnh vực cuộc sống & Phân loại mục tiêu</span>
            </div>
            <div className="print-meta-badge-group">
              <div>Số lĩnh vực: {areas.length} | Danh mục: {categories.length}</div>
              {options.includeTimestamp && <div>Xuất bản: {printDateStr}</div>}
            </div>
          </header>

          <table className="print-schedule-table">
            <thead>
              <tr>
                <th style={{ width: '25%' }}>Lĩnh Vực (Area)</th>
                <th style={{ width: '30%' }}>Loại Việc (Category)</th>
                <th style={{ width: '15%' }}>Màu Nhận Diện</th>
                <th>Ghi Chú Mục Tiêu</th>
              </tr>
            </thead>
            <tbody>
              {areas.map(area => {
                const areaCats = categories.filter(c => c.areaId === area.id);
                if (areaCats.length === 0) {
                  return (
                    <tr key={area.id}>
                      <td><strong>{area.name}</strong></td>
                      <td colSpan={3} style={{ color: '#94a3b8', fontStyle: 'italic' }}>Chưa có danh mục con</td>
                    </tr>
                  );
                }
                return areaCats.map((cat, idx) => (
                  <tr key={cat.id}>
                    {idx === 0 && (
                      <td rowSpan={areaCats.length}>
                        <strong>{area.name}</strong>
                      </td>
                    )}
                    <td>{cat.name}</td>
                    <td>
                      <span style={{ display: 'inline-block', width: 10, height: 10, backgroundColor: cat.color || area.color, marginRight: 6, borderRadius: 2 }} />
                      {cat.color || area.color}
                    </td>
                    <td>{cat.goalType === 'numeric'
                      ? [cat.currentValue ?? 0, '/', cat.targetValue ?? '–', cat.unit].join(' ')
                      : cat.isChecked ? 'Đã đạt' : 'Đang thực hiện'}
                      {cat.quarter && cat.quarter !== 'all' && ' • ' + cat.quarter}
                      {cat.selfAssessment && <div>{cat.selfAssessment}</div>}
                    </td>
                  </tr>
                ));
              })}
            </tbody>
          </table>

          <footer className="print-footer-banner">
            <span className="print-footer-left">DailyPlan V2 • Hệ Thống Kế Hoạch & Học Tập Cá Nhân</span>
            <span className="print-footer-center">Bảo mật nội bộ • Lưu trữ Local</span>
            <span className="print-footer-right">Trang {yearlyPageNum} / {totalPages}</span>
          </footer>
        </section>
      )}

      {options.screens.analytics && biReport && biPeriodReport && shouldRenderPage(analyticsPageNum) && (
        <PrintAnalyticsPage
          biPeriodReport={biPeriodReport}
          options={options}
          pageSize={pageSize}
          orientation={orientation}
          effectiveScale={effectiveScale}
          printDateStr={printDateStr}
          analyticsPageNum={analyticsPageNum}
          totalPages={totalPages}
        />
      )}
    </div>
  );
};
