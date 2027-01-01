import { useState, useEffect, useCallback, useRef } from 'react';
import { normalizeColumnOrder, AppearanceSettings, BorderPresetType, ColumnKeyType, ElementCustomStyle } from '../types/domain';
import {
  DEFAULT_APPEARANCE_SETTINGS,
  getStoredAppearanceSettings,
  saveStoredAppearanceSettings,
  applyAppearanceSettings,
  clearAllCustomLmsProps,
  createThemeProfile,
} from '../utils/themeApplier';
import { normalizeNotificationSettings } from '../utils/notificationScheduler';

export interface InspectPopoverAnchor {
  target: string;
  rect: { top: number; left: number; width: number; height: number };
}

export function useAppearanceSettings() {
  const [settings, setSettings] = useState<AppearanceSettings>(getStoredAppearanceSettings);
  const [history, setHistory] = useState<AppearanceSettings[]>([]);
  const [isLmsMode, setIsLmsMode] = useState(false);
  const [isInspectPicking, setIsInspectPicking] = useState(false);
  const [activeInspectTarget, setActiveInspectTarget] = useState<string | null>(null);
  const [inspectPopover, setInspectPopover] = useState<InspectPopoverAnchor | null>(null);
  const dbSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [saveError, setSaveError] = useState('');
  const persisted = useRef<AppearanceSettings | null>(null);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const saved = await window.api?.getAppearanceSettings?.();
        if (!active) return;
        if (saved) {
          const loaded = { ...DEFAULT_APPEARANCE_SETTINGS, ...saved, columnOrder: normalizeColumnOrder(saved.columnOrder) };
          persisted.current = loaded;
          setSettings(loaded);
        }
        setHydrated(true);
      } catch {
        if (active) setSaveError('Chưa đọc được cài đặt. Hãy tải lại.');
      }
    }
    void hydrate();
    return () => { active = false; };
  }, []);

  const flushSettings = useCallback(async () => {
    if (dbSyncTimerRef.current) clearTimeout(dbSyncTimerRef.current);
    if (!hydrated) return false;
    if (persisted.current === settings) return true;
    try {
      await window.api?.saveAppearanceSettings?.(settings);
      persisted.current = settings;
      saveStoredAppearanceSettings(settings);
      setSaveError('');
      return true;
    } catch {
      setSaveError('Chưa lưu được cài đặt.');
      return false;
    }
  }, [hydrated, settings]);

  useEffect(() => {
    applyAppearanceSettings(settings);
    if (!hydrated) return;
    if (settings.notificationSettings) {
      window.api?.updateNotificationConfig?.(normalizeNotificationSettings(settings.notificationSettings)).catch(() => {});
    }
    if (persisted.current === settings) {
      saveStoredAppearanceSettings(settings);
      return;
    }
    dbSyncTimerRef.current = setTimeout(() => void flushSettings(), 250);
    return () => {
      if (dbSyncTimerRef.current) clearTimeout(dbSyncTimerRef.current);
    };
  }, [settings, hydrated, flushSettings]);

  // Listen to 2-way notification config changes originating from System Tray
  useEffect(() => {
    if (typeof window === 'undefined' || !window.api?.onNotificationConfigChanged) return;
    const unbind = window.api.onNotificationConfigChanged(nextConfig => {
      if (!nextConfig || typeof nextConfig !== 'object') return;
      setSettings(prev => ({
        ...prev,
        notificationSettings: normalizeNotificationSettings(nextConfig),
      }));
    });
    return () => {
      unbind?.();
    };
  }, []);

  const updateSettings = useCallback((partial: Partial<AppearanceSettings>) => {
    setSettings(prev => {
      setHistory(h => [...h.slice(-19), prev]);
      return { ...prev, ...partial };
    });
  }, []);

  const undoSettings = useCallback(() => {
    setHistory(prevHist => {
      if (prevHist.length === 0) return prevHist;
      const last = prevHist[prevHist.length - 1];
      setSettings(last);
      return prevHist.slice(0, -1);
    });
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(prev => {
      setHistory(h => [...h.slice(-19), prev]);
      clearAllCustomLmsProps();
      return {
        ...DEFAULT_APPEARANCE_SETTINGS,
        savedProfiles: prev.savedProfiles || [],
        weekScheduleId: prev.weekScheduleId,
        customWeek1StartDate: prev.customWeek1StartDate || '',
        semesterName: prev.semesterName || '',
        weekDisplayMode: prev.weekDisplayMode || 'both',
        notificationSettings: prev.notificationSettings,
      };
    });
  }, []);

  const previewOriginal = useCallback(
    (active: boolean) => {
      if (active) {
        clearAllCustomLmsProps();
        applyAppearanceSettings(DEFAULT_APPEARANCE_SETTINGS);
      } else {
        applyAppearanceSettings(settings);
      }
    },
    [settings]
  );

  const updateElementStyle = useCallback((elementKey: string, partial: Partial<ElementCustomStyle>) => {
    setSettings(prev => {
      setHistory(h => [...h.slice(-19), prev]);
      const currentMap = prev.customElementStyles || {};
      const nextEl = { ...(currentMap[elementKey] || {}), ...partial };
      return {
        ...prev,
        customElementStyles: {
          ...currentMap,
          [elementKey]: nextEl,
        },
      };
    });
  }, []);

  const resetElementStyle = useCallback((elementKey: string) => {
    setSettings(prev => {
      if (!prev.customElementStyles?.[elementKey]) return prev;
      setHistory(h => [...h.slice(-19), prev]);
      const nextMap = { ...prev.customElementStyles };
      delete nextMap[elementKey];
      return {
        ...prev,
        customElementStyles: nextMap,
      };
    });
  }, []);

  const saveProfile = useCallback((name: string) => {
    setSettings(prev => {
      const profile = createThemeProfile(name, prev);
      return {
        ...prev,
        savedProfiles: [profile, ...(prev.savedProfiles || [])].slice(0, 12),
      };
    });
  }, []);

  const applyProfile = useCallback((profileId: string) => {
    setSettings(prev => {
      const target = (prev.savedProfiles || []).find(p => p.id === profileId);
      if (!target) return prev;
      setHistory(h => [...h.slice(-19), prev]);
      return {
        ...DEFAULT_APPEARANCE_SETTINGS,
        ...target.settings,
        columnOrder: normalizeColumnOrder(target.settings.columnOrder),
        savedProfiles: prev.savedProfiles,
        notificationSettings: prev.notificationSettings,
      };
    });
  }, []);

  const deleteProfile = useCallback((profileId: string) => {
    setSettings(prev => ({
      ...prev,
      savedProfiles: (prev.savedProfiles || []).filter(p => p.id !== profileId),
    }));
  }, []);

  const updateProfile = useCallback((profileId: string) => {
    setSettings(prev => {
      const target = (prev.savedProfiles || []).find(p => p.id === profileId);
      if (!target) return prev;
      const fresh = createThemeProfile(target.name, prev);
      return {
        ...prev,
        savedProfiles: (prev.savedProfiles || []).map(p =>
          p.id === profileId ? { ...target, settings: fresh.settings } : p
        ),
      };
    });
  }, []);

  const renameProfile = useCallback((profileId: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSettings(prev => ({
      ...prev,
      savedProfiles: (prev.savedProfiles || []).map(p =>
        p.id === profileId ? { ...p, name: trimmed } : p
      ),
    }));
  }, []);

  const setColWidth = useCallback(
    (colType: 'time' | 'cat', widthPx: number) => {
      const val = Math.max(colType === 'time' ? 36 : 48, Math.min(150, widthPx));
      if (colType === 'time') {
        updateSettings({ colTimeWidth: val });
      } else {
        updateSettings({ colCatWidth: val });
      }
    },
    [updateSettings]
  );

  const setTaskBorder = useCallback(
    (borderStyle: BorderPresetType, thicknessPx?: number) => {
      updateSettings({
        taskBorderStyle: borderStyle,
        ...(thicknessPx ? { taskBorderWidth: thicknessPx } : {}),
      });
    },
    [updateSettings]
  );

  const setColumnOrder = useCallback(
    (newOrder: ColumnKeyType[]) => {
      updateSettings({ columnOrder: newOrder });
    },
    [updateSettings]
  );

  const openLmsMode = useCallback((target?: string, rect?: { top: number; left: number; width: number; height: number }) => {
    setIsLmsMode(true);
    if (target) {
      setActiveInspectTarget(target);
      if (rect) {
        setInspectPopover({ target, rect });
      }
    }
  }, []);

  const closeLmsMode = useCallback(() => {
    setIsLmsMode(false);
    setIsInspectPicking(false);
    setActiveInspectTarget(null);
    setInspectPopover(null);
  }, []);

  const toggleLmsMode = useCallback(() => {
    setIsLmsMode(prev => {
      if (prev) {
        setIsInspectPicking(false);
        setActiveInspectTarget(null);
        setInspectPopover(null);
      }
      return !prev;
    });
  }, []);

  const toggleInspectPicking = useCallback(() => {
    setIsInspectPicking(prev => {
      if (prev) {
        setInspectPopover(null);
      } else {
        setIsLmsMode(true);
      }
      return !prev;
    });
  }, []);

  useEffect(() => {
    if (!isInspectPicking) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsInspectPicking(false);
        setInspectPopover(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isInspectPicking]);

  return {
    settings, hydrated, saveError, flushSettings,
    historyCount: history.length,
    updateSettings,
    undoSettings,
    resetSettings,
    previewOriginal,
    updateElementStyle,
    resetElementStyle,
    saveProfile,
    applyProfile,
    deleteProfile,
    updateProfile,
    renameProfile,
    setColWidth,
    setTaskBorder,
    setColumnOrder,
    isLmsMode,
    isInspectPicking,
    toggleInspectPicking,
    setIsInspectPicking,
    openLmsMode,
    closeLmsMode,
    toggleLmsMode,
    activeInspectTarget,
    setActiveInspectTarget,
    inspectPopover,
    setInspectPopover,
  };
}
