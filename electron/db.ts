import { applyChange, type Change } from '../src/services/planChanges';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { DEFAULT_AREAS, DEFAULT_CATEGORIES } from '../src/utils/defaults';
import { getDateStrForTask } from '../src/utils/dateUtils';
import { readPlan, type PlanData } from '../src/services/planSchema';
import type { Area, Category, DayType, GridTask, Schedule, AppearanceSettings } from '../src/types/domain';

export const PLAN_FILENAME = 'dailyplan_v2_grid_data.json';

export function writeAtomic(file: string, payload: string | Buffer): void {
  const temp = file + '.' + randomUUID() + '.tmp';
  const fd = fs.openSync(temp, 'wx', 0o600);
  try {
    try {
      fs.writeFileSync(fd, payload);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(temp, file);
  } catch (error) {
    try { fs.unlinkSync(temp); } catch { /* keep original failure */ }
    throw error;
  }
}

function missing(error: unknown) {
  return (error as NodeJS.ErrnoException)?.code === 'ENOENT';
}

// A recovery copy is never included in the rotation of daily snapshots.
export function preserveOriginal(file: string, kind: 'damaged' | 'before-import' | 'before-relink'): string {
  const source = fs.readFileSync(file);
  const folder = path.join(path.dirname(file), 'recovery');
  fs.mkdirSync(folder, { recursive: true });
  const dest = path.join(folder, kind + '-' + Date.now() + '-' + randomUUID() + '.json');
  writeAtomic(dest, source);
  if (!fs.readFileSync(dest).equals(source)) throw new Error('Không xác minh được bản trước khi thay dữ liệu.');
  return dest;
}

export function recoverProfile(folder: string, value: unknown): void {
  const plan = readPlan(value);
  const file = path.join(folder, PLAN_FILENAME);
  // Only an absent original permits proceeding without a copy.
  if (fs.readdirSync(folder).includes(PLAN_FILENAME)) preserveOriginal(file, 'damaged');
  writeAtomic(file, JSON.stringify(plan));
}

function upsert<T extends { id: string }>(rows: T[], next: T) {
  const i = rows.findIndex(item => item.id === next.id);
  const copy = rows.slice();
  if (i === -1) copy.push(next);
  else copy[i] = next;
  return copy;
}

type TaskInput = Omit<GridTask, 'createdAt'> & { createdAt?: string };

export class AppDatabase {
  private readonly filePath: string;
  private data: PlanData;
  private readOnly = false;

  constructor(folder: string) {
    fs.mkdirSync(folder, { recursive: true });
    this.filePath = path.join(folder, PLAN_FILENAME);
    let raw: string;
    try {
      raw = fs.readFileSync(this.filePath, 'utf8');
    } catch (error) {
      if (!missing(error)) throw error;
      if (fs.readdirSync(folder).some(name => name.startsWith(PLAN_FILENAME + '.') && name.endsWith('.tmp'))) {
        throw new Error('Tìm thấy bản ghi dở dang. Hãy kiểm tra và chọn bản cần phục hồi.');
      }
      this.data = { areas: DEFAULT_AREAS, categories: DEFAULT_CATEGORIES, tasks: [], schedules: [] };
      writeAtomic(this.filePath, JSON.stringify(this.data));
      return;
    }
    this.data = readPlan(JSON.parse(raw), undefined, false);
  }

  private saveData(next: PlanData) {
    if (this.readOnly) throw new Error('Tạm dừng ghi. Hãy mở lại hồ sơ.');
    const validated = readPlan(next, undefined, false);
    writeAtomic(this.filePath, JSON.stringify(validated));
    this.data = validated;
  }

  public isReadOnly() { return this.readOnly; }
  public getAreas() { return this.data.areas; }
  public getCategories() { return this.data.categories; }
  public getSchedules() { return this.data.schedules; }
  public getAllTasks() { return this.data.tasks; }
  public getAppearanceSettings() { return this.data.appearanceSettings ?? null; }
  public getFullBackup() { return this.data; }

  public commitChange(change: Change) {
    const next = applyChange(this.data, change);
    if (change.before.categories.some(c => !this.data.areas.some(a => a.id === c.areaId) &&
      change.after.categories.some(updated => updated.id === c.id && updated.areaId !== c.areaId))) {
      preserveOriginal(this.filePath, 'before-relink');
    }
    this.saveData(next);
  }

  public saveArea(area: Area) {
    this.saveData({ ...this.data, areas: upsert(this.data.areas, area) });
    return area;
  }

  public deleteArea(areaId: string) {
    const affected = new Set(this.data.categories.filter(c => c.areaId === areaId).map(c => c.id));
    this.saveData({
      ...this.data,
      areas: this.data.areas.filter(a => a.id !== areaId),
      categories: this.data.categories.filter(c => c.areaId !== areaId),
      tasks: this.data.tasks.map(t => t.areaId === areaId || affected.has(t.categoryId)
        ? { ...t, areaId: undefined, categoryId: '' } : t),
    });
    return this.data.areas;
  }

  public saveCategory(category: Category) {
    this.saveData({ ...this.data, categories: upsert(this.data.categories, category) });
    return category;
  }

  public deleteCategory(categoryId: string) {
    this.saveData({
      ...this.data,
      categories: this.data.categories.filter(c => c.id !== categoryId),
      tasks: this.data.tasks.map(t => t.categoryId === categoryId ? { ...t, categoryId: '', areaId: undefined } : t),
    });
    return this.data.categories;
  }

  public getWeekTasks(weekNumber: number, year: number) {
    return this.data.tasks.filter(t => t.weekNumber === weekNumber && t.year === year);
  }

  public saveGridTask(task: TaskInput) {
    return this.saveBatchTasks([task])[0];
  }

  public saveBatchTasks(input: TaskInput[]): GridTask[] {
    if (!input.length) return [];
    const tasks = this.data.tasks.slice();
    const indices = new Map(tasks.map((task, index) => [task.id, index]));
    const saved = input.map(task => {
      const index = indices.get(task.id);
      const createdAt = task.createdAt ?? (index !== undefined ? tasks[index].createdAt : new Date().toISOString());
      const next = { ...task, title: task.title.trim(), createdAt };
      if (index === undefined) {
        indices.set(task.id, tasks.length);
        tasks.push(next);
      } else {
        tasks[index] = next;
      }
      return next;
    });
    this.saveData({ ...this.data, tasks });
    return saved;
  }

  public deleteRecurringGroup(groupId: string) {
    if (!groupId) throw new Error('Thiếu mã nhóm lặp.');
    return this.deleteBatchGridTasks(this.data.tasks.filter(t => t.recurringGroupId === groupId).map(t => t.id));
  }

  public deleteGridTask(taskId: string) {
    return this.deleteBatchGridTasks([taskId]);
  }

  public deleteBatchGridTasks(taskIds: string[]) {
    const ids = new Set(taskIds);
    const tasks = this.data.tasks.filter(t => t.isFromSchedule || !ids.has(t.id));
    if (tasks.length !== this.data.tasks.length) this.saveData({ ...this.data, tasks });
    return this.data.tasks;
  }

  public resetWeekCheckboxes(weekNumber: number, year: number) {
    const tasks = this.data.tasks.map(t => t.weekNumber === weekNumber && t.year === year
      ? { ...t, isCompleted: false } : t);
    this.saveData({ ...this.data, tasks });
    return this.getWeekTasks(weekNumber, year);
  }

  public clearWeekTasks(weekNumber: number, year: number, dayType?: DayType) {
    const ids = this.getWeekTasks(weekNumber, year).filter(t => !dayType || t.dayType === dayType).map(t => t.id);
    this.deleteBatchGridTasks(ids);
    return this.getWeekTasks(weekNumber, year);
  }

  public moveGridTask(taskId: string, targetDay: DayType, targetRowIndex: number) {
    const task = this.data.tasks.find(t => t.id === taskId);
    if (!task || task.isFromSchedule) return this.data.tasks;
    const other = this.getWeekTasks(task.weekNumber, task.year)
      .find(t => t.dayType === targetDay && t.rowIndex === targetRowIndex);
    if (other?.isFromSchedule || other?.id === task.id) return this.data.tasks;
    const move = (t: GridTask, dayType: DayType, rowIndex: number) => ({
      ...t, dayType, rowIndex,
      dateStr: getDateStrForTask({ dayType, year: t.year, weekNumber: t.weekNumber }) ?? undefined,
    });
    const changes = [move(task, targetDay, targetRowIndex)];
    if (other) changes.push(move(other, task.dayType, task.rowIndex));
    this.saveBatchTasks(changes);
    return this.data.tasks;
  }

  public saveSchedule(schedule: Schedule) {
    this.saveData({ ...this.data, schedules: upsert(this.data.schedules, schedule) });
    return schedule;
  }

  public deleteSchedule(scheduleId: string) {
    const schedule = this.data.schedules.find(s => s.id === scheduleId);
    if (!schedule) return this.data.schedules;
    const subjectIds = new Set(schedule.subjects.map(s => s.id));
    const tasks = this.data.tasks.filter(t => !t.isFromSchedule ||
      (!t.id.startsWith('task-sch-' + scheduleId + '-') && !subjectIds.has(t.scheduleSubjectId ?? '')));
    this.saveData({ ...this.data, tasks, schedules: this.data.schedules.filter(s => s.id !== scheduleId) });
    return this.data.schedules;
  }

  public saveAppearanceSettings(settings: AppearanceSettings) {
    this.saveData({ ...this.data, appearanceSettings: settings });
    return this.data.appearanceSettings!;
  }

  public importFullBackup(value: unknown, expected = this.data): string {
    if (this.readOnly) throw new Error('Hãy mở lại hồ sơ trước khi nhập.');
    if (expected !== this.data) throw new Error('Dữ liệu đã đổi. Hãy xem lại bản nhập.');
    const next = readPlan(value, this.data);
    const original = preserveOriginal(this.filePath, 'before-import');
    this.saveData(next);
    try {
      const saved = readPlan(JSON.parse(fs.readFileSync(this.filePath, 'utf8')));
      if (JSON.stringify(saved) !== JSON.stringify(next)) throw new Error('Dữ liệu không khớp');
    } catch {
      this.readOnly = true;
      throw new Error('Đã thay tệp nhưng chưa đọc lại được. Mở lại ứng dụng. Bản trước nhập ở ' + original);
    }
    return original;
  }
}
