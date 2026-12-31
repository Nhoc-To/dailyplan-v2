import type { DrawerContext } from '../AppearanceDrawer';
import React from 'react';
import { RotateCcw, Type, Upload } from 'lucide-react';
import { VIETNAMESE_FONTS } from './drawerConstants';

export const TypographyTab: React.FC<{ ctx: DrawerContext }> = ({ ctx }) => {
  const {
    settings, onUpdateSettings, sliderBind, resetSingleField, handleUploadFontFile,
    handleScanSystemFonts, isScanningFonts, customFontInput, setCustomFontInput,
    handleApplyCustomFontName, discoveredFonts,
  } = ctx;

  return (
    <>
            <span className="drawer-section-title">THẺ FONT CHỮ TỐI ƯU TIẾNG VIỆT</span>
            <div className="typography-cards-grid">
              {VIETNAMESE_FONTS.map(f => {
                const isSelected = settings.fontFamily.toLowerCase() === f.name.toLowerCase();
                return (
                  <div
                    key={f.name}
                    className={`font-studio-card ${isSelected ? 'active' : ''}`}
                    onClick={() => onUpdateSettings({ fontFamily: f.name })}
                    style={{ fontFamily: `'${f.name}', sans-serif` }}
                  >
                    <div className="font-card-top">
                      <span className="font-family-name">{f.name}</span>
                      <span className="font-cat-tag">{f.category}</span>
                    </div>
                    <p className="font-sample-sentence">Lập kế hoạch hôm nay, vững bước ngày mai.</p>
                    <span className="font-desc-caption">{f.desc}</span>
                  </div>
                );
              })}
            </div>

            <span className="drawer-section-title" style={{ marginTop: 8 }}>NẠP FONT CÁ NHÂN</span>
            <div className="drawer-action-btn-row">
              <label className="drawer-secondary-btn" style={{ flex: 1, cursor: 'pointer' }}>
                <Upload size={13} />
                <span>Nạp file (.ttf/.woff2)</span>
                <input type="file" accept=".ttf,.woff,.woff2,.otf" style={{ display: 'none' }} onChange={handleUploadFontFile} />
              </label>

              <button type="button" className="drawer-secondary-btn" style={{ flex: 1 }} onClick={handleScanSystemFonts} disabled={isScanningFonts}>
                <Type size={13} />
                <span>{isScanningFonts ? 'Đang quét...' : 'Quét font máy'}</span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="text"
                className="font-dropdown-select"
                style={{ flex: 1 }}
                placeholder="Nhập tên font hệ thống..."
                value={customFontInput}
                onChange={e => setCustomFontInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleApplyCustomFontName()}
              />
              <button type="button" className="drawer-secondary-btn" style={{ flex: '0 0 auto' }} onClick={handleApplyCustomFontName}>Áp dụng</button>
            </div>

            {discoveredFonts.length > 0 && (
              <select className="font-dropdown-select" onChange={e => e.target.value && onUpdateSettings({ fontFamily: e.target.value })} value={settings.fontFamily}>
                <option value="">-- Chọn font hệ thống ({discoveredFonts.length} font) --</option>
                {discoveredFonts.map((f: string) => (<option key={f} value={f}>{f}</option>))}
              </select>
            )}

            <span className="drawer-section-title" style={{ marginTop: 8 }}>KÍCH THƯỚC CHỮ (FONT SIZES)</span>
            <div className="control-item-card">
              <div className="control-label-row">
                <span>Cỡ chữ nền ứng dụng:</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span className="control-value-badge">{settings.fontSizeBase}px</span>
                  <button type="button" className="control-reset-mini-btn" onClick={() => resetSingleField('fontSizeBase')} title="Reset"><RotateCcw size={10} /></button>
                </div>
              </div>
              <input type="range" className="lms-slider" min="11" max="16" value={settings.fontSizeBase} onChange={e => onUpdateSettings({ fontSizeBase: Number(e.target.value) })} {...sliderBind} />

              <div className="control-label-row">
                <span>Cỡ chữ ô công việc:</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span className="control-value-badge">{settings.taskFontSize}px</span>
                  <button type="button" className="control-reset-mini-btn" onClick={() => resetSingleField('taskFontSize')} title="Reset"><RotateCcw size={10} /></button>
                </div>
              </div>
              <input type="range" className="lms-slider" min="10" max="15" value={settings.taskFontSize} onChange={e => onUpdateSettings({ taskFontSize: Number(e.target.value) })} {...sliderBind} />
            </div>

            <span className="drawer-section-title" style={{ marginTop: 8 }}>PHÔNG CHỮ HIỂN THỊ GIỜ & SỐ</span>
            <div className="control-item-card">
              <div className="control-label-row">
                <span>Font giờ & số liệu:</span>
                <button type="button" className="control-reset-mini-btn" onClick={() => resetSingleField('fontMono')} title="Reset"><RotateCcw size={10} /></button>
              </div>
              <select className="font-dropdown-select" value={settings.fontMono || 'JetBrains Mono'} onChange={e => onUpdateSettings({ fontMono: e.target.value })}>
                <option value="JetBrains Mono">JetBrains Mono (Khuyên dùng)</option>
                <option value="Fira Code">Fira Code (Ligatures)</option>
                <option value="Consolas">Consolas (Hệ thống Windows)</option>
                <option value="Courier New">Courier New (Cổ điển)</option>
              </select>
            </div>
          </>
  );
};
