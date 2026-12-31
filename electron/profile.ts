import { BrowserWindow, dialog, shell } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { AppDatabase, PLAN_FILENAME, recoverProfile } from './db';
import { previewPlan, type PlanData } from '../src/services/planSchema';

function summary(plan: PlanData) {
  return [plan.areas.length + ' lĩnh vực', plan.categories.length + ' mục tiêu',
    plan.tasks.length + ' việc', plan.schedules.length + ' lịch'].join(' · ');
}

function preview(value: unknown, current?: PlanData) {
  const { plan, normalized } = previewPlan(value, current);
  const detail = [
    current ? 'Hiện tại · ' + summary(current) : 'Hồ sơ hiện tại không đọc được.',
    'Sau phục hồi · ' + summary(plan),
    normalized && normalized + ' việc dùng ký hiệu --:-- sẽ chuyển sang giờ trống.',
    plan.tasks.length && 'Năm ISO của các việc · ' + [...new Set(plan.tasks.map(t => t.year))].sort().join(', '),
    current && value && typeof value === 'object' && !('schedules' in value) ? 'Giữ lịch hiện tại vì bản sao thiếu lịch.' : '',
    current && value && typeof value === 'object' && !('appearanceSettings' in value)
      ? 'Giữ giao diện hiện tại.' : plan.appearanceSettings ? 'Áp dụng giao diện trong bản sao.' : '',
    'Bản gốc được giữ trong thư mục recovery. Lịch sử hoàn tác hiện tại sẽ được xóa.',
  ].filter(Boolean).join('\n');
  return { plan, detail, normalized };
}

export function confirmImport(win: BrowserWindow, db: AppDatabase, value: unknown) {
  const current = db.getFullBackup();
  const { plan, detail } = preview(value, current);
  const choice = dialog.showMessageBoxSync(win, {
    type: 'warning', message: 'Thay toàn bộ kế hoạch bằng bản sao này?', detail,
    buttons: ['Hủy', 'Thay kế hoạch'], defaultId: 0, cancelId: 0,
  });
  if (choice !== 1) return false;
  const original = db.importFullBackup(plan, current);
  dialog.showMessageBoxSync(win, {
    type: 'info', message: 'Đã phục hồi kế hoạch. Ứng dụng sẽ tải lại.',
    detail: 'Bản trước nhập được lưu tại ' + original, buttons: ['Đóng'],
  });
  return true;
}

// No renderer, daemon, backup or write handler exists until the profile is valid.
export function openProfile(folder: string): AppDatabase | null {
  for (;;) {
    try {
      return new AppDatabase(folder);
    } catch (error) {
      const original = path.join(folder, PLAN_FILENAME);
      let upgrade: ReturnType<typeof preview> | undefined;
      try {
        const candidate = preview(JSON.parse(fs.readFileSync(original, 'utf8')));
        if (candidate.normalized) upgrade = candidate;
      } catch { /* Keep the original diagnostic when a safe conversion is unavailable. */ }
      if (upgrade) {
        const accept = dialog.showMessageBoxSync({
          type: 'warning', message: 'Chuyển giờ trống của hồ sơ cũ sang định dạng hiện tại?',
          detail: upgrade.detail, buttons: ['Hủy', 'Sao lưu và chuyển đổi'], defaultId: 0, cancelId: 0,
        });
        if (accept === 1) {
          try {
            recoverProfile(folder, upgrade.plan);
            continue;
          } catch (failure) {
            dialog.showErrorBox('Chưa thể chuyển đổi', String(failure));
          }
        }
      }
      const choice = dialog.showMessageBoxSync({
        type: 'error', title: 'DailyPlan V2', message: 'Không đọc được kế hoạch. Đã tạm dừng ghi.',
        detail: path.join(folder, PLAN_FILENAME) + '\n' + String(error),
        buttons: ['Thử đọc lại', 'Chọn bản sao', 'Mở thư mục', 'Thoát'], defaultId: 0, cancelId: 3,
      });
      if (choice === 3) return null;
      if (choice === 2) {
        void shell.openPath(folder);
        continue;
      }
      if (choice !== 1) continue;
      const [file] = dialog.showOpenDialogSync({
        properties: ['openFile'], filters: [{ name: 'Bản sao DailyPlan', extensions: ['json', 'tmp'] }],
      }) ?? [];
      if (!file) continue;
      try {
        const { plan, detail } = preview(JSON.parse(fs.readFileSync(file, 'utf8')));
        const confirm = dialog.showMessageBoxSync({
          type: 'warning', message: 'Phục hồi từ bản sao đã chọn?', detail,
          buttons: ['Hủy', 'Phục hồi'], defaultId: 0, cancelId: 0,
        });
        if (confirm === 1) recoverProfile(folder, plan);
      } catch (failure) {
        dialog.showErrorBox('Chưa thể phục hồi', String(failure));
      }
    }
  }
}
