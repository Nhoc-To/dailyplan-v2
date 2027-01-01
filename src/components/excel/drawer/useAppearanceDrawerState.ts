import { useState, useEffect, useMemo } from 'react';
import { AppearanceSettings, ElementCustomStyle, NavigationTabType } from '../../../types/domain';
import {
  generateHarmonicPaletteFromSeed,
  parseBatchColors,
  shiftColorHue,
  HarmonicPalette,
  getContrastRatio,
  getAccessibleTextColor,
} from '../../../utils/colorUtils';
import {
  DEFAULT_APPEARANCE_SETTINGS,
  getPresetPalette,
  resolveEffectiveThemePalette,
  validateThemeSettings,
} from '../../../utils/themeApplier';
import { getLmsRegionConfig } from '../../../utils/lmsCapabilities';
import { CONTROL_SEARCH_INDEX, CANONICAL_PRESETS, DrawerTabType } from './drawerConstants';

interface UseAppearanceDrawerStateParams {
  settings: AppearanceSettings;
  onUpdateSettings: (partial: Partial<AppearanceSettings>) => void;
  activeInspectTarget?: string | null;
  onSelectInspectTarget?: (target: string) => void;
  onClearInspectTarget?: () => void;
  activeViewTab?: NavigationTabType;
  onNavigateTab?: (tab: NavigationTabType) => void;
  onApplyHarmonicPalette?: (areaColors: string[]) => void;
}

export function useAppearanceDrawerState({
  settings,
  onUpdateSettings,
  activeInspectTarget,
  onSelectInspectTarget,
  onClearInspectTarget,
  activeViewTab,
  onNavigateTab,
  onApplyHarmonicPalette,
}: UseAppearanceDrawerStateParams) {
  const [activeTab, setActiveTab] = useState<DrawerTabType>('themes');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdvancedGeo, setShowAdvancedGeo] = useState(false);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const viewTarget = activeViewTab === 'analytics' ? 'bento' :
    activeViewTab && activeViewTab !== 'weekly' ? activeViewTab : 'card';
  const [selectedElementKey, setSelectedElementKey] = useState<string>(activeInspectTarget || viewTarget);
  const [profileNameInput, setProfileNameInput] = useState('');
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [editingProfileName, setEditingProfileName] = useState('');
  const [openPaletteKey, setOpenPaletteKey] = useState<string | null>(null);
  const [confirmResetPending, setConfirmResetPending] = useState(false);
  const [exportScope, setExportScope] = useState<'week' | 'all'>('week');

  const [seedColor, setSeedColor] = useState<string>(settings.accentColor || '#38bdf8');
  const [warmthShift, setWarmthShift] = useState<number>(0);
  const [batchInput, setBatchInput] = useState<string>('');

  const [discoveredFonts, setDiscoveredFonts] = useState<string[]>([]);
  const [customFontInput, setCustomFontInput] = useState<string>('');
  const [isScanningFonts, setIsScanningFonts] = useState<boolean>(false);

  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  useEffect(() => {
    setOpenPaletteKey(null);
  }, [activeTab, selectedElementKey]);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(prev => (prev?.text === text ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    if (!isDraggingSlider) return;
    const stopDrag = () => setIsDraggingSlider(false);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    return () => {
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
    };
  }, [isDraggingSlider]);

  const resetSingleField = <K extends keyof AppearanceSettings>(key: K) => {
    onUpdateSettings({ [key]: DEFAULT_APPEARANCE_SETTINGS[key] } as Partial<AppearanceSettings>);
  };

  useEffect(() => {
    if (activeInspectTarget) {
      setSelectedElementKey(activeInspectTarget);
      setActiveTab('elements');
    }
  }, [activeInspectTarget]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.classList.toggle('lms-adjusting-live', isDraggingSlider && activeTab === 'elements');
    return () => {
      document.body.classList.remove('lms-adjusting-live');
    };
  }, [isDraggingSlider, activeTab]);

  const handleSwitchDrawerTab = (nextTab: DrawerTabType) => {
    setActiveTab(nextTab);
    if (nextTab === 'elements') {
      const { preferredTab } = getLmsRegionConfig(selectedElementKey);
      const key = preferredTab && activeViewTab && preferredTab !== activeViewTab ? viewTarget : selectedElementKey;
      setSelectedElementKey(key);
      onSelectInspectTarget?.(key);
    } else onClearInspectTarget?.();
  };

  const handleSelectElementRegion = (key: string) => {
    setSelectedElementKey(key);
    onSelectInspectTarget?.(key);
    const cfg = getLmsRegionConfig(key);
    if (cfg.preferredTab && onNavigateTab && cfg.preferredTab !== activeViewTab) {
      onNavigateTab(cfg.preferredTab);
    }
  };

  const matchingControls = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return CONTROL_SEARCH_INDEX.filter(
      item => item.label.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const effectiveSeed = warmthShift === 0 ? seedColor : shiftColorHue(seedColor, warmthShift);
  const currentPalette: HarmonicPalette = generateHarmonicPaletteFromSeed(effectiveSeed);
  const parsedBatchColors = parseBatchColors(batchInput);

  const activePalette = resolveEffectiveThemePalette(settings);
  const contrastRatio = getContrastRatio(activePalette.bgCard, activePalette.textMain);
  const isContrastLow = contrastRatio < 4.5;

  const updateCustomColorField = (
    field: 'appBgColor' | 'cardBgColor' | 'headerBgColor' | 'textMainColor' | 'textMutedColor' | 'borderColor' | 'accentColor',
    hex: string
  ) => {
    if (field === 'appBgColor') {
      onUpdateSettings({ appBgColor: hex });
      return;
    }
    onUpdateSettings({
      themePreset: 'custom',
      appBgColor: activePalette.bgApp,
      cardBgColor: activePalette.bgCard,
      headerBgColor: activePalette.bgHeader,
      textMainColor: activePalette.textMain,
      textMutedColor: activePalette.textMuted,
      borderColor: activePalette.borderColor,
      accentColor: activePalette.accent,
      [field]: hex,
    });
  };

  const resetCustomColorField = (
    field: 'appBgColor' | 'cardBgColor' | 'headerBgColor' | 'textMainColor' | 'textMutedColor' | 'borderColor' | 'accentColor'
  ) => {
    const base = getPresetPalette(settings.themePreset === 'custom'
      ? (activePalette.isDark ? 'cyber-slate' : 'morandi-pastel') : settings.themePreset);
    const fallbackMap = {
      appBgColor: base.bgApp,
      cardBgColor: base.bgCard,
      headerBgColor: base.bgHeader,
      textMainColor: base.textMain,
      textMutedColor: base.textMuted,
      borderColor: base.borderColor,
      accentColor: base.accent,
    };
    updateCustomColorField(field, fallbackMap[field]);
  };

  const handleAutoBalanceContrast = () => {
    updateCustomColorField('textMainColor', getAccessibleTextColor(activePalette.bgCard));
    showToast('Đã tự động cân màu chữ chuẩn WCAG!', 'success');
  };

  const handleApplyHarmonicToAreas = () => {
    onApplyHarmonicPalette?.(currentPalette.areaColors);
    onUpdateSettings({ activeHarmonicPalette: currentPalette.areaColors, accentColor: currentPalette.accentColor });
  };

  const handleApplyHarmonicToTheme = () => {
    onUpdateSettings({
      themePreset: 'custom',
      accentColor: currentPalette.accentColor,
      appBgColor: activePalette.isDark ? activePalette.bgApp : currentPalette.appBgTint,
      cardBgColor: activePalette.bgCard,
      headerBgColor: activePalette.bgHeader,
      textMainColor: activePalette.textMain,
      textMutedColor: activePalette.textMuted,
      borderColor: activePalette.borderColor,
      activeHarmonicPalette: currentPalette.areaColors,
    });
  };

  const handleApplyBatchColors = () => {
    if (parsedBatchColors.length === 0) return;
    onApplyHarmonicPalette?.(parsedBatchColors);
    onUpdateSettings({
      activeHarmonicPalette: parsedBatchColors,
      ...(parsedBatchColors[0] ? { accentColor: parsedBatchColors[0] } : {}),
    });
  };

  const handleUploadFontFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fontName = file.name.replace(/\.[^/.]+$/, '').trim() || 'CustomFont';
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      try {
        const fontFace = new FontFace(fontName, `url(${dataUrl})`);
        await fontFace.load();
        document.fonts.add(fontFace);
        const existingCustomFonts = settings.customFonts || [];
        onUpdateSettings({
          fontFamily: fontName,
          customFonts: [...existingCustomFonts.filter(f => f.name !== fontName), { name: fontName, source: 'file' as const, dataUrl }],
        });
        showToast(`Đã nạp font "${fontName}" thành công!`, 'success');
      } catch {
        showToast('Không thể nạp file font này.', 'error');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleScanSystemFonts = async () => {
    setIsScanningFonts(true);
    const fallback = [
      'Arial', 'Be Vietnam Pro', 'Calibri', 'Consolas', 'Courier New', 'Fira Code',
      'Georgia', 'Inter', 'JetBrains Mono', 'Lexend', 'Segoe UI', 'Tahoma', 'Verdana',
    ];
    try {
      if (window.queryLocalFonts) {
        const fonts = await window.queryLocalFonts();
        setDiscoveredFonts(Array.from(new Set(fonts.map(f => f.family))).filter(Boolean).sort());
      } else {
        setDiscoveredFonts(fallback);
      }
    } catch {
      setDiscoveredFonts(fallback);
    } finally {
      setIsScanningFonts(false);
    }
  };

  const handleApplyCustomFontName = () => {
    const trimmed = customFontInput.trim();
    if (!trimmed) return;
    const existing = settings.customFonts || [];
    const updated = existing.some(f => f.name.toLowerCase() === trimmed.toLowerCase())
      ? existing
      : [...existing, { name: trimmed, source: 'system' as const }];
    onUpdateSettings({ fontFamily: trimmed, customFonts: updated });
    setCustomFontInput('');
  };

  const handleExportThemeJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(settings, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `dailyplan_theme_${settings.themePreset}_${Date.now()}.json`);
    dlAnchor.click();
  };

  const handleImportThemeJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = evt => {
      try {
        const parsed = JSON.parse(evt.target?.result as string);
        if (validateThemeSettings(parsed)) {
          onUpdateSettings(parsed);
          showToast('Đã áp dụng Theme JSON thành công!', 'success');
        } else {
          showToast('File JSON không đúng định dạng Theme DailyPlan V2!', 'error');
        }
      } catch {
        showToast('File JSON không hợp lệ!', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const dockSide = settings.drawerDockSide || 'right';
  const sliderBind = { onPointerDown: () => setIsDraggingSlider(true), onPointerUp: () => setIsDraggingSlider(false) };
  const activePresetMeta = CANONICAL_PRESETS.find(p => p.aliases.includes(settings.themePreset));
  const activeElStyle: ElementCustomStyle = settings.customElementStyles?.[selectedElementKey] || {};
  const vis = settings.uiVisibility || {};
  const notifCfg = settings.notificationSettings || { enabled: true, leadMinutes: 15, curfewTime: '22:30', minimizeToTray: false };

  return {
    activeTab, setActiveTab, searchQuery, setSearchQuery, showAdvancedGeo, setShowAdvancedGeo,
    isDraggingSlider, selectedElementKey, setSelectedElementKey, profileNameInput, setProfileNameInput,
    editingProfileId, setEditingProfileId, editingProfileName, setEditingProfileName,
    openPaletteKey, setOpenPaletteKey, confirmResetPending, setConfirmResetPending,
    exportScope, setExportScope, seedColor, setSeedColor, warmthShift, setWarmthShift,
    batchInput, setBatchInput, discoveredFonts, customFontInput, setCustomFontInput,
    isScanningFonts, toastMessage, showToast, resetSingleField, handleSwitchDrawerTab,
    handleSelectElementRegion, matchingControls, currentPalette, parsedBatchColors,
    activePalette, contrastRatio, isContrastLow, updateCustomColorField, resetCustomColorField,
    handleAutoBalanceContrast, handleApplyHarmonicToAreas, handleApplyHarmonicToTheme,
    handleApplyBatchColors, handleUploadFontFile, handleScanSystemFonts, handleApplyCustomFontName,
    handleExportThemeJson, handleImportThemeJson,
    dockSide, sliderBind, activePresetMeta, activeElStyle, vis, notifCfg,
  };
}
