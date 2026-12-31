import React from 'react';
import { DayStats, DayType } from '../../types/domain';
import { Maximize2, Minimize2, Clock, Tag } from 'lucide-react';

interface DayHeaderStatsProps {
  dayType?: DayType;
  dayName: string;
  formattedDate: string;
  isToday?: boolean;
  stats: DayStats;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onSortByTime?: () => void;
  onSortByCategory?: () => void;
}

const DAY_PASTEL_MAP: Record<string, { color: string; badgeBg: string; textColor: string }> = {
  urgent: { color: 'var(--day-color-urgent, #f43f5e)', badgeBg: '#ffe4e6', textColor: 'var(--day-color-urgent, #9f1239)' },
  mon: { color: 'var(--day-color-tone-a, #0284c7)', badgeBg: '#e0f2fe', textColor: 'var(--day-color-tone-a, #0369a1)' },
  tue: { color: 'var(--day-color-tone-b, #7c3aed)', badgeBg: '#f3e8ff', textColor: 'var(--day-color-tone-b, #6b21a8)' },
  wed: { color: 'var(--day-color-tone-a, #0284c7)', badgeBg: '#e0f2fe', textColor: 'var(--day-color-tone-a, #0369a1)' },
  thu: { color: 'var(--day-color-tone-b, #7c3aed)', badgeBg: '#f3e8ff', textColor: 'var(--day-color-tone-b, #6b21a8)' },
  fri: { color: 'var(--day-color-tone-a, #0284c7)', badgeBg: '#e0f2fe', textColor: 'var(--day-color-tone-a, #0369a1)' },
  sat: { color: 'var(--day-color-tone-b, #7c3aed)', badgeBg: '#f3e8ff', textColor: 'var(--day-color-tone-b, #6b21a8)' },
  sun: { color: 'var(--day-color-sun, #059669)', badgeBg: '#dcfce7', textColor: 'var(--day-color-sun, #15803d)' },
};

export const DayHeaderStats: React.FC<DayHeaderStatsProps> = ({
  dayType = 'mon',
  dayName,
  formattedDate,
  isToday,
  stats,
  isExpanded = false,
  onToggleExpand,
  onSortByTime,
  onSortByCategory,
}) => {
  const pastelConfig = DAY_PASTEL_MAP[dayType] || DAY_PASTEL_MAP.mon;

  return (
    <div
      className={`day-header-container day-header-${dayType} ${isToday ? 'header-is-today' : ''}`}
      data-inspect-label="Tiêu Đề Ngày (DayHeader)"
      style={{
        borderTop: isToday
          ? '4px solid var(--lms-glow-today, var(--accent-color, #38bdf8))'
          : `3.5px solid ${pastelConfig.color}`,
      }}
    >
      {/* Day Title & Date */}
      <div className="day-header-title-row">
        <div className="day-header-title-left">
          <span
            className={`day-header-name ${isToday ? 'today-highlight' : ''}`}
            style={{
              color: `var(--lms-dayHeader-color, ${
                isToday ? 'var(--lms-glow-today, var(--accent-color, #0284c7))' : pastelConfig.color
              })`,
            }}
          >
            {dayName}
          </span>
          <span className="day-header-date">{formattedDate}</span>
        </div>

        <div className="day-header-actions">
          {/* Quick Sort Actions */}
          {onSortByTime && (
            <button
              type="button"
              className="btn-header-sort btn-sort-time"
              onClick={e => {
                e.stopPropagation();
                onSortByTime();
              }}
              title="Sắp xếp việc theo thời gian (từ sớm đến muộn)"
              aria-label="Sắp xếp việc theo thời gian"
            >
              <Clock size={11} />
              <span className="btn-sort-text">Giờ</span>
            </button>
          )}

          {onSortByCategory && (
            <button
              type="button"
              className="btn-header-sort btn-sort-category"
              onClick={e => {
                e.stopPropagation();
                onSortByCategory();
              }}
              title="Sắp xếp việc theo phân loại / môn học"
              aria-label="Sắp xếp việc theo phân loại"
            >
              <Tag size={11} />
              <span className="btn-sort-text">Loại</span>
            </button>
          )}

          {/* Compact Progress Badge */}
          <div
            className="day-header-badge"
            style={{
              backgroundColor: isToday
                ? 'color-mix(in srgb, var(--lms-glow-today, #38bdf8) 14%, transparent)'
                : `color-mix(in srgb, ${pastelConfig.color} 14%, transparent)`,
              color: isToday ? 'var(--lms-glow-today, #0284c7)' : pastelConfig.color,
            }}
            title={`Đã hoàn thành ${stats.completed}/${stats.total} việc (${stats.percentage}%)`}
          >
            {stats.total > 0 ? (
              <>
                <span className="badge-text-full">
                  {stats.completed}/{stats.total} ({stats.percentage}%)
                </span>
                <span className="badge-text-compact">
                  {stats.completed}/{stats.total}
                </span>
              </>
            ) : (
              <>
                <span className="badge-text-full" style={{ opacity: 0.6 }}>0 việc</span>
                <span className="badge-text-compact" style={{ opacity: 0.6 }}>0</span>
              </>
            )}
          </div>

          {/* In-Place Expand Toggle Button */}
          {onToggleExpand && (
            <button
              type="button"
              className={`btn-cell-expand ${isExpanded ? 'active' : ''}`}
              onClick={e => {
                e.stopPropagation();
                onToggleExpand();
              }}
              title={isExpanded ? 'Khôi phục lưới cân bằng (⤡)' : 'Phóng to ô tại chỗ để xem trọn dòng việc (⤢)'}
              aria-label={isExpanded ? 'Khôi phục lưới cân bằng' : 'Phóng to ô tại chỗ'}
            >
              {isExpanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
