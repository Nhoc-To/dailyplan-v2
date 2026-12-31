import React, { useState } from 'react';
import { Bell, ExternalLink, History, Palette, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  NotificationPosition,
  NotificationPresetMode,
  NotificationSettings,
  NotificationSoundMode,
  OverlayThemePalette,
} from '../../types/domain';
import { applyNotificationPreset, DEFAULT_NOTIFICATION_SETTINGS, normalizeNotificationSettings, ReminderNotification } from '../../utils/notificationScheduler';
import { playNotificationSound, stopNotificationSound } from '../../utils/notificationSound';
import { getContrastRatio } from '../../utils/colorUtils';
import { ColorWheelPopover } from '../excel/ColorWheelPicker';
import { NotificationBehaviorTab } from './NotificationBehaviorTab';
import { NotificationCardStyleTab } from './NotificationCardStyleTab';
import { NotificationHistoryTab } from './NotificationHistoryTab';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings?: NotificationSettings;
  palette: OverlayThemePalette;
  history: ReminderNotification[];
  onChangeSettings: (next: NotificationSettings) => void;
  onTestNotification: (target?: 'in_app' | 'overlay') => void;
  onCompleteTask: (taskId: string) => void;
  onSnooze: (alert: ReminderNotification, minutes: number) => void;
  onClearHistory: () => void;
  onShowToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

type ModalTab = 'behavior' | 'card' | 'history';

const CORNER_OPTIONS: { key: NotificationPosition; label: string }[] = [
  { key: 'top-left', label: 'Trên trái' },
  { key: 'top-right', label: 'Trên phải' },
  { key: 'bottom-left', label: 'Dưới trái' },
  { key: 'bottom-right', label: 'Dưới phải' },
];

const SOUND_OPTIONS: { key: NotificationSoundMode; label: string }[] = [
  { key: 'gentle_chime', label: 'Chuông êm dịu' },
  { key: 'crystal_ping', label: 'Pha lê gọn' },
  { key: 'clear_bell', label: 'Chuông rõ ràng' },
  { key: 'os_default', label: 'Âm mặc định máy tính' },
  { key: 'silent', label: 'Im lặng' },
];

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
  settings,
  palette,
  history,
  onChangeSettings,
  onTestNotification,
  onCompleteTask,
  onSnooze,
  onClearHistory,
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('behavior');
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [colorPickerState, setColorPickerState] = useState<{
    key: string;
    label: string;
    value: string;
    anchorEl: HTMLElement | null;
  } | null>(null);

  if (!isOpen) return null;

  const cfg = normalizeNotificationSettings(settings);
  const card = cfg.cardAppearance;

  const patch = (partial: Partial<NotificationSettings>) => {
    const next = normalizeNotificationSettings({
      ...cfg,
      ...partial,
      presetMode: partial.presetMode ?? 'custom',
    });
    onChangeSettings(next);
  };

  const patchCard = (partial: Partial<typeof card>) => {
    patch({ cardAppearance: { ...card, ...partial } });
  };

  const patchAccent = (key: keyof typeof card.accentColors, hex: string) => {
    patchCard({ accentColors: { ...card.accentColors, [key]: hex } });
  };

  const handleApplyPreset = (mode: NotificationPresetMode) => {
    onChangeSettings(applyNotificationPreset(mode, cfg));
  };

  const handlePreviewSound = async () => {
    if (isPreviewPlaying) {
      stopNotificationSound();
      setIsPreviewPlaying(false);
      return;
    }
    let customDataUrl: string | null = null;
    if (cfg.soundMode === 'custom_file' && cfg.customSoundFile && window.api?.getCustomSoundDataUrl) {
      customDataUrl = await window.api.getCustomSoundDataUrl(cfg.customSoundFile).catch(() => null);
    }
    setIsPreviewPlaying(true);
    playNotificationSound(cfg.soundMode, cfg.soundVolume, customDataUrl, () => {
      setIsPreviewPlaying(false);
    });
  };

  const handlePickCustomSound = async () => {
    if (!window.api?.pickCustomSound) {
      onShowToast?.('Tính năng tải tệp âm báo chỉ hoạt động trên bản ứng dụng máy tính.', 'info');
      return;
    }
    const res = await window.api.pickCustomSound();
    if (res.canceled) return;
    if (res.error || !res.customSoundFile) {
      onShowToast?.(res.error || 'Không thể tải tệp âm báo.', 'error');
      return;
    }
    patch({
      soundMode: 'custom_file',
      customSoundName: res.customSoundName,
      customSoundFile: res.customSoundFile,
    });
    onShowToast?.(`Đã chọn âm báo: ${res.customSoundName}`, 'success');
  };

  const handleRemoveCustomSound = async () => {
    if (cfg.customSoundFile && window.api?.removeCustomSound) {
      await window.api.removeCustomSound(cfg.customSoundFile).catch(() => {});
    }
    patch({
      soundMode: cfg.soundMode === 'custom_file' ? 'gentle_chime' : cfg.soundMode,
      customSoundName: undefined,
      customSoundFile: undefined,
    });
  };

  const previewBg = card.colorMode === 'custom' && card.bgColor ? card.bgColor : palette.bgCard;
  const previewText = card.colorMode === 'custom' && card.textColor ? card.textColor : palette.textMain;
  const previewBorder = card.colorMode === 'custom' && card.borderColor ? card.borderColor : palette.borderColor;
  const contrastRatio = getContrastRatio(previewBg, previewText);
  const lowContrast = card.colorMode === 'custom' && contrastRatio < 4.5;

  const openColorPicker = (key: string, label: string, value: string, el: HTMLElement) => {
    setColorPickerState({ key, label, value, anchorEl: el });
  };

  const handleColorPick = (hex: string) => {
    if (!colorPickerState) return;
    const { key } = colorPickerState;
    if (key === 'bgColor') patchCard({ bgColor: hex });
    else if (key === 'textColor') patchCard({ textColor: hex });
    else if (key === 'borderColor') patchCard({ borderColor: hex });
    else if (key === 'classAlert' || key === 'taskReminder' || key === 'deadlineReminder' || key === 'curfew') {
      patchAccent(key, hex);
    }
    setColorPickerState(prev => (prev ? { ...prev, value: hex } : null));
  };

  return (
    <div className="modal-backdrop-overlay" onClick={onClose}>
      <div className="notif-modal" onClick={e => e.stopPropagation()} role="dialog" aria-label="Tùy chỉnh thông báo">
        <div className="notif-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bell size={16} />
            <strong style={{ fontSize: 14 }}>Nhắc lịch & Tùy chỉnh thẻ thông báo</strong>
          </div>
          <button type="button" className="notif-btn" onClick={onClose} aria-label="Đóng">
            <X size={14} />
          </button>
        </div>

        <div className="notif-modal-tabs">
          <button type="button" className={`notif-tab-btn ${activeTab === 'behavior' ? 'active' : ''}`} onClick={() => setActiveTab('behavior')}>
            <Bell size={13} /> Cách nhắc lịch
          </button>
          <button type="button" className={`notif-tab-btn ${activeTab === 'card' ? 'active' : ''}`} onClick={() => setActiveTab('card')}>
            <Palette size={13} /> Màu sắc & cỡ thẻ
          </button>
          <button type="button" className={`notif-tab-btn ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
            <History size={13} /> Lịch sử nhắc ({history.length})
          </button>
        </div>

        <div className="notif-modal-body">
          {activeTab === 'behavior' && (
            <NotificationBehaviorTab
              cfg={cfg}
              isPreviewPlaying={isPreviewPlaying}
              cornerOptions={CORNER_OPTIONS}
              soundOptions={SOUND_OPTIONS}
              onPatch={patch}
              onApplyPreset={handleApplyPreset}
              onPreviewSound={handlePreviewSound}
              onPickCustomSound={handlePickCustomSound}
              onRemoveCustomSound={handleRemoveCustomSound}
            />
          )}

          {activeTab === 'card' && (
            <NotificationCardStyleTab
              cfg={cfg}
              card={card}
              palette={palette}
              previewBg={previewBg}
              previewText={previewText}
              previewBorder={previewBorder}
              contrastRatio={contrastRatio}
              lowContrast={lowContrast}
              onPatch={patch}
              onPatchCard={patchCard}
              onOpenColorPicker={openColorPicker}
            />
          )}

          {activeTab === 'history' && (
            <NotificationHistoryTab
              history={history}
              snoozeDefaultMinutes={cfg.snoozeDefaultMinutes}
              onCompleteTask={onCompleteTask}
              onSnooze={onSnooze}
              onClearHistory={onClearHistory}
            />
          )}
        </div>

        <div className="notif-modal-footer">
          <button type="button" className="notif-btn" onClick={() => onChangeSettings(DEFAULT_NOTIFICATION_SETTINGS)}>
            <RotateCcw size={12} /> Đặt lại tất cả
          </button>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="notif-btn" onClick={() => onTestNotification('in_app')}>
              <Sparkles size={12} /> Xem thử ngay
            </button>
            <button type="button" className="notif-btn" onClick={() => onTestNotification('overlay')}>
              <ExternalLink size={12} /> Thử thẻ ngoài màn hình
            </button>
            <button type="button" className="notif-btn primary" onClick={onClose}>
              Xong
            </button>
          </div>
        </div>
      </div>

      {colorPickerState && (
        <ColorWheelPopover
          isOpen={Boolean(colorPickerState)}
          anchorEl={colorPickerState.anchorEl}
          label={colorPickerState.label}
          value={colorPickerState.value}
          onChange={handleColorPick}
          onClose={() => setColorPickerState(null)}
        />
      )}
    </div>
  );
};
