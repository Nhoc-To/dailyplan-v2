import React from 'react';
import { Play, Square, Trash2, Upload, Volume2 } from 'lucide-react';
import { NotificationPosition, NotificationPresetMode, NotificationSettings, NotificationSoundMode } from '../../types/domain';

interface NotificationBehaviorTabProps {
  cfg: ReturnType<typeof import('../../utils/notificationScheduler').normalizeNotificationSettings>;
  isPreviewPlaying: boolean;
  cornerOptions: { key: NotificationPosition; label: string }[];
  soundOptions: { key: NotificationSoundMode; label: string }[];
  onPatch: (next: Partial<NotificationSettings>) => void;
  onApplyPreset: (mode: NotificationPresetMode) => void;
  onPreviewSound: () => void;
  onPickCustomSound: () => void;
  onRemoveCustomSound: () => void;
}

export const NotificationBehaviorTab: React.FC<NotificationBehaviorTabProps> = ({
  cfg, isPreviewPlaying, cornerOptions, soundOptions,
  onPatch, onApplyPreset, onPreviewSound, onPickCustomSound, onRemoveCustomSound,
}) => (
  <>
    <div className="notif-section">
      <div className="notif-section-title">
        <span>Chế độ gợi ý nhanh</span>
        <label className="notif-toggle-label">
          <input type="checkbox" checked={cfg.enabled} onChange={e => onPatch({ enabled: e.target.checked })} />
          <span>Bật nhắc lịch</span>
        </label>
      </div>
      <div className="notif-preset-grid">
        <button type="button" className={`notif-preset-card ${cfg.presetMode === 'balanced' ? 'active' : ''}`} onClick={() => onApplyPreset('balanced')}>
          <strong>Chuẩn hằng ngày</strong>
          <span>Cân bằng cả trong app & trên màn hình</span>
        </button>
        <button type="button" className={`notif-preset-card ${cfg.presetMode === 'focus' ? 'active' : ''}`} onClick={() => onApplyPreset('focus')}>
          <strong>Nhẹ nhàng tập trung</strong>
          <span>Thẻ thu gọn, im lặng, ít gián đoạn</span>
        </button>
        <button type="button" className={`notif-preset-card ${cfg.presetMode === 'strict' ? 'active' : ''}`} onClick={() => onApplyPreset('strict')}>
          <strong>Không bỏ lỡ</strong>
          <span>Nhắc thêm đúng giờ bắt đầu, giữ thẻ</span>
        </button>
      </div>
    </div>

    <div className="notif-section">
      <div className="notif-section-title">Nơi hiển thị & vị trí 4 góc</div>
      <div className="notif-row" style={{ alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label className="notif-toggle-label"><input type="checkbox" checked={cfg.channelDesktopOverlay} onChange={e => onPatch({ channelDesktopOverlay: e.target.checked })} /><span>Hiện thẻ nổi trên màn hình</span></label>
          <label className="notif-toggle-label"><input type="checkbox" checked={cfg.channelInApp} onChange={e => onPatch({ channelInApp: e.target.checked })} /><span>Hiện thẻ trong ứng dụng</span></label>
          <label className="notif-toggle-label"><input type="checkbox" checked={cfg.channelOs} onChange={e => onPatch({ channelOs: e.target.checked })} /><span>Lưu vào thông báo máy tính</span></label>
          <label className="notif-toggle-label"><input type="checkbox" checked={cfg.minimizeToTray} onChange={e => onPatch({ minimizeToTray: e.target.checked })} /><span>Vẫn chạy ngầm khi bấm đóng ✕</span></label>
        </div>
        <div className="notif-corner-grid" aria-label="Chọn góc màn hình">
          {cornerOptions.map(c => (
            <button key={c.key} type="button" className={`notif-corner-btn ${cfg.position === c.key ? 'active' : ''}`} onClick={() => onPatch({ position: c.key })}>{c.label}</button>
          ))}
        </div>
      </div>
    </div>

    <div className="notif-section">
      <div className="notif-section-title">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Volume2 size={14} /> Âm báo & âm lượng</span>
        <button type="button" className="notif-btn" onClick={onPreviewSound}>
          {isPreviewPlaying ? <Square size={11} /> : <Play size={11} />}
          <span>{isPreviewPlaying ? 'Dừng' : 'Nghe thử'}</span>
        </button>
      </div>
      <div className="notif-sound-grid">
        {soundOptions.map(opt => (
          <button key={opt.key} type="button" className={`qb-chip ${cfg.soundMode === opt.key ? 'active' : ''}`} onClick={() => onPatch({ soundMode: opt.key })}>{opt.label}</button>
        ))}
        <button type="button" className={`qb-chip ${cfg.soundMode === 'custom_file' ? 'active' : ''}`} onClick={onPickCustomSound}>
          <Upload size={11} /> Tải âm báo từ máy...
        </button>
      </div>
      {cfg.customSoundName && (
        <div className="notif-row">
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Tệp riêng: <strong>{cfg.customSoundName}</strong> (tự tắt sau tối đa 8 giây)</span>
          <button type="button" className="qb-chip" onClick={onRemoveCustomSound}><Trash2 size={11} /> Gỡ tệp</button>
        </div>
      )}
      <div className="notif-row">
        <span>Âm lượng</span>
        <div className="notif-row-controls" style={{ flex: 1, maxWidth: 260 }}>
          <input type="range" min={0} max={100} value={cfg.soundVolume} onChange={e => onPatch({ soundVolume: Number(e.target.value) })} style={{ flex: 1 }} />
          <span style={{ width: 38, textAlign: 'right', fontSize: 12 }}>{cfg.soundVolume}%</span>
        </div>
      </div>
    </div>

    <div className="notif-section">
      <div className="notif-section-title">Thời gian nhắc linh hoạt & nguồn nhắc</div>
      <div className="notif-row">
        <label className="notif-toggle-label"><input type="checkbox" checked={cfg.notifyPersonalTasksEnabled} onChange={e => onPatch({ notifyPersonalTasksEnabled: e.target.checked })} /><span>Nhắc trước việc cá nhân (phút)</span></label>
        <div className="notif-row-controls">
          {[5, 10, 15, 30, 60].map(m => (<button key={m} type="button" className={`qb-chip ${cfg.leadMinutes === m ? 'active' : ''}`} onClick={() => onPatch({ leadMinutes: m })}>{m}p</button>))}
          <input type="number" min={1} max={180} className="notif-num-input" value={cfg.leadMinutes} onChange={e => onPatch({ leadMinutes: Number(e.target.value) })} />
        </div>
      </div>
      <div className="notif-row">
        <label className="notif-toggle-label"><input type="checkbox" checked={cfg.notifyScheduleEnabled} onChange={e => onPatch({ notifyScheduleEnabled: e.target.checked })} /><span>Nhắc trước lịch học (phút)</span></label>
        <div className="notif-row-controls">
          {[10, 15, 30, 45, 60].map(m => (<button key={m} type="button" className={`qb-chip ${cfg.scheduleLeadMinutes === m ? 'active' : ''}`} onClick={() => onPatch({ scheduleLeadMinutes: m })}>{m}p</button>))}
          <input type="number" min={1} max={180} className="notif-num-input" value={cfg.scheduleLeadMinutes} onChange={e => onPatch({ scheduleLeadMinutes: Number(e.target.value) })} />
        </div>
      </div>
      <div className="notif-row">
        <label className="notif-toggle-label"><input type="checkbox" checked={cfg.atStartEnabled} onChange={e => onPatch({ atStartEnabled: e.target.checked })} /><span>Nhắc thêm đúng lúc bắt đầu (0 phút)</span></label>
        <label className="notif-toggle-label">
          <input type="checkbox" checked={cfg.beforeDeadlineEnabled} onChange={e => onPatch({ beforeDeadlineEnabled: e.target.checked })} />
          <span>Trước khi hết giờ</span>
          <input type="number" min={1} max={180} className="notif-num-input" value={cfg.deadlineLeadMinutes} onChange={e => onPatch({ deadlineLeadMinutes: Number(e.target.value) })} />
          <span>phút</span>
        </label>
      </div>
      <div className="notif-row">
        <label className="notif-toggle-label">
          <input type="checkbox" checked={cfg.curfewEnabled} onChange={e => onPatch({ curfewEnabled: e.target.checked })} />
          <span>Nhắc nghỉ ngơi tối lúc</span>
          <input type="time" className="notif-time-input" value={cfg.curfewTime} onChange={e => onPatch({ curfewTime: e.target.value })} />
        </label>
        <label className="notif-toggle-label">
          <input type="checkbox" checked={cfg.curfewPreAlertEnabled} onChange={e => onPatch({ curfewPreAlertEnabled: e.target.checked })} />
          <span>Báo sớm</span>
          <input type="number" min={1} max={180} className="notif-num-input" value={cfg.curfewPreLeadMinutes} onChange={e => onPatch({ curfewPreLeadMinutes: Number(e.target.value) })} />
          <span>phút</span>
        </label>
      </div>
      <div className="notif-row">
        <label className="notif-toggle-label"><input type="checkbox" checked={cfg.snoozeEnabled} onChange={e => onPatch({ snoozeEnabled: e.target.checked })} /><span>Hiện nút Nhắc lại trên thẻ</span></label>
        <div className="notif-row-controls">
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Mức mặc định:</span>
          {[5, 10, 15, 30].map(m => (<button key={m} type="button" className={`qb-chip ${cfg.snoozeDefaultMinutes === m ? 'active' : ''}`} onClick={() => onPatch({ snoozeDefaultMinutes: m })}>{m}p</button>))}
        </div>
      </div>
      <div className="notif-row">
        <span>Tự ẩn thẻ sau</span>
        <div className="notif-row-controls">
          {[{ v: 5, l: '5s' }, { v: 10, l: '10s' }, { v: 15, l: '15s' }, { v: 30, l: '30s' }, { v: 0, l: 'Giữ nguyên' }].map(opt => (
            <button key={opt.v} type="button" className={`qb-chip ${cfg.autoDismissSeconds === opt.v ? 'active' : ''}`} onClick={() => onPatch({ autoDismissSeconds: opt.v })}>{opt.l}</button>
          ))}
        </div>
      </div>
      <div className="notif-row">
        <label className="notif-toggle-label"><input type="checkbox" checked={cfg.quietHoursEnabled} onChange={e => onPatch({ quietHoursEnabled: e.target.checked })} /><span>Giờ nghỉ tự động (không nhắc)</span></label>
        <div className="notif-row-controls">
          <input type="time" className="notif-time-input" value={cfg.quietHoursStart} onChange={e => onPatch({ quietHoursStart: e.target.value })} />
          <span>→</span>
          <input type="time" className="notif-time-input" value={cfg.quietHoursEnd} onChange={e => onPatch({ quietHoursEnd: e.target.value })} />
        </div>
      </div>
    </div>
  </>
);
