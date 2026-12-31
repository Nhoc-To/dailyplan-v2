import React from 'react';
import { Bell, RotateCcw } from 'lucide-react';
import { NotificationSettings } from '../../types/domain';
import { DEFAULT_NOTIFICATION_CARD_APPEARANCE } from '../../utils/notificationScheduler';
import { getAccessibleTextColor } from '../../utils/colorUtils';

interface NotificationCardStyleTabProps {
  cfg: ReturnType<typeof import('../../utils/notificationScheduler').normalizeNotificationSettings>;
  card: any;
  palette: { isDark: boolean; bgCard: string; textMain: string; textMuted: string; borderColor: string; accent: string };
  previewBg: string;
  previewText: string;
  previewBorder: string;
  contrastRatio: number;
  lowContrast: boolean;
  onPatch: (next: Partial<NotificationSettings>) => void;
  onPatchCard: (next: any) => void;
  onOpenColorPicker: (key: string, label: string, val: string, el: HTMLElement) => void;
}

export const NotificationCardStyleTab: React.FC<NotificationCardStyleTabProps> = ({
  cfg, card, palette, previewBg, previewText, previewBorder, contrastRatio, lowContrast,
  onPatch, onPatchCard, onOpenColorPicker,
}) => (
  <>
    <div className="notif-section">
      <div className="notif-section-title">
        <span>Màu sắc thẻ thông báo</span>
        <div className="notif-row-controls">
          <button type="button" className={`qb-chip ${card.colorMode === 'theme' ? 'active' : ''}`} onClick={() => onPatchCard({ colorMode: 'theme' })}>Theo giao diện app</button>
          <button type="button" className={`qb-chip ${card.colorMode === 'custom' ? 'active' : ''}`} onClick={() => onPatchCard({ colorMode: 'custom', bgColor: card.bgColor || palette.bgCard, textColor: card.textColor || palette.textMain, borderColor: card.borderColor || palette.borderColor })}>Tự chọn màu riêng</button>
        </div>
      </div>

      {card.colorMode === 'custom' && (
        <>
          <div className="notif-slider-grid">
            {[
              { key: 'bgColor', label: 'Màu nền thẻ', val: previewBg },
              { key: 'textColor', label: 'Màu chữ chính', val: previewText },
              { key: 'borderColor', label: 'Màu viền thẻ', val: previewBorder },
            ].map(row => (
              <div key={row.key} className="notif-color-row">
                <span>{row.label}</span>
                <button type="button" className="notif-color-btn" onClick={e => onOpenColorPicker(row.key, row.label, row.val, e.currentTarget)}>
                  <span className="notif-color-dot" style={{ background: row.val }} />
                  <span>{row.val.toUpperCase()}</span>
                </button>
              </div>
            ))}
          </div>
          {lowContrast && (
            <div className="notif-contrast-warn">
              <span>Độ rõ chữ đang thấp ({contrastRatio.toFixed(1)}:1). Nên chọn chữ dễ đọc hơn.</span>
              <button type="button" className="qb-chip" onClick={() => onPatchCard({ textColor: getAccessibleTextColor(previewBg) })}>Tự cân màu chữ</button>
            </div>
          )}
        </>
      )}

      <div className="notif-slider-grid">
        {[
          { key: 'classAlert', label: 'Dải màu Lịch học', val: card.accentColors.classAlert },
          { key: 'taskReminder', label: 'Dải màu Việc cá nhân', val: card.accentColors.taskReminder },
          { key: 'deadlineReminder', label: 'Dải màu Sắp hết giờ', val: card.accentColors.deadlineReminder },
          { key: 'curfew', label: 'Dải màu Nghỉ ngơi tối', val: card.accentColors.curfew },
        ].map(row => (
          <div key={row.key} className="notif-color-row">
            <span>{row.label}</span>
            <button type="button" className="notif-color-btn" onClick={e => onOpenColorPicker(row.key, row.label, row.val, e.currentTarget)}>
              <span className="notif-color-dot" style={{ background: row.val }} />
              <span>{row.val.toUpperCase()}</span>
            </button>
          </div>
        ))}
      </div>
    </div>

    <div className="notif-section">
      <div className="notif-section-title">
        <span>Kích thước, bo góc & hiển thị</span>
        <div className="notif-row-controls">
          <button type="button" className={`qb-chip ${cfg.displayStyle === 'full' ? 'active' : ''}`} onClick={() => onPatch({ displayStyle: 'full' })}>Đầy đủ</button>
          <button type="button" className={`qb-chip ${cfg.displayStyle === 'compact' ? 'active' : ''}`} onClick={() => onPatch({ displayStyle: 'compact' })}>Thu gọn</button>
        </div>
      </div>
      <div className="notif-slider-grid">
        <label className="notif-slider-item"><span className="notif-slider-item-head"><span>Độ rộng thẻ</span><strong>{card.widthPx}px</strong></span><input type="range" min={300} max={460} value={card.widthPx} onChange={e => onPatchCard({ widthPx: Number(e.target.value) })} /></label>
        <label className="notif-slider-item"><span className="notif-slider-item-head"><span>Cỡ chữ</span><strong>{card.fontSizePx}px</strong></span><input type="range" min={11} max={16} value={card.fontSizePx} onChange={e => onPatchCard({ fontSizePx: Number(e.target.value) })} /></label>
        <label className="notif-slider-item"><span className="notif-slider-item-head"><span>Bo góc</span><strong>{card.borderRadiusPx}px</strong></span><input type="range" min={4} max={24} value={card.borderRadiusPx} onChange={e => onPatchCard({ borderRadiusPx: Number(e.target.value) })} /></label>
        <label className="notif-slider-item"><span className="notif-slider-item-head"><span>Độ đậm nền</span><strong>{card.opacityPercent}%</strong></span><input type="range" min={75} max={100} value={card.opacityPercent} onChange={e => onPatchCard({ opacityPercent: Number(e.target.value) })} /></label>
        <label className="notif-slider-item"><span className="notif-slider-item-head"><span>Độ mờ kính</span><strong>{card.backdropBlurPx}px</strong></span><input type="range" min={0} max={20} value={card.backdropBlurPx} onChange={e => onPatchCard({ backdropBlurPx: Number(e.target.value) })} /></label>
        <label className="notif-slider-item"><span className="notif-slider-item-head"><span>Khoảng cách mép</span><strong>{card.edgeOffsetPx}px</strong></span><input type="range" min={8} max={40} value={card.edgeOffsetPx} onChange={e => onPatchCard({ edgeOffsetPx: Number(e.target.value) })} /></label>
      </div>
      <div className="notif-row">
        <label className="notif-toggle-label"><input type="checkbox" checked={card.showCountdownBar} onChange={e => onPatchCard({ showCountdownBar: e.target.checked })} /><span>Hiện thanh đếm ngược tự ẩn</span></label>
        <div className="notif-row-controls">
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Số thẻ tối đa cùng lúc:</span>
          {([1, 2, 3, 4] as const).map(n => (
            <button key={n} type="button" className={`qb-chip ${card.maxVisibleCards === n ? 'active' : ''}`} onClick={() => onPatchCard({ maxVisibleCards: n })}>{n}</button>
          ))}
        </div>
      </div>
    </div>

    <div className="notif-section">
      <div className="notif-section-title">
        <span>Xem trước trực tiếp</span>
        <button type="button" className="qb-chip" onClick={() => onPatchCard({ ...DEFAULT_NOTIFICATION_CARD_APPEARANCE })}><RotateCcw size={11} /> Đặt lại mặc định</button>
      </div>
      <div className="notif-preview-box">
        <div style={{
          position: 'relative', width: card.widthPx, maxWidth: '100%',
          padding: cfg.displayStyle === 'compact' ? '8px 10px' : '11px 12px',
          borderRadius: card.borderRadiusPx, fontSize: card.fontSizePx,
          background: previewBg, color: previewText, border: `1px solid ${previewBorder}`,
          borderLeft: `4px solid ${card.accentColors.taskReminder}`, opacity: card.opacityPercent / 100,
          backdropFilter: `blur(${card.backdropBlurPx}px)`, boxShadow: '0 10px 24px rgba(0,0,0,0.28)',
          overflow: 'hidden', display: 'flex', alignItems: cfg.displayStyle === 'compact' ? 'center' : 'flex-start', gap: 10,
        }}>
          <div className="reminder-card-icon" style={{
            color: card.accentColors.taskReminder,
            width: cfg.displayStyle === 'compact' ? 24 : 30,
            height: cfg.displayStyle === 'compact' ? 24 : 30,
            borderRadius: cfg.displayStyle === 'compact' ? 7 : 9,
          }}>
            <Bell size={cfg.displayStyle === 'compact' ? 13 : 16} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, marginBottom: cfg.displayStyle === 'compact' ? 0 : 3 }}>Sắp tới giờ: Ôn tập chương 4</div>
            {cfg.displayStyle !== 'compact' && (
              <>
                <div style={{ fontSize: '0.88em', opacity: 0.8 }}>14:00 - 15:30 • Phòng tự học</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, background: card.accentColors.taskReminder, color: '#0b1220' }}>✓ Đã xong</span>
                  {cfg.snoozeEnabled && (
                    <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600, border: '1px solid rgba(148,163,184,0.4)' }}>Nhắc lại {cfg.snoozeDefaultMinutes}p ▾</span>
                  )}
                </div>
              </>
            )}
            {card.showCountdownBar && cfg.autoDismissSeconds > 0 && (
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, background: 'rgba(148,163,184,0.2)' }}>
                <div style={{ width: '65%', height: '100%', background: card.accentColors.taskReminder }} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  </>
);
