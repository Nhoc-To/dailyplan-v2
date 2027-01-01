import React from 'react';
import { Activity, ExternalLink, FileText, Globe, Layers, Repeat } from 'lucide-react';
import { SubjectClassType } from '../../types/domain';
import { formatWeeksList, generateEvenWeeks, generateOddWeeks } from '../../utils/scheduleUtils';
import { openExternalUrl } from '../../utils/urlUtils';

interface SubjectWeekSettingsSectionProps {
  startWeek: number;
  endWeek: number;
  classType: SubjectClassType;
  frequency: 'weekly' | 'even' | 'odd' | 'custom';
  setFrequency: (f: 'weekly' | 'even' | 'odd' | 'custom') => void;
  customWeeksStr: string;
  setCustomWeeksStr: (v: string) => void;
  practiceRoom: string;
  setPracticeRoom: (v: string) => void;
  practiceWeeksStr: string;
  setPracticeWeeksStr: (v: string) => void;
  onlineWeeksStr: string;
  setOnlineWeeksStr: (v: string) => void;
  onlineUrl: string;
  setOnlineUrl: (v: string) => void;
  note: string;
  setNote: (v: string) => void;
}

export const SubjectWeekSettingsSection: React.FC<SubjectWeekSettingsSectionProps> = ({
  startWeek, endWeek,
  classType,
  frequency,
  setFrequency,
  customWeeksStr,
  setCustomWeeksStr,
  practiceRoom,
  setPracticeRoom,
  practiceWeeksStr,
  setPracticeWeeksStr,
  onlineWeeksStr,
  setOnlineWeeksStr,
  onlineUrl,
  setOnlineUrl,
  note,
  setNote,
}) => (
  <>
    <div className="inline-form-field" style={{ background: 'rgba(56, 189, 248, 0.06)', padding: '5px 8px', borderRadius: '4px', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
        <span style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
          <Repeat size={10} />
          <span>Tần suất:</span>
        </span>
        <div style={{ display: 'flex', gap: 3 }}>
          {([
            { val: 'weekly', label: 'Hàng tuần' },
            { val: 'odd', label: 'Tuần lẻ' },
            { val: 'even', label: 'Tuần chẵn' },
            { val: 'custom', label: 'Tùy biến' },
          ] as const).map(f => (
            <button
              key={f.val} aria-pressed={frequency === f.val}
              type="button"
              style={{
                fontSize: '0.75rem', padding: '1px 5px', borderRadius: '3px',
                background: frequency === f.val ? 'rgba(56, 189, 248, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                border: `1px solid ${frequency === f.val ? '#38bdf8' : 'var(--border-color, #334155)'}`,
                color: frequency === f.val ? '#38bdf8' : 'var(--text-muted, #94a3b8)',
                cursor: 'pointer', fontWeight: frequency === f.val ? 700 : 500,
              }}
              onClick={() => setFrequency(f.val)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {frequency === 'custom' && (
        <input
          type="text"
          className="inline-input"
          style={{ fontSize: '0.74rem', padding: '2px 4px', marginTop: '2px' }}
          aria-label="Các tuần học tùy chọn" value={customWeeksStr}
          onChange={e => setCustomWeeksStr(e.target.value)}
          placeholder="VD: 1-8, 10, 12 (tuần học)"
        />
      )}
    </div>

    <div className="inline-form-field" style={{ background: 'rgba(34, 197, 94, 0.06)', padding: '5px 8px', borderRadius: '4px', border: '1px solid rgba(34, 197, 94, 0.25)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
        <span style={{ fontSize: '0.75rem', color: '#22c55e', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
          <Activity size={10} />
          <span>Xen kẽ TH (Lab):</span>
        </span>
        <div style={{ display: 'flex', gap: 3 }}>
          <button type="button" style={{ fontSize: '0.75rem', padding: '1px 5px', borderRadius: '3px', background: 'rgba(34, 197, 94, 0.25)', border: 'none', color: '#86efac', cursor: 'pointer' }} onClick={() => setPracticeWeeksStr(formatWeeksList(generateEvenWeeks(startWeek, endWeek)))} title="Tuần chẵn học TH">Chẵn</button>
          <button type="button" style={{ fontSize: '0.75rem', padding: '1px 5px', borderRadius: '3px', background: 'rgba(34, 197, 94, 0.25)', border: 'none', color: '#86efac', cursor: 'pointer' }} onClick={() => setPracticeWeeksStr(formatWeeksList(generateOddWeeks(startWeek, endWeek)))} title="Tuần lẻ học TH">Lẻ</button>
          <button type="button" style={{ fontSize: '0.75rem', padding: '1px 5px', borderRadius: '3px', background: 'rgba(239, 68, 68, 0.2)', border: 'none', color: '#fca5a5', cursor: 'pointer' }} onClick={() => { setPracticeWeeksStr(''); setPracticeRoom(''); }}>Tắt</button>
        </div>
      </div>
      {(practiceWeeksStr || practiceRoom) && (
        <div style={{ display: 'flex', gap: 4, marginTop: 2 }}>
          <input type="text" className="inline-input" style={{ fontSize: '0.74rem', padding: '2px 4px', flex: 1 }} value={practiceRoom} onChange={e => setPracticeRoom(e.target.value)} placeholder="Phòng Lab (VD: Lab 3)" />
          <input type="text" className="inline-input" style={{ fontSize: '0.74rem', padding: '2px 4px', flex: 1 }} aria-label="Các tuần thực hành" value={practiceWeeksStr} onChange={e => setPracticeWeeksStr(e.target.value)} placeholder="Tuần TH (VD: 2, 4, 6...)" />
        </div>
      )}
    </div>

    {(classType === 'blearning' || !!onlineWeeksStr) && (
      <div className="inline-form-field" style={{ background: 'rgba(168, 85, 247, 0.08)', padding: '5px 8px', borderRadius: '4px', border: '1px solid rgba(168, 85, 247, 0.25)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
          <span style={{ fontSize: '0.75rem', color: '#c084fc', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <Layers size={10} />
            <span>Tuần Online:</span>
          </span>
          <div style={{ display: 'flex', gap: 3 }}>
            <button type="button" style={{ fontSize: '0.75rem', padding: '1px 5px', borderRadius: '3px', background: 'rgba(168, 85, 247, 0.25)', border: 'none', color: '#e9d5ff', cursor: 'pointer' }} onClick={() => setOnlineWeeksStr(formatWeeksList(generateEvenWeeks(startWeek, endWeek)))}>Chẵn</button>
            <button type="button" style={{ fontSize: '0.75rem', padding: '1px 5px', borderRadius: '3px', background: 'rgba(168, 85, 247, 0.25)', border: 'none', color: '#e9d5ff', cursor: 'pointer' }} onClick={() => setOnlineWeeksStr(formatWeeksList(generateOddWeeks(startWeek, endWeek)))}>Lẻ</button>
            <button type="button" style={{ fontSize: '0.75rem', padding: '1px 5px', borderRadius: '3px', background: 'rgba(239, 68, 68, 0.2)', border: 'none', color: '#fca5a5', cursor: 'pointer' }} onClick={() => setOnlineWeeksStr('')}>Xóa</button>
          </div>
        </div>
        <input type="text" className="inline-input" style={{ fontSize: '0.74rem', padding: '2px 4px' }} aria-label="Các tuần trực tuyến" value={onlineWeeksStr} onChange={e => setOnlineWeeksStr(e.target.value)} placeholder="VD: 2, 4, 6, 8-12 (tuần học online)" />
      </div>
    )}

    <div className="inline-form-field">
      <div className={`inline-input-wrapper ${classType === 'online' ? 'highlight-online' : ''}`}>
        <Globe size={11} className="inline-field-icon" color={classType === 'online' ? '#3b82f6' : undefined} />
        <input type="text" className="inline-input" value={onlineUrl} onChange={e => setOnlineUrl(e.target.value)} placeholder="Link lớp học online (Teams, Zoom, Google Meet...)" />
        {onlineUrl.trim() && (
          <button type="button" className="inline-action-btn" style={{ padding: '2px 4px', cursor: 'pointer', background: 'transparent', border: 'none', color: '#38bdf8' }} onClick={() => openExternalUrl(onlineUrl)} title="Mở link trên trình duyệt mặc định (Chrome, Cốc Cốc...)">
            <ExternalLink size={11} />
          </button>
        )}
      </div>
    </div>

    <div className="inline-form-field">
      <div className="inline-input-wrapper">
        <FileText size={11} className="inline-field-icon" />
        <input type="text" className="inline-input" value={note} onChange={e => setNote(e.target.value)} placeholder="Ghi chú (Link Teams, Zoom, tài liệu...)" />
      </div>
    </div>
  </>
);
