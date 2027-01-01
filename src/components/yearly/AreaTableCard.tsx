import React, { useState,useRef,useMemo } from 'react';
import { Area, Category, GoalQuarter, GridTask } from '../../types/domain';
import { Plus, Trash2, Tag, Edit2, Check, ListTodo } from 'lucide-react';
import { getDateStrForTask } from '../../utils/dateUtils';
import { ConfirmDialogModal } from '../common/ConfirmDialogModal';
import { ColorWheelPopover } from '../excel/ColorWheelPicker';
import { CategoryGoalRow } from './CategoryGoalRow';

const DAY_SHORT_VN: Record<string, string> = {
  mon: 'T2',
  tue: 'T3',
  wed: 'T4',
  thu: 'T5',
  fri: 'T6',
  sat: 'T7',
  sun: 'CN',
  urgent: 'Gấp',
};

function formatTaskDate(task: GridTask): string {
  const dStr = getDateStrForTask(task);
  if (dStr) {
    const parts = dStr.split('-');
    if (parts.length === 3) {
      const dayPrefix = task.dayType && DAY_SHORT_VN[task.dayType] ? `${DAY_SHORT_VN[task.dayType]}, ` : '';
      return `${dayPrefix}${parts[2]}/${parts[1]}`;
    }
  }
  if (task.weekNumber) {
    const dayPrefix = task.dayType && DAY_SHORT_VN[task.dayType] ? ` (${DAY_SHORT_VN[task.dayType]})` : '';
    return `Tuần ${task.weekNumber}${dayPrefix}`;
  }
  return 'Chưa đặt ngày';
}

function sortTasksByDate(taskList: GridTask[]): GridTask[] {
  return [...taskList].sort((a, b) => {
    const dateA = getDateStrForTask(a) || (a.weekNumber ? `W${String(a.weekNumber).padStart(2, '0')}` : '');
    const dateB = getDateStrForTask(b) || (b.weekNumber ? `W${String(b.weekNumber).padStart(2, '0')}` : '');
    if (dateA !== dateB) {
      return dateA.localeCompare(dateB);
    }
    return (a.startTime || '').localeCompare(b.startTime || '');
  });
}

interface AreaTableCardProps {
  area: Area;
  quarter: GoalQuarter;
  categories: Category[];
  tasks: GridTask[];
  onSaveArea: (area: Area) => void;
  onSaveCategory: (cat: Category) => void;
  onDeleteCategory: (catId: string) => void;
  onDeleteArea: (areaId: string) => void;
  onSaveTask?: (task: GridTask) => void;
  onPushCategoryToWeek?: (cat: Category, area: Area) => void;
}

export const AreaTableCard: React.FC<AreaTableCardProps> = ({
  area,
  quarter,
  categories,
  tasks,
  onSaveArea,
  onSaveCategory,
  onDeleteCategory,
  onDeleteArea,
  onSaveTask,
  onPushCategoryToWeek,
}) => {
  const [isEditingAreaName, setIsEditingAreaName] = useState(false);
  const [editedAreaName, setEditedAreaName] = useState(area.name);
  const [newCatName, setNewCatName] = useState('');
  const [showAddRow, setShowAddRow] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [expandedCatIds, setExpandedCatIds] = useState<Set<string>>(new Set());
  const [editingGoalCatId, setEditingGoalCatId] = useState<string | null>(null);
  const [goalTypeDraft, setGoalTypeDraft] = useState<'milestone' | 'numeric'>('numeric');
  const [goalTargetDraft, setGoalTargetDraft] = useState<number>(10);
  const [goalUnitDraft, setGoalUnitDraft] = useState<string>('lần');
  const [goalQuarterDraft, setGoalQuarterDraft] = useState<GoalQuarter>('all');
  const [confirmState, setConfirmState] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);
  const colorBadgeRef = useRef<HTMLButtonElement>(null);

  const toggleCatExpanded = (catId: string) => {
    setExpandedCatIds(prev => {
      const next = new Set(prev);
      if (next.has(catId)) {
        next.delete(catId);
      } else {
        next.add(catId);
      }
      return next;
    });
  };

  const areaCategoryIds = useMemo(() => new Set(categories.map(c => c.id)), [categories]);
  
  const allAreaTasks = useMemo(() => {
    return tasks.filter(
      t => ((quarter === 'all' && t.areaId === area.id) || areaCategoryIds.has(t.categoryId)) && t.title.trim()
    );
  }, [tasks, area.id, areaCategoryIds, quarter]);

  const totalAreaTasks = allAreaTasks.length;
  const completedAreaTasks = allAreaTasks.filter(t => t.isCompleted).length;

  const handleToggleAll = () => {
    if (expandedCatIds.size > 0) {
      setExpandedCatIds(new Set());
    } else {
      const allIds = new Set(categories.map(c => c.id));
      setExpandedCatIds(allIds);
    }
  };

  const handleColorChange = (newColor: string) => {
    onSaveArea({
      ...area,
      color: newColor,
    });
  };

  const handleSaveAreaName = () => {
    if (editedAreaName.trim() && editedAreaName.trim() !== area.name) {
      onSaveArea({
        ...area,
        name: editedAreaName.trim(),
      });
    }
    setIsEditingAreaName(false);
  };

  const handleAreaNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSaveAreaName();
    } else if (e.key === 'Escape') {
      setEditedAreaName(area.name);
      setIsEditingAreaName(false);
    }
  };

  const handleToggleCheck = (cat: Category) => {
    onSaveCategory({
      ...cat,
      isChecked: !cat.isChecked,
    });
  };

  const handleUpdateAssessment = (cat: Category, newText: string) => {
    onSaveCategory({
      ...cat,
      selfAssessment: newText,
    });
  };

  const handleUpdateName = (cat: Category, newName: string) => {
    onSaveCategory({
      ...cat,
      name: newName,
    });
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newCat: Category = {
      id: `cat-${Date.now()}`,
      areaId: area.id,
      quarter,
      name: newCatName.trim(),
      color: area.color,
      icon: 'Tag',
      selfAssessment: '',
      isChecked: false,
      createdAt: new Date().toISOString(),
    };
    onSaveCategory(newCat);
    setNewCatName('');
    setShowAddRow(false);
  };

  return (
    <div className="area-table-card" style={{ borderTop: `3px solid ${area.color}` }}>
      {/* Area Header */}
      <div className="area-card-header">
        <div className="area-header-title-group">
          {/* Interactive Color Badge & Draggable Wheel Picker */}
          <div className="area-color-picker-wrapper">
            <button
              ref={colorBadgeRef}
              type="button"
              className="area-color-badge-btn"
              style={{ backgroundColor: area.color }}
              onClick={() => setShowColorPicker(prev => !prev)}
              aria-label={`Đổi màu lĩnh vực ${area.name}`}
              title="Nhấp để mở Vòng tròn màu"
            />
            <ColorWheelPopover
              isOpen={showColorPicker}
              anchorEl={colorBadgeRef.current}
              label={`Màu lĩnh vực: ${area.name}`}
              value={area.color}
              onChange={handleColorChange}
              onClose={() => setShowColorPicker(false)}
            />
          </div>

          {/* Editable Area Title */}
          {isEditingAreaName ? (
            <div className="area-title-edit-wrapper">
              <input
                type="text"
                autoFocus
                className="area-title-edit-input"
                value={editedAreaName}
                onChange={e => setEditedAreaName(e.target.value)}
                onBlur={handleSaveAreaName}
                onKeyDown={handleAreaNameKeyDown}
              />
              <button onClick={handleSaveAreaName} className="btn-confirm-area-title">
                <Check size={12} />
              </button>
            </div>
          ) : (
            <h3
              className="area-header-title"
              style={{ color: area.color }}
              onDoubleClick={() => setIsEditingAreaName(true)}
              title="Nhấp đúp hoặc bấm biểu tượng bút để sửa tên lĩnh vực"
            >
              {area.name}
            </h3>
          )}

          <button
            onClick={() => setIsEditingAreaName(prev => !prev)}
            className="btn-edit-area-title"
            title="Sửa tên lĩnh vực này"
          >
            <Edit2 size={12} />
          </button>

          <span className="area-cat-count-pill">{categories.length} loại</span>
        </div>

        <div className="area-header-actions">
          <button
            onClick={() => setShowAddRow(prev => !prev)}
            className="btn-add-type"
            title="Thêm loại việc vào lĩnh vực này"
          >
            <Plus size={13} />
            <span>Thêm loại</span>
          </button>

          <button
            onClick={() => {
              setConfirmState({
                title: 'Xác nhận xóa Lĩnh vực',
                message: `Bạn có chắc chắn muốn xóa lĩnh vực "${area.name}" và toàn bộ các loại việc trực thuộc?`,
                onConfirm: () => onDeleteArea(area.id),
              });
            }}
            className="btn-del-area"
            title="Xóa lĩnh vực này"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Categories Table */}
      <div className="area-table-wrapper">
        <table className="area-table">
          <thead>
            <tr>
              <th className="col-year-check"><Check size={12} strokeWidth={2.5} /></th>
              <th className="col-year-rating">TỰ ĐÁNH GIÁ (NHẬN XÉT)</th>
              <th className="col-year-name">TÊN LOẠI VIỆC</th>
              <th className="col-year-stats">TIẾN ĐỘ ĐẦU VIỆC</th>
              <th className="col-year-action"></th>
            </tr>
          </thead>
          <tbody>
            {categories.map(cat => (
              <CategoryGoalRow
                key={cat.id}
                area={area}
                cat={cat}
                catTasks={tasks.filter(t => t.categoryId === cat.id && t.title && t.title.trim().length > 0)}
                isExpanded={expandedCatIds.has(cat.id)}
                isEditingGoal={editingGoalCatId === cat.id}
                goalTypeDraft={goalTypeDraft}
                goalTargetDraft={goalTargetDraft}
                goalUnitDraft={goalUnitDraft}
                goalQuarterDraft={goalQuarterDraft}
                onToggleCheck={handleToggleCheck}
                onUpdateAssessment={handleUpdateAssessment}
                onUpdateName={handleUpdateName}
                onSaveCategory={onSaveCategory}
                onToggleExpand={toggleCatExpanded}
                onStartEditGoal={target => {
                  setEditingGoalCatId(target.id);
                  setGoalTypeDraft(target.goalType === 'numeric' ? 'numeric' : 'milestone');
                  setGoalTargetDraft(target.targetValue || 10);
                  setGoalUnitDraft(target.unit || 'lần');
                  setGoalQuarterDraft(target.quarter || 'all');
                }}
                onCancelEditGoal={() => setEditingGoalCatId(null)}
                onSetGoalTypeDraft={setGoalTypeDraft}
                onSetGoalTargetDraft={setGoalTargetDraft}
                onSetGoalUnitDraft={setGoalUnitDraft}
                onSetGoalQuarterDraft={setGoalQuarterDraft}
                onPushCategoryToWeek={onPushCategoryToWeek}
                onRequestDeleteCategory={target => setConfirmState({
                  title: 'Xác nhận xóa Loại việc',
                  message: `Bạn có chắc chắn muốn xóa loại việc "${target.name}"?`,
                  onConfirm: () => onDeleteCategory(target.id),
                })}
                onSaveTask={onSaveTask}
                formatTaskDate={formatTaskDate}
                sortTasksByDate={sortTasksByDate}
              />
            ))}

            {/* Inline Add Row */}
            {showAddRow && (
              <tr className="area-add-row">
                <td className="cell-year-check">
                  <Tag size={13} color={area.color} />
                </td>
                <td className="cell-year-rating">
                  <span className="add-hint-text">Nhận xét mới...</span>
                </td>
                <td className="cell-year-name" colSpan={2}>
                  <form onSubmit={handleAddCategory} className="inline-add-cat-form">
                    <input
                      type="text"
                      className="input-new-cat"
                      placeholder="Gõ tên loại việc và nhấn Enter..."
                      value={newCatName}
                      onChange={e => setNewCatName(e.target.value)}
                      autoFocus
                    />
                    <button type="submit" className="btn-confirm-add-cat">
                      Thêm
                    </button>
                  </form>
                </td>
                <td className="cell-year-action"></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Area Card Footer with Summary and View All Toggle */}
      <div className="area-card-footer">
        <span className="area-footer-summary">
          Tổng cộng: <strong>{totalAreaTasks}</strong> việc ({completedAreaTasks} hoàn thành)
        </span>
        {totalAreaTasks > 0 && (
          <button
            type="button"
            className="btn-toggle-all-area-tasks"
            onClick={handleToggleAll}
            title={expandedCatIds.size > 0 ? 'Thu gọn tất cả công việc' : 'Mở rộng tất cả công việc'}
          >
            <ListTodo size={11} />
            <span>{expandedCatIds.size > 0 ? 'Thu gọn việc' : 'Xem chi tiết việc'}</span>
          </button>
        )}
      </div>
      <ConfirmDialogModal
        isOpen={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        onConfirm={() => {
          confirmState?.onConfirm();
          setConfirmState(null);
        }}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
};
