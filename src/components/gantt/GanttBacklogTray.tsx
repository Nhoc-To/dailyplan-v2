import { DAY_NAMES } from '../../utils/productivityTypes';
import type { DayColumnInfo } from '../../utils/dateUtils';
import React from 'react';
import { ListTodo } from 'lucide-react';
import type { Category, GridTask } from '../../types/domain';

interface GanttBacklogTrayProps {
  tasks: GridTask[];
  weekDays: DayColumnInfo[];
  onSchedule: (task: GridTask, day: DayColumnInfo, start: string, end: string) => Promise<boolean>;
  selectedTaskIds?: Set<string>;
  focusedTaskId: string | null;
  getCategory: (categoryId: string) => Category;
  onFocusTask: (taskId: string) => void;
  onToggleSelectTask?: (taskId: string, multi: boolean) => void;
  onClose: () => void;
}

export const GanttBacklogTray: React.FC<GanttBacklogTrayProps> = ({
  tasks, weekDays, onSchedule,
  selectedTaskIds,
  focusedTaskId,
  getCategory,
  onFocusTask,
  onToggleSelectTask,
  onClose,
}) => (
  <aside className="gantt-unscheduled-tray">
    <div className="gantt-tray-header">
      <div className="tray-header-left">
        <ListTodo size={15} color="#38bdf8" />
        <span className="tray-header-title">Khay Chờ ({tasks.length})</span>
      </div>
      <button type="button" className="tray-close-btn" onClick={onClose} title="Thu gọn khay chờ (B)">
        ✕
      </button>
    </div>
    <div className="gantt-tray-body">
      {tasks.length === 0 ? (
        <div className="tray-empty-hint">
          <p>Không có việc thả nổi.</p>
          <span>
            Nhấn phím <b>U</b> trên việc để gỡ giờ đưa vào khay chờ.
          </span>
        </div>
      ) : (
        tasks.map(task => {
          const cat = getCategory(task.categoryId);
          const isSelected = selectedTaskIds?.has(task.id);
          const isFocused = focusedTaskId === task.id;
          const isSch = Boolean(task.isFromSchedule || task.scheduleSubjectId);
          return (
            <div
              key={task.id}
              data-report-id={task.id}
              tabIndex={0}
              onFocus={() => onFocusTask(task.id)}
              className={`tray-task-card ${isSelected ? 'is-selected' : ''} ${isFocused ? 'is-focused' : ''}`}
              draggable={!isSch}
              onDragEnd={() => { delete window.__dailyPlanDragTask; }}
              onDragStart={e => {
                e.dataTransfer.setData('text/gantt-task-id', task.id);
                e.dataTransfer.setData('application/json', JSON.stringify({ taskId: task.id }));
                e.dataTransfer.effectAllowed = 'move';
                window.__dailyPlanDragTask = {
                  id: task.id,
                  anchorDayType: task.dayType,
                  anchorDateStr: task.dateStr,
                  title: task.title,
                };
              }}
              onClick={e => {
                e.stopPropagation();
                onFocusTask(task.id);
                onToggleSelectTask?.(task.id, e.ctrlKey || e.metaKey);
              }}
              style={{ borderLeft: `3px solid ${isSch ? '#06b6d4' : cat.color || '#38bdf8'}` }}
              title={`${task.title} - Kéo thả vào lịch theo giờ để gắn giờ`}
            >
              <div className="tray-task-header">
                <span className="tray-task-day-tag">{DAY_NAMES[task.dayType]}</span>
                {isSch && <span className="tray-task-tkb-tag">TKB</span>}
              </div>
              <div className={`tray-task-title ${task.isCompleted ? 'text-strikethrough' : ''}`}>
                {task.title}
              </div>
              {!isSch && <details onClick={e => e.stopPropagation()} draggable={false}>
                <summary>Gắn giờ</summary>
                <form onSubmit={e => {
                  e.preventDefault();
                  const values = new FormData(e.currentTarget);
                  const day = weekDays.find(d => d.dayType === values.get('day'));
                  const start = String(values.get('start'));
                  const end = String(values.get('end'));
                  const endInput = e.currentTarget.elements.namedItem('end') as HTMLInputElement;
                  endInput.setCustomValidity(end <= start ? 'Giờ kết thúc phải sau giờ bắt đầu.' : '');
                  if (day && endInput.reportValidity()) void onSchedule(task, day, start, end);
                }}>
                  <select name="day" aria-label="Ngày làm việc" defaultValue={task.dayType === 'urgent' ? weekDays[0].dayType : task.dayType}>
                    {weekDays.map(d => <option key={d.dayType} value={d.dayType}>{d.name} {d.formattedDisplay}</option>)}
                  </select>
                  <input required name="start" type="time" aria-label="Bắt đầu" defaultValue="08:00"
                    onInput={e => (e.currentTarget.form!.elements.namedItem('end') as HTMLInputElement).setCustomValidity('')} />
                  <input required name="end" type="time" aria-label="Kết thúc" defaultValue="09:00"
                    onInput={e => e.currentTarget.setCustomValidity('')} />
                  <button type="submit" className="gantt-tray-toggle-btn">Lưu giờ</button>
                </form>
              </details>}
            </div>
          );
        })
      )}
    </div>
  </aside>
);
