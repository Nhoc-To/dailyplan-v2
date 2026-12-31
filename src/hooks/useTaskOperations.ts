import { useCallback } from 'react';
import type { Area, Category, DayType, GridTask, Schedule, WeekInfo, WeekScheduleOverride } from '../types/domain';
import { changeOverride, type Commit, type Rows } from '../services/planChanges';
import { planReportMove, type ReportMove } from '../utils/reportActions';
import { buildSemesterYearlyEntities } from '../utils/scheduleYearlySync';
import { getDateStrForTask } from '../utils/dateUtils';
import { placeMovedRows, type SaveRows } from '../utils/gridTasks';

interface Props {
  rows: Rows;
  allTasks: GridTask[];
  weekTasks: GridTask[];
  weekInfo: WeekInfo;
  configuredCurfewTime: string;
  commit: Commit;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export function useTaskOperations({ rows, weekInfo, weekTasks, allTasks, commit, addToast, configuredCurfewTime }: Props) {
  const { areas, categories, schedules } = rows;
  const description = 'Tuần ' + weekInfo.weekNumber + '/' + weekInfo.year;

  const saveRows: SaveRows = useCallback((before, after, action) => {
    if (!after.length) return Promise.resolve(true);
    const ids = new Set(before.map(t => t.id));
    const label = action === 'sort' ? 'Sắp xếp' : action === 'move' ? 'Di chuyển' : 'Dán';
    return commit({ title: label + ' ' + after.length + ' việc', actionType: action, description,
      expected: { tasks: rows.tasks.filter(t => ids.has(t.id)) }, put: { tasks: action === 'move' ? placeMovedRows(allTasks, after) : after } });
  }, [commit, rows.tasks, description, allTasks]);

  const handleSaveTaskWithHistory = useCallback(async (input: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => {
    const prev = allTasks.find(t => t.id === input.id);
    if (!input.title.trim() || prev?.isSuspendedInstance || input.isSuspendedInstance) return;
    const completed = prev && prev.isCompleted !== input.isCompleted;
    if (prev?.isFromSchedule && !completed) return;
    const task = prev?.isFromSchedule ? { ...prev, isCompleted: input.isCompleted } :
      { ...input, createdAt: input.createdAt ?? prev?.createdAt ?? new Date().toISOString() };
    if (prev && prev.dayType !== input.dayType) {
      await saveRows([prev], [task], 'move');
      return;
    }
    const label = !prev ? 'Thêm' : !completed ? 'Sửa' : task.isCompleted ? 'Hoàn thành' : 'Bỏ đánh dấu';
    await commit({ title: label + ' “' + task.title + '”', description,
      actionType: !prev ? 'create' : completed ? 'toggle_complete' : 'update', put: { tasks: [task] } });
  }, [commit, allTasks, description, saveRows]);

  async function handleResetWeekCheckboxesSynced() {
    const done = weekTasks.filter(t => t.isCompleted);
    const title = 'Bỏ đánh dấu ' + done.length + ' việc';
    if (done.length && window.confirm(title + ' trong ' + description + '?')) {
      await commit({ actionType: 'toggle_complete', title, description,
        put: { tasks: done.map(t => ({ ...t, isCompleted: false })) } });
    }
  }

  async function handleClearWeekTasksSynced() {
    const ids = weekTasks.filter(t => !t.isFromSchedule).map(t => t.id);
    const title = 'Xóa ' + ids.length + ' việc cá nhân';
    if (ids.length && window.confirm(title + ' trong ' + description + '? Các buổi học vẫn được giữ.')) {
      await commit({ title, description, actionType: 'clear', remove: { tasks: ids } });
    }
  }

  async function handleDeleteTaskWithHistory(id: string) {
    const task = allTasks.find(t => t.id === id);
    if (!task || task.isFromSchedule) return;
    await commit({ title: 'Xóa “' + task.title + '”', description, actionType: 'delete', remove: { tasks: [id] } });
  }

  async function handleMoveTaskWithHistory(id: string, dayType: DayType, rowIndex: number) {
    const source = weekTasks.find(t => t.id === id);
    const target = weekTasks.find(t => t.dayType === dayType && t.rowIndex === rowIndex);
    if (!source || source.isFromSchedule || target?.isFromSchedule || target?.id === id) return;
    const move = (task: GridTask, day: DayType, row: number) => ({
      ...task, dayType: day, dateStr: getDateStrForTask({ ...task, dayType: day, dateStr: task.dayType === day ? task.dateStr : undefined }) ?? undefined,
      rowIndex: row, orderIndex: row,
    });
    if ((source.dayType !== 'urgent' && dayType === 'urgent' || target && source.dayType === 'urgent' && dayType !== 'urgent') &&
        !window.confirm('Việc chuyển vào ô Gấp sẽ bỏ ngày và không nhắc theo ngày cũ. Tiếp tục?')) return;
    const next = [move(source, dayType, rowIndex)];
    if (target) next.push(move(target, source.dayType, source.rowIndex));
    await saveRows(target ? [source, target] : [source], next, 'move');
  }

  async function handleSaveOverrideWithHistory(scheduleId: string, task: GridTask,
    override: WeekScheduleOverride | null) {
    const old = schedules.find(s => s.id === scheduleId);
    if (!old || !task.scheduleSubjectId || task.scheduleId !== scheduleId) return false;
    const schedule = changeOverride(old, task.scheduleSubjectId, task.weekNumber, task.year, override, task.makeupId);
    return commit({ actionType: 'update', targetType: 'schedule', title: 'Đổi buổi học · ' + old.name,
      description, expected: { schedules: [old] }, put: { schedules: [schedule] } });
  }

  async function handleSaveScheduleWithHistory(schedule: Schedule) {
    const old = schedules.find(s => s.id === schedule.id);
    const { areaToSave, categoriesToSave } = buildSemesterYearlyEntities(schedule, areas, categories);
    if (await commit({ actionType: old ? 'update' : 'create', targetType: 'schedule',
      title: (old ? 'Sửa lịch ' : 'Thêm lịch ') + schedule.name, description: schedule.semester,
      expected: old ? { schedules: [old] } : undefined,
      put: { schedules: [schedule], areas: areaToSave ? [areaToSave] : [], categories: categoriesToSave } })) {
      addToast('Đã lưu lịch ' + schedule.name, 'success');
      return true;
    }
    return false;
  }

  async function handleDeleteScheduleWithHistory(id: string) {
    const schedule = schedules.find(s => s.id === id);
    if (!schedule) return;
    await commit({ actionType: 'delete', title: 'Xóa lịch ' + schedule.name, targetType: 'schedule',
      description: schedule.subjects.length + ' môn', remove: { schedules: [id] } });
  }

  async function handleSaveAreaWithHistory(area: Area) {
    const old = areas.find(a => a.id === area.id);
    const linked = old && old.color !== area.color ?
      categories.filter(c => c.areaId === area.id).map(c => ({ ...c, color: area.color })) : [];
    await commit({ actionType: old ? 'update' : 'create', title: (old ? 'Sửa' : 'Thêm') + ' lĩnh vực ' + area.name,
      targetType: 'yearly_area', put: { areas: [area], categories: linked } });
  }

  async function handleSaveCategoryWithHistory(category: Category) {
    const old = categories.some(c => c.id === category.id);
    await commit({ actionType: old ? 'update' : 'create', title: (old ? 'Sửa' : 'Thêm') + ' mục tiêu ' + category.name,
      targetType: 'yearly_category', put: { categories: [category] } });
  }

  async function removeGoal(id: string, area: boolean) {
    const ids = new Set(categories.filter(c => (area ? c.areaId : c.id) === id).map(c => c.id));
    const count = rows.tasks.filter(t => ids.has(t.categoryId)).length;
    if (ids.has('cat-schedule')) return addToast('Cần giữ nhóm Thời khóa biểu để liên kết lịch học.', 'info');
    const linked = categories.filter(c => ids.has(c.id)).map(c => c.name).join(', ');
    if (count && !window.confirm(linked + '. Giữ lại ' + count + ' việc và chuyển sang Chưa phân nhóm?')) return;
    await commit({ actionType: 'delete', targetType: area ? 'yearly_area' : 'yearly_category',
      title: 'Xóa ' + (area ? 'lĩnh vực ' : 'mục tiêu ') + (area ? areas : categories).find(x => x.id === id)?.name,
      remove: area ? { areas: [id] } : { categories: [id] } });
  }

  async function handleReportMove(action: ReportMove, startISO: string, visible: GridTask[]) {
    const plan = planReportMove(action, startISO, visible, allTasks, new Date(), configuredCurfewTime);
    if (!plan?.currentTasks.length) {
      addToast('Không có việc phù hợp trong tuần hiện tại.', 'info');
      return;
    }
    const { previousTasks, currentTasks, date } = plan;
    const summary = currentTasks.map((t, i) => getDateStrForTask(previousTasks[i]) + ' · ' + t.title +
      ' → ' + date + ' ' + t.startTime).join('\n');
    const title = 'Dời ' + currentTasks.length + ' việc sang ' + date;
    if (!window.confirm(title + '?\n\n' + summary + '\n\nGiữ nguyên ' + (visible.length - currentTasks.length) +
      ' việc khác, gồm buổi học và việc không thỏa điều kiện.')) return;
    const check = planReportMove(action, startISO, visible, allTasks, new Date(), configuredCurfewTime);
    if (!check || JSON.stringify(plan) !== JSON.stringify(check)) {
      addToast('Phạm vi đã đổi. Hãy xem lại danh sách.', 'error');
      return;
    }
    if (await saveRows(previousTasks, currentTasks, 'move')) addToast(title, 'success');
  }

  return {
    handleResetWeekCheckboxesSynced, handleSaveTaskWithHistory, handleClearWeekTasksSynced,
    handleSaveOverrideWithHistory, handleDeleteTaskWithHistory, handleMoveTaskWithHistory,
    handleSaveScheduleWithHistory, handleDeleteScheduleWithHistory, handleSaveAreaWithHistory,
    handleDeleteAreaWithHistory: (id: string) => removeGoal(id, true), handleSaveCategoryWithHistory,
    handleDeleteCategoryWithHistory: (id: string) => removeGoal(id, false), handleReportMove, saveRows,
  };
}
