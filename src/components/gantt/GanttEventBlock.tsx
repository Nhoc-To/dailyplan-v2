import React from 'react';
import { CheckSquare, Clock, FileText, Globe, Layers, MapPin, Repeat, Square, User } from 'lucide-react';
import { ActiveCellCoordinate, Category, DayType, GridTask, ScheduleSubject } from '../../types/domain';
import { PositionedEvent, timeToMinutes } from '../../utils/ganttLayout';
import { openExternalUrl } from '../../utils/urlUtils';

interface GanttEventBlockProps {
  ev: PositionedEvent;
  height: number;
  dayIdx: number;
  tasks: GridTask[];
  scheduleSubjectsMap: Map<string, ScheduleSubject>;
  resizingState: { taskId: string; currentEndMins: number } | null;
  selectedTaskIds?: Set<string>;
  focusedTaskId: string | null;
  showGanttTimeLabels: boolean;
  getCategory: (catId?: string) => Category;
  onToggleTask: (task: GridTask) => void;
  onStartResize: (e: React.MouseEvent, task: GridTask, startMins: number, endMins: number) => void;
  onSetFocusedTaskId: (id: string) => void;
  onSetFocusedDayIndex: (idx: number) => void;
  onSetGanttDragOver: (val: null) => void;
  onToggleSelectTask?: (taskId: string, isMulti: boolean) => void;
  onCellFocus?: (coord: ActiveCellCoordinate, text: string) => void;
}

export const GanttEventBlock: React.FC<GanttEventBlockProps> = ({
  ev, height: activeHeight, dayIdx, tasks, scheduleSubjectsMap, resizingState, selectedTaskIds, focusedTaskId,
  showGanttTimeLabels, getCategory, onToggleTask, onStartResize,
  onSetFocusedTaskId, onSetFocusedDayIndex, onSetGanttDragOver, onToggleSelectTask, onCellFocus,
}) => {
  const isThisResizing = resizingState?.taskId === ev.task.id;
  const activeEndMins = isThisResizing ? resizingState.currentEndMins : ev.endMins;
  const displayEndTime = isThisResizing
    ? `${String(Math.floor(activeEndMins / 60)).padStart(2, '0')}:${String(activeEndMins % 60).padStart(2, '0')}`
    : ev.task.endTime;

  const cat = getCategory(ev.task.categoryId);
  const isSch = Boolean(ev.task.isFromSchedule || ev.task.scheduleSubjectId);
  let boxBg = `${cat.color}25`;
  let boxBorder = cat.color;
  let textColor = cat.color;
  if (isSch) {
    if (ev.task.classType === 'practice') { boxBg = 'rgba(34, 197, 94, 0.16)'; boxBorder = '#22c55e'; textColor = '#22c55e'; }
    else if (ev.task.classType === 'online') { boxBg = 'rgba(59, 130, 246, 0.16)'; boxBorder = '#3b82f6'; textColor = '#60a5fa'; }
    else { boxBg = 'rgba(255, 255, 255, 0.12)'; boxBorder = '#ffffff'; textColor = '#f8fafc'; }
  }

  const isSelected = selectedTaskIds?.has(ev.task.id);
  const isKeyboardFocused = focusedTaskId === ev.task.id;
  const fullSub = isSch && ev.task.scheduleSubjectId ? scheduleSubjectsMap.get(JSON.stringify([ev.task.scheduleId, ev.task.scheduleSubjectId])) : undefined;
  const rawParts = isSch ? (ev.task.title || '').split(' - ') : [];
  const schName = rawParts.length >= 2 ? rawParts[0].trim() : ev.task.title;
  const schDetails = rawParts.length >= 2 ? rawParts.slice(1).join(' - ').trim() : '';

  const resolvedSub = isSch
    ? {
        name: fullSub?.name || schName || ev.task.title,
        code: fullSub?.code || (schDetails.includes('(') ? schDetails.match(/\((.*?)\)/)?.[1] : '') || '',
        room: ev.task.subjectRoom || fullSub?.room || (schDetails ? schDetails.replace(/\(.*?\)/, '').trim() : '') || 'Chưa xếp phòng',
        teacher: fullSub?.teacher || '',
        periods: fullSub?.periods || '',
        classType: ev.task.classType || fullSub?.classType || 'theory',
        onlineUrl: ev.task.subjectOnlineUrl || '',
        note: fullSub?.note || '',
      }
    : null;

  const textDec = [ev.task.isUnderline ? 'underline' : '', ev.task.isCompleted ? 'line-through' : ''].filter(Boolean).join(' ') || undefined;
  const checkIcon = (size: number) => ev.task.isCompleted ? <CheckSquare size={size} color="#4ade80" /> : <Square size={size} color="#94a3b8" />;

  return (
    <div
      key={ev.task.id}
      data-task-id={ev.task.id}
      tabIndex={0}
      className={`gantt-event-box ${ev.task.isCompleted ? 'box-completed' : ''} ${isSch ? 'gantt-event-schedule' : ''} ${isThisResizing ? 'is-resizing-box' : ''} ${isSelected ? 'box-selected' : ''} ${isKeyboardFocused ? 'is-keyboard-focused' : ''} ${ev.totalCols >= 3 ? 'is-dense-cluster' : ''} ${ev.totalCols >= 3 && ev.colIndex === ev.totalCols - 1 ? 'is-right-anchored' : ''} ${activeHeight < 36 ? 'is-compact' : activeHeight >= 90 ? 'is-huge' : activeHeight >= 55 ? 'is-large' : 'is-medium'}`}
      draggable={!isThisResizing && !isSch}
      onDragStart={e => {
        if (isSch) { e.preventDefault(); e.stopPropagation(); return; }
        e.stopPropagation();
        e.dataTransfer.setData('text/gantt-task-id', ev.task.id);
        e.dataTransfer.setData('application/json', JSON.stringify({ taskId: ev.task.id, fromDay: ev.task.dayType }));
        e.dataTransfer.setData('text/plain', ev.task.id);
        const sMins = timeToMinutes(ev.task.startTime);
        const eMins = timeToMinutes(ev.task.endTime);
        const dur = sMins >= 0 && eMins > sMins ? eMins - sMins : 60;
        const isCluster = Boolean(selectedTaskIds && selectedTaskIds.has(ev.task.id) && selectedTaskIds.size > 1);
        const cluster = isCluster ? tasks.filter(t => selectedTaskIds?.has(t.id) && !t.isFromSchedule) : [];
        window.__dailyPlanDragTask = {
          id: ev.task.id, durationMins: dur, title: isCluster ? `Cụm ${cluster.length} việc` : ev.task.title,
          isCluster, cluster, anchorStartMins: sMins, anchorDayType: ev.task.dayType as DayType, anchorDateStr: ev.task.dateStr,
        };
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragEnd={() => {
        delete window.__dailyPlanDragTask;
        onSetGanttDragOver(null);
      }}
      style={{
        top: `${ev.top}px`, height: `${activeHeight}px`, left: `${ev.left}%`, width: `calc(${ev.width}% - 3px)`,
        backgroundColor: boxBg, borderLeft: `4px solid ${boxBorder}`, borderTop: `1px solid ${boxBorder}40`,
        borderRight: `1px solid ${boxBorder}40`, borderBottom: `1px solid ${boxBorder}40`,
        cursor: isSch ? 'default' : 'grab', position: 'absolute', zIndex: isThisResizing ? 40 : isSelected ? 25 : 10,
      }}
      onClick={e => {
        e.stopPropagation();
        onSetFocusedTaskId(ev.task.id);
        onSetFocusedDayIndex(dayIdx);
        onToggleSelectTask?.(ev.task.id, e.ctrlKey || e.metaKey || e.shiftKey);
        onCellFocus?.({
          dayType: ev.task.dayType, slotIndex: ev.task.rowIndex ?? 0, taskId: ev.task.id, field: 'title',
          startTime: ev.task.startTime, endTime: ev.task.endTime, categoryId: ev.task.categoryId,
          isBold: ev.task.isBold, isItalic: ev.task.isItalic, isUnderline: ev.task.isUnderline, isFromSchedule: isSch,
        }, ev.task.title);
      }}
      title={
        isSch
          ? `${resolvedSub?.name} [${resolvedSub?.code || 'MÃ'}] | Phòng: ${resolvedSub?.room || 'N/A'}${resolvedSub?.periods ? ` | Tiết: ${resolvedSub.periods}` : ''}${resolvedSub?.teacher ? ` | GV: ${resolvedSub.teacher}` : ''} (${ev.task.startTime} - ${displayEndTime}) [Thời Khoá Biểu]`
          : `${ev.task.title} (${ev.task.startTime} - ${displayEndTime}) [${cat.name}] - Kéo thả để đổi giờ hoặc ngày, kéo cạnh dưới để đổi thời lượng`
      }
    >
      {isSch ? (
        activeHeight < 36 ? (
          <div className="gantt-sch-compact-row">
            <div className="event-box-check" onClick={e => { e.stopPropagation(); onToggleTask(ev.task); }}>{checkIcon(11)}</div>
            <span className="event-box-sch-tag" title="Thời khóa biểu">TKB</span>
            {resolvedSub?.classType && resolvedSub.classType !== 'theory' && (
              <span className={`event-box-class-type-tag tag-${resolvedSub.classType}`}>
                {resolvedSub.classType === 'practice' ? 'TH' : resolvedSub.classType === 'online' ? 'Online' : resolvedSub.classType === 'blearning' ? 'B-Learning' : 'Nghỉ'}
              </span>
            )}
            <span className={`gantt-sch-title-compact ${ev.task.isCompleted ? 'text-strikethrough' : ''}`} style={{ fontWeight: ev.task.isBold ? 700 : 600, fontStyle: ev.task.isItalic ? 'italic' : undefined }}>{resolvedSub?.name}</span>
            {resolvedSub?.code && <span className="gantt-sch-code-compact">[{resolvedSub.code}]</span>}
            {resolvedSub?.room && <span className="gantt-sch-room-compact" style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}><MapPin size={9} />{resolvedSub.room}</span>}
            {showGanttTimeLabels && <span className="event-box-time-tag-compact" style={{ color: textColor, marginLeft: 'auto' }}>{ev.task.startTime}</span>}
          </div>
        ) : (
          <div className="gantt-sch-container">
            <div className="event-box-header">
              <div className="event-box-check" onClick={e => { e.stopPropagation(); onToggleTask(ev.task); }}>{checkIcon(activeHeight >= 60 ? 14 : 12)}</div>
              <span className="event-box-sch-tag" title="Thời khóa biểu">TKB</span>
              {resolvedSub?.classType && (
                <span className={`event-box-class-type-tag tag-${resolvedSub.classType}`}>
                  {resolvedSub.classType === 'practice' ? 'Thực hành' : resolvedSub.classType === 'online' ? 'Trực tuyến' : resolvedSub.classType === 'blearning' ? 'B-Learning' : resolvedSub.classType === 'suspended' ? 'Tạm dừng' : 'Lý thuyết'}
                </span>
              )}
              {showGanttTimeLabels && (
                <div className="event-box-time-tag" style={{ color: textColor, marginLeft: 'auto' }}>
                  <Clock size={10} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 2 }} />
                  {ev.task.startTime} - {displayEndTime}
                </div>
              )}
            </div>
            <div className={`gantt-sch-title ${ev.task.isCompleted ? 'text-strikethrough' : ''}`} style={{ fontWeight: ev.task.isBold ? 700 : 600, fontStyle: ev.task.isItalic ? 'italic' : undefined, textDecoration: textDec }}>{resolvedSub?.name}</div>
            {(resolvedSub?.code || resolvedSub?.periods) && (
              <div className="gantt-sch-meta-row">
                {resolvedSub.code && <span className="gantt-sch-code-badge">[{resolvedSub.code}]</span>}
                {resolvedSub.periods && <span className="gantt-sch-periods-badge"><Layers size={10} /> Tiết {resolvedSub.periods}</span>}
              </div>
            )}
            {resolvedSub?.room && <div className="gantt-sch-room-row" title={`Phòng học: ${resolvedSub.room}`}><MapPin size={11} className="info-icon" /><span className="gantt-sch-room-text">{resolvedSub.room}</span></div>}
            {resolvedSub?.teacher && activeHeight >= 65 && <div className="gantt-sch-teacher-row" title={`Giảng viên: ${resolvedSub.teacher}`}><User size={11} className="info-icon" /><span className="gantt-sch-teacher-text">{resolvedSub.teacher}</span></div>}
            {resolvedSub?.onlineUrl && (
              <div className="gantt-sch-online-row" onClick={e => { e.stopPropagation(); openExternalUrl(resolvedSub.onlineUrl!); }} title={`Mở trên trình duyệt (Chrome, Cốc Cốc...): ${resolvedSub.onlineUrl}`}>
                <Globe size={11} className="info-icon text-online-icon" />
                <span className="gantt-sch-online-link">Học Online ↗</span>
              </div>
            )}
            {resolvedSub?.note && activeHeight >= 100 && <div className="gantt-sch-note-row" title={`Ghi chú: ${resolvedSub.note}`}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FileText size={10} />{resolvedSub.note}</span></div>}
          </div>
        )
      ) : activeHeight < 36 ? (
        <div className="gantt-task-compact-row">
          <div className="event-box-check" onClick={e => { e.stopPropagation(); onToggleTask(ev.task); }}>{checkIcon(11)}</div>
          {ev.task.isRecurringDaily && <span className="event-box-repeat-icon" title="Việc lặp lại hàng ngày"><Repeat size={10} color="#c084fc" /></span>}
          <span className={`event-box-title-compact ${ev.task.isCompleted ? 'text-strikethrough' : ''}`} style={{ fontWeight: ev.task.isBold ? 700 : 600, fontStyle: ev.task.isItalic ? 'italic' : undefined, textDecoration: textDec }}>{ev.task.title}</span>
          {showGanttTimeLabels && <span className="event-box-time-tag-compact" style={{ color: textColor, marginLeft: 'auto' }}>{ev.task.startTime}</span>}
        </div>
      ) : (
        <div className="gantt-task-container">
          <div className="event-box-header">
            <div className="event-box-check" onClick={e => { e.stopPropagation(); onToggleTask(ev.task); }}>{checkIcon(activeHeight >= 60 ? 14 : 12)}</div>
            {ev.task.isRecurringDaily && <span className="event-box-repeat-icon" title="Việc lặp lại hàng ngày"><Repeat size={11} color="#c084fc" /></span>}
            {cat && cat.id !== 'cat-all' && (
              <span className="event-box-category-badge" style={{ borderColor: `${cat.color}60`, backgroundColor: `${cat.color}20`, color: cat.color }}>{cat.name}</span>
            )}
            <div className="event-box-time-tag" style={{ color: textColor, marginLeft: 'auto' }}>{ev.task.startTime} - {displayEndTime}</div>
          </div>
          <div className={`event-box-title ${ev.task.isCompleted ? 'text-strikethrough' : ''}`} style={{ fontWeight: ev.task.isBold ? 700 : 600, fontStyle: ev.task.isItalic ? 'italic' : undefined, textDecoration: textDec }}>{ev.task.title}</div>
          {activeHeight >= 72 && <div className="event-box-meta-footer" style={{ color: textColor }}><span>⏱ {activeEndMins - ev.startMins} phút</span></div>}
        </div>
      )}

      {!isSch && (
        <div
          className="gantt-duration-resize-handle"
          draggable={false}
          onDragStart={e => { e.preventDefault(); e.stopPropagation(); }}
          onMouseDown={e => onStartResize(e, ev.task, ev.startMins, ev.endMins)}
          onClick={e => e.stopPropagation()}
          title="Kéo cạnh này để thay đổi thời lượng công việc (15 phút/vạch)"
        />
      )}
    </div>
  );
};
