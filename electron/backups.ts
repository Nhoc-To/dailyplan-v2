import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic, type AppDatabase } from './db';
import { readPlan } from '../src/services/planSchema';
import { DEFAULT_AREAS, DEFAULT_CATEGORIES } from '../src/utils/defaults';
import type { GridTask } from '../src/types/domain';
import type { BackupStatus } from '../src/types/files';

const filename = /^dailyplan_auto_(\d{4}-\d\d-\d\d)\.json$/;
const marker = 'DailyPlan-Auto-v1';

function localDay(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

function verify(file: string, day: string, expected?: string) {
  const stat = fs.lstatSync(file);
  if (!stat.isFile() || stat.isSymbolicLink() || stat.nlink !== 1) throw new Error('Tệp không phải bản sao độc lập.');
  const raw = fs.readFileSync(file, 'utf8');
  const data = JSON.parse(raw);
  if ((expected && raw !== expected) || data.snapshot !== marker || data.localDate !== day ||
    !Number.isFinite(Date.parse(day)) || new Date(day).toISOString().slice(0, 10) !== day ||
    data.version !== '2.0' || !data.exportedAt) throw new Error('Không xác minh được bản sao ' + file);
  readPlan(data);
  return { lastSuccess: data.exportedAt as string,
    ...(Array.isArray(data.recoveredAreas) && data.recoveredAreas.every((v: unknown) => typeof v === 'string')
      ? { recoveredAreas: data.recoveredAreas as string[] } : {}) };
}

export function backupPayload(db: AppDatabase, now = new Date()) {
  if (db.isReadOnly()) throw new Error('Tạm dừng sao lưu khi chưa xác minh được hồ sơ.');
  const plan = db.getFullBackup();
  // Older profiles allowed deleting built-in groups while rows still referenced them.
  // Complete only the exported copy, and never replace a customized group.
  const categories = [...plan.categories];
  const areas = [...plan.areas];
  const usedCategories = new Set(plan.tasks.map(t => t.categoryId));
  const usedAreas = new Set(plan.tasks.map(t => t.areaId));
  for (const c of DEFAULT_CATEGORIES) {
    if (usedCategories.has(c.id) && !categories.some(row => row.id === c.id)) categories.push(c);
  }
  for (const c of categories) usedAreas.add(c.areaId);
  for (const a of DEFAULT_AREAS) {
    if (usedAreas.has(a.id) && !areas.some(row => row.id === a.id)) areas.push(a);
  }

  // Preserve missing custom IDs in the copy so restored groups can be renamed.
  const knownAreas = new Set(areas.map(a => a.id));
  const recoveredAreas: string[] = [];
  for (const id of usedAreas) {
    if (!id || knownAreas.has(id)) continue;
    const groups = categories.filter(c => c.areaId === id).map(c => c.name).join(', ');
    recoveredAreas.push(groups || id);
    areas.push({ id, name: 'Cần rà soát · ' + (groups || id), color: '#64748b', icon: 'Folder', orderIndex: areas.length });
  }

  // Keep historical classes whose subject was deleted as independent tasks on restore.
  const slot = (t: GridTask) => [t.year, t.weekNumber, t.dayType, t.rowIndex].join('/');
  const occupied = new Set(plan.tasks.filter(t => !t.isFromSchedule).map(slot));
  const tasks = plan.tasks.map(t => {
    if (!t.isFromSchedule || !t.scheduleSubjectId || plan.schedules.some(s =>
      (!t.scheduleId || s.id === t.scheduleId) && s.subjects.some(sub => sub.id === t.scheduleSubjectId))) return t;
    const copy = { ...t, isFromSchedule: false, scheduleId: undefined, scheduleSubjectId: undefined };
    while (occupied.has(slot(copy))) copy.rowIndex++;
    occupied.add(slot(copy));
    return copy;
  });
  const data = { ...plan, areas, categories, tasks, ...(recoveredAreas.length ? { recoveredAreas } : {}), version: '2.0', exportedAt: now.toISOString() };
  readPlan(data);
  return data;
}

// Synchronous main-process writes serialize startup, resume, and retry. The directory
// preference lives outside imported JSON and can only be set by a native picker.
export class DailyBackups {
  private timer?: NodeJS.Timeout;
  private location: string;
  private root: string;
  status: BackupStatus;

  constructor(private db: AppDatabase, profile: string) {
    this.location = path.join(profile, 'backup-folder.json');
    this.root = path.join(profile, 'backups');
    this.status = { directory: this.root, custom: false };
  }

  get destination() { return this.status.custom ? path.dirname(this.status.directory) : undefined; }

  choose(root: string | null) {
    const selected = root ? fs.realpathSync.native(root) : null;
    if (selected && !fs.statSync(selected).isDirectory()) throw new Error('Hãy chọn thư mục.');
    writeAtomic(this.location, JSON.stringify(selected));
    return this.run();
  }

  run(now = new Date()): BackupStatus {
    try {
      let selected: string | null = null;
      try {
        selected = JSON.parse(fs.readFileSync(this.location, 'utf8'));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
        // Capture a pre-upgrade preference once, before any imports can take place.
        const previous = this.db.getAppearanceSettings()?.backupDirectoryPath;
        selected = previous && path.isAbsolute(previous) ? previous : null;
        writeAtomic(this.location, JSON.stringify(selected));
      }
      const root = selected ?? this.root;
      if (typeof root !== 'string' || !path.isAbsolute(root)) throw new Error('Đường dẫn sao lưu không hợp lệ.');
      const directory = path.join(root, 'DailyPlan-Auto');
      if (this.status.directory !== directory) this.status = { directory, custom: Boolean(selected) };
      if (!selected) fs.mkdirSync(root, { recursive: true });
      if (fs.lstatSync(root).isSymbolicLink() || !fs.statSync(root).isDirectory()) throw new Error('Thư mục sao lưu không hợp lệ.');
      if (!fs.existsSync(directory)) fs.mkdirSync(directory);
      if (fs.lstatSync(directory).isSymbolicLink() || fs.realpathSync.native(directory) !== path.join(fs.realpathSync.native(root), 'DailyPlan-Auto')) {
        throw new Error('Thư mục tự động phải là thư mục con thực.');
      }
      if (this.db.isReadOnly()) throw new Error('Tạm dừng sao lưu khi chưa xác minh được hồ sơ.');
      const day = localDay(now);
      const file = path.join(directory, 'dailyplan_auto_' + day + '.json');
      let expected: string | undefined;
      if (!fs.lstatSync(file, { throwIfNoEntry: false })) {
        expected = JSON.stringify({ ...backupPayload(this.db, now), snapshot: marker, localDate: day });
        writeAtomic(file, expected);
      }
      const verified = verify(file, day, expected);
      this.status = { directory, custom: Boolean(selected), ...verified };

      const owned = fs.readdirSync(directory).sort().filter(name => {
        const date = filename.exec(name)?.[1];
        if (!date || date > day) return false;
        try { verify(path.join(directory, name), date); return true; }
        catch { return false; }
      });
      for (const old of owned.slice(0, -14)) fs.unlinkSync(path.join(directory, old));
    } catch (error) {
      this.status = { ...this.status, error: error instanceof Error ? error.message : String(error) };
    }
    return this.status;
  }

  start() {
    this.stop();
    this.run();
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    this.timer = setTimeout(() => this.start(), Math.max(1000, midnight.getTime() - now.getTime()));
  }

  stop() { clearTimeout(this.timer); }
}
