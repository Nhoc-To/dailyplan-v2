import React, { useMemo,useState } from 'react';
import { CalendarDays, ChartNoAxesColumn } from 'lucide-react';
import { BentoAdvisorAndSummary } from './BentoAdvisorAndSummary';
import { BentoPeriodToolbar } from './BentoPeriodToolbar';
import { BentoKpiAndCharts } from './BentoKpiAndCharts';
import { GridTask, Category, Area, DayType, WeekInfo, Schedule } from '../../types/domain';
import type { ReportMove } from '../../utils/reportActions';
import { formatDateToISO, getISOWeek } from '../../utils/dateUtils';
import {
  buildPeriodAnalyticsReport,
  ReportPeriodSelection,
  ReportPeriodType,
} from '../../utils/periodAnalytics';
import '../../styles/bento-analytics.css';

export interface BentoAnalyticsDashboardProps {
  weekInfo: WeekInfo;
  tasks: GridTask[];
  allTasks?: GridTask[];
  categories: Category[];
  areas?: Area[];
  schedules?: Schedule[];
  customWeek1StartDate?: string;
  reportSelection?: ReportPeriodSelection;
  onChangeReportSelection?: (next: ReportPeriodSelection) => void;
  onNavigateToDay?: (dayType: DayType, date: string, ids?: string[]) => void;
  onNavigateToSchedule?: () => void;
  onNavigateToFloating?: (start: string, id: string) => void;
  onOpenHealthWarning?: () => void;
  onReportMove?: (action: ReportMove, startISO: string, visible: GridTask[]) => void;
  onOpenWeek: (start: string, end: string) => void;
  isInlineView?: boolean;
  isLmsMode?: boolean;
  onInspectElement?: (target: string, rect?: { top: number; left: number; width: number; height: number }) => void;
}

const PERIOD_TABS: Array<{ key: ReportPeriodType; label: string }> = [
  { key: 'week', label: 'Tuần' },
  { key: 'month', label: 'Tháng' },
  { key: 'quarter', label: 'Quý' },
  { key: 'semester', label: 'Học kỳ' },
  { key: 'year', label: 'Năm' },
];

const HERO_TITLE_MAP: Record<ReportPeriodType, string> = {
  week: 'SỨC KHỎE NĂNG SUẤT TUẦN',
  month: 'SỨC KHỎE NĂNG SUẤT THÁNG',
  quarter: 'SỨC KHỎE NĂNG SUẤT QUÝ',
  semester: 'SỨC KHỎE NĂNG SUẤT HỌC KỲ',
  year: 'SỨC KHỎE NĂNG SUẤT NĂM',
};

const VELOCITY_TITLE_MAP: Record<ReportPeriodType, string> = {
  week: 'NHỊP ĐỘ 7 NGÀY',
  month: 'NHỊP ĐIỆU CÁC TUẦN TRONG THÁNG',
  quarter: 'NHỊP ĐIỆU 3 THÁNG TRONG QUÝ',
  semester: 'NHỊP ĐIỆU CÁC TUẦN HỌC KỲ',
  year: 'NHỊP ĐIỆU 12 THÁNG TRONG NĂM',
};

export const BentoAnalyticsDashboard: React.FC<BentoAnalyticsDashboardProps> = ({
  weekInfo,
  tasks,
  allTasks = [],
  categories,
  areas = [],
  schedules = [],
  customWeek1StartDate,
  reportSelection,
  onChangeReportSelection,
  onNavigateToDay,
  onNavigateToSchedule,
  onNavigateToFloating,
  onOpenHealthWarning,
  onReportMove,
  onOpenWeek,
  isInlineView = false,
  isLmsMode = false,
  onInspectElement,
}) => {
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [internalSelection, setInternalSelection] = useState<ReportPeriodSelection>({
    periodType: 'week',
    weekNumber: Number(weekInfo.weekNumber),
    year: Number(weekInfo.year),
  });

  const activeSelection = reportSelection || internalSelection;
  const setSelection = (next: ReportPeriodSelection) => {
    if (onChangeReportSelection) {
      onChangeReportSelection(next);
    } else {
      setInternalSelection(next);
    }
  };

  const taskPool = allTasks && allTasks.length > 0 ? allTasks : tasks;

  const periodReport = useMemo(() => {
    return buildPeriodAnalyticsReport(
      activeSelection,
      taskPool,
      categories,
      areas,
      schedules,
      customWeek1StartDate
    );
  }, [activeSelection, taskPool, categories, areas, schedules, customWeek1StartDate]);

  const {
    range,
    productivity: report,
    velocityBuckets,
    sourceBreakdown,
    yearlySummary,
  } = periodReport;

  const handleSwitchPeriodType = (nextType: ReportPeriodType) => {
    const now = new Date();
    const curIso = getISOWeek(now);
    const curMonth = now.getMonth() + 1;
    const curQuarter = (Math.floor(now.getMonth() / 3) + 1) as 1 | 2 | 3 | 4;

    if (nextType === 'week') {
      setSelection({
        periodType: 'week',
        year: Number(weekInfo.year),
        weekNumber: Number(weekInfo.weekNumber),
      });
    } else if (nextType === 'month') {
      setSelection({
        periodType: 'month',
        year: activeSelection.year || curIso.year,
        month: activeSelection.month || curMonth,
      });
    } else if (nextType === 'quarter') {
      setSelection({
        periodType: 'quarter',
        year: activeSelection.year || curIso.year,
        quarter: activeSelection.quarter || curQuarter,
      });
    } else if (nextType === 'semester') {
      const preferred =
        schedules.find(s => s.id === activeSelection.semesterScheduleId) ||
        schedules.find(s => s.isActive) ||
        schedules[0];
      setSelection({
        periodType: 'semester',
        year: activeSelection.year || curIso.year,
        semesterScheduleId: preferred?.id,
      });
    } else {
      setSelection({
        periodType: 'year',
        year: activeSelection.year || curIso.year,
      });
    }
  };

  const handleJumpCurrent = () => {
    const now = new Date();
    const curIso = getISOWeek(now);
    const curMonth = now.getMonth() + 1;
    const curQuarter = (Math.floor(now.getMonth() / 3) + 1) as 1 | 2 | 3 | 4;
    if (activeSelection.periodType === 'week') {
      setSelection({ periodType: 'week', year: curIso.year, weekNumber: curIso.weekNumber });
    } else if (activeSelection.periodType === 'month') {
      setSelection({ periodType: 'month', year: now.getFullYear(), month: curMonth });
    } else if (activeSelection.periodType === 'quarter') {
      setSelection({ periodType: 'quarter', year: now.getFullYear(), quarter: curQuarter });
    } else if (activeSelection.periodType === 'semester') {
      const activeSch = schedules.find(s => s.isActive) || schedules[0];
      setSelection({ periodType: 'semester', year: now.getFullYear(), semesterScheduleId: activeSch?.id });
    } else {
      setSelection({ periodType: 'year', year: now.getFullYear() });
    }
  };

  // Focus Score Interpretation
  const scoreBadge = useMemo(() => {
    const score = report.focusScore;
    if (score === null) return { label: 'Chưa có dữ liệu', className: '' };
    if (score >= 85) {
      return { label: 'Xuất sắc (85-100)', className: 'badge-excellent' };
    }
    if (score >= 65) {
      return { label: 'Đang đúng lộ trình (65-84)', className: 'badge-ontrack' };
    }
    return { label: 'Cần giảm tải (<65)', className: 'badge-overload' };
  }, [report.focusScore]);

  // SVG Donut Circle parameters
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (circumference * Math.max(0, Math.min(100, report.focusScore ?? 0))) / 100;

  const maxBucketTasks = useMemo(() => {
    const max = Math.max(...velocityBuckets.map(b => b.total), 1);
    return Math.max(max, 4);
  }, [velocityBuckets]);

  // Life-Domain Balance Observation
  const lifeBalanceRemark = useMemo(() => {
    const breakdowns = report.domainBreakdowns || [];
    if (breakdowns.length === 0) {
      return 'Chưa có đủ công việc gắn phân loại để phân tích cân bằng lĩnh vực.';
    }

    const studyWorkPercentage = breakdowns
      .filter(b => b.id === 'area-study' || b.id === 'area-career' || b.id === 'area-academic')
      .reduce((acc, b) => acc + b.percentage, 0);

    const healthPercentage = breakdowns
      .filter(b => b.id === 'area-health' || b.id === 'area-life')
      .reduce((acc, b) => acc + b.percentage, 0);

    if (studyWorkPercentage >= 75) {
      return `Bạn đang dành ${studyWorkPercentage}% thời gian cho Học tập & Công việc, hãy cân bằng thêm cho Thể chất & Đời sống.`;
    }
    if (healthPercentage >= 25) {
      return 'Bạn đang duy trì cân bằng năng lượng rất tốt giữa công việc và sức khỏe cá nhân.';
    }
    return `Phân bổ thời gian giữa các lĩnh vực trong ${range.shortTag} đang hài hòa và đúng hướng.`;
  }, [report.domainBreakdowns, range.shortTag]);

  // Action chips
  const actionChips = useMemo(() => {
    const chips: Array<{
      id: string;
      label: string;
      type: 'conflict' | 'floating' | 'night' | 'achievement';
      onClick: () => void;
    }> = [];

    if (report.timeConflicts && report.timeConflicts.length > 0 && activeSelection.periodType === 'week') {
      const first = report.timeConflicts[0];
      chips.push({
        id: 'chip-conflict',
        label: `Trùng lịch ${first.dayName} (${first.timeRangeA}) → Xem ngay`,
        type: 'conflict',
        onClick: () => onNavigateToDay?.(first.dayType, first.dateStr, [first.taskIdA, first.taskIdB]),
      });
    }

    // Compare actual classes in the chosen period, including exceptions and separate semester dates.
    const classIds = new Set(periodReport.tasks.filter(t => t.isFromSchedule).map(t => t.id));
    const clash = report.timeConflicts.find(c => classIds.has(c.taskIdA) && classIds.has(c.taskIdB));
    if (clash && onNavigateToSchedule) {
      chips.push({
        id: 'chip-sch-conflict',
        label: 'Trùng ca TKB ngày ' + clash.dateStr.split('-').reverse().join('/') + ' → Kiểm tra TKB',
        type: 'conflict',
        onClick: onNavigateToSchedule,
      });
    }

    const floating = periodReport.tasks.filter(t => !t.isFromSchedule && !t.isCompleted && !t.startTime);
    if (floating.length && activeSelection.periodType === 'week') {
      chips.push({
        id: 'chip-floating',
        label: `Có ${floating.length} việc chưa gắn giờ cụ thể → Gắn giờ`,
        type: 'floating',
        onClick: () => onNavigateToFloating?.(range.startISO, floating[0].id),
      });
    }

    if (onOpenHealthWarning && report.chronotype.night.percentage >= 12) {
      chips.push({
        id: 'chip-night',
        label: `Làm đêm chiếm ${report.chronotype.night.percentage}% → Xem cảnh báo sức khỏe`,
        type: 'night',
        onClick: () => onOpenHealthWarning?.(),
      });
    }

    const today = formatDateToISO(new Date());
    if (onReportMove && activeSelection.periodType === 'week' && range.startISO <= today && today <= range.endISO) {
      chips.push({
        id: 'chip-defer-late',
        label: 'Xem việc muộn hôm nay để dời sang sáng mai',
        type: 'night',
        onClick: () => onReportMove('late', range.startISO, periodReport.tasks),
      }, {
        id: 'chip-roll-forward',
        label: 'Xem việc tồn để chuyển sang hôm nay',
        type: 'floating',
        onClick: () => onReportMove('overdue', range.startISO, periodReport.tasks),
      });
    }

    return chips;
  }, [
    report,
    activeSelection.periodType,
    range.shortTag,
    onNavigateToDay,
    onNavigateToSchedule,
    onNavigateToFloating,
    onOpenHealthWarning,
    onReportMove, periodReport, range.startISO, range.endISO,
  ]);

  const pacingStatusLabel =
    yearlySummary?.pacing.status === 'on-track'
      ? 'Đúng nhịp'
      : yearlySummary?.pacing.status === 'slight-delay'
      ? 'Hơi chậm'
      : 'Tụt nhịp';

  return (
    <div
      className={`bento-analytics-wrapper ${isInlineView ? 'inline-mode' : 'modal-mode'} ${isLmsMode ? 'lms-inspectable' : ''}`}
      data-inspect-label="Thẻ Bento Analytics"
      onClickCapture={e => {
        if (isLmsMode) {
          e.preventDefault();
          e.stopPropagation();
          onInspectElement?.('bento', e.currentTarget.getBoundingClientRect());
        }
      }}
    >
      <div className="bento-analytics-container">
        <BentoPeriodToolbar
          periodTabs={PERIOD_TABS}
          activeSelection={activeSelection}
          range={range}
          schedules={schedules}
          onSwitchPeriodType={handleSwitchPeriodType}
          onSetSelection={setSelection}
          onJumpCurrent={handleJumpCurrent}
        />
        {report.focusScore === null ? (
          <section className="analytics-empty plan-empty">
            <ChartNoAxesColumn aria-hidden="true" />
            <div role="status">
              <h2>Chưa có việc để báo cáo</h2>
              <p>{range.dateRangeLabel}</p>
            </div>
            <p>Thêm việc vào lịch tuần hoặc chọn kỳ khác để xem tiến độ.</p>
            <button type="button" onClick={() => onOpenWeek(range.startISO, range.endISO)}>
              <CalendarDays size={16} aria-hidden="true" /> Mở lịch tuần
            </button>
          </section>
        ) : <>
        <BentoKpiAndCharts
          periodReport={periodReport}
          activeSelection={activeSelection}
          heroTitle={HERO_TITLE_MAP[activeSelection.periodType]}
          velocityTitle={VELOCITY_TITLE_MAP[activeSelection.periodType]}
          scoreBadge={scoreBadge}
          radius={radius}
          circumference={circumference}
          strokeDashoffset={strokeDashoffset}
          maxBucketTasks={maxBucketTasks}
          lifeBalanceRemark={lifeBalanceRemark}
          onNavigateToDay={day => onNavigateToDay?.(day, range.startISO)}
        />

      <BentoAdvisorAndSummary
        periodReport={periodReport}
        pacingStatusLabel={pacingStatusLabel}
        scoreBadgeLabel={scoreBadge.label}
        copiedBrief={copiedBrief}
        onCopyBrief={async () => {
          const summaryText = [
            `DailyPlan V2 • ${range.label} (${range.dateRangeLabel})`,
            `Điểm tập trung: ${report.focusScore}/100 (${scoreBadge.label})`,
            `Hoàn thành: ${report.completedTasks}/${report.totalTasks} (${report.completionRate}%) • Thời lượng đã xếp ≥ 45 phút: ${report.deepWorkRatio}%`,
            `Cá nhân: ${sourceBreakdown.regularCompleted}/${sourceBreakdown.regularTotal} • Ca học TKB: ${sourceBreakdown.scheduleCompleted}/${sourceBreakdown.scheduleTotal}`,
            `Nhận định: ${report.executiveSummary || ''}`,
          ].join('\n');
          try {
            await navigator.clipboard.writeText(summaryText);
            setCopiedBrief(true);
            setTimeout(() => setCopiedBrief(false), 2000);
          } catch {
            // ignore clipboard fallback
          }
        }}
        actionChips={actionChips}
      />
      </>}
      </div>
    </div>
  );
};
