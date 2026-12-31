import type { FullDatabaseBackup, Area, Category, GridTask, Schedule, AppearanceSettings } from '../types/domain';
import { readPlan } from './planSchema';

export const WEB_PLAN_KEY = 'dailyplan_v2_plan';
export const STORAGE_KEYS = {
  AREAS: 'dailyplan_v2_areas',
  CATEGORIES: 'dailyplan_v2_categories',
  TASKS: 'dailyplan_v2_grid_tasks',
  SCHEDULES: 'dailyplan_v2_schedules',
};

function getApi() {
  return typeof window !== 'undefined' && window.api ? window.api : null;
}

export { validateBackupSchema } from './planSchema';

export async function exportFullBackup(fallbacks: {
  getAreas: () => Promise<Area[]>;
  getCategories: () => Promise<Category[]>;
  getAllTasks: () => Promise<GridTask[]>;
  getSchedules: () => Promise<Schedule[]>;
}): Promise<FullDatabaseBackup> {
  const api = getApi();
  let localAppearance: AppearanceSettings | undefined;
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem('dailyplan_v2_appearance_settings');
      if (raw) localAppearance = JSON.parse(raw);
    } catch {
      // ignore invalid localStorage appearance
    }
  }

  if (api?.getFullBackup) {
    const data = await api.getFullBackup();
    return {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      areas: data.areas || [],
      categories: data.categories || [],
      tasks: data.tasks || [],
      schedules: data.schedules || [],
      appearanceSettings: data.appearanceSettings ?? localAppearance,
    };
  }

  const local = typeof localStorage === 'undefined' ? null : localStorage.getItem(WEB_PLAN_KEY);
  if (local) {
    return { ...readPlan(JSON.parse(local), undefined, false), version: '2.0', exportedAt: new Date().toISOString(),
      appearanceSettings: localAppearance };
  }

  const [areas, categories, tasks, schedules] = await Promise.all([
    fallbacks.getAreas(),
    fallbacks.getCategories(),
    fallbacks.getAllTasks(),
    fallbacks.getSchedules(),
  ]);

  return {
    version: '2.0',
    exportedAt: new Date().toISOString(),
    areas,
    categories,
    tasks,
    schedules,
    appearanceSettings: localAppearance,
  };
}

export async function importFullBackup(value: unknown): Promise<boolean> {
  const api = getApi();
  if (api?.importFullBackup) return api.importFullBackup();
  const backup = readPlan(value);
  if (typeof localStorage === 'undefined') return false;
  const entries: [string, unknown][] = [
    [STORAGE_KEYS.AREAS, backup.areas], [STORAGE_KEYS.CATEGORIES, backup.categories],
    [STORAGE_KEYS.TASKS, backup.tasks], [STORAGE_KEYS.SCHEDULES, backup.schedules],
  ];
  if (localStorage.getItem(WEB_PLAN_KEY)) entries.push([WEB_PLAN_KEY, backup]);
  if (backup.appearanceSettings) entries.push(['dailyplan_v2_appearance_settings', backup.appearanceSettings]);
  const before = entries.map(([key]) => [key, localStorage.getItem(key)] as const);
  try {
    for (const [key, data] of entries) localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    for (const [key, data] of before.reverse()) {
      if (data === null) localStorage.removeItem(key);
      else localStorage.setItem(key, data);
    }
    throw error;
  }
  return true;
}
