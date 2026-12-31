import React from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Flame,
  Pin,
  Target,
} from 'lucide-react';
import type { PeriodAnalyticsReport } from '../../utils/periodAnalytics';

interface BentoAdvisorAndSummaryProps {
  periodReport: PeriodAnalyticsReport;
  pacingStatusLabel: string;
  scoreBadgeLabel: string;
  copiedBrief: boolean;
  onCopyBrief: () => void;
  actionChips: Array<{
    id: string;
    type: 'conflict' | 'floating' | 'night' | 'achievement';
    label: string;
    onClick: () => void;
  }>;
}

export const BentoAdvisorAndSummary: React.FC<BentoAdvisorAndSummaryProps> = ({
  periodReport,
  pacingStatusLabel,
  scoreBadgeLabel,
  copiedBrief,
  onCopyBrief,
  actionChips,
}) => {
  const {
    range,
    productivity: report,
    sourceBreakdown,
    yearlySummary,
    semesterSummary,
    quarterGoalsSummary,
    selection: activeSelection,
  } = periodReport;

  return (
    <>
      {(yearlySummary || semesterSummary || quarterGoalsSummary) && (
        <div className="bento-row bento-extra-summary-row">
          {yearlySummary && (
            <div className="bento-card bento-yearly-summary-card">
              <div className="bento-card-header">
                <div className="header-left" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Award size={18} color="#fbbf24" />
                  <span className="bento-card-title" style={{ color: '#fbbf24', fontWeight: 800 }}>
                    TỔNG KẾT MỤC TIÊU NĂM {activeSelection.year}
                  </span>
                </div>
                <span className={`bento-pacing-pill status-${yearlySummary.pacing.status}`}>
                  {pacingStatusLabel} ({yearlySummary.pacing.delta >= 0 ? '+' : ''}
                  {yearlySummary.pacing.delta}%)
                </span>
              </div>

              <div className="bento-summary-kpi-grid">
                <div className="bento-summary-metric">
                  <span className="sum-lbl">Lĩnh vực</span>
                  <strong className="sum-val">{yearlySummary.areaCount}</strong>
                </div>
                <div className="bento-summary-metric">
                  <span className="sum-lbl">Loại việc / Mục tiêu</span>
                  <strong className="sum-val">{yearlySummary.categoryCount}</strong>
                </div>
                <div className="bento-summary-metric">
                  <span className="sum-lbl">Tổng việc trong năm</span>
                  <strong className="sum-val">{yearlySummary.totalTasks}</strong>
                </div>
                <div className="bento-summary-metric">
                  <span className="sum-lbl">Đã hoàn thành</span>
                  <strong className="sum-val" style={{ color: '#10b981' }}>
                    {yearlySummary.completedTasks} ({yearlySummary.completionRate}%)
                  </strong>
                </div>
              </div>

              <div className="bento-pacing-bars">
                <div className="bento-pacing-line">
                  <span>
                    Thời gian năm đã qua: <strong>{yearlySummary.pacing.timePercent}%</strong>
                  </span>
                  <div className="bento-pacing-track">
                    <div className="bento-pacing-fill is-time" style={{ width: `${yearlySummary.pacing.timePercent}%` }} />
                  </div>
                </div>
                <div className="bento-pacing-line">
                  <span>
                    Tiến độ mục tiêu ({yearlySummary.pacing.completedGoals}/{yearlySummary.pacing.totalGoals}):{' '}
                    <strong>{yearlySummary.pacing.goalPercent}%</strong>
                  </span>
                  <div className="bento-pacing-track">
                    <div
                      className={`bento-pacing-fill status-${yearlySummary.pacing.status}`}
                      style={{ width: `${yearlySummary.pacing.goalPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {quarterGoalsSummary && (
            <div className="bento-card bento-quarter-goals-card">
              <div className="bento-card-header">
                <div className="header-left" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Target size={17} color="#38bdf8" />
                  <span className="bento-card-title" style={{ color: 'var(--accent-color, #38bdf8)', fontWeight: 800 }}>
                    TỔNG KẾT MỤC TIÊU QUÝ {quarterGoalsSummary.quarter} ({activeSelection.year})
                  </span>
                </div>
                <span className="hero-week-tag">
                  {quarterGoalsSummary.completedGoals}/{quarterGoalsSummary.totalGoals} đạt ({quarterGoalsSummary.avgProgress}%)
                </span>
              </div>
              {quarterGoalsSummary.goals.length === 0 ? (
                <p className="brief-narrative-text" style={{ margin: 0 }}>
                  Chưa có mục tiêu năm nào gắn nhãn <strong>{quarterGoalsSummary.quarter}</strong>. Bạn có thể gắn Quý cho mục tiêu ở tab Mục tiêu năm.
                </p>
              ) : (
                <div className="bento-quarter-goal-chips">
                  {quarterGoalsSummary.goals.map(g => {
                    const pct =
                      g.goalType === 'numeric' && g.targetValue
                        ? Math.min(100, Math.round(((g.currentValue ?? 0) / g.targetValue) * 100))
                        : g.isChecked
                        ? 100
                        : 0;
                    return (
                      <div key={g.id} className="bento-quarter-goal-pill">
                        <span className="domain-color-dot" style={{ backgroundColor: g.color }} />
                        <span>{g.name}</span>
                        <strong>{pct}%</strong>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {semesterSummary && (
            <div className="bento-card bento-semester-card">
              <div className="bento-card-header">
                <div className="header-left" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <BookOpen size={17} color="#06b6d4" />
                  <span className="bento-card-title" style={{ color: '#06b6d4', fontWeight: 800 }}>
                    TẢI HỌC TẬP HỌC KỲ — {semesterSummary.scheduleName}
                  </span>
                </div>
                <span className="hero-week-tag">{semesterSummary.stats.activeSubjectCount} môn</span>
              </div>

              <div className="bento-summary-kpi-grid">
                <div className="bento-summary-metric">
                  <span className="sum-lbl">Số môn học</span>
                  <strong className="sum-val">{semesterSummary.stats.activeSubjectCount}</strong>
                </div>
                <div className="bento-summary-metric">
                  <span className="sum-lbl">Tổng tiết / tuần</span>
                  <strong className="sum-val">{semesterSummary.stats.weeklyPeriods} tiết</strong>
                </div>
                <div className="bento-summary-metric">
                  <span className="sum-lbl">Chuyên cần buổi học</span>
                  <strong className="sum-val" style={{ color: '#06b6d4' }}>
                    {semesterSummary.stats.completedClassTasks}/{semesterSummary.stats.totalClassTasks} (
                    {semesterSummary.stats.completionRate}%)
                  </strong>
                </div>
                <div className="bento-summary-metric">
                  <span className="sum-lbl">Việc cá nhân trong kỳ</span>
                  <strong className="sum-val">
                    {sourceBreakdown.regularCompleted}/{sourceBreakdown.regularTotal}
                  </strong>
                </div>
              </div>

              {activeSelection.periodType === 'semester' && semesterSummary.subjectStats.length > 0 && (
                <div className="bento-semester-table-wrap">
                  <table className="bento-semester-table">
                    <thead>
                      <tr>
                        <th>Môn học</th>
                        <th>Mã HP</th>
                        <th style={{ textAlign: 'center' }}>Tiết/tuần</th>
                        <th style={{ textAlign: 'center' }}>Đã học / Tổng buổi</th>
                        <th style={{ textAlign: 'center' }}>Nghỉ cá nhân</th>
                      </tr>
                    </thead>
                    <tbody>
                      {semesterSummary.subjectStats.map(sub => (
                        <tr key={sub.subjectId} className={sub.isWarning ? 'row-absence-warn' : ''}>
                          <td><strong>{sub.name}</strong></td>
                          <td>{sub.code || '–'}</td>
                          <td style={{ textAlign: 'center' }}>{sub.periodsPerWeek}</td>
                          <td style={{ textAlign: 'center' }}>{sub.completedSessions}/{sub.totalSessions}</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={`absence-badge ${sub.isWarning ? 'is-warning' : ''}`}>
                              {sub.absentCount} ({sub.absenceRate}%){sub.isWarning ? ' ⚠' : ''}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="bento-row bento-row-bottom">
        <div className="bento-card bento-brief-card">
          <div className="brief-narrative-header" style={{ justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <div className="brief-badge">
              <FileText size={14} className="brief-icon" />
              <span>Tóm Tắt & Phân Tích Số Liệu ({range.shortTag})</span>
            </div>

            <button
              type="button"
              className="btn-copy-brief"
              onClick={onCopyBrief}
              title={`Sao chép bản tóm tắt (${scoreBadgeLabel})`}
            >
              {copiedBrief ? <Check size={12} /> : <Copy size={12} />}
              <span>{copiedBrief ? 'Đã chép!' : 'Sao chép tóm tắt'}</span>
            </button>
          </div>

          <div className="chronotype-strip" aria-label="Phân bổ năng lượng 4 buổi trong ngày">
            {[
              { key: 'morning', label: 'Sáng (06-12h)', data: report.chronotype.morning, color: '#38bdf8' },
              { key: 'afternoon', label: 'Chiều (12-18h)', data: report.chronotype.afternoon, color: '#10b981' },
              { key: 'evening', label: 'Tối (18-22h)', data: report.chronotype.evening, color: '#c084fc' },
              { key: 'night', label: 'Đêm (22-06h)', data: report.chronotype.night, color: '#f59e0b' },
            ].map(slot => (
              <div key={slot.key} className="chronotype-pill">
                <div className="chronotype-pill-top">
                  <span>{slot.label}</span>
                  <strong style={{ color: slot.color }}>
                    {slot.data.hours}h ({slot.data.percentage}%)
                  </strong>
                </div>
                <div className="chronotype-mini-track">
                  <div
                    className="chronotype-mini-fill"
                    style={{ width: `${Math.min(100, slot.data.percentage)}%`, backgroundColor: slot.color }}
                  />
                </div>
              </div>
            ))}
            {report.chronotype.burnoutAlert && (
              <span className="chronotype-burnout-pill" title="Khối lượng việc sau 22:00 đang vượt ngưỡng khuyến nghị">
                ⚠ Quá tải ca đêm
              </span>
            )}
          </div>

          <p className="brief-narrative-text">
            {report.executiveSummary ||
              `Trong ${range.label}, bạn đạt ${report.focusScore}/100 điểm tập trung với ${report.completedTasks} mục đã hoàn tất.`}
          </p>

          {actionChips.length > 0 && (
            <div className="actionable-chips-row">
              {actionChips.map(chip => (
                <button
                  key={chip.id}
                  type="button"
                  className={`action-chip chip-${chip.type}`}
                  onClick={chip.onClick}
                >
                  {chip.type === 'conflict' && <AlertTriangle size={13} className="chip-icon" />}
                  {chip.type === 'floating' && <Pin size={13} className="chip-icon" />}
                  {chip.type === 'night' && <Flame size={13} className="chip-icon" />}
                  {chip.type === 'achievement' && <Award size={13} className="chip-icon" />}
                  <span>{chip.label}</span>
                  <ExternalLink size={11} className="chip-arrow" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
