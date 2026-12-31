import React from 'react';
import { Calendar, CheckCircle2, ChevronDown, ChevronUp, Circle, Clock, Square, CheckSquare, Target, Trash2, Zap } from 'lucide-react';
import { Area, Category, GoalQuarter, GridTask } from '../../types/domain';
import { getDateStrForTask } from '../../utils/dateUtils';
import { adjustNumericGoalCategory } from '../../utils/yearlyHeatmap';

function handleEditKey(event: React.KeyboardEvent<HTMLInputElement>) {
  if (event.nativeEvent.isComposing) return;
  if (event.key === 'Escape') event.currentTarget.value = event.currentTarget.defaultValue;
  if (event.key === 'Enter' || event.key === 'Escape') {
    event.preventDefault();
    event.currentTarget.blur();
  }
}

interface CategoryGoalRowProps {
  area: Area;
  cat: Category;
  catTasks: GridTask[];
  isExpanded: boolean;
  isEditingGoal: boolean;
  goalTypeDraft: 'milestone' | 'numeric';
  goalTargetDraft: number;
  goalUnitDraft: string;
  goalQuarterDraft: GoalQuarter;
  onToggleCheck: (cat: Category) => void;
  onUpdateAssessment: (cat: Category, val: string) => void;
  onUpdateName: (cat: Category, val: string) => void;
  onSaveCategory: (cat: Category) => void;
  onToggleExpand: (catId: string) => void;
  onStartEditGoal: (cat: Category) => void;
  onCancelEditGoal: () => void;
  onSetGoalTypeDraft: (v: 'milestone' | 'numeric') => void;
  onSetGoalTargetDraft: (v: number) => void;
  onSetGoalUnitDraft: (v: string) => void;
  onSetGoalQuarterDraft: (v: GoalQuarter) => void;
  onPushCategoryToWeek?: (cat: Category, area: Area) => void;
  onRequestDeleteCategory: (cat: Category) => void;
  onSaveTask?: (task: GridTask) => void;
  formatTaskDate: (t: GridTask) => string;
  sortTasksByDate: (list: GridTask[]) => GridTask[];
}

export const CategoryGoalRow: React.FC<CategoryGoalRowProps> = ({
  area, cat, catTasks, isExpanded, isEditingGoal, goalTypeDraft, goalTargetDraft, goalUnitDraft, goalQuarterDraft,
  onToggleCheck, onUpdateAssessment, onUpdateName, onSaveCategory, onToggleExpand, onStartEditGoal, onCancelEditGoal,
  onSetGoalTypeDraft, onSetGoalTargetDraft, onSetGoalUnitDraft, onSetGoalQuarterDraft,
  onPushCategoryToWeek, onRequestDeleteCategory, onSaveTask, formatTaskDate, sortTasksByDate,
}) => {
  const totalCatTasks = catTasks.length;
  const completedCatTasks = catTasks.filter(t => t.isCompleted).length;
  const percent = totalCatTasks > 0 ? Math.round((completedCatTasks / totalCatTasks) * 100) : 0;

  return (
    <React.Fragment>
      <tr className="area-cat-row">
        <td className="cell-year-check">
          <button type="button" role="checkbox" aria-checked={cat.isChecked} aria-label={cat.name} onClick={() => onToggleCheck(cat)} style={{ border: 0, background: "transparent", cursor: "pointer" }}>
          {cat.isChecked ? <CheckSquare size={15} color="#4ade80" /> : <Square size={15} color="#64748b" />}
          </button>
        </td>
        <td className="cell-year-rating">
          <input type="text" className="cat-assessment-input" key={cat.selfAssessment} defaultValue={cat.selfAssessment} aria-label={'Tự đánh giá ' + cat.name}
            onKeyDown={handleEditKey} onBlur={e => {
              if (e.target.value !== cat.selfAssessment) onUpdateAssessment(cat, e.target.value);
            }} placeholder="Gõ nhận xét tự đánh giá..." />
        </td>
        <td className="cell-year-name">
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <input type="text" className="cat-name-inline-input" data-report-id={'goal:' + cat.id} key={cat.name} defaultValue={cat.name} title={cat.name} aria-label="Tên mục tiêu"
              onKeyDown={handleEditKey} onBlur={e => {
                const name = e.target.value.trim();
                if (name && name !== cat.name) onUpdateName(cat, name);
                else e.target.value = cat.name;
              }} placeholder="Tên loại việc..." />
            {cat.quarter && cat.quarter !== 'all' && (
              <span className={`cat-quarter-pill quarter-${cat.quarter.toLowerCase()}`}>{cat.quarter}</span>
            )}
          </div>
        </td>
        <td className="cell-year-stats">
          <div className="cat-stats-container">
            <div className="cat-stats-bar-track">
              <div
                className="cat-stats-bar-fill"
                style={{
                  width: `${cat.goalType === 'numeric' && cat.targetValue ? Math.min(100, Math.round(((cat.currentValue ?? 0) / cat.targetValue) * 100)) : percent}%`,
                  backgroundColor: area.color,
                }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
              <span className="cat-stats-text">
                {cat.goalType === 'numeric' && cat.targetValue ? (
                  <span className="cat-numeric-stepper-wrap">
                    <button type="button" className="cat-stepper-btn" onClick={() => onSaveCategory(adjustNumericGoalCategory(cat, -1))} title="Giảm 1 đơn vị" aria-label={`Giảm ${cat.name}`}>−</button>
                    <span><strong>{cat.currentValue ?? 0}</strong>/{cat.targetValue} {cat.unit || 'lần'} ({Math.min(100, Math.round(((cat.currentValue ?? 0) / cat.targetValue) * 100))}%)</span>
                    <button type="button" className="cat-stepper-btn is-plus" onClick={() => onSaveCategory(adjustNumericGoalCategory(cat, 1))} title="Tăng 1 đơn vị" aria-label={`Tăng ${cat.name}`}>+</button>
                  </span>
                ) : (
                  <><strong>{completedCatTasks}</strong>/{totalCatTasks} ({percent}%)</>
                )}
              </span>
              {totalCatTasks > 0 && (
                <button type="button" className={`btn-toggle-cat-tasks ${isExpanded ? 'active' : ''}`} onClick={() => onToggleExpand(cat.id)} title={isExpanded ? 'Thu gọn danh sách công việc' : 'Xem danh sách công việc kèm ngày'}>
                  {isExpanded ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                  <span>{totalCatTasks} việc</span>
                </button>
              )}
            </div>
          </div>
        </td>
        <td className="cell-year-action" style={{ whiteSpace: 'nowrap' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
            <button type="button" onClick={() => (isEditingGoal ? onCancelEditGoal() : onStartEditGoal(cat))} className="btn-del-cat-row" style={{ color: cat.goalType === 'numeric' ? '#38bdf8' : undefined }} title="Cấu hình mục tiêu định lượng (Đồng bộ 2 chiều với lịch tuần)">
              <Target size={12} />
            </button>
            {cat.id !== 'cat-schedule' && onPushCategoryToWeek && (
              <button type="button" onClick={() => onPushCategoryToWeek(cat, area)} className="btn-del-cat-row" style={{ color: '#f59e0b' }} title="Đưa vào tuần…">
                <Zap size={12} />
              </button>
            )}
            <button type="button" onClick={() => onRequestDeleteCategory(cat)} className="btn-del-cat-row" title="Xóa loại việc">
              <Trash2 size={12} />
            </button>
          </div>
        </td>
      </tr>

      {isEditingGoal && (
        <tr className="cat-tasks-accordion-row">
          <td colSpan={5} style={{ padding: '7px 10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: '0.72rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--accent-color, #38bdf8)' }}>Mục tiêu:</span>
              <select value={goalTypeDraft} onChange={e => onSetGoalTypeDraft(e.target.value as 'milestone' | 'numeric')} style={{ padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-main)', fontSize: '0.71rem' }}>
                <option value="milestone">Cột mốc (Checkbox)</option>
                <option value="numeric">Định lượng (Numeric 2 chiều)</option>
              </select>
              {goalTypeDraft === 'numeric' && (
                <>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span>Đích:</span>
                    <input type="number" min={1} max={9999} value={goalTargetDraft} onChange={e => onSetGoalTargetDraft(Math.max(1, Number(e.target.value) || 1))} style={{ width: 58, padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-main)', fontSize: '0.71rem' }} />
                  </label>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span>Đơn vị:</span>
                    <input type="text" value={goalUnitDraft} onChange={e => onSetGoalUnitDraft(e.target.value)} placeholder="lần / giờ / bài" style={{ width: 76, padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-main)', fontSize: '0.71rem' }} />
                  </label>
                </>
              )}
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span>Quý:</span>
                <select value={goalQuarterDraft} onChange={e => onSetGoalQuarterDraft(e.target.value as GoalQuarter)} style={{ padding: '2px 6px', borderRadius: 4, border: '1px solid var(--border-color)', background: 'var(--bg-card)', color: 'var(--text-main)', fontSize: '0.71rem' }}>
                  <option value="all">Cả năm</option>
                  <option value="Q1">Q1</option>
                  <option value="Q2">Q2</option>
                  <option value="Q3">Q3</option>
                  <option value="Q4">Q4</option>
                </select>
              </label>
              <button
                type="button" className="btn-confirm-add-cat"
                onClick={() => {
                  onSaveCategory({
                    ...cat,
                    goalType: goalTypeDraft,
                    targetValue: goalTypeDraft === 'numeric' ? Math.max(1, goalTargetDraft) : undefined,
                    currentValue: goalTypeDraft === 'numeric' ? (cat.currentValue ?? completedCatTasks) : undefined,
                    unit: goalTypeDraft === 'numeric' ? (goalUnitDraft.trim() || 'lần') : undefined,
                    quarter: goalQuarterDraft,
                  });
                  onCancelEditGoal();
                }}
              >
                Lưu mục tiêu
              </button>
              <button type="button" onClick={onCancelEditGoal} style={{ padding: '2px 8px', borderRadius: 4, border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-muted)', fontSize: '0.7rem', cursor: 'pointer' }}>
                Đóng
              </button>
            </div>
          </td>
        </tr>
      )}

      {isExpanded && (
        <tr className="cat-tasks-accordion-row">
          <td colSpan={5} className="cell-cat-tasks-expanded">
            <div className="cat-tasks-list">
              {sortTasksByDate(catTasks).map(t => (
                <div key={t.id} className={`cat-task-item ${t.isCompleted ? 'is-completed' : ''}`}>
                  <div className="cat-task-left">
                    <button type="button" className="cat-task-check-btn" onClick={() => onSaveTask?.({ ...t, isCompleted: !t.isCompleted })} title={t.isCompleted ? 'Đánh dấu chưa xong' : 'Đánh dấu hoàn thành'}>
                      {t.isCompleted ? <CheckCircle2 size={13} color="#10b981" /> : <Circle size={13} color="var(--text-muted)" />}
                    </button>
                    <span className={`cat-task-title ${t.isCompleted ? 'text-completed' : ''}`} title={t.title}>{t.title}</span>
                  </div>
                  <div className="cat-task-right">
                    {t.startTime && (
                      <span className="cat-task-time-pill" title={`Khung giờ: ${t.startTime}${t.endTime ? ` - ${t.endTime}` : ''}`}>
                        <Clock size={10} />
                        <span>{t.startTime}{t.endTime ? ` - ${t.endTime}` : ''}</span>
                      </span>
                    )}
                    <span className="cat-task-date-pill" title={`Ngày thực hiện: ${getDateStrForTask(t)}`}>
                      <Calendar size={10} />
                      <span>{formatTaskDate(t)}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </td>
        </tr>
      )}
    </React.Fragment>
  );
};
