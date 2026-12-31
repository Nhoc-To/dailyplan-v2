import { planRecurring } from './recurringTaskService';
import { Area, Category, GridTask, DayType, Schedule, FullDatabaseBackup } from '../types/domain';
import { getDateStrForTask } from '../utils/dateUtils';
import { DEFAULT_AREAS, DEFAULT_CATEGORIES, DEFAULT_SCHEDULES } from '../utils/defaults';
import { syncSchedulesToWeek, computeActiveTaskDates } from './scheduleSync';
import { STORAGE_KEYS, validateBackupSchema, exportFullBackup as exportBackupImpl, importFullBackup as importBackupImpl } from './backupService';

export { DEFAULT_AREAS, DEFAULT_CATEGORIES, DEFAULT_SCHEDULES, syncSchedulesToWeek, computeActiveTaskDates, validateBackupSchema };

/**
 * Cấp phát chỉ số dòng trống đầu tiên (rowIndex >= startFrom) chưa bị chiếm bởi tasksInTarget.
 */
export function allocateNextFreeRowIndex(
  tasksInTarget: Array<Pick<GridTask, 'rowIndex'>>,
  startFrom: number = 0
): number {
  const occupied = new Set<number>();
  for (const t of tasksInTarget) {
    if (typeof t.rowIndex === 'number' && Number.isFinite(t.rowIndex) && t.rowIndex >= 0) {
      occupied.add(t.rowIndex);
    }
  }
  let candidate = Math.max(0, startFrom);
  while (occupied.has(candidate)) {
    candidate++;
  }
  return candidate;
}

export const TaskService = {
  // --- Area Methods ---
  async getAreas(): Promise<Area[]> {
    const data = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.AREAS) : null;
    if (!data) {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.AREAS, JSON.stringify(DEFAULT_AREAS));
      }
      return DEFAULT_AREAS;
    }
    const parsed: Area[] = JSON.parse(data);
    const synced = parsed.map(a => {
      const def = DEFAULT_AREAS.find(da => da.id === a.id);
      return def ? { ...def, ...a, color: a.color || def.color } : a;
    });
    return synced;
  },

  async getCategories(): Promise<Category[]> {
    const data = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.CATEGORIES) : null;
    if (!data) {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
      }
      return DEFAULT_CATEGORIES;
    }
    const parsed: Category[] = JSON.parse(data);
    // Ensure essential default categories (e.g. cat-schedule) are guaranteed to exist
    DEFAULT_CATEGORIES.forEach(defCat => {
      if (!parsed.some(c => c.id === defCat.id)) {
        parsed.push(defCat);
      }
    });
    const synced = parsed.map(c => {
      const def = DEFAULT_CATEGORIES.find(dc => dc.id === c.id);
      return def ? { ...def, ...c, color: c.color || def.color } : c;
    });
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(synced));
    }
    return synced;
  },

  async getAllTasks(): Promise<GridTask[]> {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(STORAGE_KEYS.TASKS);
    const tasks: GridTask[] = raw ? JSON.parse(raw) : [];
    return (tasks || []).filter(t => t && typeof t.title === 'string' && t.title.trim().length > 0);
  },

  async saveGridTask(task: Omit<GridTask, 'createdAt'> & { createdAt?: string }): Promise<GridTask> {
    if (!task.title || task.title.trim().length === 0) {
      await this.deleteGridTask(task.id);
      return { ...task, createdAt: task.createdAt || new Date().toISOString() };
    }
    const all = await this.getAllTasks();
    const existingIdx = all.findIndex(t => t.id === task.id);
    const finalTask: GridTask = {
      ...task,
      title: task.title.trim(),
      createdAt: task.createdAt || new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      all[existingIdx] = finalTask;
    } else {
      all.push(finalTask);
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(all));
    }
    return finalTask;
  },

  async deleteGridTask(taskId: string): Promise<GridTask[]> {
    const all = await this.getAllTasks();
    const task = all.find(t => t.id === taskId);
    if (task?.isFromSchedule) return all; // Schedule immunity

    const updated = all.filter(t => t.id !== taskId);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated));
    }
    return updated;
  },

  async deleteBatchGridTasks(taskIds: string[]): Promise<GridTask[]> {
    if (!taskIds || taskIds.length === 0) {
      return await this.getAllTasks();
    }
    const currentTasks = await this.getAllTasks();
    // Schedule immunity: filter out any schedule task IDs so they cannot be deleted
    const scheduleIds = new Set(currentTasks.filter(t => t.isFromSchedule).map(t => t.id));
    const safeTaskIds = taskIds.filter(id => !scheduleIds.has(id));
    if (safeTaskIds.length === 0) {
      return currentTasks;
    }
    const idSet = new Set(safeTaskIds);
    const all = currentTasks;
    const updated = all.filter(t => !idSet.has(t.id));
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated));
    }
    return updated;
  },

  async clearWeekTasks(weekNumber: number, year: number, dayType?: DayType): Promise<GridTask[]> {
    const all = await this.getAllTasks();
    const updated = dayType
      ? all.filter(t => !(Number(t.weekNumber) === Number(weekNumber) && Number(t.year) === Number(year) && t.dayType === dayType && !t.isFromSchedule))
      : all.filter(t => !(Number(t.weekNumber) === Number(weekNumber) && Number(t.year) === Number(year) && !t.isFromSchedule));
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updated));
    }
    return updated.filter(t => Number(t.weekNumber) === Number(weekNumber) && Number(t.year) === Number(year));
  },

  async toggleDailyRecurring(task: GridTask, allTasks: GridTask[]): Promise<{ updatedTasks: GridTask[]; currentTask: GridTask }> {
    const { updatedTasks } = planRecurring([task], allTasks);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(updatedTasks));
    }
    return { updatedTasks, currentTask: updatedTasks.find(t => t.id === task.id) ?? task };
  },
  async moveGridTask(taskId: string, targetDay: DayType, targetRowIndex: number): Promise<GridTask[]> {
    const all = await this.getAllTasks();
    const task = all.find(t => t.id === taskId);
    if (task?.isFromSchedule) return all; // Schedule immunity

    // Swap collision handler: find if target slot already contains another task
    const existingAtTarget = all.find(
      t =>
        t.id !== taskId &&
        t.dayType === targetDay &&
        t.rowIndex === targetRowIndex &&
        Number(t.weekNumber) === Number(task?.weekNumber) &&
        Number(t.year) === Number(task?.year)
    );

    // If target slot is occupied by a schedule subject, abort move to preserve immutability
    if (existingAtTarget?.isFromSchedule) {
      return all;
    }

    if (task) {
      const oldDay = task.dayType;
      const oldRow = task.rowIndex;

      task.dayType = targetDay;
      task.rowIndex = targetRowIndex;
      task.dateStr = getDateStrForTask({ dayType: targetDay, weekNumber: task.weekNumber, year: task.year }) || undefined;

      if (existingAtTarget) {
        existingAtTarget.dayType = oldDay;
        existingAtTarget.rowIndex = oldRow;
        existingAtTarget.dateStr = getDateStrForTask({ dayType: oldDay, weekNumber: existingAtTarget.weekNumber, year: existingAtTarget.year }) || undefined;
      }

      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(all));
      }
    }
    return all;
  },

  // --- Schedule Operations ---
  async getSchedules(): Promise<Schedule[]> {
    const data = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEYS.SCHEDULES) : null;
    return data ? JSON.parse(data) : [];
  },

  syncSchedulesToWeek,

  // --- Full Database Backup & Restore Operations ---
  validateBackupSchema(data: unknown): boolean {
    return validateBackupSchema(data);
  },

  async exportFullBackup(): Promise<FullDatabaseBackup> {
    return exportBackupImpl({
      getAreas: () => this.getAreas(),
      getCategories: () => this.getCategories(),
      getAllTasks: () => this.getAllTasks(),
      getSchedules: () => this.getSchedules(),
    });
  },

  async importFullBackup(backup: unknown): Promise<boolean> {
    return importBackupImpl(backup);
  },
};
