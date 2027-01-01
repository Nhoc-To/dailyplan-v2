import type { DrawerContext } from '../AppearanceDrawer';
import React from 'react';
import { Check, ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import { DEFAULT_APPEARANCE_SETTINGS } from '../../../utils/themeApplier';
import { ColorHexRow } from './ColorHexRow';

export const GeometryTab: React.FC<{ ctx: DrawerContext }> = ({ ctx }) => {
  const {
    settings, openPaletteKey, setOpenPaletteKey, onUpdateSettings, sliderBind, vis, showAdvancedGeo,
    setShowAdvancedGeo, resetSingleField,
  } = ctx;

  return (
    <>
            <span className="drawer-section-title">CHỌN NHANH BO GÓC THẺ</span>
            <div className="radius-presets-grid">
              {[
                { radius: 0, label: '0px', name: 'Vuông' },
                { radius: 4, label: '4px', name: 'Linear' },
                { radius: 8, label: '8px', name: 'Chuẩn' },
                { radius: 12, label: '12px', name: 'Bo mềm' },
                { radius: 20, label: '20px', name: 'Viên thuốc' },
              ].map(r => {
                const isSelected = settings.borderRadiusCard === r.radius;
                return (
                  <div key={r.radius} className={`radius-box-card ${isSelected ? 'active' : ''}`} onClick={() => onUpdateSettings({ borderRadiusCard: r.radius })}>
                    <div className="radius-preview-box" style={{ borderRadius: `${r.radius}px` }} />
                    <span className="radius-box-label">{r.label}</span>
                    <span className="radius-box-name">{r.name}</span>
                  </div>
                );
              })}
            </div>

            <span className="drawer-section-title" style={{ marginTop: 8 }}>CHẾ ĐỘ MẬT ĐỘ (DISPLAY DENSITY)</span>
            <div className="density-cards-grid">
              {([
                { key: 'compact', name: 'Gọn (24px)', height: 24, desc: 'Nhiều việc, màn nhỏ' },
                { key: 'normal', name: 'Chuẩn (28px)', height: 28, desc: 'Cân bằng, dễ nhìn' },
                { key: 'spacious', name: 'Thoáng (34px)', height: 34, desc: 'Rộng rãi, thư giãn' },
              ] as const).map(d => {
                const isSelected = settings.rowHeight === d.height || settings.densityMode === d.key;
                return (
                  <div key={d.key} className={`density-pill-card ${isSelected ? 'active' : ''}`} onClick={() => onUpdateSettings({ densityMode: d.key, rowHeight: d.height })}>
                    <div className="density-header">
                      <span className="density-name">{d.name}</span>
                      {isSelected && <Check size={14} className="density-check" />}
                    </div>
                    <span className="density-desc">{d.desc}</span>
                  </div>
                );
              })}
            </div>

            <span className="drawer-section-title" style={{ marginTop: 8 }}>TINH GỌN & ẨN/HIỆN THÀNH PHẦN (VISIBILITY)</span>
            <div className="clean-toggles-list">
              <label className="clean-toggle-item">
                <input type="checkbox" checked={Boolean(settings.hideDropdownArrows)} onChange={e => onUpdateSettings({ hideDropdownArrows: e.target.checked })} />
                <div className="toggle-text-block">
                  <span className="toggle-title">Ẩn mũi tên dropdown trong bảng 8 ô</span>
                  <span className="toggle-desc">Bảng phẳng tinh tế, chỉ hiện khi rê chuột</span>
                </div>
              </label>

              <label className="clean-toggle-item">
                <input type="checkbox" checked={Boolean(settings.autoCollapseEmptyRows)} onChange={e => onUpdateSettings({ autoCollapseEmptyRows: e.target.checked })} />
                <div className="toggle-text-block">
                  <span className="toggle-title">Thu gọn các hàng trống cuối bảng</span>
                  <span className="toggle-desc">Tập trung vào các dòng đã có việc</span>
                </div>
              </label>

              <label className="clean-toggle-item">
                <input
                  type="checkbox"
                  checked={Boolean(settings.compactHeader || vis.showFormulaStrip === false)}
                  onChange={e => {
                    const hide = e.target.checked;
                    onUpdateSettings({
                      compactHeader: hide,
                      uiVisibility: { ...vis, showFormulaStrip: !hide },
                    });
                  }}
                />
                <div className="toggle-text-block">
                  <span className="toggle-title">Ẩn thanh công thức Excel (Ctrl+F1)</span>
                  <span className="toggle-desc">Tối đa không gian làm việc theo chiều dọc</span>
                </div>
              </label>

              <label className="clean-toggle-item">
                <input type="checkbox" checked={vis.showDayFooterBar !== false} onChange={e => onUpdateSettings({ uiVisibility: { ...vis, showDayFooterBar: e.target.checked } })} />
                <div className="toggle-text-block">
                  <span className="toggle-title">Hiện thanh tiến độ chân thẻ ngày</span>
                </div>
              </label>

              <label className="clean-toggle-item">
                <input type="checkbox" checked={vis.showDaySortButtons !== false} onChange={e => onUpdateSettings({ uiVisibility: { ...vis, showDaySortButtons: e.target.checked } })} />
                <div className="toggle-text-block">
                  <span className="toggle-title">Hiện nút sắp xếp Giờ / Loại trên thẻ ngày</span>
                </div>
              </label>

              <label className="clean-toggle-item">
                <input type="checkbox" checked={vis.showMiniCalDots !== false} onChange={e => onUpdateSettings({ uiVisibility: { ...vis, showMiniCalDots: e.target.checked } })} />
                <div className="toggle-text-block">
                  <span className="toggle-title">Hiện chấm báo có việc trên lịch tháng</span>
                </div>
              </label>
            </div>

            {/* Level 2 Advanced Geometry, Day Colors, Glow, TKB, Gantt & Yearly */}
            <div className="drawer-accordion">
              <button type="button" className="drawer-accordion-header" onClick={() => setShowAdvancedGeo((v: boolean) => !v)}>
                <span>Nâng cao: Cột, Nhóm Ngày, TKB, Gantt & Dạ quang</span>
                {showAdvancedGeo ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              {showAdvancedGeo && (
                <div className="drawer-accordion-body">
                  {/* Day Accent Colors */}
                  <div className="control-item-card">
                    <div className="control-label-row">
                      <span>Màu viền nhóm ngày (8-Grid):</span>
                      <button type="button" className="control-reset-mini-btn" onClick={() => resetSingleField('dayAccentColors')} title="Reset toàn bộ"><RotateCcw size={10} /></button>
                    </div>
                    <div className="custom-palette-list">
                      <ColorHexRow
                        label="Việc gấp"
                        value={settings.dayAccentColors?.urgent || '#f43f5e'}
                        onChangeHex={hex => onUpdateSettings({ dayAccentColors: { ...settings.dayAccentColors, urgent: hex } })}
                        onReset={() => onUpdateSettings({ dayAccentColors: { ...settings.dayAccentColors, urgent: DEFAULT_APPEARANCE_SETTINGS.dayAccentColors?.urgent } })}
                        isPaletteOpen={openPaletteKey === 'day-urgent'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'day-urgent' ? null : 'day-urgent'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                      <ColorHexRow
                        label="T2 / T4 / T6"
                        value={settings.dayAccentColors?.toneA || '#0284c7'}
                        onChangeHex={hex => onUpdateSettings({ dayAccentColors: { ...settings.dayAccentColors, toneA: hex } })}
                        onReset={() => onUpdateSettings({ dayAccentColors: { ...settings.dayAccentColors, toneA: DEFAULT_APPEARANCE_SETTINGS.dayAccentColors?.toneA } })}
                        isPaletteOpen={openPaletteKey === 'day-toneA'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'day-toneA' ? null : 'day-toneA'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                      <ColorHexRow
                        label="T3 / T5 / T7"
                        value={settings.dayAccentColors?.toneB || '#7c3aed'}
                        onChangeHex={hex => onUpdateSettings({ dayAccentColors: { ...settings.dayAccentColors, toneB: hex } })}
                        onReset={() => onUpdateSettings({ dayAccentColors: { ...settings.dayAccentColors, toneB: DEFAULT_APPEARANCE_SETTINGS.dayAccentColors?.toneB } })}
                        isPaletteOpen={openPaletteKey === 'day-toneB'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'day-toneB' ? null : 'day-toneB'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                      <ColorHexRow
                        label="Chủ Nhật"
                        value={settings.dayAccentColors?.sun || '#059669'}
                        onChangeHex={hex => onUpdateSettings({ dayAccentColors: { ...settings.dayAccentColors, sun: hex } })}
                        onReset={() => onUpdateSettings({ dayAccentColors: { ...settings.dayAccentColors, sun: DEFAULT_APPEARANCE_SETTINGS.dayAccentColors?.sun } })}
                        isPaletteOpen={openPaletteKey === 'day-sun'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'day-sun' ? null : 'day-sun'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                    </div>
                  </div>

                  {/* Column widths */}
                  <div className="control-item-card">
                    <div className="control-label-row">
                      <span>Cột Giờ (Time):</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span className="control-value-badge">{settings.colTimeWidth}px</span>
                        <button type="button" className="control-reset-mini-btn" onClick={() => resetSingleField('colTimeWidth')} title="Reset"><RotateCcw size={10} /></button>
                      </div>
                    </div>
                    <input type="range" className="lms-slider" min="38" max="90" value={settings.colTimeWidth} onChange={e => onUpdateSettings({ colTimeWidth: Number(e.target.value) })} {...sliderBind} />

                    <div className="control-label-row">
                      <span>Cột Phân Loại (Cat):</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span className="control-value-badge">{settings.colCatWidth}px</span>
                        <button type="button" className="control-reset-mini-btn" onClick={() => resetSingleField('colCatWidth')} title="Reset"><RotateCcw size={10} /></button>
                      </div>
                    </div>
                    <input type="range" className="lms-slider" min="48" max="120" value={settings.colCatWidth} onChange={e => onUpdateSettings({ colCatWidth: Number(e.target.value) })} {...sliderBind} />
                  </div>

                  {/* Gap & Border */}
                  <div className="control-item-card">
                    <div className="control-label-row">
                      <span>Khoảng cách thẻ & Độ dày viền:</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span className="control-value-badge">{settings.gridGap}px / {settings.borderWidth}px</span>
                        <button type="button" className="control-reset-mini-btn" onClick={() => onUpdateSettings({ gridGap: DEFAULT_APPEARANCE_SETTINGS.gridGap, borderWidth: DEFAULT_APPEARANCE_SETTINGS.borderWidth })} title="Reset"><RotateCcw size={10} /></button>
                      </div>
                    </div>
                    <input type="range" className="lms-slider" min="4" max="20" value={settings.gridGap} onChange={e => onUpdateSettings({ gridGap: Number(e.target.value) })} {...sliderBind} />
                    <input type="range" className="lms-slider" min="1" max="3" value={settings.borderWidth} onChange={e => onUpdateSettings({ borderWidth: Number(e.target.value) })} {...sliderBind} />
                  </div>

                  {/* Gantt & Schedule dimensions */}
                  <div className="control-item-card">
                    <div className="control-label-row">
                      <span>Chiều cao slot Gantt / Ô TKB:</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span className="control-value-badge">{settings.ganttBarHeight}px / {settings.scheduleSlotHeight}px</span>
                        <button type="button" className="control-reset-mini-btn" onClick={() => onUpdateSettings({ ganttBarHeight: 22, scheduleSlotHeight: 46 })} title="Reset"><RotateCcw size={10} /></button>
                      </div>
                    </div>
                    <input type="range" className="lms-slider" min="12" max="32" value={settings.ganttBarHeight} onChange={e => onUpdateSettings({ ganttBarHeight: Number(e.target.value) })} {...sliderBind} />
                    <input type="range" className="lms-slider" min="36" max="80" value={settings.scheduleSlotHeight} onChange={e => onUpdateSettings({ scheduleSlotHeight: Number(e.target.value) })} {...sliderBind} />

                    <label className="clean-toggle-item" style={{ padding: '4px 0', border: 'none', background: 'transparent' }}>
                      <input type="checkbox" checked={settings.showGanttGridLines !== false} onChange={e => onUpdateSettings({ showGanttGridLines: e.target.checked })} />
                      <span className="toggle-title" style={{ fontSize: '0.72rem' }}>Hiện đường kẻ lưới trên Gantt</span>
                    </label>
                    <label className="clean-toggle-item" style={{ padding: '4px 0', border: 'none', background: 'transparent' }}>
                      <input type="checkbox" checked={settings.showGanttTimeLabels !== false} onChange={e => onUpdateSettings({ showGanttTimeLabels: e.target.checked })} />
                      <span className="toggle-title" style={{ fontSize: '0.72rem' }}>Hiện nhãn giờ trên thanh Gantt</span>
                    </label>
                    <label className="clean-toggle-item" style={{ padding: '4px 0', border: 'none', background: 'transparent' }}>
                      <input type="checkbox" checked={settings.showScheduleRoomInfo !== false} onChange={e => onUpdateSettings({ showScheduleRoomInfo: e.target.checked })} />
                      <span className="toggle-title" style={{ fontSize: '0.72rem' }}>Hiện phòng học & giảng viên trên TKB</span>
                    </label>
                  </div>

                  {/* Glow Today & Active Cell */}
                  <div className="control-item-card">
                    <ColorHexRow
                      label="Viền sáng hôm nay"
                      value={settings.glowToday || '#38bdf8'}
                      onChangeHex={hex => onUpdateSettings({ glowToday: hex })}
                      onReset={() => resetSingleField('glowToday')}
                      isPaletteOpen={openPaletteKey === 'glow-today'}
                      onTogglePalette={() => setOpenPaletteKey(p => (p === 'glow-today' ? null : 'glow-today'))}
                      onClosePalette={() => setOpenPaletteKey(null)}
                    />
                    <div className="control-label-row">
                      <span>Bán kính tỏa sáng:</span>
                      <span className="control-value-badge">{settings.glowTodayRadius ?? 8}px</span>
                    </div>
                    <input type="range" className="lms-slider" min="0" max="20" value={settings.glowTodayRadius ?? 8} onChange={e => onUpdateSettings({ glowTodayRadius: Number(e.target.value) })} {...sliderBind} />
                    <ColorHexRow
                      label="Viền sáng ô đang chọn"
                      value={settings.glowActiveCell || '#c084fc'}
                      onChangeHex={hex => onUpdateSettings({ glowActiveCell: hex })}
                      onReset={() => resetSingleField('glowActiveCell')}
                      isPaletteOpen={openPaletteKey === 'glow-active'}
                      onTogglePalette={() => setOpenPaletteKey(p => (p === 'glow-active' ? null : 'glow-active'))}
                      onClosePalette={() => setOpenPaletteKey(null)}
                    />
                  </div>

                  {/* Schedule Colors */}
                  <div className="control-item-card">
                    <div className="control-label-row">
                      <span>Màu buổi học</span>
                      <button type="button" className="control-reset-mini-btn" onClick={() => resetSingleField('scheduleColors')} title="Reset toàn bộ"><RotateCcw size={10} /></button>
                    </div>
                    <p className="drawer-section-hint">B-Learning có màu tím trên TKB. Lịch tuần và lịch giờ dùng màu lý thuyết hoặc trực tuyến theo từng buổi.</p>
                    <div className="custom-palette-list">
                      <ColorHexRow
                        label="Lý thuyết"
                        value={settings.scheduleColors?.theory || '#f8fafc'}
                        onChangeHex={hex => onUpdateSettings({ scheduleColors: { ...settings.scheduleColors, theory: hex } })}
                        onReset={() => onUpdateSettings({ scheduleColors: { ...settings.scheduleColors, theory: DEFAULT_APPEARANCE_SETTINGS.scheduleColors?.theory } })}
                        isPaletteOpen={openPaletteKey === 'tkb-theory'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'tkb-theory' ? null : 'tkb-theory'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                      <ColorHexRow
                        label="Thực hành"
                        value={settings.scheduleColors?.practice || '#22c55e'}
                        onChangeHex={hex => onUpdateSettings({ scheduleColors: { ...settings.scheduleColors, practice: hex } })}
                        onReset={() => onUpdateSettings({ scheduleColors: { ...settings.scheduleColors, practice: DEFAULT_APPEARANCE_SETTINGS.scheduleColors?.practice } })}
                        isPaletteOpen={openPaletteKey === 'tkb-practice'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'tkb-practice' ? null : 'tkb-practice'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                      <ColorHexRow
                        label="Trực tuyến"
                        value={settings.scheduleColors?.online || '#06b6d4'}
                        onChangeHex={hex => onUpdateSettings({ scheduleColors: { ...settings.scheduleColors, online: hex } })}
                        onReset={() => onUpdateSettings({ scheduleColors: { ...settings.scheduleColors, online: DEFAULT_APPEARANCE_SETTINGS.scheduleColors?.online } })}
                        isPaletteOpen={openPaletteKey === 'tkb-online'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'tkb-online' ? null : 'tkb-online'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                      <ColorHexRow
                        label="Nghỉ / Dừng"
                        value={settings.scheduleColors?.suspended || '#ef4444'}
                        onChangeHex={hex => onUpdateSettings({ scheduleColors: { ...settings.scheduleColors, suspended: hex } })}
                        onReset={() => onUpdateSettings({ scheduleColors: { ...settings.scheduleColors, suspended: DEFAULT_APPEARANCE_SETTINGS.scheduleColors?.suspended } })}
                        isPaletteOpen={openPaletteKey === 'tkb-suspended'}
                        onTogglePalette={() => setOpenPaletteKey(p => (p === 'tkb-suspended' ? null : 'tkb-suspended'))}
                        onClosePalette={() => setOpenPaletteKey(null)}
                      />
                    </div>
                  </div>

                  {/* Gridline Contrast */}
                  <div className="control-item-card">
                    <div className="control-label-row">
                      <span>Độ đậm đường kẻ lưới:</span>
                      <button type="button" className="control-reset-mini-btn" onClick={() => resetSingleField('gridlineContrast')} title="Reset"><RotateCcw size={10} /></button>
                    </div>
                    <div className="density-cards-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                      {([
                        { key: 'subtle', name: 'Nhẹ (0.5px)' },
                        { key: 'medium', name: 'Vừa (1.0px)' },
                        { key: 'high', name: 'Đậm (1.5px)' },
                      ] as const).map(c => (
                        <div
                          key={c.key}
                          className={`density-pill-card ${(settings.gridlineContrast || 'medium') === c.key ? 'active' : ''}`}
                          onClick={() => onUpdateSettings({ gridlineContrast: c.key })}
                        >
                          <span className="density-name" style={{ fontSize: '0.7rem' }}>{c.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
  );
};
