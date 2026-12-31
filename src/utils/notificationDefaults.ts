import { DayType, NotificationCardAppearance, NotificationCardStyle, NotificationPosition, NotificationPresetMode, NotificationSettings, NotificationSoundMode } from '../types/domain';
import { timeToMinutes } from './ganttLayout';

export const DAY_ORDER: DayType[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const VALID_POSITIONS = new Set<NotificationPosition>(['bottom-right', 'top-right', 'bottom-left', 'top-left']);
const VALID_SOUNDS = new Set<NotificationSoundMode>([
  'gentle_chime',
  'crystal_ping',
  'clear_bell',
  'custom_file',
  'os_default',
  'silent',
]);
const VALID_PRESETS = new Set<NotificationPresetMode>(['balanced', 'focus', 'strict', 'custom']);
const VALID_AUTO_DISMISS = new Set<number>([0, 5, 10, 15, 30]);
const VALID_SNOOZE_MINS = new Set<number>([5, 10, 15, 30]);

export const DEFAULT_NOTIFICATION_CARD_APPEARANCE: Required<
  Omit<NotificationCardAppearance, 'bgColor' | 'textColor' | 'borderColor'>
> & {
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  accentColors: {
    classAlert: string;
    taskReminder: string;
    deadlineReminder: string;
    curfew: string;
  };
} = {
  colorMode: 'theme',
  bgColor: undefined,
  textColor: undefined,
  borderColor: undefined,
  accentColors: {
    classAlert: '#06b6d4',
    taskReminder: '#38bdf8',
    deadlineReminder: '#ef4444',
    curfew: '#f59e0b',
  },
  widthPx: 376,
  fontSizePx: 13,
  borderRadiusPx: 12,
  opacityPercent: 98,
  backdropBlurPx: 10,
  showCountdownBar: true,
  maxVisibleCards: 2,
  edgeOffsetPx: 16,
};

export const DEFAULT_NOTIFICATION_SETTINGS: Required<
  Omit<NotificationSettings, 'dndUntilMs' | 'customSoundName' | 'customSoundFile'>
> & {
  dndUntilMs?: number;
  customSoundName?: string;
  customSoundFile?: string;
  cardAppearance: typeof DEFAULT_NOTIFICATION_CARD_APPEARANCE;
} = {
  enabled: true,
  presetMode: 'balanced',
  dndEnabled: false,
  dndUntilMs: undefined,
  quietHoursEnabled: false,
  quietHoursStart: '23:00',
  quietHoursEnd: '07:00',

  channelInApp: true,
  channelOs: true,
  channelDesktopOverlay: true,
  displayChannel: 'both',

  position: 'bottom-right',
  displayStyle: 'full',
  autoDismissSeconds: 10,
  soundMode: 'gentle_chime',
  soundVolume: 70,
  customSoundName: undefined,
  customSoundFile: undefined,
  silentOs: false,

  notifyScheduleEnabled: true,
  notifyPersonalTasksEnabled: true,
  beforeStartEnabled: true,
  leadMinutes: 15,
  scheduleLeadMinutes: 30,
  atStartEnabled: false,
  beforeDeadlineEnabled: true,
  deadlineLeadMinutes: 15,
  curfewEnabled: true,
  curfewTime: '22:30',
  curfewPreAlertEnabled: true,
  curfewPreLeadMinutes: 30,
  snoozeEnabled: true,
  snoozeDefaultMinutes: 5,
  minimizeToTray: false,

  cardAppearance: DEFAULT_NOTIFICATION_CARD_APPEARANCE,
};

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function clampLeadMinutes(val: unknown, fallback: number = 15): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  return Math.max(1, Math.min(180, Math.round(num)));
}

/**
 * Sanitizes custom sound filename to block path traversal attacks.
 */
export function sanitizeCustomSoundFile(raw?: string | null): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.includes('..') || trimmed.includes('/') || trimmed.includes('\\')) {
    return undefined;
  }
  if (!/^[a-zA-Z0-9._-]+\.(mp3|wav|ogg|m4a)$/i.test(trimmed)) {
    return undefined;
  }
  return trimmed;
}

export function normalizeNotificationSettings(raw?: Partial<NotificationSettings> | null) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const legacyChannel = src.displayChannel;
  const inferredInApp =
    src.channelInApp !== undefined
      ? Boolean(src.channelInApp)
      : legacyChannel
      ? legacyChannel !== 'os_only'
      : true;
  const inferredOs =
    src.channelOs !== undefined
      ? Boolean(src.channelOs)
      : legacyChannel
      ? legacyChannel !== 'in_app_only'
      : true;

  const rawSound = src.soundMode;
  let soundMode: NotificationSoundMode = VALID_SOUNDS.has(rawSound as NotificationSoundMode)
    ? (rawSound as NotificationSoundMode)
    : src.silentOs
    ? 'silent'
    : 'gentle_chime';

  const customSoundFile = sanitizeCustomSoundFile(src.customSoundFile);
  if (soundMode === 'custom_file' && !customSoundFile) {
    soundMode = 'gentle_chime';
  }

  const position: NotificationPosition = VALID_POSITIONS.has(src.position as NotificationPosition)
    ? (src.position as NotificationPosition)
    : 'bottom-right';
  const displayStyle: NotificationCardStyle = src.displayStyle === 'compact' ? 'compact' : 'full';
  const presetMode: NotificationPresetMode = VALID_PRESETS.has(src.presetMode as NotificationPresetMode)
    ? (src.presetMode as NotificationPresetMode)
    : 'balanced';

  const rawAutoDismiss = Number(src.autoDismissSeconds);
  const autoDismissSeconds = VALID_AUTO_DISMISS.has(rawAutoDismiss) ? rawAutoDismiss : 10;

  const rawSnooze = Number(src.snoozeDefaultMinutes);
  const snoozeDefaultMinutes = VALID_SNOOZE_MINS.has(rawSnooze) ? rawSnooze : 5;

  const rawCard = src.cardAppearance && typeof src.cardAppearance === 'object' ? src.cardAppearance : {};
  const maxVisibleRaw = clampNum(rawCard.maxVisibleCards, 1, 4, 2) as 1 | 2 | 3 | 4;

  const cardAppearance = {
    colorMode: (rawCard.colorMode === 'custom' ? 'custom' : 'theme') as 'theme' | 'custom',
    bgColor: typeof rawCard.bgColor === 'string' && rawCard.bgColor.trim() ? rawCard.bgColor.trim() : undefined,
    textColor: typeof rawCard.textColor === 'string' && rawCard.textColor.trim() ? rawCard.textColor.trim() : undefined,
    borderColor:
      typeof rawCard.borderColor === 'string' && rawCard.borderColor.trim() ? rawCard.borderColor.trim() : undefined,
    accentColors: {
      classAlert:
        rawCard.accentColors?.classAlert || DEFAULT_NOTIFICATION_CARD_APPEARANCE.accentColors.classAlert,
      taskReminder:
        rawCard.accentColors?.taskReminder || DEFAULT_NOTIFICATION_CARD_APPEARANCE.accentColors.taskReminder,
      deadlineReminder:
        rawCard.accentColors?.deadlineReminder || DEFAULT_NOTIFICATION_CARD_APPEARANCE.accentColors.deadlineReminder,
      curfew: rawCard.accentColors?.curfew || DEFAULT_NOTIFICATION_CARD_APPEARANCE.accentColors.curfew,
    },
    widthPx: clampNum(rawCard.widthPx, 300, 460, 376),
    fontSizePx: clampNum(rawCard.fontSizePx, 11, 16, 13),
    borderRadiusPx: clampNum(rawCard.borderRadiusPx, 4, 24, 12),
    opacityPercent: clampNum(rawCard.opacityPercent, 75, 100, 98),
    backdropBlurPx: clampNum(rawCard.backdropBlurPx, 0, 20, 10),
    showCountdownBar: rawCard.showCountdownBar !== false,
    maxVisibleCards: maxVisibleRaw,
    edgeOffsetPx: clampNum(rawCard.edgeOffsetPx, 8, 40, 16),
  };

  const displayChannel: 'both' | 'os_only' | 'in_app_only' =
    inferredOs && inferredInApp ? 'both' : inferredOs ? 'os_only' : 'in_app_only';

  const dndUntilMs =
    typeof src.dndUntilMs === 'number' && Number.isFinite(src.dndUntilMs) && src.dndUntilMs > 0
      ? src.dndUntilMs
      : undefined;

  return {
    enabled: src.enabled !== false,
    presetMode,
    dndEnabled: Boolean(src.dndEnabled),
    dndUntilMs,
    quietHoursEnabled: Boolean(src.quietHoursEnabled),
    quietHoursStart:
      typeof src.quietHoursStart === 'string' && /^\d{2}:\d{2}$/.test(src.quietHoursStart)
        ? src.quietHoursStart
        : '23:00',
    quietHoursEnd:
      typeof src.quietHoursEnd === 'string' && /^\d{2}:\d{2}$/.test(src.quietHoursEnd)
        ? src.quietHoursEnd
        : '07:00',

    channelInApp: inferredInApp,
    channelOs: inferredOs,
    channelDesktopOverlay: src.channelDesktopOverlay !== false,
    displayChannel,

    position,
    displayStyle,
    autoDismissSeconds,
    soundMode,
    soundVolume: clampNum(src.soundVolume, 0, 100, 70),
    customSoundName:
      typeof src.customSoundName === 'string' && src.customSoundName.trim()
        ? src.customSoundName.trim()
        : undefined,
    customSoundFile,
    silentOs: soundMode !== 'os_default',

    notifyScheduleEnabled: src.notifyScheduleEnabled !== false,
    notifyPersonalTasksEnabled: src.notifyPersonalTasksEnabled !== false,
    beforeStartEnabled: src.beforeStartEnabled !== false,
    leadMinutes: clampLeadMinutes(src.leadMinutes, 15),
    scheduleLeadMinutes: clampLeadMinutes(src.scheduleLeadMinutes, 30),
    atStartEnabled: Boolean(src.atStartEnabled),
    beforeDeadlineEnabled: src.beforeDeadlineEnabled !== false,
    deadlineLeadMinutes: clampLeadMinutes(src.deadlineLeadMinutes ?? src.leadMinutes, 15),
    curfewEnabled: src.curfewEnabled !== false,
    curfewTime:
      typeof src.curfewTime === 'string' && /^\d{2}:\d{2}$/.test(src.curfewTime) ? src.curfewTime : '22:30',
    curfewPreAlertEnabled: src.curfewPreAlertEnabled !== false,
    curfewPreLeadMinutes: clampLeadMinutes(src.curfewPreLeadMinutes, 30),
    snoozeEnabled: src.snoozeEnabled !== false,
    snoozeDefaultMinutes,
    minimizeToTray: Boolean(src.minimizeToTray),

    cardAppearance,
  };
}

export function isDndActive(cfg?: NotificationSettings | null, nowMs: number = Date.now()): boolean {
  if (!cfg) return false;
  if (cfg.dndEnabled) return true;
  if (typeof cfg.dndUntilMs === 'number' && cfg.dndUntilMs > nowMs) return true;
  return false;
}

export function isWithinQuietHours(now: Date, start: string = '23:00', end: string = '07:00'): boolean {
  const startMins = timeToMinutes(start);
  const endMins = timeToMinutes(end);
  if (startMins < 0 || endMins < 0 || startMins === endMins) return false;
  const nowMins = now.getHours() * 60 + now.getMinutes();
  if (startMins < endMins) {
    return nowMins >= startMins && nowMins < endMins;
  }
  // Overnight window (e.g. 23:00 -> 07:00)
  return nowMins >= startMins || nowMins < endMins;
}

export function applyNotificationPreset(
  mode: NotificationPresetMode,
  current?: NotificationSettings
): NotificationSettings {
  const base = normalizeNotificationSettings(current);
  if (mode === 'balanced') {
    return {
      ...base,
      presetMode: 'balanced',
      channelInApp: true,
      channelOs: true,
      channelDesktopOverlay: true,
      displayChannel: 'both',
      displayStyle: 'full',
      autoDismissSeconds: 10,
      soundMode: base.customSoundFile ? base.soundMode : 'gentle_chime',
      silentOs: true,
      leadMinutes: 15,
      scheduleLeadMinutes: 30,
      atStartEnabled: false,
      beforeDeadlineEnabled: true,
      deadlineLeadMinutes: 15,
      curfewEnabled: true,
      curfewPreAlertEnabled: true,
      curfewPreLeadMinutes: 30,
    };
  }
  if (mode === 'focus') {
    return {
      ...base,
      presetMode: 'focus',
      channelInApp: true,
      channelOs: false,
      channelDesktopOverlay: false,
      displayChannel: 'in_app_only',
      displayStyle: 'compact',
      autoDismissSeconds: 5,
      soundMode: 'silent',
      silentOs: true,
      leadMinutes: 10,
      scheduleLeadMinutes: 15,
      atStartEnabled: false,
      beforeDeadlineEnabled: false,
      curfewEnabled: true,
      curfewPreAlertEnabled: false,
    };
  }
  if (mode === 'strict') {
    return {
      ...base,
      presetMode: 'strict',
      channelInApp: true,
      channelOs: true,
      channelDesktopOverlay: true,
      displayChannel: 'both',
      displayStyle: 'full',
      autoDismissSeconds: 0,
      soundMode: 'clear_bell',
      silentOs: true,
      leadMinutes: 20,
      scheduleLeadMinutes: 30,
      atStartEnabled: true,
      beforeDeadlineEnabled: true,
      deadlineLeadMinutes: 15,
      curfewEnabled: true,
      curfewPreAlertEnabled: true,
      curfewPreLeadMinutes: 30,
    };
  }
  return { ...base, presetMode: 'custom' };
}
