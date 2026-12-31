import React, { useMemo, useRef, useState } from 'react';
import { linkSubjectGoals } from '../../utils/scheduleYearlySync';
import { collectTasksForPeriod } from '../../utils/periodAnalytics';
import { getDayColumnsForWeek } from '../../utils/dateUtils';
import { DayType, WeekInfo, Area, Category, GoalQuarter, GridTask, Schedule } from '../../types/domain';
import { computeYearlyPacing, filterCategoriesByQuarter } from '../../utils/yearlyHeatmap';
import { AreaTableCard } from './AreaTableCard';
import { WorkloadProgressPanel } from './WorkloadProgressPanel';
import { ColorWheelPopover } from '../excel/ColorWheelPicker';
import { Plus, FolderPlus, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

export interface YearView {
  year: number;
  quarter: GoalQuarter;
  scrollTop: number;
}

interface YearlyPlanViewProps {
  yearView: YearView;
  weekInfo: WeekInfo;
  areas: Area[];
  categories: Category[];
  tasks: GridTask[];
  schedules?: Schedule[];
  customWeek1StartDate?: string;
  currentWeekNumber?: number;
  currentYear?: number;
  onJumpToWeek?: (weekNumber: number, year: number) => void;
  onPushCategoryToWeek: (cat: Category, day: DayType) => Promise<boolean>;
  onSaveArea: (area: Area) => void;
  onDeleteArea: (areaId: string) => void;
  onSaveCategory: (cat: Category) => void;
  onDeleteCategory: (catId: string) => void;
  onSaveTask?: (task: GridTask) => void;
  isLmsMode?: boolean;
  onInspectElement?: (target: string, rect?: { top: number; left: number; width: number; height: number }) => void;
}

const PASTEL_COLORS = [
  '#c084fc', // Pastel Lavender
  '#38bdf8', // Pastel Sky Blue
  '#4ade80', // Pastel Mint Green
  '#facc15', // Pastel Butter Yellow
  '#f472b6', // Pastel Soft Pink
  '#fb923c', // Pastel Peach / Coral
  '#22d3ee', // Pastel Ice Cyan
  '#e879f9', // Pastel Lilac / Mauve
];

export const YearlyPlanView: React.FC<YearlyPlanViewProps> = ({
  yearView, weekInfo, areas,
  categories,
  tasks,
  schedules = [], customWeek1StartDate,
  currentWeekNumber,
  currentYear,
  onJumpToWeek,
  onPushCategoryToWeek,
  onSaveArea,
  onDeleteArea,
  onSaveCategory,
  onDeleteCategory,
  onSaveTask,
  isLmsMode = false,
  onInspectElement,
}) => {
  const [selectedYear, setSelectedYear] = useState(yearView.year);
  const [selectedQuarter, setSelectedQuarter] = useState(yearView.quarter);
  const list = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [goal, setGoal] = useState<Category | null>(null);
  const days = getDayColumnsForWeek(weekInfo);
  React.useLayoutEffect(() => {
    if (goal) dialog.current?.showModal();
  }, [goal]);
  React.useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = yearView.scrollTop;
  }, [yearView]);
  React.useLayoutEffect(() => {
    yearView.year = selectedYear;
    yearView.quarter = selectedQuarter;
  }, [yearView, selectedYear, selectedQuarter]);
  const [showAddAreaModal, setShowAddAreaModal] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');
  const [newAreaColor, setNewAreaColor] = useState(PASTEL_COLORS[0]);
  const [showModalWheel, setShowModalWheel] = useState(false);
  const modalWheelBtnRef = useRef<HTMLButtonElement>(null);

  const yearlyTasks = useMemo(() => linkSubjectGoals(collectTasksForPeriod(
    { periodType: 'year', year: selectedYear }, tasks, schedules, customWeek1StartDate
  ).filter(t => !t.isSuspendedInstance), categories), [tasks, schedules, selectedYear, customWeek1StartDate, categories]);

  const filteredCategories = useMemo(
    () => filterCategoriesByQuarter(categories, selectedQuarter),
    [categories, selectedQuarter]
  );

  const pacing = useMemo(
    () => computeYearlyPacing(filteredCategories, yearlyTasks, selectedYear),
    [filteredCategories, yearlyTasks, selectedYear]
  );

  const pacingLabel =
    pacing.status === 'on-track'
      ? 'Đúng nhịp'
      : pacing.status === 'slight-delay'
      ? 'Hơi chậm'
      : 'Tụt nhịp';

  const handleCreateArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAreaName.trim()) return;

    const newArea: Area = {
      id: `area-${Date.now()}`,
      name: newAreaName.trim(),
      color: newAreaColor,
      icon: 'Folder',
      orderIndex: areas.length,
      createdAt: new Date().toISOString(),
    };
    onSaveArea(newArea);
    setNewAreaName('');
    setShowAddAreaModal(false);
  };

  return (
    <div
      className={`yearly-plan-view-container ${isLmsMode ? 'lms-inspectable' : ''}`}
      data-inspect-label="Kế Hoạch Năm (Thẻ lĩnh vực)"
      onClick={e => {
        if (isLmsMode) {
          e.stopPropagation();
          onInspectElement?.('card', e.currentTarget.getBoundingClientRect());
        }
      }}
    >
      {/* Top Year Navigator Bar */}
      <dialog ref={dialog} className="goal-week-dialog" aria-labelledby="goal-week-label" onClose={() => setGoal(null)}>
        {goal && <form method="dialog" onSubmit={async e => {
          e.preventDefault();
          const day = new FormData(e.currentTarget).get('day') as DayType;
          dialog.current?.close();
          await onPushCategoryToWeek(goal, day);
        }}>
          <h3 id="goal-week-label">Đưa vào tuần {weekInfo.weekNumber}/{weekInfo.year}</h3>
          <p>{areas.find(a => a.id === goal.areaId)?.name} · {goal.name}</p>
          <label>Ngày thực hiện
            <select name="day" defaultValue={days.find(d => d.isToday)?.dayType ?? 'mon'}>
              {days.map(d => <option key={d.dayType} value={d.dayType}>{d.name} {d.dateStr}</option>)}
              <option value="urgent">Việc gấp chưa định ngày</option>
            </select>
          </label>
          <div className="modal-confirm-actions">
            <button type="button" className="btn-year-nav" onClick={() => dialog.current?.close()}>Hủy</button>
            <button type="submit" className="btn-add-area-main">Thêm vào tuần</button>
          </div>
        </form>}
      </dialog>
      <div className="yearly-top-navigator-bar">
        <div className="year-selector-group">
          <button
            type="button"
            className="btn-year-nav"
            onClick={() => setSelectedYear(prev => prev - 1)}
            title="Xem năm trước"
          >
            <ChevronLeft size={14} />
            <span>Năm {selectedYear - 1}</span>
          </button>

          <div className="year-dropdown-badge">
            <Calendar size={14} color="#38bdf8" />
            <select
              className="select-yearly-year"
              value={selectedYear}
              onChange={e => setSelectedYear(Number(e.target.value))}
            >
              {Array.from({ length: 11 }, (_, i) => selectedYear + i - 5).map(y => (
                <option key={y} value={y}>
                  NĂM {y}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn-year-nav"
            onClick={() => setSelectedYear(prev => prev + 1)}
            title="Xem năm sau"
          >
            <span>Năm {selectedYear + 1}</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div className={`yearly-pacing-meter status-${pacing.status}`} title={`Thời gian năm đã qua: ${pacing.timePercent}% • Tiến độ mục tiêu: ${pacing.goalPercent}% (Δ ${pacing.delta >= 0 ? '+' : ''}${pacing.delta}%)`}>
          <div className="pacing-labels">
            <span className="pacing-title">Nhịp độ {selectedYear}:</span>
            <span className="pacing-val">Thời gian <strong>{pacing.timePercent}%</strong></span>
            <span className="pacing-sep">vs</span>
            <span className="pacing-val">Mục tiêu <strong>{pacing.goalPercent}%</strong></span>
            <span className={`pacing-badge status-${pacing.status}`}>
              {pacingLabel} ({pacing.delta >= 0 ? '+' : ''}{pacing.delta}%)
            </span>
          </div>
          <div className="pacing-dual-track">
            <div className="pacing-track-row">
              <div className="pacing-bar-time" style={{ width: `${pacing.timePercent}%` }} />
            </div>
            <div className="pacing-track-row">
              <div className={`pacing-bar-goal status-${pacing.status}`} style={{ width: `${pacing.goalPercent}%` }} />
            </div>
          </div>
        </div>

        <div className="yearly-quarter-chips" role="group" aria-label="Lọc mục tiêu theo quý">
          {(['all', 'Q1', 'Q2', 'Q3', 'Q4'] as GoalQuarter[]).map(q => (
            <button
              key={q}
              type="button"
              className={`yearly-quarter-chip ${selectedQuarter === q ? 'active' : ''}`}
              onClick={() => setSelectedQuarter(q)}
            >
              {q === 'all' ? 'Tất cả' : q}
            </button>
          ))}
        </div>

        <div className="yearly-nav-stats-badge">
          <span>{pacing.completedGoals}/{pacing.totalGoals} đích • {yearlyTasks.length} việc</span>
        </div>
      </div>

      {/* 2-Column Split Layout */}
      <div className="yearly-split-layout">
        {/* =================================================================
            PHÂN KHU 1: CÁC BẢNG LĨNH VỰC (LƯỚI 2 HOẶC 3 BẢNG / HÀNG)
           ================================================================= */}
        <div className="yearly-left-panel">
          <div className="panel-header-row">
            <div className="panel-title-group">
              <FolderPlus size={18} color="#c084fc" />
              <h3 className="panel-title">Lĩnh vực ({areas.length})</h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="year-filter-help">Mục tiêu dùng chung · Việc theo năm</span>
              <button
                onClick={() => setShowAddAreaModal(true)}
                className="btn-add-area-main"
                title="Thêm Lĩnh Vực Mới"
              >
                <Plus size={15} />
                <span>Thêm Lĩnh Vực</span>
              </button>
            </div>
          </div>

          {/* Area Cards Grid */}
          <div ref={list} className="area-cards-grid-container" role="region" aria-label="Lĩnh vực và mục tiêu"
            onScroll={e => { yearView.scrollTop = e.currentTarget.scrollTop; }}>
            {areas.map(area => {
              const areaCats = filteredCategories.filter(c => c.areaId === area.id);
              return (
                <AreaTableCard
                  key={area.id}
                  area={area}
                  categories={areaCats}
                  tasks={yearlyTasks}
                  onSaveArea={onSaveArea}
                  onSaveCategory={onSaveCategory}
                  onDeleteCategory={onDeleteCategory}
                  onDeleteArea={onDeleteArea}
                  onSaveTask={onSaveTask}
                  onPushCategoryToWeek={setGoal}
                />
              );
            })}

            {areas.length === 0 && (
              <div className="empty-areas-box">
                <FolderPlus size={32} strokeWidth={1.5} color="#94a3b8" />
                <p>Chưa có lĩnh vực nào. Hãy nhấn "+ Thêm Lĩnh Vực" để bắt đầu lập kế hoạch năm!</p>
              </div>
            )}
          </div>
        </div>

        {/* =================================================================
            PHÂN KHU 2: TIẾN ĐỘ & KHỐI LƯỢNG CÔNG VIỆC 12 THÁNG (BÊN PHẢI)
           ================================================================= */}
        <div className="yearly-right-panel">
          <WorkloadProgressPanel
            areas={areas}
            categories={categories}
            tasks={yearlyTasks}
            schedules={schedules}
            selectedYear={selectedYear}
            currentWeekNumber={currentWeekNumber}
            currentYear={currentYear}
            onJumpToWeek={onJumpToWeek}
          />
        </div>
      </div>

      {/* Modal Add New Area */}
      {showAddAreaModal && (
        <div className="modal-backdrop-overlay" onClick={() => setShowAddAreaModal(false)}>
          <div className="modal-add-area-card" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Thêm Lĩnh Vực Mới</h3>
            <form onSubmit={handleCreateArea} className="add-area-form">
              <div className="form-group">
                <label>Tên lĩnh vực:</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="VD: Sự nghiệp, Sức khỏe, Tài chính, Gia đình..."
                  value={newAreaName}
                  onChange={e => setNewAreaName(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label style={{ margin: 0 }}>Chọn màu sắc đại diện:</label>
                  <button
                    ref={modalWheelBtnRef}
                    type="button"
                    onClick={() => setShowModalWheel(p => !p)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '4px 9px',
                      borderRadius: 6,
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-subtle)',
                      color: 'var(--text-main)',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: newAreaColor, border: '1px solid rgba(100,116,139,0.4)' }} />
                    <span>Vòng tròn màu ({newAreaColor.toUpperCase()})</span>
                  </button>
                  <ColorWheelPopover
                    isOpen={showAddAreaModal && showModalWheel}
                    anchorEl={modalWheelBtnRef.current}
                    label="Màu lĩnh vực mới"
                    value={newAreaColor}
                    onChange={hex => setNewAreaColor(hex)}
                    onClose={() => setShowModalWheel(false)}
                  />
                </div>
                <div className="area-color-picker">
                  {PASTEL_COLORS.map(color => (
                    <button
                      type="button"
                      key={color}
                      className={`area-color-dot ${newAreaColor.toLowerCase() === color.toLowerCase() ? 'selected-color' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setNewAreaColor(color)}
                      title={`Màu ${color}`}
                    />
                  ))}
                </div>
              </div>

              <div className="modal-form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAddAreaModal(false)}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-confirm-save">
                  Tạo Lĩnh Vực
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
