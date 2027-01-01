import { belongsToSchedule, makeupKey } from './scheduleSync';
import type { ActionHistoryEntry, GridTask, Schedule, WeekScheduleOverride } from '../types/domain';
import type { PlanData } from './planSchema';
import { getDateStrForTask } from '../utils/dateUtils';

export type Rows = Pick<PlanData, 'tasks' | 'categories' | 'areas' | 'schedules'>;
export type Change = { before: Rows; after: Rows };
export type Entry = ActionHistoryEntry & { change: Change };
export type Intent = Pick<ActionHistoryEntry, 'title' | 'actionType' | 'targetType'> & {
  description?: string;
  put?: Partial<Rows>;
  remove?: Partial<Record<keyof Rows, string[]>>;
  expected?: Partial<Rows>;
};
export type Commit = (intent: Intent) => Promise<boolean>;
export const emptyRows = (): Rows => ({ areas: [], categories: [], schedules: [], tasks: [] });
const keys = ['areas', 'categories', 'schedules', 'tasks'] as const;
const equal = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
type Row = { id: string };

export class PlanConflict extends Error {
  constructor() { super('Dữ liệu đã đổi hoặc dòng đã có việc. Hãy kiểm tra lại trước khi tiếp tục.'); }
}

function index<T extends Row>(list: T[]) {
  if (!Array.isArray(list)) throw new PlanConflict();
  const map = new Map(list.map(row => [row.id, row]));
  if (list.length !== map.size) throw new PlanConflict();
  return map;
}

function update<T extends Row>(rows: T[], put: T[] = [], remove: string[] = [], expected: T[] = []): T[] {
  if (!put.length && !remove.length && !expected.length) return rows;
  const byId = index(rows);
  for (const row of expected) if (!equal(row, byId.get(row.id))) throw new PlanConflict();
  for (const id of remove) if (!byId.delete(id)) throw new PlanConflict();
  for (const row of index(put).values()) byId.set(row.id, row);
  return Array.from(byId.values());
}

export function changesBetween(old: Rows, next: Rows): Change {
  const before = emptyRows();
  const after = emptyRows();
  for (const key of keys) {
    if (old[key] === next[key]) continue;
    const a = index<Row>(old[key]);
    const b = index<Row>(next[key]);
    for (const row of old[key]) if (!equal(row, b.get(row.id))) (before[key] as Row[]).push(row);
    for (const row of next[key]) if (!equal(row, a.get(row.id))) (after[key] as Row[]).push(row);
  }
  return { before, after };
}

export const hasChanges = (change: Change) =>
  keys.some(k => change.before[k].length || change.after[k].length);

// Verify both existing and newly created IDs. Replaying an inverse must never overwrite later work.
export function applyChange(plan: PlanData, { before, after }: Change): PlanData {
  const next = { ...plan };
  for (const key of keys) {
    const past = index<Row>(before[key]);
    const future = index<Row>(after[key]);
    if (!past.size && !future.size) continue;
    const rows = index<Row>(plan[key]);
    for (const [id, row] of past) {
      if (!equal(rows.get(id), row)) throw new PlanConflict();
      if (!future.has(id)) rows.delete(id);
    }
    for (const [id, row] of future) {
      if (rows.has(id) && !past.has(id)) throw new PlanConflict();
      rows.set(id, row);
    }
    (next[key] as Row[]) = Array.from(rows.values());
  }
  const touched = new Set(after.tasks.map(t => t.id));
  if (touched.size) {
    const slots = new Map<string, string>();
    for (const t of next.tasks) {
      if (t.isFromSchedule) continue; // Generated occurrences are positioned by syncSchedulesToWeek.
      const key = [t.year, t.weekNumber, t.dayType, t.rowIndex].join('/');
      const other = slots.get(key);
      if (other && (touched.has(other) || touched.has(t.id))) throw new PlanConflict();
      slots.set(key, t.id);
    }
  }
  return next;
}

// A blur can enqueue a title just before the same row's checkbox is clicked.
// Preserve fields the second editor never changed, and never recreate a deleted record.
export function rebaseIntent(intent: Intent, viewed: Rows, current: Rows): Intent {
  if (viewed === current) return intent;
  const put = { ...intent.put };
  for (const key of keys) {
    if (!put[key]?.length && !intent.remove?.[key]?.length) continue;
    const seen = index<Row>(viewed[key]);
    const actual = index<Row>(current[key]);
    for (const id of intent.remove?.[key] ?? []) {
      if (!equal(seen.get(id), actual.get(id))) throw new PlanConflict();
    }
    if (!put[key]) continue;
    (put[key] as Row[]) = put[key].map(row => {
      const old = seen.get(row.id);
      const latest = actual.get(row.id);
      if (!old && !latest) return row;
      if (!old || !latest) throw new PlanConflict();
      if (old === latest) return row;
      const changes = Object.entries(row).filter(([field, value]) => !equal(Reflect.get(old, field), value));
      return { ...latest, ...Object.fromEntries(changes) };
    });
  }
  return { ...intent, put };
}

export function makeChange(plan: Rows, { put = {}, remove = {}, expected = {} }: Intent): Change {
  const areas = update(plan.areas, put.areas, remove.areas, expected.areas);
  const updatedSchedules = put.schedules?.map(s => {
    if (!s.weekScheduleOverrides) return s;
    const ids = new Set(s.subjects.map(sub => sub.id));
    return { ...s, weekScheduleOverrides: Object.fromEntries(Object.entries(s.weekScheduleOverrides)
      .map(([w, rows]) => [w, rows.filter(o => ids.has(o.subjectId))])) };
  });
  const schedules = update(plan.schedules, updatedSchedules, remove.schedules, expected.schedules);
  const removedAreas = new Set(remove.areas);
  const removedCategories = new Set(remove.categories);
  for (const c of plan.categories) if (removedAreas.has(c.areaId)) removedCategories.add(c.id);
  if (removedCategories.has('cat-schedule')) throw new Error('Hãy giữ nhóm Thời khóa biểu để liên kết lịch học.');
  const categories = update(plan.categories, put.categories, [...removedCategories], expected.categories);
  const byCategory = index(categories);
  const removedTasks = new Set(remove.tasks);
  for (const t of plan.tasks) {
    if (!t.isFromSchedule) continue;
    if (remove.schedules?.some(id => belongsToSchedule(t, id))) removedTasks.add(t.id);
    const changed = updatedSchedules?.find(s => belongsToSchedule(t, s.id));
    if (!changed) continue;
    if (!changed.subjects.some(sub => sub.id === t.scheduleSubjectId)) removedTasks.add(t.id);
    if (t.isMakeUpClass && !changed.weekScheduleOverrides?.[t.weekNumber]?.some(o =>
      o.subjectId === t.scheduleSubjectId && o.year === t.year && o.status === 'makeup' &&
      (t.makeupId ? makeupKey(o) === t.makeupId :
        o.makeUpDay === t.dayType && o.makeUpStartTime === t.startTime && o.makeUpEndTime === t.endTime))) removedTasks.add(t.id);
  }
  const tasks = update(plan.tasks, put.tasks, [...removedTasks], expected.tasks);
  const editedCategories = new Set(put.categories?.map(c => c.id));
  const edited = new Set(put.tasks?.map(t => t.id));
  const nextTasks = tasks.map(t => {
    if (removedCategories.has(t.categoryId)) return { ...t, categoryId: '', areaId: undefined };
    const category = byCategory.get(t.categoryId);
    if (edited.has(t.id)) {
      let areaId = category?.areaId;
      if (t.categoryId && !category && !t.isFromSchedule) {
        // A legacy task may keep its old link, but edits cannot introduce a broken one.
        const old = plan.tasks.find(row => row.id === t.id);
        if (old?.categoryId !== t.categoryId) throw new PlanConflict();
        areaId = old.areaId;
      }
      return { ...t, areaId, dateStr: getDateStrForTask(t) ?? undefined };
    }
    if ((removedAreas.has(t.areaId ?? '') || editedCategories.has(t.categoryId)) &&
        t.areaId !== category?.areaId) return { ...t, areaId: category?.areaId };
    return t;
  });
  // Deltas apply once, to the saved baseline (which includes manual progress). Undo restores snapshots.
  const deltas = new Map<string, number>();
  const count = (rows: GridTask[], sign: number) => {
    for (const t of rows) if (t.isCompleted && t.categoryId && !t.isSuspendedInstance) {
      deltas.set(t.categoryId, (deltas.get(t.categoryId) ?? 0) + sign);
    }
  };
  count(plan.tasks, -1);
  count(nextTasks, 1);
  const nextCategories = categories.map(c => {
    const delta = deltas.get(c.id);
    if (!delta || c.goalType !== 'numeric') return c;
    const currentValue = Math.max(0, (c.currentValue ?? 0) + delta);
    return { ...c, currentValue, isChecked: c.targetValue && c.targetValue > 0 ? currentValue >= c.targetValue : c.isChecked };
  });
  return changesBetween(plan, { areas, categories: nextCategories, tasks: nextTasks, schedules });
}

export function replay(plan: PlanData, entries: Entry[], undo: boolean) {
  let next = plan;
  for (const { change } of entries) {
    next = applyChange(next, undo ? { before: change.after, after: change.before } : change);
  }
  return changesBetween(plan, next);
}

export function changeOverride(schedule: Schedule, subjectId: string, week: number, year: number,
  override: WeekScheduleOverride | null, editingMakeup?: string): Schedule {
  const overrides = { ...schedule.weekScheduleOverrides };
  const list = (overrides[week] ?? []).filter(o => {
    if (o.subjectId !== subjectId || o.year !== year || o.weekNumber !== week) return true;
    if (editingMakeup) return o.status !== 'makeup' || makeupKey(o) !== editingMakeup;
    if (override?.status === 'makeup') return o.status !== 'makeup' || makeupKey(o) !== makeupKey(override);
    return o.status === 'makeup';
  });
  if (override) list.push({ ...override, subjectId, weekNumber: week, year });
  if (list.length) overrides[week] = list;
  else delete overrides[week];
  const absentCount = Object.values(overrides).flat()
    .filter(o => o.subjectId === subjectId && o.status === 'absent_personal').length;
  return { ...schedule, weekScheduleOverrides: overrides,
    subjects: schedule.subjects.map(s => s.id === subjectId ? { ...s, absentCount } : s) };
}
