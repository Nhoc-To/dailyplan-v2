import type { DrawerContext } from '../AppearanceDrawer';
import React from 'react';
import { RotateCcw } from 'lucide-react';
import { LMS_INSPECT_LABELS, supportsLmsCapability, getLmsRegionConfig } from '../../../utils/lmsCapabilities';
import { ColorHexRow } from './ColorHexRow';

export const ElementsTab: React.FC<{ ctx: DrawerContext }> = ({ ctx }) => {
  const {
    settings, activePalette, openPaletteKey, setOpenPaletteKey, showToast, sliderBind,
    selectedElementKey, handleSelectElementRegion, activeElStyle, onUpdateElementStyle,
    onResetElementStyle,
  } = ctx;

  return (
    () => {
          const elCfg = getLmsRegionConfig(selectedElementKey);
          const canBg = supportsLmsCapability(selectedElementKey, 'bgColor');
          const canText = supportsLmsCapability(selectedElementKey, 'textColor');
          const canBorderColor = supportsLmsCapability(selectedElementKey, 'borderColor');
          const canRadius = supportsLmsCapability(selectedElementKey, 'borderRadius');
          const canBorderWidth = supportsLmsCapability(selectedElementKey, 'borderWidth');
          const canHeight = supportsLmsCapability(selectedElementKey, 'height') && Boolean(elCfg.heightRange);
          const canFontSize = supportsLmsCapability(selectedElementKey, 'fontSize') && Boolean(elCfg.fontSizeRange);
          const canOpacity = supportsLmsCapability(selectedElementKey, 'opacity');
          const canBlur = supportsLmsCapability(selectedElementKey, 'backdropBlur');
          const canShadow = supportsLmsCapability(selectedElementKey, 'boxShadow');

          return (
            <>
              <span className="drawer-section-title">CHỌN THÀNH PHẦN GIAO DIỆN ĐỂ SỬA</span>
              <span className="drawer-section-hint">
                Chọn bên dưới hoặc bật &quot;Chọn khối&quot; để bấm trực tiếp trên màn hình (tự đánh dấu vùng đang sửa):
              </span>
              <div className="styler-target-pills">
                {Object.entries(LMS_INSPECT_LABELS).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`styler-target-btn ${selectedElementKey === key ? 'active' : ''}`}
                    onClick={() => handleSelectElementRegion(key)}
                    title={String(label)}
                  >
                    {String(label)}
                  </button>
                ))}
              </div>

              <div className="control-item-card">
                <div className="control-label-row">
                  <span>Đang sửa: <strong>{elCfg.label}</strong></span>
                  <button
                    type="button"
                    className="control-reset-mini-btn"
                    onClick={() => {
                      onResetElementStyle?.(selectedElementKey);
                      showToast('Đã khôi phục mặc định cho thành phần này', 'info');
                    }}
                    title="Đặt lại riêng thành phần này"
                  >
                    <RotateCcw size={11} />
                  </button>
                </div>

                {(canBg || canText || canBorderColor) && (
                  <div className="custom-palette-list">
                    {canBg && (
                      <ColorHexRow
                        label="Màu nền"
                        value={activeElStyle.bgColor || activePalette.bgCard}
                        onChangeHex={hex => onUpdateElementStyle?.(selectedElementKey, { bgColor: hex })}
                        onReset={() => onUpdateElementStyle?.(selectedElementKey, { bgColor: undefined })}
                        isPaletteOpen={openPaletteKey === 'el-bgColor'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'el-bgColor' ? null : 'el-bgColor'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                    )}
                    {canText && (
                      <ColorHexRow
                        label="Màu chữ"
                        value={activeElStyle.textColor || activePalette.textMain}
                        onChangeHex={hex => onUpdateElementStyle?.(selectedElementKey, { textColor: hex })}
                        onReset={() => onUpdateElementStyle?.(selectedElementKey, { textColor: undefined })}
                        isPaletteOpen={openPaletteKey === 'el-textColor'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'el-textColor' ? null : 'el-textColor'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                    )}
                    {canBorderColor && (
                      <ColorHexRow
                        label="Màu viền"
                        value={activeElStyle.borderColor || activePalette.borderColor}
                        onChangeHex={hex => onUpdateElementStyle?.(selectedElementKey, { borderColor: hex })}
                        onReset={() => onUpdateElementStyle?.(selectedElementKey, { borderColor: undefined })}
                        isPaletteOpen={openPaletteKey === 'el-borderColor'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'el-borderColor' ? null : 'el-borderColor'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                    )}
                  </div>
                )}

                {canRadius && (
                  <>
                    <div className="control-label-row" style={{ marginTop: 4 }}>
                      <span>Bo góc (Radius):</span>
                      <span className="control-value-badge">{activeElStyle.borderRadius ?? settings.borderRadiusCard}px</span>
                    </div>
                    <input type="range" className="lms-slider" min="0" max="24" value={activeElStyle.borderRadius ?? settings.borderRadiusCard} onChange={e => onUpdateElementStyle?.(selectedElementKey, { borderRadius: Number(e.target.value) })} {...sliderBind} />
                  </>
                )}

                {canBorderWidth && (
                  <>
                    <div className="control-label-row">
                      <span>Độ dày viền:</span>
                      <span className="control-value-badge">{activeElStyle.borderWidth ?? 1}px</span>
                    </div>
                    <input type="range" className="lms-slider" min="0" max="4" value={activeElStyle.borderWidth ?? 1} onChange={e => onUpdateElementStyle?.(selectedElementKey, { borderWidth: Number(e.target.value) })} {...sliderBind} />
                  </>
                )}

                {canHeight && elCfg.heightRange && (
                  <>
                    <div className="control-label-row">
                      <span>{selectedElementKey === 'taskRow' ? 'Chiều cao dòng:' : 'Chiều cao thanh:'}</span>
                      <span className="control-value-badge">{activeElStyle.height ?? elCfg.heightRange.defaultVal}px</span>
                    </div>
                    <input
                      type="range"
                      className="lms-slider"
                      min={elCfg.heightRange.min}
                      max={elCfg.heightRange.max}
                      value={activeElStyle.height ?? elCfg.heightRange.defaultVal}
                      onChange={e => onUpdateElementStyle?.(selectedElementKey, { height: Number(e.target.value) })}
                      {...sliderBind}
                    />
                  </>
                )}

                {canFontSize && elCfg.fontSizeRange && (
                  <>
                    <div className="control-label-row">
                      <span>Cỡ chữ:</span>
                      <span className="control-value-badge">{activeElStyle.fontSize ?? elCfg.fontSizeRange.defaultVal}px</span>
                    </div>
                    <input
                      type="range"
                      className="lms-slider"
                      min={elCfg.fontSizeRange.min}
                      max={elCfg.fontSizeRange.max}
                      value={activeElStyle.fontSize ?? elCfg.fontSizeRange.defaultVal}
                      onChange={e => onUpdateElementStyle?.(selectedElementKey, { fontSize: Number(e.target.value) })}
                      {...sliderBind}
                    />
                  </>
                )}

                {canOpacity && (
                  <>
                    <div className="control-label-row">
                      <span>Độ đậm nền:</span>
                      <span className="control-value-badge">{Math.round((activeElStyle.opacity ?? 1) * 100)}%</span>
                    </div>
                    <input type="range" className="lms-slider" min="0.3" max="1" step="0.05" value={activeElStyle.opacity ?? 1} onChange={e => onUpdateElementStyle?.(selectedElementKey, { opacity: Number(e.target.value) })} {...sliderBind} />
                  </>
                )}

                {canBlur && (
                  <>
                    <div className="control-label-row">
                      <span>Độ mờ kính:</span>
                      <span className="control-value-badge">{activeElStyle.backdropBlur ?? 0}px</span>
                    </div>
                    <input type="range" className="lms-slider" min="0" max="20" value={activeElStyle.backdropBlur ?? 0} onChange={e => onUpdateElementStyle?.(selectedElementKey, { backdropBlur: Number(e.target.value) })} {...sliderBind} />
                  </>
                )}

                {canShadow && (
                  <>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>Bóng đổ (Box Shadow):</span>
                    <div className="styler-effect-grid">
                      {(['none', 'soft', 'deep', 'glow'] as const).map(sh => (
                        <button
                          key={sh}
                          type="button"
                          className={`styler-effect-btn ${activeElStyle.boxShadow === sh ? 'active' : ''}`}
                          onClick={() => onUpdateElementStyle?.(selectedElementKey, { boxShadow: sh })}
                        >
                          {sh === 'none' ? 'Phẳng' : sh === 'soft' ? 'Nhẹ' : sh === 'deep' ? 'Sâu' : 'Tỏa sáng'}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </>
          );
        })(
  );
};
