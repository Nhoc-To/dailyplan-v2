export type NotificationTestTarget = 'auto' | 'in_app' | 'overlay';

export interface NotificationDeliveryInput {
  isMainWindowActive: boolean;
  channelInApp: boolean;
  channelOs: boolean;
  channelDesktopOverlay: boolean;
  forceTarget?: NotificationTestTarget;
}

export interface NotificationDeliveryDecision {
  deliverInApp: boolean;
  deliverOverlay: boolean;
  deliverOs: boolean;
  soundOwner: 'renderer' | 'overlay' | 'none';
}

/**
 * Single source of truth for smart focus-aware notification routing:
 * - Active & focused main window: show in-app card only (suppress overlay & OS toast).
 * - Hidden / minimized / unfocused main window: deliver desktop overlay + OS toast (if enabled).
 * - Explicit preview targets ('in_app' | 'overlay') allow testing both surfaces anytime.
 */
export function resolveNotificationDeliveryMode(
  input: NotificationDeliveryInput
): NotificationDeliveryDecision {
  const {
    isMainWindowActive,
    channelInApp,
    channelOs,
    channelDesktopOverlay,
    forceTarget = 'auto',
  } = input;

  if (forceTarget === 'overlay') {
    return {
      deliverInApp: false,
      deliverOverlay: true,
      deliverOs: false,
      soundOwner: 'overlay',
    };
  }

  if (forceTarget === 'in_app') {
    if (isMainWindowActive) {
      return {
        deliverInApp: true,
        deliverOverlay: false,
        deliverOs: false,
        soundOwner: 'renderer',
      };
    }
    return {
      deliverInApp: channelInApp,
      deliverOverlay: channelDesktopOverlay,
      deliverOs: channelOs,
      soundOwner: channelDesktopOverlay ? 'overlay' : channelInApp ? 'renderer' : 'none',
    };
  }

  // 'auto' — real daemon, snooze & curfew alerts
  if (isMainWindowActive && channelInApp) {
    return {
      deliverInApp: true,
      deliverOverlay: false,
      deliverOs: false,
      soundOwner: 'renderer',
    };
  }

  return {
    deliverInApp: channelInApp,
    deliverOverlay: channelDesktopOverlay,
    deliverOs: channelOs,
    soundOwner: channelDesktopOverlay ? 'overlay' : channelInApp ? 'renderer' : 'none',
  };
}
