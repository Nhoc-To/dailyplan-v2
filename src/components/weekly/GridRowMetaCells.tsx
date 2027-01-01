import { DAY_NAMES } from '../../utils/productivityTypes';
import React from 'react';
import { Area, Category, ColumnKeyType, DayType, GridTask } from '../../types/domain';
import { END_TIME_OPTIONS, START_TIME_OPTIONS, timeToMinutes } from '../../utils/ganttLayout';

interface CommonCellProps {
  task?: GridTask;
  dayType: DayType;
  slotIndex: number;
  isFilled: boolean;
  isLmsMode: boolean;
  isTargetCol: boolean;
  onNavigateKey: (e: React.KeyboardEvent, slotIndex: number, colKey: ColumnKeyType) => void;
  handleColDragStart: (e: React.DragEvent, colKey: ColumnKeyType) => void;
  handleColDragOver: (e: React.DragEvent, colKey: ColumnKeyType) => void;
  handleColDragLeave: () => void;
  handleColDrop: (e: React.DragEvent, targetColKey: ColumnKeyType) => void;
}

const lessonLabels = { theory: 'LT', practice: 'TH', online: 'Online', suspended: 'Nghỉ', blearning: 'LT' };

const NAV_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter']);

export const GridRowCatCell: React.FC<CommonCellProps & {
  currentCat?: Category;
  categories: Category[];
  areas: Area[];
  onCategoryChange: (catId: string) => void;
}> = ({
  task, dayType, slotIndex, isFilled, isLmsMode, isTargetCol, currentCat, categories, areas,
  onCategoryChange, onNavigateKey, handleColDragStart, handleColDragOver, handleColDragLeave, handleColDrop,
}) => (
  <td
    key="cat"
    className={`cell-cat cell-part-cat ${isTargetCol ? 'col-drop-highlight' : ''}`}
    draggable={isLmsMode}
    onDragStart={e => handleColDragStart(e, 'cat')}
    onDragOver={e => handleColDragOver(e, 'cat')}
    onDragLeave={handleColDragLeave}
    onDrop={e => handleColDrop(e, 'cat')}
    title={isLmsMode ? 'Kéo để đổi vị trí cột' : undefined}
  >
    {task && isFilled && currentCat ? (
      task.isFromSchedule ? (
        <span
          tabIndex={-1} data-day-type={dayType} data-slot-index={slotIndex} data-col-key="cat"
          className="cell-cat-badge-fixed"
          title={`Thời khóa biểu · ${task.classType === 'theory' ? 'Lý thuyết' : task.classType === 'practice' ? 'Thực hành' : lessonLabels[task.classType ?? 'theory']}`}
          onKeyDown={e => { if (NAV_KEYS.has(e.key)) { onNavigateKey(e, slotIndex, 'cat'); } }}
        >
          {task.classType === 'online' ? <>
            <span className="lesson-online-full">Online</span>
            <abbr className="lesson-online-short" title="Trực tuyến" aria-label="Trực tuyến">TT</abbr>
          </> : lessonLabels[task.classType ?? 'theory']}
        </span>
      ) : (
        <select
          data-day-type={dayType} data-slot-index={slotIndex} data-col-key="cat"
          aria-label={DAY_NAMES[dayType] + ', dòng ' + (slotIndex + 1) + ', nhóm ' + currentCat.name}
          className="cell-select-cat" draggable={false} title={currentCat.name}
          style={{ color: currentCat.color, backgroundColor: `${currentCat.color}20` }}
          value={task.categoryId || ''}
          onChange={e => onCategoryChange(e.target.value)}
          onKeyDown={e => { if (NAV_KEYS.has(e.key)) { onNavigateKey(e, slotIndex, 'cat'); } }}
        >
          <option value="">Chưa phân nhóm</option>
          {areas.length > 0
            ? areas.map(a => (
                <optgroup key={a.id} label={a.name}>
                  {categories.filter(c => c.areaId === a.id && c.id !== 'cat-schedule').map(c => (
                    <option key={c.id} value={c.id} style={{ color: c.color }}>{c.name}</option>
                  ))}
                </optgroup>
              ))
            : categories.filter(c => c.id !== 'cat-schedule').map(c => (
                <option key={c.id} value={c.id} style={{ color: c.color }}>{c.name}</option>
              ))}
        </select>
      )
    ) : (
      <div tabIndex={-1} data-day-type={dayType} data-slot-index={slotIndex} data-col-key="cat" className="cell-empty-focus-box" style={{ width: '100%', height: '100%', minHeight: '18px', outline: 'none' }} onKeyDown={e => onNavigateKey(e, slotIndex, 'cat')} />
    )}
  </td>
);

export const GridRowTimeCell: React.FC<CommonCellProps & {
  kind: 'time' | 'timeEnd';
  onTimeChange: (val: string) => void;
}> = ({
  kind, task, dayType, slotIndex, isFilled, isLmsMode, isTargetCol,
  onTimeChange, onNavigateKey, handleColDragStart, handleColDragOver, handleColDragLeave, handleColDrop,
}) => {
  const isStart = kind === 'time';
  const boundMins = timeToMinutes(isStart ? task?.endTime : task?.startTime);
  const options = isStart ? START_TIME_OPTIONS : END_TIME_OPTIONS;
  const val = (isStart ? task?.startTime : task?.endTime) || '--:--';

  return (
    <td
      key={kind}
      className={`cell-time ${isStart ? 'cell-part-time' : 'cell-part-time-end'} ${isTargetCol ? 'col-drop-highlight' : ''}`}
      draggable={isLmsMode}
      onDragStart={e => handleColDragStart(e, kind)}
      onDragOver={e => handleColDragOver(e, kind)}
      onDragLeave={handleColDragLeave}
      onDrop={e => handleColDrop(e, kind)}
      title={isLmsMode ? 'Kéo để đổi vị trí cột' : isStart ? 'Giờ bắt đầu' : 'Giờ kết thúc'}
    >
      {task && isFilled ? (
        <select
          data-day-type={dayType} data-slot-index={slotIndex} data-col-key={kind}
          aria-label={DAY_NAMES[dayType] + ', dòng ' + (slotIndex + 1) + (isStart ? ', giờ bắt đầu' : ', giờ kết thúc')}
          className="cell-select-time" draggable={false} disabled={Boolean(task?.isFromSchedule)}
          title={task?.isFromSchedule ? 'Môn học Thời khoá biểu (Chỉ sửa tại màn hình Thời khoá biểu)' : `${isStart ? 'Giờ bắt đầu' : 'Giờ kết thúc'}: ${val}`}
          style={{ opacity: task?.isFromSchedule ? 0.85 : 1, cursor: task?.isFromSchedule ? 'not-allowed' : undefined }}
          value={val}
          onChange={e => onTimeChange(e.target.value)}
          onKeyDown={e => { if (NAV_KEYS.has(e.key)) { onNavigateKey(e, slotIndex, kind); } }}
        >
          {options.map(t => {
            const optMins = timeToMinutes(t);
            const isDis = boundMins >= 0 && optMins >= 0 && (isStart ? optMins >= boundMins : optMins <= boundMins);
            return <option key={t} value={t} disabled={isDis}>{t}</option>;
          })}
        </select>
      ) : (
        <div tabIndex={-1} data-day-type={dayType} data-slot-index={slotIndex} data-col-key={kind} className="cell-empty-focus-box" style={{ width: '100%', height: '100%', minHeight: '18px', outline: 'none' }} onKeyDown={e => onNavigateKey(e, slotIndex, kind)} />
      )}
    </td>
  );
};
