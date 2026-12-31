import { semesterWeeks } from '../../utils/dateUtils';
import React from 'react';
import { ClipboardPaste, Plus } from 'lucide-react';
import { DayType, Schedule, ScheduleSessionType, ScheduleSubject } from '../../types/domain';
import { SubjectBox } from './SubjectBox';
import { SubjectInlineEditor } from './SubjectInlineEditor';

interface ScheduleMatrixSessionCellProps {
  schedule: Schedule;
  session: { type: ScheduleSessionType; label: string };
  day: { dayType: DayType; name: string };
  dayIndex: number;
  cellSubjects: ScheduleSubject[];
  isReadOnly: boolean;
  isEditingThisSlot: boolean;
  editingSubject: { subject?: ScheduleSubject; dayType: DayType; sessionType: ScheduleSessionType } | null;
  selectedSlot: { dayType: DayType; sessionType: ScheduleSessionType } | null;
  selectedSubject: ScheduleSubject | null;
  dragOverSlot: { dayType: DayType; sessionType: ScheduleSessionType } | null;
  clipboard: { action: 'copy' | 'cut'; subject: ScheduleSubject; sourceScheduleId: string; sourceScheduleName?: string } | null;
  showRoomInfo: boolean;
  scheduleConflicts: Map<string, any[]>;
  onSetSelectedSlot: (slot: { dayType: DayType; sessionType: ScheduleSessionType }) => void;
  onSetSelectedSubject: (s: ScheduleSubject) => void;
  onSetDragOverSlot: (slot: { dayType: DayType; sessionType: ScheduleSessionType } | null) => void;
  onDropSubject: (e: React.DragEvent, dayType: DayType, sessionType: ScheduleSessionType) => void;
  onCopy: (subject: ScheduleSubject) => void;
  onCut: (subject: ScheduleSubject) => void;
  onPaste: (dayType: DayType, sessionType: ScheduleSessionType) => void;
  onSetEditingSubject: (next: { subject?: ScheduleSubject; dayType: DayType; sessionType: ScheduleSessionType } | null) => void;
  onSaveSubject: (subject: ScheduleSubject) => void;
  onDeleteSubject: (subjectId: string) => void;
  onOpenOverride?: (subject: ScheduleSubject) => void;
}

export const ScheduleMatrixSessionCell: React.FC<ScheduleMatrixSessionCellProps> = ({
  schedule,
  session,
  day,
  dayIndex,
  cellSubjects,
  isReadOnly,
  isEditingThisSlot,
  editingSubject,
  selectedSlot,
  selectedSubject,
  dragOverSlot,
  clipboard,
  showRoomInfo,
  scheduleConflicts,
  onSetSelectedSlot,
  onSetSelectedSubject,
  onSetDragOverSlot,
  onDropSubject,
  onCopy,
  onCut,
  onPaste,
  onSetEditingSubject,
  onSaveSubject,
  onDeleteSubject,
  onOpenOverride,
}) => {
  const isNearRightEdge = dayIndex >= 4;
  const isNearBottom = session.type === 'evening';
  const isSlotDragOver = dragOverSlot?.dayType === day.dayType && dragOverSlot?.sessionType === session.type;
  const isFocused = selectedSlot?.dayType === day.dayType && selectedSlot?.sessionType === session.type;

  return (
    <td
      className={`cell-schedule-slot ${cellSubjects.length === 0 ? 'slot-empty' : 'slot-has-subjects'} ${isEditingThisSlot ? 'slot-is-editing' : ''} ${isFocused ? 'slot-is-focused' : ''} ${isNearRightEdge ? 'slot-align-right' : ''} ${isNearBottom ? 'slot-align-bottom' : ''} ${isSlotDragOver ? 'slot-drag-over' : ''}`}
      onClick={() => {
        if (!isReadOnly && !isEditingThisSlot) {
          onSetSelectedSlot({ dayType: day.dayType, sessionType: session.type });
        }
      }}
      onDragOver={e => {
        if (isReadOnly) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        onSetDragOverSlot({ dayType: day.dayType, sessionType: session.type });
      }}
      onDragLeave={e => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        onSetDragOverSlot(null);
      }}
      onDrop={e => {
        e.preventDefault();
        onDropSubject(e, day.dayType, session.type);
      }}
    >
      <div className="slot-subjects-container">
        {cellSubjects.map(subj => {
          if (isEditingThisSlot && editingSubject?.subject?.id === subj.id) return null;
          return (
            <SubjectBox
              key={subj.id}
              subject={subj}
              isReadOnly={isReadOnly}
              isSelected={selectedSubject?.id === subj.id}
              showRoomInfo={showRoomInfo}
              conflict={scheduleConflicts.get(subj.id)?.[0]}
              onSelect={s => {
                onSetSelectedSubject(s);
                onSetSelectedSlot({ dayType: day.dayType, sessionType: session.type });
              }}
              onCopy={onCopy}
              onCut={onCut}
              onEdit={s => onSetEditingSubject({ subject: s, dayType: day.dayType, sessionType: session.type })}
              onDelete={onDeleteSubject}
              onOpenOverride={onOpenOverride}
            />
          );
        })}

        {isEditingThisSlot && editingSubject && (
          <SubjectInlineEditor
            scheduleId={schedule.id}
            initialSubject={editingSubject.subject}
            dayType={day.dayType}
            sessionType={session.type}
            scheduleStartWeek={schedule.startDate && schedule.endDate ? 1 : schedule.startWeek}
            scheduleEndWeek={semesterWeeks(schedule)}
            firstPeriodStartTime={schedule.firstPeriodStartTime || '07:00'}
            defaultLessonDuration={schedule.lessonDurationMins || 45}
            onSave={onSaveSubject}
            onCancel={() => onSetEditingSubject(null)}
          />
        )}

        {!isReadOnly && clipboard && !isEditingThisSlot && (
          <button
            type="button"
            className="btn-paste-subject-slot"
            onClick={() => onPaste(day.dayType, session.type)}
            title={`Dán môn [${clipboard.subject.name}] vào ${session.label} - ${day.name}`}
          >
            <ClipboardPaste size={11} />
            <span>Dán môn</span>
          </button>
        )}

        {!isReadOnly && !clipboard && !isEditingThisSlot && (
          <button
            type="button"
            className="btn-add-subject-slot"
            onClick={e => {
              e.stopPropagation();
              onSetEditingSubject({ dayType: day.dayType, sessionType: session.type });
            }}
            title={`Thêm môn học (${session.label} - ${day.name})`}
          >
            <Plus size={11} />
            <span>Thêm môn</span>
          </button>
        )}
      </div>
    </td>
  );
};
