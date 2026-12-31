import React from 'react';
import { PeriodAnalyticsReport } from '../../utils/periodAnalytics';
import { MultiScreenPdfOptions } from '../../types/domain';

interface PrintAnalyticsPageProps {
  biPeriodReport: PeriodAnalyticsReport;
  options: MultiScreenPdfOptions;
  pageSize: string;
  orientation: 'landscape' | 'portrait';
  effectiveScale: number;
  printDateStr: string;
  analyticsPageNum: number;
  totalPages: number;
}

export const PrintAnalyticsPage: React.FC<PrintAnalyticsPageProps> = ({
  biPeriodReport,
  options,
  pageSize,
  orientation,
  effectiveScale,
  printDateStr,
  analyticsPageNum,
  totalPages,
}) => {
  const biReport = biPeriodReport.productivity;
  if (biReport.focusScore === null) return (
    <section className="print-page-sheet print-bi-page">
      <h1>{biPeriodReport.range.label}</h1>
      <p>Chưa có dữ liệu trong kỳ này.</p>
    </section>
  );
  const biBuckets = biPeriodReport.velocityBuckets || [];
  const biMaxTasks = Math.max(1, ...biBuckets.map(b => b.total));
  const biDonutR = 38;
  const biDonutC = 2 * Math.PI * biDonutR;
  const biDonutOffset = biDonutC - (biDonutC * Math.max(0, Math.min(100, biReport.focusScore))) / 100;

  return (
    <section className="print-page-sheet print-bi-page">
      <header className="print-header-banner">
        <div className="print-title-group">
          <h1 className="print-main-title">
            DAILYPLAN V2 - BÁO CÁO TỔNG HỢP ({biPeriodReport.range.label.toUpperCase()})
          </h1>
          <span className="print-sub-title">
            {biPeriodReport.range.dateRangeLabel} • Khổ {pageSize} ({orientation === 'portrait' ? 'Dọc' : 'Ngang'}) • Tỉ lệ {effectiveScale}%
          </span>
        </div>
        <div className="print-meta-badge-group">
          <div><strong>Điểm tập trung:</strong> {biReport.focusScore}/100 ({biReport.scoreLabel})</div>
          {options.includeTimestamp && <div>Xuất bản: {printDateStr}</div>}
        </div>
      </header>

      <div className="print-bi-grid">
        <div className="print-bi-card print-bi-donut-card">
          <div className="print-bi-card-title">ĐIỂM TẬP TRUNG</div>
          <svg width="110" height="110" viewBox="0 0 110 110" role="img" aria-label={`Focus Score ${biReport.focusScore}`}>
            <circle cx="55" cy="55" r={biDonutR} fill="none" stroke={options.inkSaver ? '#cbd5e1' : '#e2e8f0'} strokeWidth="12" />
            <circle
              cx="55" cy="55" r={biDonutR} fill="none"
              stroke={options.inkSaver ? '#000000' : biReport.scoreColor}
              strokeWidth="12" strokeLinecap="round"
              strokeDasharray={biDonutC} strokeDashoffset={biDonutOffset}
              transform="rotate(-90 55 55)"
            />
            <text x="55" y="53" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0f172a">{biReport.focusScore}</text>
            <text x="55" y="68" textAnchor="middle" fontSize="9" fontWeight="600" fill="#64748b">/ 100 điểm</text>
          </svg>
        </div>

        <div className="print-bi-kpi-row">
          <div className="print-bi-kpi-card">
            <span className="print-bi-kpi-lbl">Hoàn thành</span>
            <span className="print-bi-kpi-val">{biReport.completionRate}%</span>
            <span className="print-bi-kpi-sub">{biReport.completedTasks}/{biReport.totalTasks} việc</span>
          </div>
          <div className="print-bi-kpi-card">
            <span className="print-bi-kpi-lbl">Giờ gắn lịch</span>
            <span className="print-bi-kpi-val">{biReport.totalHoursScheduled}h</span>
            <span className="print-bi-kpi-sub">{biReport.timeBlockingRatio}% time-blocked</span>
          </div>
          <div className="print-bi-kpi-card">
            <span className="print-bi-kpi-lbl">Làm việc sâu</span>
            <span className="print-bi-kpi-val">{biReport.deepWorkRatio}%</span>
            <span className="print-bi-kpi-sub">{biReport.deepWorkHours}h tập trung sâu</span>
          </div>
          <div className="print-bi-kpi-card">
            <span className="print-bi-kpi-lbl">Xung đột giờ</span>
            <span className="print-bi-kpi-val">{biReport.timeConflicts.length}</span>
            <span className="print-bi-kpi-sub">{biReport.lateNightTasksCount} việc khuya</span>
          </div>
        </div>

        <div className="print-bi-card print-bi-span-2">
          <div className="print-bi-card-title">
            NHỊP ĐIỆU THEO CHU KỲ ({biBuckets.length} MỐC — TỔNG VS HOÀN THÀNH)
          </div>
          <svg width="100%" height="128" viewBox="0 0 490 128" preserveAspectRatio="xMidYMid meet">
            <line x1="16" y1="100" x2="474" y2="100" stroke="#94a3b8" strokeWidth="1" />
            {biBuckets.map((bucket, idx) => {
              const slotW = 458 / Math.max(1, biBuckets.length);
              const barW = Math.max(4, Math.min(20, (slotW - 8) / 2));
              const groupX = 16 + idx * slotW + (slotW - (barW * 2 + 2)) / 2;
              const totalH = bucket.total > 0 ? Math.max(2, Math.round((bucket.total / biMaxTasks) * 76)) : 0;
              const doneH = bucket.completed > 0 ? Math.max(2, Math.round((bucket.completed / biMaxTasks) * 76)) : 0;
              const centerX = groupX + barW + 1;
              return (
                <g key={bucket.key}>
                  <rect x={groupX} y={100 - totalH} width={barW} height={totalH} rx="2" fill={options.inkSaver ? '#94a3b8' : '#38bdf8'} />
                  <rect x={groupX + barW + 2} y={100 - doneH} width={barW} height={doneH} rx="2" fill={options.inkSaver ? '#000000' : '#10b981'} />
                  <text x={centerX} y="114" textAnchor="middle" fontSize={biBuckets.length > 14 ? '7.5' : '9.5'} fontWeight="700" fill="#0f172a">
                    {bucket.shortLabel}
                  </text>
                  {biBuckets.length <= 12 && (
                    <text x={centerX} y={Math.max(12, 95 - totalH)} textAnchor="middle" fontSize="8" fill="#334155">
                      {bucket.completed}/{bucket.total}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="print-bi-card">
          <div className="print-bi-card-title">PHÂN BỔ LĨNH VỰC</div>
          <div className="print-bi-bars">
            {biReport.domainBreakdowns.slice(0, 7).map(dom => (
              <div key={dom.id} className="print-bi-bar-row">
                <span className="print-bi-bar-name">{dom.name}</span>
                <div className="print-bi-bar-track">
                  <div className="print-bi-bar-fill" style={{ width: `${dom.percentage}%`, backgroundColor: options.inkSaver ? '#000000' : dom.color }} />
                </div>
                <span className="print-bi-bar-pct">{dom.percentage}%</span>
              </div>
            ))}
            {biReport.domainBreakdowns.length === 0 && (
              <span style={{ fontSize: '7.5pt', color: '#64748b' }}>Chưa có dữ liệu phân loại</span>
            )}
          </div>
        </div>

        <div className="print-bi-card">
          <div className="print-bi-card-title">CHRONOTYPE 4 CA</div>
          <div className="print-bi-chrono-grid">
            {[
              { label: 'Sáng (06–12h)', stat: biReport.chronotype.morning, color: '#0284c7' },
              { label: 'Chiều (12–18h)', stat: biReport.chronotype.afternoon, color: '#f59e0b' },
              { label: 'Tối (18–22h)', stat: biReport.chronotype.evening, color: '#8b5cf6' },
              { label: 'Đêm (22–06h)', stat: biReport.chronotype.night, color: '#ef4444' },
            ].map(item => (
              <div key={item.label} className="print-bi-chrono-item">
                <span className="print-bi-chrono-lbl">{item.label}</span>
                <strong style={{ color: options.inkSaver ? '#000000' : item.color }}>
                  {item.stat.percentage}% ({item.stat.hours}h)
                </strong>
              </div>
            ))}
          </div>
        </div>

        <div className="print-bi-card print-bi-span-2">
          <div className="print-bi-card-title">
            NHẬN ĐỊNH & TỔNG KẾT CHU KỲ ({biPeriodReport.range.shortTag})
          </div>
          <p className="print-bi-summary-text">{biReport.executiveSummary}</p>
          {biPeriodReport.yearlySummary && (
            <p className="print-bi-summary-text" style={{ fontWeight: 700 }}>
              Tổng kết năm: {biPeriodReport.yearlySummary.areaCount} lĩnh vực • {biPeriodReport.yearlySummary.categoryCount} mục tiêu • Hoàn thành {biPeriodReport.yearlySummary.completedTasks}/{biPeriodReport.yearlySummary.totalTasks} ({biPeriodReport.yearlySummary.completionRate}%) • Pacing mục tiêu {biPeriodReport.yearlySummary.pacing.goalPercent}% vs thời gian {biPeriodReport.yearlySummary.pacing.timePercent}%.
            </p>
          )}
          {biPeriodReport.semesterSummary && (
            <p className="print-bi-summary-text" style={{ fontWeight: 700 }}>
              Tải học kỳ ({biPeriodReport.semesterSummary.scheduleName}): {biPeriodReport.semesterSummary.stats.activeSubjectCount} môn • {biPeriodReport.semesterSummary.stats.weeklyPeriods} tiết/tuần • Chuyên cần {biPeriodReport.semesterSummary.stats.completedClassTasks}/{biPeriodReport.semesterSummary.stats.totalClassTasks} ({biPeriodReport.semesterSummary.stats.completionRate}%) • Cá nhân {biPeriodReport.sourceBreakdown.regularCompleted}/{biPeriodReport.sourceBreakdown.regularTotal}.
            </p>
          )}
          <ul className="print-bi-rec-list">
            {biReport.recommendations.slice(0, 3).map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </div>
      </div>

      <footer className="print-footer-banner">
        <span className="print-footer-left">DailyPlan V2 • Báo cáo tiến độ tổng hợp</span>
        <span className="print-footer-center">Khổ {pageSize} • {options.inkSaver ? 'Ink-Saver' : 'Màu chuẩn'}</span>
        <span className="print-footer-right">Trang {analyticsPageNum} / {totalPages}</span>
      </footer>
    </section>
  );
};
