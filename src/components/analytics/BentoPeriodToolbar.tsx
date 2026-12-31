import React from 'react';
import { BookOpen, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { Schedule } from '../../types/domain';
import { ReportPeriodSelection, ReportPeriodType, ResolvedPeriodRange } from '../../utils/periodAnalytics';

interface BentoPeriodToolbarProps {
  periodTabs: { key: ReportPeriodType; label: string }[];
  activeSelection: ReportPeriodSelection;
  range: ResolvedPeriodRange;
  schedules: Schedule[];
  onSwitchPeriodType: (t: ReportPeriodType) => void;
  onSetSelection: (s: ReportPeriodSelection) => void;
  onJumpCurrent: () => void;
}

export const BentoPeriodToolbar: React.FC<BentoPeriodToolbarProps> = ({
  periodTabs, activeSelection, range, schedules, onSwitchPeriodType, onSetSelection, onJumpCurrent,
}) => (
  <div className="bento-period-toolbar" role="region" aria-label="Bộ lọc chu kỳ báo cáo">
    <div className="period-tab-group" role="tablist">
      {periodTabs.map(tab => (
        <button
          key={tab.key} type="button" role="tab" aria-selected={activeSelection.periodType === tab.key}
          className={`period-tab-btn ${activeSelection.periodType === tab.key ? 'active' : ''}`}
          onClick={() => onSwitchPeriodType(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
    <div className="period-nav-group">
      {activeSelection.periodType === 'semester' && schedules.length > 0 ? (
        <>
          <button type="button" className="period-nav-btn" disabled={!range.prevSelection} onClick={() => range.prevSelection && onSetSelection(range.prevSelection)} title="Học kỳ trước"><ChevronLeft size={14} /></button>
          <div className="period-semester-select-wrap">
            <BookOpen size={13} color="#06b6d4" />
            <select
              className="period-semester-select"
              value={range.selectedSchedule?.id || ''}
              onChange={e => onSetSelection({ periodType: 'semester', year: activeSelection.year, semesterScheduleId: e.target.value })}
              aria-label="Chọn học kỳ theo Thời khóa biểu"
            >
              {schedules.map(sch => (
                <option key={sch.id} value={sch.id}>
                  {sch.semester || sch.name}{sch.academicYear ? ` (${sch.academicYear})` : ''}{sch.isActive ? ' ★' : ''}
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="period-nav-btn" disabled={!range.nextSelection} onClick={() => range.nextSelection && onSetSelection(range.nextSelection)} title="Học kỳ sau"><ChevronRight size={14} /></button>
          <span className="period-date-range-pill">{range.dateRangeLabel}</span>
        </>
      ) : (
        <>
          <button type="button" className="period-nav-btn" disabled={!range.prevSelection} onClick={() => range.prevSelection && onSetSelection(range.prevSelection)} title="Chu kỳ trước"><ChevronLeft size={14} /></button>
          <div className="period-label-box">
            <Calendar size={13} color="var(--accent-color, #38bdf8)" />
            <strong>{range.label}</strong>
            <span className="period-date-range-text">{range.dateRangeLabel}</span>
          </div>
          <button type="button" className="period-nav-btn" disabled={!range.nextSelection} onClick={() => range.nextSelection && onSetSelection(range.nextSelection)} title="Chu kỳ sau"><ChevronRight size={14} /></button>
          <button type="button" className="period-current-btn" onClick={onJumpCurrent}>Hiện tại</button>
        </>
      )}
    </div>
  </div>
);
