import type { DayType, GridTask, WeekInfo } from '../types/domain';
import type { Commit } from '../services/planChanges';
import { planRecurring } from '../services/recurringTaskService';
import { buildBatchAssignCategoryTasks, buildBatchApplyColorTasks, buildBatchMoveTasks } from '../utils/batchTaskUtils';

interface Props {
  allTasks: GridTask[];
  selectedTaskIds: Set<string>;
  clear: () => void;
  weekInfo: WeekInfo;
  commit: Commit;
  addToast: (text: string, type: 'success' | 'error' | 'info') => void;
}

export function useBatchTaskActions({ allTasks, selectedTaskIds, clear, weekInfo, commit, addToast }: Props) {
  const selected = () => allTasks.filter(t => selectedTaskIds.has(t.id));
  const description = 'Tuần ' + weekInfo.weekNumber + '/' + weekInfo.year;

  async function save(tasks: GridTask[], title: string, actionType: 'update' | 'move' | 'toggle_complete' = 'update') {
    if (!tasks.length) {
      addToast('Không có việc phù hợp trong vùng chọn.', 'info');
      return;
    }
    if (await commit({ title: title + ' · ' + tasks.length + ' việc', description, actionType, put: { tasks } })) clear();
  }

  async function handleDeleteSelectedTasksSynced() {
    const ids = selected().filter(t => !t.isFromSchedule).map(t => t.id);
    const title = 'Xóa ' + ids.length + ' việc cá nhân';
    if (!ids.length || !window.confirm(title + ' trong ' + description + '?')) return;
    if (await commit({ actionType: 'batch_delete', title, description, remove: { tasks: ids } })) clear();
  }

  async function handleToggleCompleteSelectedTasks() {
    const tasks = selected().filter(t => !t.isSuspendedInstance);
    const isCompleted = tasks.some(t => !t.isCompleted);
    await save(tasks.map(t => ({ ...t, isCompleted })), isCompleted ? 'Hoàn thành' : 'Bỏ đánh dấu', 'toggle_complete');
  }

  async function handleBatchMoveSelectedTasks(day: DayType) {
    if (day === 'urgent' && selected().some(t => !t.isFromSchedule && t.dayType !== 'urgent') &&
        !window.confirm('Chuyển vào ô Gấp sẽ bỏ ngày và nhắc theo ngày cũ. Tiếp tục?')) return;
    const result = buildBatchMoveTasks(selected(), allTasks, day, weekInfo.weekNumber, weekInfo.year);
    await save(result.currentTasks, 'Di chuyển', 'move');
  }

  async function handleBatchAssignCategory(categoryId: string, areaId?: string) {
    if (categoryId === 'cat-schedule') return addToast('Nhóm này dành cho lịch học.', 'info');
    await save(buildBatchAssignCategoryTasks(selected(), categoryId, areaId).currentTasks, 'Đổi nhóm');
  }

  async function handleBatchApplyColor(patch: { bgColor?: string | null; textColor?: string | null }) {
    await save(buildBatchApplyColorTasks(selected(), patch).currentTasks, 'Đổi màu');
  }

  async function recurring(tasks: GridTask[]) {
    const { put, removed } = planRecurring(tasks, allTasks);
    if (!put.length) return addToast('Chỉ lặp việc cá nhân có ngày.', 'info');
    if (removed.length && !window.confirm('Dừng lặp và xóa ' + removed.length +
      ' bản chưa xong trong tuần? Giữ việc đang chọn, đã xong, việc gấp và bản ở tuần khác.')) return;
    if (await commit({ title: 'Đổi lặp hằng ngày', actionType: 'update', description,
      put: { tasks: put }, remove: { tasks: removed } })) clear();
  }

  return {
    handleDeleteSelectedTasksSynced, handleToggleCompleteSelectedTasks, handleBatchMoveSelectedTasks,
    handleBatchAssignCategory, handleBatchApplyColor, handleBatchToggleRecurring: () => recurring(selected()),
    handleToggleRecurring: (task: GridTask) => recurring([task]),
  };
}
