import { applyChange, makeChange, rebaseIntent, replay, changeOverride, type Entry } from '../../services/planChanges';
import { backupPayload, DailyBackups } from '../../../electron/backups';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock } from 'node:test';
import { AppDatabase, PLAN_FILENAME, recoverProfile } from '../../../electron/db';
import { previewPlan, readPlan, validateBackupSchema } from '../../services/planSchema';
import { DEFAULT_AREAS, DEFAULT_CATEGORIES, DEFAULT_SCHEDULES } from '../../utils/defaults';
import type { GridTask } from '../../types/domain';
import { test } from '../testHarness';

const task: GridTask = {
  id: 'one', title: 'Công việc', dayType: 'thu', weekNumber: 53, year: 2026, rowIndex: 24,
  dateStr: '2026-12-31', categoryId: 'cat-dev', isCompleted: false, startTime: '08:00',
  endTime: '09:00', orderIndex: 1, customLeadMinutes: 0, createdAt: '2026-12-31T00:00:00Z',
};
const plan = { areas: DEFAULT_AREAS, categories: DEFAULT_CATEGORIES, tasks: [task], schedules: DEFAULT_SCHEDULES };

function fixture(run: (folder: string, file: string) => void) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'dailyplan-test-'));
  try {
    run(folder, path.join(folder, PLAN_FILENAME));
  } finally {
    mock.restoreAll();
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

export async function runDatabaseSuite() {
  await test('B1 task, points and manual progress persist in one rename, or all stay unchanged', () => fixture((dir, file) => {
    const cat = { ...DEFAULT_CATEGORIES.find(c => c.id === task.categoryId)!, goalType: 'numeric' as const,
      currentValue: 4, targetValue: 5, isChecked: false };
    fs.writeFileSync(file, JSON.stringify({ ...plan, categories: [cat] }));
    const db = new AppDatabase(dir);
    const first = db.getFullBackup();
    const change = makeChange(first, { title: 'Xong', actionType: 'toggle_complete',
      put: { tasks: [{ ...task, isCompleted: true }] } });
    const denied = mock.method(fs, 'renameSync', () => { throw new Error('denied'); });
    assert.throws(() => db.commitChange(change), /denied/);
    denied.mock.restore();
    assert.deepEqual(db.getFullBackup(), first);
    assert.deepEqual(new AppDatabase(dir).getFullBackup(), first);
    const rename = mock.method(fs, 'renameSync');
    db.commitChange(change);
    assert.equal(rename.mock.callCount(), 1);
    assert.equal(db.getCategories()[0].currentValue, 5);
    assert.ok(db.getCategories()[0].isChecked);
    assert.ok(new AppDatabase(dir).getAllTasks()[0].isCompleted);
    assert.throws(() => db.commitChange(change), /Dữ liệu đã đổi/);
    const undo = replay(db.getFullBackup(), [{ change } as Entry], true);
    db.commitChange(undo);
    assert.deepEqual(new AppDatabase(dir).getFullBackup(), first);
  }));

  await test('B3 clear, redo delete and reverse ordered multi-step undo preserve linked rows', () => {
    const rename = makeChange(plan, { title: 'Sửa', actionType: 'update', put: { tasks: [{ ...task, title: 'Mới' }] } });
    const edited = applyChange(plan, rename);
    const remove = makeChange(edited, { title: 'Xóa', actionType: 'clear', remove: { tasks: [task.id] } });
    const cleared = applyChange(edited, remove);
    const entries = [remove, rename].map(change => ({ change } as Entry));
    assert.deepEqual(applyChange(cleared, replay(cleared, entries, true)), plan);
    assert.deepEqual(applyChange(plan, replay(plan, [...entries].reverse(), false)), cleared);
    assert.throws(() => replay(plan, entries, false));
    const unlinked = makeChange(plan, { title: 'Bỏ nhóm', actionType: 'delete', remove: { categories: [task.categoryId] } });
    assert.equal(applyChange(plan, unlinked).tasks[0].categoryId, '');
    assert.throws(() => applyChange(plan, makeChange(plan, { title: 'Dán', actionType: 'paste',
      put: { tasks: [{ ...task, id: 'two' }] } })));
  });

  await test('C1 an absence in the same ISO week of another year survives editing and undo', () => {
    const schedule = DEFAULT_SCHEDULES[0];
    const subjectId = schedule.subjects[0].id;
    const absent = { subjectId, weekNumber: 2, year: 2026, status: 'absent_personal' as const };
    const one = changeOverride(schedule, subjectId, 2, 2026, absent);
    const two = changeOverride(one, subjectId, 2, 2027, { ...absent, year: 2027 });
    assert.equal(two.subjects[0].absentCount, 2);
    assert.deepEqual(changeOverride(two, subjectId, 2, 2027, null), one);
  });

  await test('Queued checkbox edits preserve a pending title, and never resurrect deleted work', () => {
    const current = { ...plan, tasks: [{ ...task, title: 'Sau khi nhập' }] };
    const intent = { title: 'Đánh dấu', actionType: 'toggle_complete' as const, put: { tasks: [{ ...task, isCompleted: true }] } };
    const merged = rebaseIntent(intent, plan, current);
    assert.equal(merged.put?.tasks?.[0].title, 'Sau khi nhập');
    assert.equal(merged.put?.tasks?.[0].isCompleted, true);
    assert.throws(() => rebaseIntent(intent, plan, { ...plan, tasks: [] }));
  });

  await test('T02 keeps fourteen verified days, ignores unrelated files and skips duplicate wake events', () => fixture((dir, file) => {
    fs.writeFileSync(file, JSON.stringify(plan));
    const db = new AppDatabase(dir);
    const backups = new DailyBackups(db, dir);
    const start = new Date(2026, 5, 1, 8);
    const { directory, lastSuccess, error } = backups.run(start);
    assert.equal(error, undefined);
    assert.equal(lastSuccess, start.toISOString());
    const stranger = path.join(directory, 'dailyplan_auto_2026-05-01.json');
    const unrelated = path.join(directory, 'dailyplan_auto_other.json');
    fs.writeFileSync(stranger, '{}');
    fs.writeFileSync(unrelated, 'keep');
    const link = path.join(directory, 'dailyplan_auto_2026-04-01.json');
    fs.linkSync(stranger, link);
    assert.equal(backups.run(new Date(2026, 5, 1, 15)).lastSuccess, lastSuccess);
    for (let day = 2; day <= 16; day++) assert.ok(!backups.run(new Date(2026, 5, day, 0, 1)).error);
    const files = fs.readdirSync(directory).filter(n => n.startsWith('dailyplan_auto_2026-06')).sort();
    assert.equal(files.length, 14);
    assert.equal(files[0], 'dailyplan_auto_2026-06-03.json');
    assert.equal(files[13], 'dailyplan_auto_2026-06-16.json');
    assert.deepEqual(readPlan(JSON.parse(fs.readFileSync(path.join(directory, files[0]), 'utf8'))), plan);
    assert.equal(fs.readFileSync(stranger, 'utf8'), '{}');
    assert.equal(fs.readFileSync(unrelated, 'utf8'), 'keep');
    assert.ok(fs.existsSync(link));
    const other = path.join(dir, 'selected');
    fs.mkdirSync(other);
    assert.equal(backups.choose(other).directory, path.join(fs.realpathSync.native(other), 'DailyPlan-Auto'));
    assert.ok(new DailyBackups(db, dir).run().custom);
  }));

  await test('Daily and manual backups recover legacy references without changing the live plan', () => fixture((dir, file) => {
    const old = {
      areas: [], schedules: plan.schedules,
      categories: [{ ...DEFAULT_CATEGORIES[1], id: 'custom', name: 'Giữ nguyên' }],
      tasks: [task,
        { ...task, id: 'past', categoryId: 'cat-academic', areaId: 'area-academic', isCompleted: true,
          isFromSchedule: true, scheduleSubjectId: 'removed' },
        { ...task, id: 'live', categoryId: 'cat-schedule', isFromSchedule: true,
          scheduleId: plan.schedules[0].id, scheduleSubjectId: plan.schedules[0].subjects[0].id }],
    };
    const raw = JSON.stringify(old);
    fs.writeFileSync(file, raw);
    assert.throws(() => readPlan(old), /categories\[0\]\.areaId/);
    const db = new AppDatabase(dir);
    const { directory, error } = new DailyBackups(db, dir).run();
    assert.equal(error, undefined);
    const copy = JSON.parse(fs.readFileSync(path.join(directory, fs.readdirSync(directory)[0]), 'utf8'));
    const restored = readPlan(copy);
    assert.deepEqual(restored, readPlan(JSON.parse(JSON.stringify(backupPayload(db)))));
    assert.deepEqual(restored.areas.map(a => a.id).sort(), ['area-academic', 'area-career', 'area-study']);
    assert.deepEqual(restored.categories[0], old.categories[0]);
    assert.deepEqual(restored.tasks[0], task);
    assert.deepEqual(restored.tasks[1], { ...task, id: 'past', categoryId: 'cat-academic', areaId: 'area-academic',
      isCompleted: true, isFromSchedule: false, rowIndex: task.rowIndex + 1 });
    assert.deepEqual(restored.tasks[2], old.tasks[2]);
    assert.deepEqual(db.getFullBackup(), old);
    assert.equal(fs.readFileSync(file, 'utf8'), raw);
    db.importFullBackup(copy);
    assert.deepEqual(new AppDatabase(dir).getFullBackup(), restored);
  }));

  await test('Missing custom areas keep their IDs in verified copies only', () => fixture((dir, file) => {
    const old = { ...plan, categories: plan.categories.map((c, i) => i === 2 ? { ...c, areaId: 'lost' } : c) };
    const raw = JSON.stringify(old);
    fs.writeFileSync(file, raw);
    const db = new AppDatabase(dir);
    const backups = new DailyBackups(db, dir);
    const status = backups.run();
    assert.ok(status.lastSuccess);
    assert.deepEqual(backups.run().recoveredAreas, [old.categories[2].name]);
    assert.equal(fs.readFileSync(file, 'utf8'), raw);
    const copy = backupPayload(db);
    assert.deepEqual(copy.categories, old.categories);
    assert.match(copy.areas.find(a => a.id === 'lost')!.name, /Cần rà soát/);
    const change = makeChange(old, { actionType: 'update', title: 'Liên kết', put: { categories: [plan.categories[2]] } });
    db.commitChange(change);
    const recovery = path.join(dir, 'recovery');
    const fileName = fs.readdirSync(recovery).find(f => f.startsWith('before-relink-'))!;
    assert.equal(fs.readFileSync(path.join(recovery, fileName), 'utf8'), raw);
    assert.equal(db.getCategories()[2].areaId, plan.categories[2].areaId);
    assert.equal(db.getAllTasks()[0].areaId, plan.categories[2].areaId);
    db.importFullBackup(copy);
    assert.deepEqual(new AppDatabase(dir).getFullBackup(), readPlan(copy));
  }));

  await test('Imported column order is complete, unique and stable', () => {
    for (const columnOrder of [[], ['unknown'], ['check','title','cat','time','title']]) {
      const restored = readPlan({ ...plan, appearanceSettings: { columnOrder } });
      assert.deepEqual(restored.appearanceSettings?.columnOrder, ['check','title','cat','time','timeEnd']);
    }
    const columnOrder = ['time','cat','check','title','timeEnd'];
    assert.deepEqual(readPlan({ ...plan, appearanceSettings: { columnOrder } }).appearanceSettings?.columnOrder, columnOrder);
  });

  await test('Import rejects two lessons with identical generated task keys', () => {
    const s = plan.schedules[0];
    const schedules = [['a-b','c'],['a','b-c']].map(([id, sub]) => ({
      ...s, id, subjects: [{ ...s.subjects[0], id: sub, scheduleId: id }],
    }));
    assert.throws(() => readPlan({ ...plan, schedules }), /trùng mã buổi học/);
  });

  await test('An old task can be checked off without introducing or changing missing links', () => {
    const old = { ...task, areaId: 'area-career' };
    const legacy = { ...plan, categories: [], areas: [], tasks: [old] };
    const edited = { ...old, isCompleted: true };
    const change = makeChange(legacy, { title: 'Xong', actionType: 'toggle_complete', put: { tasks: [edited] } });
    assert.deepEqual(applyChange(legacy, change).tasks, [edited]);
    for (const invalid of [{ ...edited, id: 'new' }, { ...edited, categoryId: 'missing' }]) {
      assert.throws(() => makeChange(legacy, { title: 'Sửa', actionType: 'update', put: { tasks: [invalid] } }));
    }
  });

  await test('Backup still rejects unknown category links', () => fixture((dir, file) => {
    fs.writeFileSync(file, JSON.stringify({ ...plan, tasks: [{ ...task, categoryId: 'not-a-default' }] }));
    const db = new AppDatabase(dir);
    assert.throws(() => backupPayload(db), /tasks\[0\]\.categoryId/);
    const { error, directory } = new DailyBackups(db, dir).run();
    assert.match(error ?? '', /categoryId/);
    assert.deepEqual(fs.readdirSync(directory), []);
  }));

  await test('T02 failed daily write preserves the previous success and supports retry', () => fixture((dir, file) => {
    fs.writeFileSync(file, JSON.stringify(plan));
    const backups = new DailyBackups(new AppDatabase(dir), dir);
    const first = backups.run(new Date(2026, 11, 31, 23));
    const fail = mock.method(fs, 'renameSync', () => { throw new Error('EACCES'); });
    const date = new Date(2027, 0, 1, 3);
    const failed = backups.run(date);
    fail.mock.restore();
    assert.match(failed.error ?? '', /EACCES/);
    assert.equal(failed.lastSuccess, first.lastSuccess);
    assert.equal(fs.readdirSync(first.directory).length, 1);
    assert.equal(backups.run(date).lastSuccess, date.toISOString());
    assert.equal(fs.readdirSync(first.directory).length, 2);
  }));

  await test('Only a new profile starts empty. A pending file requires recovery', () => fixture((dir, file) => {
    fs.writeFileSync(file + '.tmp', 'interrupted');
    assert.throws(() => new AppDatabase(dir), /dở dang/);
    assert.ok(!fs.existsSync(file));
    fs.unlinkSync(file + '.tmp');
    assert.deepEqual(new AppDatabase(dir).getAllTasks(), []);
    assert.deepEqual(new AppDatabase(dir).getSchedules(), []);
  }));

  await test('Unreadable or malformed data stays byte-identical and recovery preserves it separately', () => fixture((dir, file) => {
    for (const raw of ['{bad', '{"areas":[]}', JSON.stringify({ ...plan, tasks: [{ id: 'one' }] })]) {
      fs.writeFileSync(file, raw);
      assert.throws(() => new AppDatabase(dir));
      assert.equal(fs.readFileSync(file, 'utf8'), raw);
    }
    const before = fs.readFileSync(file);
    const denied = mock.method(fs, 'readFileSync', () => { throw new Error('EACCES'); });
    assert.throws(() => new AppDatabase(dir), /EACCES/);
    denied.mock.restore();
    recoverProfile(dir, plan);
    const [copy] = fs.readdirSync(path.join(dir, 'recovery'));
    assert.deepEqual(fs.readFileSync(path.join(dir, 'recovery', copy)), before);
    assert.deepEqual(new AppDatabase(dir).getFullBackup(), plan);
  }));

  for (const op of ['openSync', 'writeFileSync', 'fsyncSync', 'closeSync', 'renameSync'] as const) {
    await test('A failed ' + op + ' leaves RAM, original bytes and reloaded tasks unchanged', () => fixture((dir, file) => {
      const db = new AppDatabase(dir);
      db.saveGridTask(task);
      const before = fs.readFileSync(file);
      const close = fs.closeSync;
      const fail = mock.method(fs, op, (...args: unknown[]) => {
        if (op === 'closeSync') close(Number(args[0]));
        throw new Error('test failure');
      });
      assert.throws(() => db.moveGridTask('one', 'fri', 1), /test failure/);
      fail.mock.restore();
      assert.deepEqual(db.getAllTasks(), [task]);
      assert.deepEqual(fs.readFileSync(file), before);
      assert.deepEqual(new AppDatabase(dir).getAllTasks(), [task]);
      assert.deepEqual(fs.readdirSync(dir), [PLAN_FILENAME]);
    }));
  }

  await test('Legacy placeholders convert once, before confirmation the bytes stay intact', () => fixture((dir, file) => {
    const old = { ...plan, tasks: [{ ...task, startTime: '--:--', endTime: '--:--' }] };
    const original = JSON.stringify(old);
    fs.writeFileSync(file, original);
    assert.throws(() => new AppDatabase(dir));
    const preview = previewPlan(old);
    assert.equal(preview.normalized, 1);
    assert.deepEqual(preview.plan.tasks, [{ ...task, startTime: '', endTime: '' }]);
    assert.equal(previewPlan(preview.plan).normalized, 0);
    assert.equal(JSON.stringify(old), original);
    assert.equal(fs.readFileSync(file, 'utf8'), original);
    recoverProfile(dir, preview.plan);
    const recovery = path.join(dir, 'recovery');
    assert.equal(fs.readFileSync(path.join(recovery, fs.readdirSync(recovery)[0]), 'utf8'), original);
    assert.deepEqual(new AppDatabase(dir).getFullBackup(), preview.plan);
    assert.throws(() => previewPlan({ ...old, tasks: [...old.tasks, ...old.tasks] }));
  }));
  await test('Restore rejects bad payloads, including false dates, duplicate IDs and unsupported versions', () => {
    assert.deepEqual(readPlan(readPlan(plan)), plan);
    assert.deepEqual(readPlan({ ...plan, schedules: undefined }, plan), plan);
    assert.deepEqual(readPlan({ ...plan, schedules: [] }, plan).schedules, []);
    for (const invalid of [
      { version: '3.0' }, { tasks: [task, task] }, { tasks: [task, { ...task, id: 'duplicate-slot' }] }, { tasks: [{ id: 'one' }] }, { categories: [] },
      { tasks: [{ ...task, title: ' ' }] }, { tasks: [{ ...task, weekNumber: 54 }] },
      { tasks: [{ ...task, dateStr: '2026-02-31' }] }, { tasks: [{ ...task, startTime: '27:00' }] },
      { tasks: [{ ...task, rowIndex: -1 }] }, { tasks: [{ ...task, customLeadMinutes: 181 }] },
      { schedules: [{ ...DEFAULT_SCHEDULES[0], subjects: [{}] }] }, { appearanceSettings: [] },
      { appearanceSettings: { weekDisplayMode: ['iso'] } },
      { schedules: [{ ...DEFAULT_SCHEDULES[0], weekScheduleOverrides: { 53: [
        { subjectId: DEFAULT_SCHEDULES[0].subjects[0].id, weekNumber: 53, year: 2027, status: 'absent_personal' },
      ] } }] },
    ]) assert.equal(validateBackupSchema({ ...plan, ...invalid }), false);
  });

  await test('Import requires verified backup, checks stale previews and supports rollback after restart', () => fixture((dir, file) => {
    const db = new AppDatabase(dir);
    const first = db.getFullBackup();
    db.saveGridTask({ ...task, title: 'Cũ' });
    const original = fs.readFileSync(file);
    assert.throws(() => db.importFullBackup(plan, first), /đã đổi/);
    const fail = mock.method(fs, 'fsyncSync', () => { throw new Error('full'); });
    assert.throws(() => db.importFullBackup(plan), /full/);
    fail.mock.restore();
    assert.deepEqual(fs.readFileSync(file), original);
    const backup = db.importFullBackup(plan);
    assert.deepEqual(fs.readFileSync(backup), original);
    const reopened = new AppDatabase(dir);
    assert.deepEqual(reopened.getFullBackup(), plan);
    reopened.importFullBackup(JSON.parse(fs.readFileSync(backup, 'utf8')));
    assert.equal(new AppDatabase(dir).getAllTasks()[0].title, 'Cũ');
  }));

  await test('A read error after import locks the profile instead of allowing a stale write', () => fixture((dir, file) => {
    const db = new AppDatabase(dir);
    const read = fs.readFileSync;
    let reads = 0;
    const fail = mock.method(fs, 'readFileSync', (...args: Parameters<typeof read>) => {
      if (args[0] === file && ++reads === 2) throw new Error('test read failure');
      return read(...args);
    });
    assert.throws(() => db.importFullBackup(plan), /Đã thay tệp/);
    fail.mock.restore();
    assert.throws(() => db.saveGridTask({ ...task, title: 'Stale' }), /Tạm dừng ghi/);
    assert.deepEqual(new AppDatabase(dir).getAllTasks(), [task]);
  }));

  await test('100 changes take one synced replacement, and no partial updates survive a bad item', () => fixture(dir => {
    const db = new AppDatabase(dir);
    const rename = mock.method(fs, 'renameSync');
    const sync = mock.method(fs, 'fsyncSync');
    const tasks = Array.from({ length: 100 }, (_, i) => ({ ...task, id: 't' + i, rowIndex: i }));
    db.saveBatchTasks(tasks);
    assert.throws(() => db.saveBatchTasks([{ ...tasks[0], title: 'Changed' }, { ...tasks[1], title: '' }]));
    assert.equal(sync.mock.callCount(), 1);
    assert.equal(rename.mock.callCount(), 1);
    assert.deepEqual(db.getAllTasks(), tasks);
    assert.deepEqual(new AppDatabase(dir).getAllTasks(), tasks);
  }));
}
