import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { getISOWeek, formatDateToISO } from '../../utils/dateUtils.js';
import { reminderTasks } from '../../services/scheduleSync';
import { DEFAULT_SCHEDULES } from '../../utils/defaults';
import { GridTask } from '../../types/domain.js';
import {
  evaluateUpcomingAlerts,
  canRepeatAlert,
  taskDateFilter,
  computePostponedTaskPatch,
  clampLeadMinutes,
  normalizeNotificationSettings,
  isDndActive,
  isWithinQuietHours,
  applyNotificationPreset,
  sanitizeCustomSoundFile,
  DEFAULT_NOTIFICATION_CARD_APPEARANCE,
} from '../../utils/notificationScheduler.js';
import { clampSoundVolume, resolveFallbackSoundMode } from '../../utils/notificationSound.js';
import { resolveNotificationDeliveryMode } from '../../utils/notificationRouting.js';
import { test, readDirSources, readCssBundle } from '../testHarness.js';


export async function runNotificationsSuite(): Promise<void> {
  await test('Snooze checks the current date, task, times, channel, quiet hours and mute again', () => {
    const now = new Date(2026, 11, 29, 8, 55);
    const task: GridTask = {
      id: 'snooze', dayType: 'tue', weekNumber: 53, year: 2026, rowIndex: 2, title: 'Nhắc lại',
      isCompleted: false, categoryId: 'cat-dev', startTime: '09:00', endTime: '09:30', orderIndex: 2, createdAt: '',
    };
    const cfg = normalizeNotificationSettings({ enabled: true, leadMinutes: 15, snoozeEnabled: true });
    const [alert] = evaluateUpcomingAlerts([task], now, new Set(), cfg).upcoming;
    const later = new Date(2026, 11, 29, 9);
    assert.ok(canRepeatAlert(alert, [task], later, cfg));
    assert.ok(!canRepeatAlert(alert, [], later, cfg));
    for (const change of [{ isCompleted: true }, { customLeadMinutes: 0 }, { isSuspendedInstance: true },
        { startTime: '10:00' }, { endTime: '10:00' }, { weekNumber: 52 }, { year: 2025 }]) {
      assert.ok(!canRepeatAlert(alert, [{ ...task, ...change }], later, cfg));
    }
    for (const change of [{ enabled: false }, { snoozeEnabled: false }, { dndEnabled: true },
        { quietHoursEnabled: true, quietHoursStart: '08:00', quietHoursEnd: '10:00' }]) {
      assert.ok(!canRepeatAlert(alert, [task], later, { ...cfg, ...change }));
    }
    assert.ok(!canRepeatAlert(alert, [task], new Date(2026, 11, 30), cfg));
  });

  await test('Sunday reminders use Monday’s ISO year, survive midnight once and reject stale snoozes', () => {
    const now = new Date(2027, 0, 3, 23, 55);
    const monday = new Date(2027, 0, 4, 0, 0);
    const s = DEFAULT_SCHEDULES[0];
    const lesson = { ...s.subjects[0], classType: 'online' as const, onlineUrl: 'https://example.org/old',
      startTime: '00:10', endTime: '01:10' };
    const tasks = reminderTasks([{ ...s, subjects: [lesson] }], [], now);
    const cfg = normalizeNotificationSettings({ enabled: true, scheduleLeadMinutes: 30, quietHoursEnabled: false });
    const [alert] = evaluateUpcomingAlerts(tasks, now, new Set(), cfg).upcoming;
    assert.ok(alert.id.startsWith('2027-01-04:start:'));
    assert.equal(evaluateUpcomingAlerts(tasks, monday, new Set([alert.id]), cfg).upcoming.length, 0);
    assert.ok(canRepeatAlert(alert, tasks, now, cfg));
    assert.ok(canRepeatAlert(alert, tasks, monday, cfg));
    for (const patch of [{ title: 'Changed' }, { subjectOnlineUrl: 'https://example.org/new' },
        { subjectOnlineUrl: undefined, subjectRoom: 'A' }, { isSuspendedInstance: true }]) {
      assert.ok(!canRepeatAlert(alert, [{ ...tasks[0], ...patch }], monday, cfg));
    }
    assert.equal(evaluateUpcomingAlerts(tasks, now, new Set(), { ...cfg,
      quietHoursEnabled: true, quietHoursStart: '23:00', quietHoursEnd: '07:00' }).upcoming.length, 0);
  });
  await test('Date filter never carries last week or year into late-task actions', () => {
    const sunday = new Date(2027, 0, 3);
    const task: GridTask = { id: 'late', dayType: 'sun', weekNumber: 53, year: 2026, rowIndex: 0,
      title: 'Muộn', categoryId: 'cat-dev', isCompleted: false, startTime: '23:00', endTime: '', orderIndex: 0, createdAt: '' };
    const matches = taskDateFilter(sunday);
    assert.ok(matches(task));
    assert.ok(!matches({ ...task, year: 2025, dateStr: '2027-01-03' }));
    assert.ok(!matches({ ...task, weekNumber: 52 }));
    assert.ok(!matches({ ...task, dayType: 'urgent' }));
    assert.ok(matches({ ...task, dayType: 'urgent', dateStr: '2027-01-03' }));
    assert.ok(taskDateFilter(new Date(2027, 0, 4))(computePostponedTaskPatch(task, sunday)));
  });
  console.log('\n[29] Dual Notifications, Custom Sound, Split Snooze & Card Appearance (Stage 2):');
  await test('normalizeNotificationSettings migrates legacy displayChannel and silentOs cleanly', () => {
    const legacyOs = normalizeNotificationSettings({ displayChannel: 'os_only', silentOs: true });
    assert.strictEqual(legacyOs.channelOs, true);
    assert.strictEqual(legacyOs.channelInApp, false);
    assert.strictEqual(legacyOs.soundMode, 'silent');

    const legacyInApp = normalizeNotificationSettings({ displayChannel: 'in_app_only' });
    assert.strictEqual(legacyInApp.channelOs, false);
    assert.strictEqual(legacyInApp.channelInApp, true);
  });
  await test('normalizeNotificationSettings clamps cardAppearance, lead times, volume and snooze defaults safely', () => {
    const norm = normalizeNotificationSettings({
      soundVolume: 150,
      scheduleLeadMinutes: 999,
      curfewPreLeadMinutes: -5,
      snoozeDefaultMinutes: 7,
      autoDismissSeconds: 12,
      cardAppearance: {
        widthPx: 900,
        fontSizePx: 8,
        borderRadiusPx: 50,
        opacityPercent: 10,
        backdropBlurPx: 99,
        maxVisibleCards: 9 as any,
        edgeOffsetPx: 2,
      },
    });
    assert.strictEqual(norm.soundVolume, 100);
    assert.strictEqual(norm.scheduleLeadMinutes, 180);
    assert.strictEqual(norm.curfewPreLeadMinutes, 30);
    assert.strictEqual(norm.snoozeDefaultMinutes, 5);
    assert.strictEqual(norm.autoDismissSeconds, 10);
    assert.strictEqual(norm.cardAppearance.widthPx, 460);
    assert.strictEqual(norm.cardAppearance.fontSizePx, 11);
    assert.strictEqual(norm.cardAppearance.borderRadiusPx, 24);
    assert.strictEqual(norm.cardAppearance.opacityPercent, 75);
    assert.strictEqual(norm.cardAppearance.backdropBlurPx, 20);
    assert.strictEqual(norm.cardAppearance.maxVisibleCards, 4);
    assert.strictEqual(norm.cardAppearance.edgeOffsetPx, 8);
  });
  await test('normalizeNotificationSettings preserves snoozeEnabled and default appearance constants', () => {
    assert.strictEqual(normalizeNotificationSettings({ snoozeEnabled: false }).snoozeEnabled, false);
    assert.strictEqual(normalizeNotificationSettings({}).snoozeEnabled, true);
    assert.strictEqual(DEFAULT_NOTIFICATION_CARD_APPEARANCE.widthPx, 376);
  });
  await test('isDndActive checks manual toggle and dndUntilMs expiration accurately', () => {
    const nowMs = Date.now();
    assert.strictEqual(isDndActive({ dndEnabled: true }, nowMs), true);
    assert.strictEqual(isDndActive({ dndUntilMs: nowMs + 60000 }, nowMs), true);
    assert.strictEqual(isDndActive({ dndUntilMs: nowMs - 1000 }, nowMs), false);
    assert.strictEqual(isDndActive({}, nowMs), false);
  });
  await test('isWithinQuietHours handles overnight windows (23:00-07:00) and same-day windows', () => {
    assert.strictEqual(isWithinQuietHours(new Date(2026, 11, 29, 23, 30), '23:00', '07:00'), true);
    assert.strictEqual(isWithinQuietHours(new Date(2026, 11, 29, 6, 45), '23:00', '07:00'), true);
    assert.strictEqual(isWithinQuietHours(new Date(2026, 11, 29, 12, 0), '23:00', '07:00'), false);
    assert.strictEqual(isWithinQuietHours(new Date(2026, 11, 29, 13, 30), '12:00', '14:00'), true);
    assert.strictEqual(isWithinQuietHours(new Date(2026, 11, 29, 15, 0), '12:00', '14:00'), false);
  });
  await test('applyNotificationPreset configures balanced, focus and strict presets accurately', () => {
    const balanced = applyNotificationPreset('balanced');
    assert.strictEqual(balanced.presetMode, 'balanced');
    assert.strictEqual(balanced.channelDesktopOverlay, true);

    const focus = applyNotificationPreset('focus');
    assert.strictEqual(focus.soundMode, 'silent');
    assert.strictEqual(focus.displayStyle, 'compact');
    assert.strictEqual(focus.channelDesktopOverlay, false);

    const strict = applyNotificationPreset('strict');
    assert.strictEqual(strict.atStartEnabled, true);
    assert.strictEqual(strict.autoDismissSeconds, 0);
    assert.strictEqual(strict.soundMode, 'clear_bell');
  });
  await test('evaluateUpcomingAlerts respects DND, quiet hours and source filters (schedule vs personal)', () => {
    const now = new Date(2026, 11, 29, 8, 45, 0);
    const todayISO = formatDateToISO(now);
    const { weekNumber, year } = getISOWeek(now);
    const tkb: GridTask = {
      id: 'f-tkb', dayType: 'tue', dateStr: todayISO, weekNumber, year, rowIndex: 0,
      title: 'Toán cao cấp', categoryId: 'cat-schedule', startTime: '09:00', endTime: '10:30',
      isCompleted: false, orderIndex: 0, createdAt: '', isFromSchedule: true,
    };
    const pers: GridTask = {
      id: 'f-pers', dayType: 'tue', dateStr: todayISO, weekNumber, year, rowIndex: 1,
      title: 'Đọc sách', categoryId: 'c1', startTime: '09:00', endTime: '10:00',
      isCompleted: false, orderIndex: 1, createdAt: '',
    };

    assert.strictEqual(evaluateUpcomingAlerts([tkb, pers], now, new Set(), { dndEnabled: true }).upcoming.length, 0);
    assert.strictEqual(
      evaluateUpcomingAlerts([tkb, pers], now, new Set(), { quietHoursEnabled: true, quietHoursStart: '08:00', quietHoursEnd: '10:00' }).upcoming.length,
      0
    );
    const onlyTkb = evaluateUpcomingAlerts([tkb, pers], now, new Set(), { notifyPersonalTasksEnabled: false });
    assert.deepStrictEqual(onlyTkb.upcoming.map(u => u.taskId), ['f-tkb']);

    const onlyPers = evaluateUpcomingAlerts([tkb, pers], now, new Set(), { notifyScheduleEnabled: false });
    assert.deepStrictEqual(onlyPers.upcoming.map(u => u.taskId), ['f-pers']);
  });
  await test('evaluateUpcomingAlerts supports scheduleLeadMinutes, task.customLeadMinutes and independent curfewPreLeadMinutes', () => {
    const now = new Date(2026, 11, 29, 9, 25, 0);
    const todayISO = formatDateToISO(now);
    const { weekNumber, year } = getISOWeek(now);
    const tkb: GridTask = {
      id: 'lead-tkb', dayType: 'tue', dateStr: todayISO, weekNumber, year, rowIndex: 0,
      title: 'Lý thuyết mạch', categoryId: 'cat-schedule', startTime: '10:00', endTime: '11:30',
      isCompleted: false, orderIndex: 0, createdAt: '', isFromSchedule: true,
    };
    const vip: GridTask = {
      id: 'lead-vip', dayType: 'tue', dateStr: todayISO, weekNumber, year, rowIndex: 1,
      title: 'Phỏng vấn', categoryId: 'c1', startTime: '10:00', endTime: '11:00',
      isCompleted: false, orderIndex: 1, createdAt: '', customLeadMinutes: 45,
    };
    const res = evaluateUpcomingAlerts([tkb, vip], now, new Set(), { leadMinutes: 15, scheduleLeadMinutes: 40 });
    assert.deepStrictEqual(res.upcoming.map(u => u.taskId).sort(), ['lead-tkb', 'lead-vip']);

    const evening = new Date(2026, 11, 29, 22, 0, 0);
    const late: GridTask = {
      id: 'late-pre', dayType: 'tue', dateStr: todayISO, weekNumber, year, rowIndex: 2,
      title: 'Việc tối', categoryId: 'c1', startTime: '22:00', endTime: '23:30',
      isCompleted: false, orderIndex: 2, createdAt: '',
    };
    const preRes = evaluateUpcomingAlerts([late], evening, new Set(), {
      leadMinutes: 10,
      curfewEnabled: true,
      curfewTime: '22:30',
      curfewPreAlertEnabled: true,
      curfewPreLeadMinutes: 30,
    });
    assert.strictEqual(preRes.isCurfewPreActive, true);
  });
  await test('evaluateUpcomingAlerts fires :at-start: alert when atStartEnabled is true while keeping clampLeadMinutes(0) === 15', () => {
    assert.strictEqual(clampLeadMinutes(0), 15);
    const now = new Date(2026, 11, 29, 10, 0, 0);
    const todayISO = formatDateToISO(now);
    const { weekNumber, year } = getISOWeek(now);
    const task: GridTask = {
      id: 'exact-0', dayType: 'tue', dateStr: todayISO, weekNumber, year, rowIndex: 0,
      title: 'Họp standup', categoryId: 'c1', startTime: '10:00', endTime: '10:30',
      isCompleted: false, orderIndex: 0, createdAt: '',
    };
    const offRes = evaluateUpcomingAlerts([task], now, new Set(), { atStartEnabled: false });
    assert.strictEqual(offRes.upcoming.length, 0);

    const onRes = evaluateUpcomingAlerts([task], now, new Set(), { atStartEnabled: true });
    assert.ok(onRes.upcoming.some(a => a.id.includes(':at-start:exact-0@10:00')));
  });
  await test('sanitizeCustomSoundFile blocks path traversal and unsupported extensions', () => {
    assert.strictEqual(sanitizeCustomSoundFile('../secret.mp3'), undefined);
    assert.strictEqual(sanitizeCustomSoundFile('sub/alert.wav'), undefined);
    assert.strictEqual(sanitizeCustomSoundFile('..\\alert.ogg'), undefined);
    assert.strictEqual(sanitizeCustomSoundFile('malware.exe'), undefined);
    assert.strictEqual(sanitizeCustomSoundFile('custom_alert_123.mp3'), 'custom_alert_123.mp3');
    assert.strictEqual(sanitizeCustomSoundFile('bell-01.m4a'), 'bell-01.m4a');
  });
  await test('clampSoundVolume and resolveFallbackSoundMode handle invalid custom sound gracefully', () => {
    assert.strictEqual(clampSoundVolume(-20), 0);
    assert.strictEqual(clampSoundVolume(140), 100);
    assert.strictEqual(clampSoundVolume(55), 55);
    assert.strictEqual(resolveFallbackSoundMode('custom_file', null), 'gentle_chime');
    assert.strictEqual(resolveFallbackSoundMode('custom_file', 'not-a-data-url'), 'gentle_chime');
    assert.strictEqual(resolveFallbackSoundMode('custom_file', 'data:audio/mpeg;base64,AAA='), 'custom_file');
  });
  await test('resources/notification-overlay.html exists and exposes split snooze button with dropup menu', () => {
    const overlayHtml = fs.readFileSync(path.resolve(process.cwd(), 'resources/notification-overlay.html'), 'utf8');
    assert.ok(overlayHtml.includes('ov-snooze-menu'));
    assert.ok(overlayHtml.includes('Nhắc lại'));
    assert.ok(overlayHtml.includes('window.overlayApi'));
  });
  await test('electron/notifications.ts configures 3-mode Windows AUMID and custom sound IPC safely', () => {
    const notifSrc = fs.readFileSync(path.resolve(process.cwd(), 'electron/notifications.ts'), 'utf8');
    assert.ok(notifSrc.includes('PORTABLE_EXECUTABLE_DIR'));
    assert.ok(notifSrc.includes('pickCustomSound'));
    assert.ok(notifSrc.includes('sanitizeCustomSoundFile'));
    assert.ok(notifSrc.includes('path.basename'));
  });
  await test('electron/tray.ts provides 2-way Vietnamese context menu synced with notification config', () => {
    const traySrc = fs.readFileSync(path.resolve(process.cwd(), 'electron/tray.ts'), 'utf8');
    assert.ok(traySrc.includes('Tạm dừng làm phiền'));
    assert.ok(traySrc.includes('Bật nhắc lịch'));
    assert.ok(traySrc.includes('Xem thử thông báo ngay'));
  });
  await test('FloatingReminderStack supports 4 corners, countdown bar and split snooze menu', () => {
    const stackSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/notifications/FloatingReminderStack.tsx'), 'utf8');
    assert.ok(stackSrc.includes('reminder-split-snooze'));
    assert.ok(stackSrc.includes('reminder-countdown-fill'));
    assert.ok(stackSrc.includes('data-inspect-label="Thẻ thông báo"'));
  });
  await test('NotificationCenterModal uses ColorWheelPopover with zero native color inputs', () => {
    const modalSrc = readDirSources('src/components/notifications');
    assert.ok(modalSrc.includes('ColorWheelPopover'));
    assert.ok(!/type=["']color["']/.test(modalSrc));
    assert.ok(modalSrc.includes('Tải âm báo từ máy...'));
    assert.ok(modalSrc.includes('Nghe thử'));
  });
  await test('notifications.css hides all notification UI in @media print', () => {
    const css = readCssBundle('src/styles/notifications.css');
    assert.ok(css.includes('@media print'));
    assert.ok(css.includes('.reminder-stack-container'));
    assert.ok(css.includes('.quick-bell-popover'));
  });

  await test('resolveNotificationDeliveryMode routes active window to in-app only and inactive to overlay/OS', () => {
    const activeAuto = resolveNotificationDeliveryMode({
      isMainWindowActive: true,
      channelInApp: true,
      channelOs: true,
      channelDesktopOverlay: true,
      forceTarget: 'auto',
    });
    assert.deepStrictEqual(activeAuto, {
      deliverInApp: true,
      deliverOverlay: false,
      deliverOs: false,
      soundOwner: 'renderer',
    });

    const inactiveAuto = resolveNotificationDeliveryMode({
      isMainWindowActive: false,
      channelInApp: true,
      channelOs: true,
      channelDesktopOverlay: true,
      forceTarget: 'auto',
    });
    assert.deepStrictEqual(inactiveAuto, {
      deliverInApp: true,
      deliverOverlay: true,
      deliverOs: true,
      soundOwner: 'overlay',
    });

    const forceOverlay = resolveNotificationDeliveryMode({
      isMainWindowActive: true,
      channelInApp: true,
      channelOs: true,
      channelDesktopOverlay: false,
      forceTarget: 'overlay',
    });
    assert.deepStrictEqual(forceOverlay, {
      deliverInApp: false,
      deliverOverlay: true,
      deliverOs: false,
      soundOwner: 'overlay',
    });
  });

  await test('notification-overlay.html uses crisp Lucide inline SVGs instead of raw emoji icons', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'resources/notification-overlay.html'), 'utf8');
    assert.ok(html.includes('iconSvgForTier'));
    assert.ok(html.includes('<svg'));
    for (const emoji of ['🔔', '📚', '🌙', '⏱']) {
      assert.ok(!html.includes(emoji), `Overlay HTML should not use raw emoji ${emoji}`);
    }
  });

  await test('electron main/notifications wire focus-aware live handoff', () => {
    const electronSrc = readDirSources('electron');
    assert.ok(electronSrc.includes('isMainWindowActive'));
    assert.ok(electronSrc.includes('handleMainWindowVisibilityChange'));
    assert.ok(electronSrc.includes('resolveNotificationDeliveryMode'));
  });

  await test('weekly GridRowCheckCell keeps only checkbox and moves reminder/repeat actions to title overlay popover', () => {
    const checkSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/weekly/GridRowCheckCell.tsx'), 'utf8');
    const titleSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/weekly/GridRowTitleCell.tsx'), 'utf8');
    const popSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/weekly/TaskLeadMinutesPopover.tsx'), 'utf8');
    const gridCss = readCssBundle('src/styles/grid-matrix.css');

    assert.ok(!checkSrc.includes('⏱'), 'Check cell must not contain raw stopwatch emoji');
    assert.ok(!checkSrc.includes('btn-recurring-toggle'), 'Check cell must not contain inline action toggles');
    assert.ok(!checkSrc.includes('onToggleRecurring'), 'Check cell must only handle checkbox toggle');
    assert.ok(checkSrc.includes('CheckSquare') && checkSrc.includes('Square'));

    assert.ok(titleSrc.includes('row-quick-actions-overlay'));
    assert.equal(titleSrc.match(/is-reminder-btn/g)?.length, 1, 'Use one stable reminder button for all states');
    assert.ok(titleSrc.includes('TaskLeadMinutesPopover'));
    assert.ok(titleSrc.includes('Bell') && titleSrc.includes('Repeat'));
    assert.ok(!titleSrc.includes('⏱'));

    for (const token of ['Mặc định', 'Không báo', 'BellOff', "'5p'", "'15p'", "'30p'", "'60p'", 'min={1}', 'max={180}', 'createPortal']) {
      assert.ok(popSrc.includes(token), `TaskLeadMinutesPopover missing ${token}`);
    }
    assert.ok(!popSrc.includes("'10p'"), '10p preset should be replaced by Không báo');
    assert.ok(gridCss.includes('.row-quick-actions-overlay'));
    assert.ok(gridCss.includes('.task-lead-popover'));
    assert.ok(gridCss.includes('.row-action-btn.is-reminder-btn.is-muted'));
  });

  await test('evaluateUpcomingAlerts suppresses beforeStart, atStart, beforeDeadline and curfew when customLeadMinutes === 0', () => {
    const now = new Date(2026, 11, 31, 10, 0, 0); // 10:00 local
    const todayISO = formatDateToISO(now);
    const baseOpts = {
      enabled: true,
      leadMinutes: 15,
      beforeStartEnabled: true,
      atStartEnabled: true,
      beforeDeadlineEnabled: true,
      deadlineLeadMinutes: 15,
      curfewEnabled: true,
      curfewTime: '22:30',
    };
    const mutedStart: GridTask = {
      id: 'muted-start', dayType: 'thu', dateStr: todayISO, weekNumber: 53, year: 2026, rowIndex: 0,
      title: 'Việc tắt nhắc bắt đầu', categoryId: 'cat-1', startTime: '10:00', endTime: '10:10',
      isCompleted: false, orderIndex: 0, createdAt: '', customLeadMinutes: 0,
    };
    const mutedSoon: GridTask = {
      id: 'muted-soon', dayType: 'thu', dateStr: todayISO, weekNumber: 53, year: 2026, rowIndex: 1,
      title: 'Việc tắt nhắc sắp tới', categoryId: 'cat-1', startTime: '10:05', endTime: '23:30',
      isCompleted: false, orderIndex: 1, createdAt: '', customLeadMinutes: 0,
    };
    const activeSibling: GridTask = {
      id: 'active-sibling', dayType: 'thu', dateStr: todayISO, weekNumber: 53, year: 2026, rowIndex: 2,
      title: 'Việc vẫn nhắc bình thường', categoryId: 'cat-1', startTime: '10:05', endTime: '11:00',
      isCompleted: false, orderIndex: 2, createdAt: '',
    };

    const res = evaluateUpcomingAlerts([mutedStart, mutedSoon, activeSibling], now, new Set(), baseOpts);
    assert.strictEqual(res.upcoming.length, 1, 'Only non-muted sibling should fire');
    assert.strictEqual(res.upcoming[0].taskId, 'active-sibling');
    assert.strictEqual(res.lateTasks.length, 0, 'Muted late task must not trigger curfew');
  });

}
