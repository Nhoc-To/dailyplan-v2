import React from 'react';
import { Award, BarChart2, CheckCircle2, Clock, Lightbulb, Zap } from 'lucide-react';
import { DayType } from '../../types/domain';
import { PeriodAnalyticsReport, ReportPeriodSelection } from '../../utils/periodAnalytics';

interface BentoKpiAndChartsProps {
  periodReport: PeriodAnalyticsReport;
  activeSelection: ReportPeriodSelection;
  heroTitle: string;
  velocityTitle: string;
  scoreBadge: { label: string; className: string };
  radius: number;
  circumference: number;
  strokeDashoffset: number;
  maxBucketTasks: number;
  lifeBalanceRemark: string;
  onNavigateToDay?: (dayType: DayType) => void;
}

export const BentoKpiAndCharts: React.FC<BentoKpiAndChartsProps> = ({
  periodReport, activeSelection, heroTitle, velocityTitle, scoreBadge,
  radius, circumference, strokeDashoffset, maxBucketTasks, lifeBalanceRemark, onNavigateToDay,
}) => {
  const { range, productivity: report, scoreDelta, deltaComparisonLabel, dailyAvgHours, velocityBuckets, sourceBreakdown } = periodReport;

  return (
    <>
      <div className="bento-row bento-row-hero">
        <div className="bento-card bento-hero-card">
          <div className="hero-card-header">
            <span className="bento-card-title">{heroTitle}</span>
            <span className="hero-week-tag">{range.shortTag}</span>
          </div>
          <div className="hero-donut-section">
            <div className="svg-donut-wrapper">
              <svg className="svg-donut" viewBox="0 0 140 140">
                <defs>
                  <linearGradient id="scoreRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
                <circle className="donut-bg-track" cx="70" cy="70" r={radius} fill="transparent" strokeWidth="11" />
                <circle className="donut-progress-ring" cx="70" cy="70" r={radius} fill="transparent" stroke="url(#scoreRingGradient)" strokeWidth="11" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" transform="rotate(-90 70 70)" />
              </svg>
              <div className="donut-center-content">
                <span className="donut-score-number">{report.focusScore}</span>
                <span className="donut-score-caption">/100 ĐIỂM</span>
              </div>
            </div>
            <div className="hero-summary-side">
              <div className={`hero-status-pill ${scoreBadge.className}`}><Award size={13} /><span>{scoreBadge.label}</span></div>
              <div className="hero-delta-text">
                {scoreDelta !== null ? (
                  scoreDelta > 0 ? <span className="delta-positive">↑ Tốt hơn {scoreDelta} điểm {deltaComparisonLabel}</span>
                    : scoreDelta < 0 ? <span className="delta-negative">↓ Giảm {Math.abs(scoreDelta)} điểm {deltaComparisonLabel}</span>
                    : <span className="delta-neutral">→ Ổn định {deltaComparisonLabel}</span>
                ) : (
                  <span className="delta-neutral">Phạm vi {range.daysCount} ngày ({range.dateRangeLabel})</span>
                )}
              </div>
              <p className="hero-subtext">Tổng hợp đầy đủ cả công việc cá nhân và ca học TKB trong suốt {range.label}.</p>
            </div>
          </div>
        </div>

        <div className="bento-kpi-grid">
          <div className="bento-card bento-kpi-card kpi-success">
            <div className="kpi-card-top"><span className="kpi-label">Cam kết hoàn thành</span><CheckCircle2 size={16} className="kpi-icon icon-success" /></div>
            <div className="kpi-value-row"><span className="kpi-value">{report.completionRate}%</span></div>
            <span className="kpi-desc">Đã xong {report.completedTasks} / {report.totalTasks} mục đề ra</span>
          </div>
          <div className="bento-card bento-kpi-card kpi-deepwork">
            <div className="kpi-card-top"><span className="kpi-label">Khung giờ ≥ 45 phút</span><Zap size={16} className="kpi-icon icon-deepwork" /></div>
            <div className="kpi-value-row"><span className="kpi-value">{report.deepWorkRatio}%</span></div>
            <span className="kpi-desc">{report.deepWorkHours}h đã xếp trong các khung ≥ 45 phút</span>
          </div>
          <div className="bento-card bento-kpi-card kpi-timeblock">
            <div className="kpi-card-top"><span className="kpi-label">Độ phủ lịch trình</span><Clock size={16} className="kpi-icon icon-timeblock" /></div>
            <div className="kpi-value-row"><span className="kpi-value">{report.timeBlockingRatio}%</span></div>
            <span className="kpi-desc">{report.scheduledCount} mục đã gắn khung giờ cụ thể</span>
          </div>
          <div className="bento-card bento-kpi-card kpi-time">
            <div className="kpi-card-top"><span className="kpi-label">Tổng quỹ thời gian</span><BarChart2 size={16} className="kpi-icon icon-time" /></div>
            <div className="kpi-value-row"><span className="kpi-value">{report.totalHoursScheduled}h</span></div>
            <span className="kpi-desc">Trung bình ~{dailyAvgHours} giờ / ngày ({range.daysCount} ngày)</span>
          </div>
        </div>
      </div>

      <div className="bento-row bento-row-middle">
        <div className="bento-card bento-card-half bento-velocity-card">
          <div className="bento-card-header">
            <div className="header-left">
              <span className="bento-card-title">{velocityTitle}</span>
              <span className="bento-card-hint">Tương quan tổng khối lượng & hoàn thành ({velocityBuckets.length} mốc)</span>
            </div>
          </div>
          <div className={`velocity-bars-container ${velocityBuckets.length > 12 ? 'is-scrollable' : ''}`}>
            {velocityBuckets.map(bucket => {
              const totalHeightPct = bucket.total > 0 ? Math.round((bucket.total / maxBucketTasks) * 100) : 0;
              const completedHeightPct = bucket.total > 0 ? Math.round((bucket.completed / bucket.total) * 100) : 0;
              return (
                <div
                  key={bucket.key}
                  className={`velocity-col ${bucket.isBest ? 'col-best' : ''} ${bucket.isOverload ? 'col-overload' : ''}`}
                  onClick={() => { if (bucket.dayType && activeSelection.periodType === 'week') onNavigateToDay?.(bucket.dayType); }}
                  title={`${bucket.label}: ${bucket.completed}/${bucket.total} việc (${bucket.hours}h • ${bucket.rate}%)`}
                >
                  <div className="col-tag-slot">
                    {bucket.isBest && <span className="smart-tag tag-best" title="Mốc năng suất cao nhất">Top</span>}
                    {bucket.isOverload && !bucket.isBest && <span className="smart-tag tag-overload" title="Khối lượng cao">{bucket.hours}h</span>}
                  </div>
                  <div className="velocity-bar-track">
                    <div className="velocity-bar-total" style={{ height: `${Math.max(bucket.total > 0 ? 12 : 4, totalHeightPct)}%` }}>
                      <div className="velocity-bar-fill" style={{ height: `${completedHeightPct}%` }} />
                    </div>
                  </div>
                  <span className="velocity-day-label">{bucket.shortLabel}</span>
                  <span className="velocity-day-hours">{bucket.hours > 0 ? `${bucket.hours}h` : '–'}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bento-card bento-card-half bento-domain-card">
          <div className="bento-card-header">
            <div className="header-left">
              <span className="bento-card-title">BÁNH XE CÂN BẰNG CUỘC SỐNG</span>
              <span className="bento-card-hint">Phân bổ theo Lĩnh vực & Nguồn việc</span>
            </div>
          </div>
          <div className="domain-breakdown-body">
            <div className="domain-pill-list">
              {report.domainBreakdowns.slice(0, 5).map(domain => (
                <div key={domain.id} className="domain-stat-row">
                  <div className="domain-row-left">
                    <span className="domain-color-dot" style={{ backgroundColor: domain.color }} />
                    <span className="domain-name-text">{domain.name}</span>
                  </div>
                  <div className="domain-row-right">
                    <div className="domain-track-line"><div className="domain-fill-line" style={{ width: `${domain.percentage}%`, backgroundColor: domain.color }} /></div>
                    <span className="domain-pct-number">{domain.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="bento-source-strip">
              <span className="source-pill is-regular">Cá nhân: <strong>{sourceBreakdown.regularCompleted}/{sourceBreakdown.regularTotal}</strong></span>
              <span className="source-pill is-schedule">Ca học TKB: <strong>{sourceBreakdown.scheduleCompleted}/{sourceBreakdown.scheduleTotal}</strong></span>
              {sourceBreakdown.undated > 0 && <span>Gấp chưa có ngày {sourceBreakdown.undated}</span>}
              {sourceBreakdown.schoolBreaks > 0 && <span>Trường cho nghỉ {sourceBreakdown.schoolBreaks}</span>}
              {sourceBreakdown.personalAbsences > 0 && <span>Vắng cá nhân {sourceBreakdown.personalAbsences}</span>}
            </div>
            <div className="domain-observation-box">
              <span className="observation-quote" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Lightbulb size={13} style={{ flexShrink: 0, color: 'var(--accent-amber, #f59e0b)' }} />
                <span>{lifeBalanceRemark}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
