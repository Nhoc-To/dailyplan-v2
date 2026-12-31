import React, { useState, useRef, useEffect } from 'react';
import { WeekInfo, DayStats } from '../../types/domain';
import { weekLabels, getMonthCalendarGrid, MonthCalendarDay, shiftCalendarDate } from '../../utils/dateUtils';
import {
  RotateCcw,
  RotateCw,
  Trash2,
  Calendar as CalendarIcon,
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  Minimize2,
  ArrowUpDown,
} from 'lucide-react';

interface SpecialUrgentHeaderProps {
  weekInfo: WeekInfo;
  weekStats: DayStats;
  selectedDateStr?: string;
  onSelectDate?: (dateStr: string) => void;
  onResetWeekCheckboxes: () => void;
  onClearWeekTasks: () => void;
  onSortByCategory?: () => void;
  activeTaskDates?: string[];
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

const MONTH_NAMES = [
  'Tháng 1',
  'Tháng 2',
  'Tháng 3',
  'Tháng 4',
  'Tháng 5',
  'Tháng 6',
  'Tháng 7',
  'Tháng 8',
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
];

export const SpecialUrgentHeader: React.FC<SpecialUrgentHeaderProps> = ({
  weekInfo,
  weekStats,
  selectedDateStr,
  onSelectDate,
  onResetWeekCheckboxes,
  onClearWeekTasks,
  onSortByCategory,
  activeTaskDates,
  isExpanded = false,
  onToggleExpand,
}) => {
  const [showCalendar, setShowCalendar] = useState(() => window.innerHeight >= 760);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [pickerYear, setPickerYear] = useState(weekInfo.year);
  const [wheelMode, setWheelMode] = useState<'week' | 'day' | 'month'>('week');
  const lastWheelTimeRef = useRef(0);
  const monthPickerRef = useRef<HTMLDivElement>(null);

  // Close month picker on click outside or Escape key
  useEffect(() => {
    if (!showMonthPicker) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (monthPickerRef.current && !monthPickerRef.current.contains(e.target as Node)) {
        const toggleBtn = (e.target as HTMLElement).closest('.mini-calendar-header');
        if (!toggleBtn) {
          setShowMonthPicker(false);
        }
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowMonthPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showMonthPicker]);

  const calendarData = getMonthCalendarGrid(weekInfo, selectedDateStr);

  const handleCalendarWheel = (e: React.WheelEvent) => {
    if (!onSelectDate) return;
    const now = Date.now();
    if (now - lastWheelTimeRef.current < 160) return; // Smooth scroll throttle
    lastWheelTimeRef.current = now;

    e.preventDefault();
    e.stopPropagation();

    const direction = e.deltaY > 0 ? 1 : -1;
    let effectiveMode = wheelMode;
    if (e.shiftKey) effectiveMode = 'day';
    else if (e.ctrlKey || e.altKey) effectiveMode = 'month';

    onSelectDate(shiftCalendarDate(selectedDateStr || weekInfo.startDate, effectiveMode, direction));
  };

  const handleSelectMonth = (monthIndex: number) => {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const targetDateStr = `${pickerYear}-${mm}-01`;
    onSelectDate?.(targetDateStr);
    setShowMonthPicker(false);
  };

  return (
    <div className="special-header-container">
      {/* 1. Header Top Row: Title Badge on Left & Sort/Expand Actions on Right */}
      <div className="special-header-top-row">
        <div className="special-title-badge">
          <AlertCircle size={14} className="urgent-badge-icon" />
          <span>Việc gấp</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button type="button" className="btn-header-sort" aria-expanded={showCalendar}
            title="Lịch tháng và thao tác tuần" aria-label="Lịch tháng và thao tác tuần"
            onClick={() => { setShowMonthPicker(false); setShowCalendar(v => !v); }}>
            <CalendarIcon size={13} />
            <ChevronDown size={10} />
          </button>
          {onSortByCategory && (
            <button
              type="button"
              className="btn-header-sort btn-sort-category"
              onClick={e => {
                e.stopPropagation();
                onSortByCategory();
              }}
              title="Sắp xếp việc gấp theo phân loại"
            >
              <ArrowUpDown size={11} />
              <span className="btn-sort-text">Loại</span>
            </button>
          )}

          {onToggleExpand && (
            <button
              type="button"
              className={`btn-cell-expand ${isExpanded ? 'active' : ''}`}
              onClick={e => {
                e.stopPropagation();
                onToggleExpand();
              }}
              title={isExpanded ? 'Khôi phục lưới cân bằng (⤡)' : 'Phóng to ô Việc gấp tại chỗ (⤢)'}
            >
              {isExpanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            </button>
          )}
        </div>
      </div>

      {/* Month Picker Overlay Modal */}
      {showMonthPicker && (
        <div ref={monthPickerRef} className="month-picker-popover" onClick={e => e.stopPropagation()}>
          <div className="month-picker-header">
            <button
              type="button"
              className="btn-month-nav"
              onClick={() => setPickerYear(prev => prev - 1)}
              title="Năm trước"
            >
              <ChevronLeft size={13} />
            </button>
            <span
              className="picker-year-title"
              onClick={() => setPickerYear(new Date().getFullYear())}
              title="Bấm để về năm hiện tại"
            >
              Năm {pickerYear}
            </span>
            <button
              type="button"
              className="btn-month-nav"
              onClick={() => setPickerYear(prev => prev + 1)}
              title="Năm sau"
            >
              <ChevronRight size={13} />
            </button>
            <button
              type="button"
              className="btn-picker-close"
              onClick={() => setShowMonthPicker(false)}
              title="Đóng chọn tháng"
            >
              <X size={12} />
            </button>
          </div>

          <div className="month-picker-grid">
            {MONTH_NAMES.map((name, idx) => {
              const isSelected = idx + 1 === calendarData.month && pickerYear === calendarData.year;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`btn-month-item ${isSelected ? 'is-selected-month' : ''}`}
                  onClick={() => handleSelectMonth(idx)}
                  title={`Chọn ${name} năm ${pickerYear}`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Classic 2-Column Content Grid: Mini Calendar on Left + Donut Progress & Quick Actions on Right */}
      {showCalendar && <div className="special-header-content-grid">
        {/* Cột Trái: Mini Month Calendar */}
        <div
          className="mini-calendar-wrapper"
          onWheel={handleCalendarWheel}
          title="Con lăn chuột: Cuộn để chuyển Tuần (Shift: Ngày | Ctrl: Tháng | Nhấp nút để đổi chế độ)"
        >
          <div className="mini-cal-top-row">
            <button type="button"
              className="mini-calendar-header"
              onClick={() => {
                setPickerYear(calendarData.year);
                setShowMonthPicker(!showMonthPicker);
              }}
              title="Nhấp để chọn nhanh Tháng & Năm"
            >
              <CalendarIcon size={11} />
              <span>{calendarData.monthName}</span>
              <ChevronDown size={11} className="mini-cal-chevron" />
            </button>

            <button
              type="button"
              className="btn-cal-wheel-mode"
              onClick={e => {
                e.stopPropagation();
                setWheelMode(prev => prev === 'week' ? 'day' : prev === 'day' ? 'month' : 'week');
              }}
              title="Chế độ con lăn chuột: Bấm để đổi (Tuần / Ngày / Tháng)"
            >
              <span>{wheelMode === 'week' ? 'Tuần' : wheelMode === 'day' ? 'Ngày' : 'Tháng'}</span>
              <RotateCw size={9} style={{ marginLeft: 3 }} />
            </button>
          </div>

          <div className="mini-calendar-grid">
            <div className="mini-cal-day-header">T2</div>
            <div className="mini-cal-day-header">T3</div>
            <div className="mini-cal-day-header">T4</div>
            <div className="mini-cal-day-header">T5</div>
            <div className="mini-cal-day-header">T6</div>
            <div className="mini-cal-day-header">T7</div>
            <div className="mini-cal-day-header">CN</div>

            {calendarData.days.map((d: MonthCalendarDay, i: number) => {
              const hasTasks = Boolean(activeTaskDates && activeTaskDates.includes(d.dateStr));
              return (
                <button type="button" aria-label={d.dateStr} aria-pressed={d.isSelected}
                  key={i}
                  className={`mini-cal-cell ${!d.isCurrentMonth ? 'other-month' : ''} ${
                    d.isInSelectedWeek ? 'in-selected-week' : ''
                  } ${d.isToday ? 'is-today' : ''} ${d.isSelected ? 'is-selected-day' : ''} ${
                    hasTasks ? 'mini-cal-cell-has-tasks' : ''
                  }`}
                  title={`Ngày ${d.dateStr}${hasTasks ? ' (Có công việc)' : ''} - Click để xem tuần/ngày này`}
                  onClick={() => onSelectDate && onSelectDate(d.dateStr)}
                >
                  <span className="mini-cal-num">{d.dayNumber}</span>
                  {hasTasks && <span className="mini-cal-dot" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cột Phải: Weekly Progress & Quick Action Buttons */}
        <div className="special-right-panel">
          <div className="week-range-info centered">
            <span className="week-label">
              {weekLabels(weekInfo).map((line, i) => <span style={{display: 'block'}} key={i}>{line}</span>)}
            </span>
            <span className="week-dates">{weekInfo.formattedRange}</span>
          </div>

          {/* Central Donut Chart */}
          <div
            className="donut-chart-center-wrapper"
            title={`Tiến độ tuần: ${weekStats.completed}/${weekStats.total} việc (${weekStats.percentage}%)`}
          >
            <svg className="donut-chart-center-svg" width="92" height="92" viewBox="0 0 92 92">
              <circle
                className="donut-bg-track"
                cx="46"
                cy="46"
                r="37"
                fill="none"
                strokeWidth="6.5"
              />
              <circle
                className="donut-fill-meter"
                cx="46"
                cy="46"
                r="37"
                fill="none"
                stroke="url(#donutGradientWeek)"
                strokeWidth="6.5"
                strokeDasharray={232.5}
                strokeDashoffset={232.5 - (Math.min(100, Math.max(0, weekStats.percentage)) / 100) * 232.5}
                strokeLinecap="round"
                transform="rotate(-90 46 46)"
              />
              <defs>
                <linearGradient id="donutGradientWeek" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
              <text
                x="46"
                y="41"
                className="donut-center-text"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {weekStats.percentage}%
              </text>
              <text
                x="46"
                y="55"
                className="donut-center-subtext"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {weekStats.completed}/{weekStats.total}
              </text>
            </svg>
          </div>

          {/* 2 Bottom Quick Buttons */}
          <div className="quick-action-buttons">
            <button
              type="button"
              onClick={onResetWeekCheckboxes}
              className="btn-quick-action btn-reset-checkbox"
              title="Đưa tất cả checkbox của tuần về trạng thái chưa xong"
            >
              <RotateCcw size={11} />
              <span>Bỏ đánh dấu</span>
            </button>

            <button
              type="button"
              onClick={onClearWeekTasks}
              className="btn-quick-action btn-clear-all"
              title="Xem số việc và xác nhận xóa các việc cá nhân trong tuần"
            >
              <Trash2 size={11} />
              <span>Xóa tuần</span>
            </button>
          </div>
        </div>
      </div>}
    </div>
  );
};
