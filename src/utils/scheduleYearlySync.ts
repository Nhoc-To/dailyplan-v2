import { Area, Category, GridTask, Schedule } from '../types/domain';
import { parsePeriodCount } from './scheduleUtils';

export interface SemesterYearlySyncResult {
  areaToSave?: Area;
  categoriesToSave: Category[];
}

export interface SemesterWorkloadStats {
  activeSubjectCount: number;
  weeklyPeriods: number;
  completedClassTasks: number;
  totalClassTasks: number;
  completionRate: number;
}

/**
 * Maps an active Schedule semester & its subjects into Yearly Plan Area & Categories without creating duplicates.
 */
export function buildSemesterYearlyEntities(
  schedule: Schedule,
  existingAreas: Area[],
  existingCategories: Category[]
): SemesterYearlySyncResult {
  const semName = (schedule.semester || schedule.name || '').trim();
  if (!semName) return { categoriesToSave: [] };

  const targetAreaId = `area-sem-${schedule.id}`;
  const matchedArea = existingAreas.find(
    a => a.id === targetAreaId
  );

  let areaToSave: Area | undefined;
  let effectiveAreaId: string;

  if (!matchedArea) {
    effectiveAreaId = targetAreaId;
    areaToSave = {
      id: effectiveAreaId,
      name: semName,
      color: '#38bdf8',
      icon: 'BookOpen',
      orderIndex: existingAreas.length,
      createdAt: new Date().toISOString(),
    };
  } else {
    effectiveAreaId = matchedArea.id;
  }

  const categoriesToSave: Category[] = [];
  for (const sub of schedule.subjects || []) {
    const subName = sub.name?.trim();
    if (!subName) continue;
    const legacy = 'cat-sub-' + sub.id;
    const linked = existingCategories.find(c =>
      (c.scheduleId === schedule.id && c.scheduleSubjectId === sub.id) ||
      (!c.scheduleId && c.areaId === effectiveAreaId && c.id === legacy));
    if (linked) {
      if (!linked.scheduleId) categoriesToSave.push({ ...linked, scheduleId: schedule.id, scheduleSubjectId: sub.id });
      continue;
    }
    categoriesToSave.push({
      id: 'cat-sub:' + encodeURIComponent(schedule.id) + ':' + encodeURIComponent(sub.id),
      scheduleId: schedule.id,
      scheduleSubjectId: sub.id,
      areaId: effectiveAreaId,
      name: subName,
      color: sub.classType === 'practice' ? '#22c55e' : sub.classType === 'online' ? '#06b6d4' : '#38bdf8',
      icon: 'BookOpen',
      selfAssessment: sub.code ? `Mã HP: ${sub.code}` : 'Môn học TKB',
      isChecked: false,
      createdAt: new Date().toISOString(),
    });
  }

  return { areaToSave, categoriesToSave };
}

// Map only the derived view. Saved class rows can keep their original generic group.
export function linkSubjectGoals(tasks: GridTask[], categories: Category[]) {
  const bySubject = new Map(categories.filter(c => c.scheduleId && c.scheduleSubjectId)
    .map(c => [JSON.stringify([c.scheduleId, c.scheduleSubjectId]), c]));
  const legacy = new Map(categories.filter(c => !c.scheduleId && c.id.startsWith('cat-sub-')).map(c => [c.id, c]));
  return tasks.map(t => {
    if (!t.isFromSchedule || !t.scheduleId || !t.scheduleSubjectId) return t;
    const old = legacy.get('cat-sub-' + t.scheduleSubjectId);
    const goal = bySubject.get(JSON.stringify([t.scheduleId, t.scheduleSubjectId])) ??
      (old?.areaId === 'area-sem-' + t.scheduleId ? old : undefined);
    return goal ? { ...t, areaId: goal.areaId, categoryId: goal.id } : t;
  });
}

/**
 * Computes weekly academic workload metrics from active schedules and schedule-synced GridTasks.
 */
export function computeSemesterWorkloadStats(
  schedules: Schedule[],
  tasks: GridTask[]
): SemesterWorkloadStats {
  const activeSchedules = schedules.filter(s => s.isActive);
  let activeSubjectCount = 0;
  let weeklyPeriods = 0;

  for (const sch of activeSchedules) {
    for (const sub of sch.subjects || []) {
      if (sub.classType === 'suspended') continue;
      activeSubjectCount += 1;
      weeklyPeriods += parsePeriodCount(sub.periods) || 3;
    }
  }

  const classTasks = tasks.filter(t => t.isFromSchedule && t.title && t.title.trim().length > 0 && (!t.isSuspendedInstance || t.absence === 'personal'));
  const completedClassTasks = classTasks.filter(t => !t.isSuspendedInstance && t.isCompleted).length;
  const totalClassTasks = classTasks.length;
  const completionRate = totalClassTasks > 0 ? Math.round((completedClassTasks / totalClassTasks) * 100) : 0;

  return {
    activeSubjectCount,
    weeklyPeriods,
    completedClassTasks,
    totalClassTasks,
    completionRate,
  };
}
