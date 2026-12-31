import { NotificationSoundMode } from '../types/domain';

let activeAudioEl: HTMLAudioElement | null = null;
let activeFadeTimer: ReturnType<typeof setTimeout> | null = null;
let activeStopTimer: ReturnType<typeof setTimeout> | null = null;
let activeFadeInterval: ReturnType<typeof setInterval> | null = null;
let sharedAudioCtx: AudioContext | null = null;

export function clampSoundVolume(val: unknown, fallback: number = 70): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function resolveFallbackSoundMode(
  mode: NotificationSoundMode,
  customAudioDataUrl?: string | null
): NotificationSoundMode {
  if (mode === 'custom_file' && (!customAudioDataUrl || !customAudioDataUrl.startsWith('data:audio/'))) {
    return 'gentle_chime';
  }
  return mode;
}

export function stopNotificationSound(): void {
  if (activeFadeTimer) {
    clearTimeout(activeFadeTimer);
    activeFadeTimer = null;
  }
  if (activeStopTimer) {
    clearTimeout(activeStopTimer);
    activeStopTimer = null;
  }
  if (activeFadeInterval) {
    clearInterval(activeFadeInterval);
    activeFadeInterval = null;
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playWebAudioChime(mode: 'gentle_chime' | 'crystal_ping' | 'clear_bell', volumeRatio: number, onEnded?: () => void) {
  const ctx = getAudioContext();
  if (!ctx || volumeRatio <= 0) {
    onEnded?.();
    return;
  }
  const now = ctx.currentTime;
  const peak = Math.max(0.01, Math.min(0.8, volumeRatio * 0.45));

  const playNote = (freq: number, start: number, dur: number, type: OscillatorType, gainMult = 1) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + start);
    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(peak * gainMult, now + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.04);
  };

  if (mode === 'gentle_chime') {
    playNote(523.25, 0, 0.55, 'sine', 0.85);
    playNote(659.25, 0.14, 0.65, 'sine', 0.75);
    playNote(783.99, 0.28, 0.8, 'sine', 0.6);
    activeStopTimer = setTimeout(() => onEnded?.(), 1150);
  } else if (mode === 'crystal_ping') {
    playNote(1046.5, 0, 0.42, 'sine', 0.9);
    playNote(1567.98, 0.04, 0.35, 'triangle', 0.45);
    activeStopTimer = setTimeout(() => onEnded?.(), 550);
  } else {
    playNote(880, 0, 0.38, 'triangle', 0.95);
    playNote(1174.66, 0.18, 0.45, 'triangle', 0.9);
    playNote(880, 0.5, 0.4, 'triangle', 0.8);
    activeStopTimer = setTimeout(() => onEnded?.(), 1050);
  }
}

/**
 * Plays notification audio (built-in WebAudio chimes or custom audio file data URL).
 * Automatically fades out custom files after at most 8 seconds.
 */
export function playNotificationSound(
  mode: NotificationSoundMode,
  volumePercent: number = 70,
  customAudioDataUrl?: string | null,
  onEnded?: () => void
): void {
  stopNotificationSound();
  const safeVolume = clampSoundVolume(volumePercent, 70) / 100;
  if (safeVolume <= 0 || mode === 'silent' || mode === 'os_default') {
    onEnded?.();
    return;
  }

  const effectiveMode = resolveFallbackSoundMode(mode, customAudioDataUrl);
  if (effectiveMode === 'custom_file' && customAudioDataUrl && typeof Audio !== 'undefined') {
    try {
      const audio = new Audio(customAudioDataUrl);
      audio.volume = safeVolume;
      activeAudioEl = audio;
      audio.onended = () => {
        stopNotificationSound();
        onEnded?.();
      };
      audio.onerror = () => {
        stopNotificationSound();
        playWebAudioChime('gentle_chime', safeVolume, onEnded);
      };
      audio.play().catch(() => {
        stopNotificationSound();
        playWebAudioChime('gentle_chime', safeVolume, onEnded);
      });

      // Soft fade-out starting at 7.2s, stop completely at 8.0s
      activeFadeTimer = setTimeout(() => {
        if (!activeAudioEl) return;
        const startVol = activeAudioEl.volume;
        const stepMs = 80;
        const steps = 10;
        let current = 0;
        activeFadeInterval = setInterval(() => {
          current++;
          if (activeAudioEl) {
            activeAudioEl.volume = Math.max(0, startVol * (1 - current / steps));
          }
          if (current >= steps) {
            stopNotificationSound();
            onEnded?.();
          }
        }, stepMs);
      }, 7200);
      return;
    } catch {
      stopNotificationSound();
      playWebAudioChime('gentle_chime', safeVolume, onEnded);
      return;
    }
  }

  if (effectiveMode === 'gentle_chime' || effectiveMode === 'crystal_ping' || effectiveMode === 'clear_bell') {
    playWebAudioChime(effectiveMode, safeVolume, onEnded);
  } else {
    onEnded?.();
  }
}
