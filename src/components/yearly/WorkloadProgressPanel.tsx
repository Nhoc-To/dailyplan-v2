import React, { useMemo, useState } from 'react';
import { Area, Category, GridTask, Schedule } from '../../types/domain';
import { Target, BarChart3, CalendarDays } from 'lucide-react';
import { getWeekDateRange, getDateStrForTask } from '../../utils/dateUtils';
import { buildYearlyHeatmapData, HeatmapWeekCell } from '../../utils/yearlyHeatmap';

interface WorkloadProgressPanelProps {
  areas: Area[];
  categories: Category[];
  tasks: GridTask[];
  schedules?: Schedule[];
  selectedYear?: number;
  currentWeekNumber?: number;
  currentYear?: number;
  onJumpToWeek?: (weekNumber: number, year: number) => void;
}

const MONTH_NAMES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];

export const WorkloadProgressPanel: React.FC<WorkloadProgressPanelProps> = ({
  areas,
  categories,
  tasks,
  selectedYear,
  currentWeekNumber,
  currentYear: activeWeekYear,
  onJumpToWeek,
}) => {
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [hoveredWeek, setHoveredWeek] = useState<HeatmapWeekCell | null>(null);
  const currentYear = selectedYear || new Date().getFullYear();
  const heatmapCells = useMemo(() => buildYearlyHeatmapData(tasks, currentYear), [tasks, currentYear]);

  // Compute stats per Area
  const areaStats = useMemo(
    () =>
      areas.map(area => {
        const areaCats = categories.filter(c => c.areaId === area.id);
        const catIds = new Set(areaCats.map(c => c.id));
        const areaTasks = tasks.filter(t => catIds.has(t.categoryId) && t.title && t.title.trim().length > 0);

        const total = areaTasks.length;
        const completed = areaTasks.filter(t => t.isCompleted).length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
          area,
          catCount: areaCats.length,
          totalTasks: total,
          completedTasks: completed,
          percent,
        };
      }),
    [areas, categories, tasks]
  );

  // Compute 12 Months Workload Data (Tháng 1 -> Tháng 12)
  const monthlyWorkloadData = useMemo(() => {
    const getTaskMonth = (task: GridTask): number => {
      const authoritativeDateStr = getDateStrForTask(task);
      if (authoritativeDateStr) {
        const parts = authoritativeDateStr.split('-');
        if (parts.length >= 2) {
          if (parts.length >= 3) {
            const y = parseInt(parts[0], 10);
            if (!isNaN(y) && y !== currentYear) return -1;
          }
          const m = parseInt(parts[1], 10) - 1;
          if (!isNaN(m) && m >= 0 && m <= 11) return m;
        }
      }
      if (task.weekNumber && task.year) {
        if (Number(task.year) !== currentYear) return -1;
        const { startDate } = getWeekDateRange(Number(task.weekNumber), Number(task.year));
        return startDate.getUTCMonth();
      }
      return -1;
    };

    return MONTH_NAMES.map((name, mIdx) => {
      const monthTasks = tasks.filter(t => {
        if (!t.title || t.title.trim().length === 0) return false;
        return getTaskMonth(t) === mIdx;
      });

      const completed = monthTasks.filter(t => t.isCompleted).length;
      const pending = monthTasks.length - completed;

      return {
        name,
        'Tổng việc': monthTasks.length,
        'Đã hoàn thành': completed,
        'Đang làm': pending,
      };
    });
  }, [tasks, currentYear]);

  const maxMonthlyVal = useMemo(() => {
    const rawMax = Math.max(4, ...monthlyWorkloadData.map(d => d['Tổng việc']));
    return Math.ceil(rawMax / 4) * 4;
  }, [monthlyWorkloadData]);

  const hoveredMonth = hoveredMonthIdx !== null ? monthlyWorkloadData[hoveredMonthIdx] : null;

  return (
    <div className="workload-progress-container">
      {/* 0. 52-Week Contribution Heatmap (1-Click Time Travel) */}
      <div className="workload-card">
        <div className="workload-card-header">
          <div className="workload-header-title">
            <CalendarDays size={18} color="#10b981" />
            <h4>BẢN ĐỒ NHIỆT {heatmapCells.length} TUẦN ({currentYear})</h4>
          </div>
          <span className="workload-header-hint">
            {hoveredWeek
              ? `W${hoveredWeek.weekNumber}: ${hoveredWeek.completed}/${hoveredWeek.total} (${hoveredWeek.rate}%)`
              : 'Nhấp ô tuần để chuyển'}
          </span>
        </div>

        <div className="yearly-heatmap-grid" role="grid" aria-label={`Bản đồ nhiệt ${heatmapCells.length} tuần năm ${currentYear}`}>
          {heatmapCells.map(cell => {
            const isCurrent =
              Number(currentWeekNumber) === cell.weekNumber &&
              Number(activeWeekYear) === cell.year;
            return (
              <button
                key={cell.startDateISO}
                type="button"
                className={`yearly-heatmap-cell level-${cell.level} ${isCurrent ? 'is-current-week' : ''}`}
                onClick={() => onJumpToWeek?.(cell.weekNumber, cell.year)}
                onMouseEnter={() => setHoveredWeek(cell)}
                onMouseLeave={() => setHoveredWeek(null)}
                title={`Tuần ${cell.weekNumber}/${cell.year} (${cell.formattedRange}): ${cell.total} việc • ${cell.completed} xong (${cell.rate}%) — Click để nhảy tới tuần này`}
                aria-label={`Tuần ${cell.weekNumber}/${cell.year}: ${cell.total} việc`}
              >
                {cell.weekNumber}{cell.year === currentYear ? '' : '*'}
              </button>
            );
          })}
        </div>

        <div className="yearly-heatmap-legend">
          <span>
            {hoveredWeek
              ? `Khoảng ngày: ${hoveredWeek.formattedRange}`
              : 'Theo tuần ISO · * Tuần giao năm'}
          </span>
          <div className="yearly-heatmap-scale" aria-hidden="true">
            <span>Ít</span>
            <span className="heatmap-legend-swatch level-0" />
            <span className="heatmap-legend-swatch level-1" />
            <span className="heatmap-legend-swatch level-2" />
            <span className="heatmap-legend-swatch level-3" />
            <span className="heatmap-legend-swatch level-4" />
            <span>Nhiều</span>
          </div>
        </div>
      </div>

      {/* 1. Monthly Workload Bar Chart (12 Months - Pure SVG) */}
      <div className="workload-card">
        <div className="workload-card-header">
          <div className="workload-header-title">
            <BarChart3 size={18} color="#38bdf8" />
            <h4>BIỂU ĐỒ CỘT KHỐI LƯỢNG CÔNG VIỆC THEO 12 THÁNG</h4>
          </div>
          <span className="workload-header-hint">Năm {currentYear}</span>
        </div>

        <div className="monthly-chart-wrapper" style={{ width: '100%', height: '215px', marginTop: '10px', position: 'relative' }}>
          <svg
            viewBox="0 0 540 215"
            role="img"
            aria-label={`Biểu đồ khối lượng công việc năm ${currentYear}`}
            style={{ width: '100%', height: '215px', display: 'block' }}
          >
            {[0, 0.25, 0.5, 0.75, 1].map(frac => {
              const y = 178 - frac * 154;
              const tickVal = Math.round(maxMonthlyVal * frac);
              return (
                <g key={frac}>
                  <line
                    x1={34}
                    y1={y}
                    x2={528}
                    y2={y}
                    stroke="var(--border-color, rgba(148, 163, 184, 0.2))"
                    strokeDasharray={frac === 0 ? undefined : '3 3'}
                    strokeWidth={1}
                  />
                  <text
                    x={28}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize={10}
                    fill="var(--text-muted, #94a3b8)"
                  >
                    {tickVal}
                  </text>
                </g>
              );
            })}

            {monthlyWorkloadData.map((d, idx) => {
              const colWidth = (528 - 38) / 12;
              const groupX = 38 + idx * colWidth;
              const centerX = groupX + colWidth / 2;
              const totalCount = d['Tổng việc'];
              const doneCount = d['Đã hoàn thành'];
              const totalH = maxMonthlyVal > 0 ? Math.max(totalCount > 0 ? 3 : 0, (totalCount / maxMonthlyVal) * 154) : 0;
              const doneH = maxMonthlyVal > 0 ? Math.max(doneCount > 0 ? 3 : 0, (doneCount / maxMonthlyVal) * 154) : 0;
              const barW = 12;
              const isHovered = hoveredMonthIdx === idx;

              return (
                <g
                  key={d.name}
                  onMouseEnter={() => setHoveredMonthIdx(idx)}
                  onMouseLeave={() => setHoveredMonthIdx(null)}
                  style={{ cursor: 'pointer' }}
                >
                  <title>{`${d.name}: Tổng ${totalCount} việc, Hoàn thành ${doneCount} việc`}</title>
                  <rect
                    x={groupX + 2}
                    y={20}
                    width={colWidth - 4}
                    height={162}
                    rx={6}
                    fill={isHovered ? 'var(--bg-hover, rgba(56, 189, 248, 0.08))' : 'transparent'}
                  />
                  <rect
                    x={centerX - barW - 1.5}
                    y={178 - totalH}
                    width={barW}
                    height={totalH}
                    rx={3}
                    fill="#38bdf8"
                    opacity={isHovered ? 1 : 0.9}
                  />
                  <rect
                    x={centerX + 1.5}
                    y={178 - doneH}
                    width={barW}
                    height={doneH}
                    rx={3}
                    fill="#4ade80"
                    opacity={isHovered ? 1 : 0.9}
                  />
                  <text
                    x={centerX}
                    y={197}
                    textAnchor="middle"
                    fontSize={10.5}
                    fontWeight={isHovered ? 700 : 500}
                    fill={isHovered ? 'var(--text-main, #f8fafc)' : 'var(--text-muted, #94a3b8)'}
                  >
                    {d.name}
                  </text>
                </g>
              );
            })}
          </svg>

          {hoveredMonth && hoveredMonthIdx !== null && (
            <div
              style={{
                position: 'absolute',
                top: 6,
                right: 10,
                padding: '6px 10px',
                borderRadius: 8,
                background: 'var(--bg-card, #111a2e)',
                border: '1px solid var(--border-color, rgba(255,255,255,0.15))',
                boxShadow: 'var(--shadow-card, 0 6px 18px rgba(0,0,0,0.35))',
                color: 'var(--text-main, #f8fafc)',
                fontSize: '0.72rem',
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <strong>{hoveredMonth.name}</strong>
              <span style={{ color: '#38bdf8' }}>Tổng: {hoveredMonth['Tổng việc']}</span>
              <span style={{ color: '#4ade80' }}>Xong: {hoveredMonth['Đã hoàn thành']}</span>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="chart-legend-row">
          <div className="legend-badge">
            <span className="legend-color-dot" style={{ backgroundColor: '#38bdf8' }} />
            <span>Tổng khối lượng</span>
          </div>
          <div className="legend-badge">
            <span className="legend-color-dot" style={{ backgroundColor: '#4ade80' }} />
            <span>Đã hoàn thành</span>
          </div>
        </div>
      </div>

      {/* 2. Area Progress Summary Table */}
      <div className="workload-card">
        <div className="workload-card-header">
          <div className="workload-header-title">
            <Target size={18} color="#c084fc" />
            <h4>BẢNG TIẾN ĐỘ THEO TỪNG LĨNH VỰC</h4>
          </div>
        </div>

        <div className="workload-table-wrapper">
          <table className="workload-table">
            <thead>
              <tr>
                <th>LĨNH VỰC</th>
                <th style={{ textAlign: 'center', width: '70px' }}>SỐ LOẠI</th>
                <th style={{ textAlign: 'center', width: '80px' }}>TỔNG TASK</th>
                <th>TIẾN ĐỘ HOÀN THÀNH</th>
              </tr>
            </thead>
            <tbody>
              {areaStats.map(({ area, catCount, totalTasks, completedTasks, percent }) => (
                <tr key={area.id}>
                  <td className="cell-area-name">
                    <span className="area-dot" style={{ backgroundColor: area.color }} />
                    <span className="area-text" style={{ color: area.color }}>
                      {area.name}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center', color: '#94a3b8' }}>{catCount}</td>
                  <td style={{ textAlign: 'center', fontWeight: 600 }}>{totalTasks}</td>
                  <td className="cell-progress-bar">
                    <div className="progress-cell-container">
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${percent}%`,
                            backgroundColor: area.color,
                          }}
                        />
                      </div>
                      <span className="progress-label">
                        {percent}% ({completedTasks}/{totalTasks} việc)
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
