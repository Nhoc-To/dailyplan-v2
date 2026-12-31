import type { DrawerContext } from '../AppearanceDrawer';
import React from 'react';
import { AlertTriangle, Bookmark, Pencil, ShieldCheck, Trash2 } from 'lucide-react';
import { getPresetPalette } from '../../../utils/themeApplier';
import { ColorHexRow } from './ColorHexRow';
import { CANONICAL_PRESETS } from './drawerConstants';

export const ThemeTab: React.FC<{ ctx: DrawerContext }> = ({ ctx }) => {
  const {
    settings, activePalette, contrastRatio, isContrastLow, activePresetMeta, openPaletteKey,
    setOpenPaletteKey, updateCustomColorField, resetCustomColorField, onUpdateSettings, showToast,
    profileNameInput, setProfileNameInput, onSaveProfile, editingProfileId, setEditingProfileId,
    editingProfileName, setEditingProfileName, onRenameProfile, onApplyProfile, onUpdateProfile,
    onDeleteProfile, seedColor, setSeedColor, warmthShift, setWarmthShift, currentPalette,
    handleApplyHarmonicToAreas, handleApplyHarmonicToTheme, handleAutoBalanceContrast, batchInput,
    setBatchInput, parsedBatchColors, handleApplyBatchColors, sliderBind,
  } = ctx;

  return (
    <>
            <div className="custom-palette-header-row">
              <span className="drawer-section-title" style={{ margin: 0 }}>TỰ CHỈNH BẢNG MÀU TOÀN CỤC</span>
              <span className="custom-status-badge">
                {settings.themePreset === 'custom' || !activePresetMeta ? 'Tùy chỉnh (Custom)' : activePresetMeta.name}
              </span>
            </div>

            <div className={`wcag-guard-box ${isContrastLow ? 'is-warning' : ''}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {isContrastLow ? <AlertTriangle size={14} color="#f59e0b" /> : <ShieldCheck size={14} color="#10b981" />}
                <span>
                  Tương phản / Độ rõ chữ: <strong>{contrastRatio}:1</strong> ({contrastRatio >= 7 ? 'Rất rõ' : contrastRatio >= 4.5 ? 'Đạt chuẩn' : 'Hơi thấp'})
                </span>
              </div>
              {isContrastLow && (
                <button type="button" className="wcag-fix-btn" onClick={handleAutoBalanceContrast}>
                  Cân màu chữ
                </button>
              )}
            </div>

            <div className="control-item-card">
              <div className="custom-palette-list">
                <ColorHexRow label="Nền ứng dụng" value={activePalette.bgApp} onChangeHex={hex => updateCustomColorField('appBgColor', hex)} onReset={() => resetCustomColorField('appBgColor')} isPaletteOpen={openPaletteKey === 'appBgColor'} onTogglePalette={() => setOpenPaletteKey(p => (p === 'appBgColor' ? null : 'appBgColor'))} onClosePalette={() => setOpenPaletteKey(null)} />
                <ColorHexRow label="Nền thẻ / ô" value={activePalette.bgCard} onChangeHex={hex => updateCustomColorField('cardBgColor', hex)} onReset={() => resetCustomColorField('cardBgColor')} isPaletteOpen={openPaletteKey === 'cardBgColor'} onTogglePalette={() => setOpenPaletteKey(p => (p === 'cardBgColor' ? null : 'cardBgColor'))} onClosePalette={() => setOpenPaletteKey(null)} />
                <ColorHexRow label="Thanh Header / Menu" value={activePalette.bgHeader} onChangeHex={hex => updateCustomColorField('headerBgColor', hex)} onReset={() => resetCustomColorField('headerBgColor')} isPaletteOpen={openPaletteKey === 'headerBgColor'} onTogglePalette={() => setOpenPaletteKey(p => (p === 'headerBgColor' ? null : 'headerBgColor'))} onClosePalette={() => setOpenPaletteKey(null)} />
                <ColorHexRow label="Chữ chính" value={activePalette.textMain} onChangeHex={hex => updateCustomColorField('textMainColor', hex)} onReset={() => resetCustomColorField('textMainColor')} isPaletteOpen={openPaletteKey === 'textMainColor'} onTogglePalette={() => setOpenPaletteKey(p => (p === 'textMainColor' ? null : 'textMainColor'))} onClosePalette={() => setOpenPaletteKey(null)} />
                <ColorHexRow label="Chữ phụ" value={activePalette.textMuted} onChangeHex={hex => updateCustomColorField('textMutedColor', hex)} onReset={() => resetCustomColorField('textMutedColor')} isPaletteOpen={openPaletteKey === 'textMutedColor'} onTogglePalette={() => setOpenPaletteKey(p => (p === 'textMutedColor' ? null : 'textMutedColor'))} onClosePalette={() => setOpenPaletteKey(null)} />
                <ColorHexRow label="Đường viền" value={activePalette.borderColor} onChangeHex={hex => updateCustomColorField('borderColor', hex)} onReset={() => resetCustomColorField('borderColor')} isPaletteOpen={openPaletteKey === 'borderColor'} onTogglePalette={() => setOpenPaletteKey(p => (p === 'borderColor' ? null : 'borderColor'))} onClosePalette={() => setOpenPaletteKey(null)} />
                <ColorHexRow label="Màu nhấn (Accent)" value={activePalette.accent} onChangeHex={hex => updateCustomColorField('accentColor', hex)} onReset={() => resetCustomColorField('accentColor')} isPaletteOpen={openPaletteKey === 'accentColor'} onTogglePalette={() => setOpenPaletteKey(p => (p === 'accentColor' ? null : 'accentColor'))} onClosePalette={() => setOpenPaletteKey(null)} />
              </div>
            </div>

            <span className="drawer-section-title" style={{ marginTop: 8 }}>KIỂU NỀN & CHẤT LIỆU THẺ</span>
            <div className="control-item-card" style={{ gap: 8 }}>
              <div className="drawer-action-btn-row">
                <button
                  type="button"
                  className={`surface-style-btn ${(settings.appBgMode || 'solid') === 'solid' ? 'active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => onUpdateSettings({ appBgMode: 'solid' })}
                >
                  Đơn sắc (Solid)
                </button>
                <button
                  type="button"
                  className={`surface-style-btn ${settings.appBgMode === 'gradient' ? 'active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => onUpdateSettings({ appBgMode: 'gradient', appBgGradientEnd: settings.appBgGradientEnd || activePalette.bgSubtle, appBgGradientAngle: settings.appBgGradientAngle ?? 135 })}
                >
                  Gradient 2 màu
                </button>
              </div>

              {settings.appBgMode === 'gradient' && (
                <>
                  <ColorHexRow
                    label="Màu đích Gradient"
                    value={settings.appBgGradientEnd || activePalette.bgSubtle}
                    onChangeHex={hex => onUpdateSettings({ appBgMode: 'gradient', appBgGradientEnd: hex })}
                    onReset={() => onUpdateSettings({ appBgGradientEnd: activePalette.bgSubtle, appBgGradientAngle: 135 })}
                    isPaletteOpen={openPaletteKey === 'appBgGradientEnd'}
                    onTogglePalette={() => setOpenPaletteKey(p => (p === 'appBgGradientEnd' ? null : 'appBgGradientEnd'))}
                    onClosePalette={() => setOpenPaletteKey(null)}
                  />
                  <div className="control-label-row">
                    <span>Góc đổ Gradient:</span>
                    <span className="control-value-badge">{settings.appBgGradientAngle ?? 135}°</span>
                  </div>
                  <input
                    type="range"
                    className="lms-slider"
                    min="0"
                    max="360"
                    value={settings.appBgGradientAngle ?? 135}
                    onChange={e => onUpdateSettings({ appBgGradientAngle: Number(e.target.value) })}
                    {...sliderBind}
                  />
                </>
              )}

              <div className="control-label-row" style={{ marginTop: 2 }}>
                <span>Chất liệu thẻ toàn cục:</span>
              </div>
              <div className="surface-style-grid">
                {[
                  { key: 'flat' as const, label: 'Phẳng (Flat)' },
                  { key: 'elevated' as const, label: 'Nổi nhẹ' },
                  { key: 'glass' as const, label: 'Kính mờ (Glass)' },
                ].map(st => (
                  <button
                    key={st.key}
                    type="button"
                    className={`surface-style-btn ${(settings.cardSurfaceStyle || 'elevated') === st.key ? 'active' : ''}`}
                    onClick={() => onUpdateSettings({ cardSurfaceStyle: st.key })}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <span className="drawer-section-title" style={{ marginTop: 8 }}>MẪU KHỞI ĐIỂM NHANH (7 PRESET)</span>
            <div className="preset-starter-strip">
              {CANONICAL_PRESETS.map(p => {
                const isActive = p.aliases.includes(settings.themePreset);
                const pal = getPresetPalette(p.key);
                return (
                  <button
                    key={p.key}
                    type="button"
                    className={`preset-starter-chip ${isActive ? 'active' : ''}`}
                    title={p.desc}
                    onClick={() =>
                      onUpdateSettings({
                        themePreset: p.key,
                        appBgMode: 'solid',
                        accentColor: pal.accent,
                        appBgColor: pal.bgApp,
                        cardBgColor: pal.bgCard,
                        headerBgColor: pal.bgHeader,
                        textMainColor: pal.textMain,
                        textMutedColor: pal.textMuted,
                        borderColor: pal.borderColor,
                      })
                    }
                  >
                    <span className="lms-profile-swatches">
                      <span className="lms-profile-dot" style={{ backgroundColor: pal.bgApp }} />
                      <span className="lms-profile-dot" style={{ backgroundColor: pal.accent }} />
                    </span>
                    <span>{p.name.replace(' (Chuẩn)', '')}</span>
                  </button>
                );
              })}
            </div>

            {/* Saved Theme Profiles */}
            <span className="drawer-section-title" style={{ marginTop: 10 }}>BỘ GIAO DIỆN ĐÃ LƯU (SAVED PROFILES)</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="text"
                className="font-dropdown-select"
                style={{ flex: 1 }}
                placeholder="Đặt tên bộ giao diện của bạn..."
                value={profileNameInput}
                onChange={e => setProfileNameInput(e.target.value)}
              />
              <button
                type="button"
                className="drawer-primary-btn"
                style={{ flex: '0 0 auto', padding: '6px 10px' }}
                onClick={() => {
                  if (!onSaveProfile) return;
                  onSaveProfile(profileNameInput || `Giao diện ${(settings.savedProfiles?.length || 0) + 1}`);
                  setProfileNameInput('');
                  showToast('Đã lưu bộ giao diện cá nhân!', 'success');
                }}
              >
                <Bookmark size={12} />
                <span>Lưu mới</span>
              </button>
            </div>
            {(settings.savedProfiles || []).length > 0 && (
              <div className="lms-profiles-list">
                {(settings.savedProfiles || []).map(prof => {
                  const isRenaming = editingProfileId === prof.id;
                  return (
                    <div key={prof.id} className="lms-profile-item" style={{ flexWrap: 'wrap' }}>
                      <div className="lms-profile-meta">
                        <span className="lms-profile-swatches" title="Nền app / Thẻ / Chữ / Accent">
                          <span className="lms-profile-dot" style={{ backgroundColor: prof.settings.appBgColor || '#fbf9f5' }} />
                          <span className="lms-profile-dot" style={{ backgroundColor: prof.settings.cardBgColor || '#ffffff' }} />
                          <span className="lms-profile-dot" style={{ backgroundColor: prof.settings.textMainColor || '#2d3748' }} />
                          <span className="lms-profile-dot" style={{ backgroundColor: prof.settings.accentColor || '#38bdf8' }} />
                        </span>
                        {isRenaming ? (
                          <input
                            type="text"
                            className="lms-profile-rename-input"
                            value={editingProfileName}
                            autoFocus
                            onChange={e => setEditingProfileName(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter' && editingProfileName.trim()) {
                                onRenameProfile?.(prof.id, editingProfileName);
                                setEditingProfileId(null);
                              } else if (e.key === 'Escape') {
                                setEditingProfileId(null);
                              }
                            }}
                          />
                        ) : (
                          <span className="lms-profile-name">{prof.name}</span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                        {isRenaming ? (
                          <button
                            type="button"
                            className="drawer-search-chip"
                            onClick={() => {
                              if (editingProfileName.trim()) {
                                onRenameProfile?.(prof.id, editingProfileName);
                              }
                              setEditingProfileId(null);
                            }}
                          >
                            Lưu tên
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="drawer-search-chip"
                              onClick={() => {
                                onApplyProfile?.(prof.id);
                                showToast(`Đã áp dụng "${prof.name}"`, 'success');
                              }}
                            >
                              Áp dụng
                            </button>
                            {onUpdateProfile && (
                              <button
                                type="button"
                                className="drawer-search-chip"
                                title="Cập nhật đè giao diện hiện tại vào profile này"
                                onClick={() => {
                                  onUpdateProfile(prof.id);
                                  showToast(`Đã cập nhật "${prof.name}"`, 'success');
                                }}
                              >
                                Cập nhật
                              </button>
                            )}
                            {onRenameProfile && (
                              <button
                                type="button"
                                className="control-reset-mini-btn"
                                title="Đổi tên profile"
                                onClick={() => {
                                  setEditingProfileId(prof.id);
                                  setEditingProfileName(prof.name);
                                }}
                              >
                                <Pencil size={11} />
                              </button>
                            )}
                          </>
                        )}
                        <button
                          type="button"
                          className="control-reset-mini-btn"
                          onClick={() => onDeleteProfile?.(prof.id)}
                          title="Xóa profile"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Smart Harmonic Palette */}
            <span className="drawer-section-title" style={{ marginTop: 10 }}>CHỌN 1 MÀU - SINH BỘ MÀU HÀI HÒA</span>
            <div className="palette-seed-grid">
              {[
                { hex: '#38bdf8', label: 'Sky Blue' },
                { hex: '#10b981', label: 'Emerald' },
                { hex: '#c084fc', label: 'Lavender' },
                { hex: '#fb923c', label: 'Coral' },
                { hex: '#f472b6', label: 'Rose' },
                { hex: '#f59e0b', label: 'Amber' },
                { hex: '#6366f1', label: 'Indigo' },
                { hex: '#14b8a6', label: 'Teal' },
              ].map(p => (
                <div
                  key={p.hex}
                  className={`palette-seed-dot ${seedColor.toLowerCase() === p.hex.toLowerCase() ? 'active' : ''}`}
                  style={{ background: p.hex }}
                  title={p.label}
                  onClick={() => setSeedColor(p.hex)}
                />
              ))}
            </div>

            <div className="control-item-card">
              <ColorHexRow
                label="Tự chọn màu gốc"
                value={seedColor}
                onChangeHex={setSeedColor}
                onReset={() => setSeedColor('#38bdf8')}
                isPaletteOpen={openPaletteKey === 'harmonic-seed'}
                onTogglePalette={() => setOpenPaletteKey(p => (p === 'harmonic-seed' ? null : 'harmonic-seed'))}
                onClosePalette={() => setOpenPaletteKey(null)}
              />
            </div>

            <div className="control-item-card">
              <div className="control-label-row">
                <span>Độ ấm sắc độ (Warm ⟷ Cool):</span>
                <span className="control-value-badge">{warmthShift > 0 ? `+${warmthShift}°` : `${warmthShift}°`}</span>
              </div>
              <input type="range" className="lms-slider" min="-60" max="60" value={warmthShift} onChange={e => setWarmthShift(Number(e.target.value))} {...sliderBind} />
            </div>

            <div className="palette-swatches-grid">
              {currentPalette.areaColors.map((colorHex: string, idx: number) => (
                <div key={idx} className="palette-swatch-card">
                  <div className="palette-swatch-preview" style={{ background: colorHex }} />
                  <span className="palette-swatch-name">Lĩnh vực {idx + 1}</span>
                  <span className="palette-swatch-hex">{colorHex}</span>
                </div>
              ))}
            </div>

            <div className="drawer-action-btn-row">
              <button type="button" className="drawer-primary-btn" onClick={handleApplyHarmonicToAreas}>Áp dụng 7 Lĩnh Vực</button>
              <button type="button" className="drawer-secondary-btn" onClick={handleApplyHarmonicToTheme}>Áp Giao Diện</button>
            </div>

            <span className="drawer-section-title" style={{ marginTop: 10 }}>DÁN NHIỀU MÃ MÀU</span>
            <textarea
              className="palette-batch-textarea"
              placeholder="#38bdf8, #818cf8, #c084fc, #f472b6, #fb923c, #facc15, #4ade80"
              value={batchInput}
              onChange={e => setBatchInput(e.target.value)}
            />
            {parsedBatchColors.length > 0 && (
              <button type="button" className="drawer-secondary-btn" onClick={handleApplyBatchColors}>
                Áp dụng {parsedBatchColors.length} màu vừa dán
              </button>
            )}
          </>
  );
};
