import React, { useEffect, useRef, useState } from 'react';
import { GripHorizontal, RotateCcw, Sliders, X } from 'lucide-react';
import { ElementCustomStyle } from '../../types/domain';
import { InspectPopoverAnchor } from '../../hooks/useAppearanceSettings';
import { ColorWheelPopover } from './ColorWheelPicker';
import { LMS_INSPECT_LABELS, getLmsRegionConfig, supportsLmsCapability } from '../../utils/lmsCapabilities';

export { LMS_INSPECT_LABELS };

interface LmsElementPopoverProps {
  anchor: InspectPopoverAnchor | null;
  styleValue?: ElementCustomStyle;
  onUpdate: (elementKey: string, partial: Partial<ElementCustomStyle>) => void;
  onReset: (elementKey: string) => void;
  onOpenDrawerElementsTab: (elementKey: string) => void;
  onClose: () => void;
}

const POP_WIDTH = 290;
const POP_HEIGHT = 330;

export const LmsElementPopover: React.FC<LmsElementPopoverProps> = ({
  anchor,
  styleValue,
  onUpdate,
  onReset,
  onOpenDrawerElementsTab,
  onClose,
}) => {
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 64, left: 64 });
  const [activeColorField, setActiveColorField] = useState<'bgColor' | 'textColor' | 'borderColor' | null>(null);
  const [colorAnchorEl, setColorAnchorEl] = useState<HTMLElement | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; origLeft: number; origTop: number } | null>(null);

  useEffect(() => {
    if (!anchor) return;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1366;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
    const left = Math.max(8, Math.min(vw - POP_WIDTH - 12, anchor.rect.left + 12));
    const top = Math.max(8, Math.min(vh - POP_HEIGHT - 12, anchor.rect.top + Math.min(48, anchor.rect.height / 2)));
    setPos({ top, left });
    setActiveColorField(null);
  }, [anchor?.target]);

  useEffect(() => {
    const clearLive = () => {
      if (typeof document !== 'undefined') document.body.classList.remove('lms-adjusting-live');
    };
    window.addEventListener('pointerup', clearLive);
    window.addEventListener('pointercancel', clearLive);
    return () => {
      clearLive();
      window.removeEventListener('pointerup', clearLive);
      window.removeEventListener('pointercancel', clearLive);
    };
  }, []);

  if (!anchor) return null;

  const { target } = anchor;
  const regionCfg = getLmsRegionConfig(target);
  const label = regionCfg.label;

  const setAdjustingLive = (active: boolean) => {
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('lms-adjusting-live', active);
    }
  };

  const colorRows = (
    [
      { field: 'bgColor' as const, title: 'Màu nền', fallback: '#ffffff' },
      { field: 'textColor' as const, title: 'Màu chữ', fallback: '#1e293b' },
      { field: 'borderColor' as const, title: 'Màu viền', fallback: '#38bdf8' },
    ]
  ).filter(r => supportsLmsCapability(target, r.field));

  const showRadius = supportsLmsCapability(target, 'borderRadius');
  const showHeight = supportsLmsCapability(target, 'height') && Boolean(regionCfg.heightRange);
  const showFontSize = supportsLmsCapability(target, 'fontSize') && Boolean(regionCfg.fontSizeRange);
  const showOpacity = supportsLmsCapability(target, 'opacity');
  const showShadow = supportsLmsCapability(target, 'boxShadow');

  const activeRowMeta = colorRows.find(r => r.field === activeColorField) || null;

  return (
    <>
      <div
        className="lms-floating-popover"
        style={{ top: pos.top, left: pos.left, width: POP_WIDTH }}
        onClick={e => e.stopPropagation()}
      >
        <div
          className="lms-popover-header"
          title="Kéo để di chuyển bảng chỉnh nhanh"
          onPointerDown={e => {
            if ((e.target as HTMLElement).closest('button')) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            dragRef.current = {
              startX: e.clientX,
              startY: e.clientY,
              origLeft: pos.left,
              origTop: pos.top,
            };
          }}
          onPointerMove={e => {
            const drag = dragRef.current;
            if (!drag) return;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const nextLeft = Math.max(8, Math.min(vw - POP_WIDTH - 8, drag.origLeft + (e.clientX - drag.startX)));
            const nextTop = Math.max(8, Math.min(vh - 56, drag.origTop + (e.clientY - drag.startY)));
            setPos({ left: nextLeft, top: nextTop });
          }}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
        >
          <span className="lms-popover-title">
            <GripHorizontal size={14} />
            <span>{label}</span>
          </span>
          <button type="button" className="control-reset-mini-btn" onClick={onClose} title="Đóng popover">
            <X size={12} />
          </button>
        </div>

        <div className="lms-popover-body">
          {colorRows.map(row => {
            const curVal = styleValue?.[row.field];
            const isOpen = activeColorField === row.field;
            return (
              <div key={row.field} className="styler-color-row">
                <span>{row.title}:</span>
                <div className="styler-color-picker-group">
                  <span className="styler-color-hex-tag">{curVal ? curVal.toUpperCase() : 'Mặc định'}</span>
                  <button
                    type="button"
                    className={`color-swatch-trigger ${isOpen ? 'active' : ''}`}
                    style={{ backgroundColor: curVal || row.fallback }}
                    aria-label={`${label} ${row.title}`}
                    title={`Mở Vòng tròn màu cho ${row.title}`}
                    onClick={e => {
                      e.stopPropagation();
                      setColorAnchorEl(e.currentTarget);
                      setActiveColorField(prev => (prev === row.field ? null : row.field));
                    }}
                  />
                  {curVal && (
                    <button
                      type="button"
                      className="control-reset-mini-btn"
                      title={`Đặt lại ${row.title}`}
                      onClick={() => onUpdate(target, { [row.field]: undefined })}
                    >
                      <RotateCcw size={10} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {(showRadius || showHeight || showFontSize || showOpacity) && (
            <div className="control-item-card" style={{ padding: '7px 9px' }}>
              {showRadius && (
                <>
                  <div className="control-label-row">
                    <span>Bo góc:</span>
                    <span className="control-value-badge">{styleValue?.borderRadius ?? 12}px</span>
                  </div>
                  <input
                    type="range"
                    className="lms-slider"
                    min="0"
                    max="24"
                    value={styleValue?.borderRadius ?? 12}
                    onPointerDown={() => setAdjustingLive(true)}
                    onPointerUp={() => setAdjustingLive(false)}
                    onChange={e => onUpdate(target, { borderRadius: Number(e.target.value) })}
                  />
                </>
              )}

              {showHeight && regionCfg.heightRange && (
                <>
                  <div className="control-label-row">
                    <span>{target === 'taskRow' ? 'Chiều cao dòng:' : 'Chiều cao thanh:'}</span>
                    <span className="control-value-badge">{styleValue?.height ?? regionCfg.heightRange.defaultVal}px</span>
                  </div>
                  <input
                    type="range"
                    className="lms-slider"
                    min={regionCfg.heightRange.min}
                    max={regionCfg.heightRange.max}
                    value={styleValue?.height ?? regionCfg.heightRange.defaultVal}
                    onPointerDown={() => setAdjustingLive(true)}
                    onPointerUp={() => setAdjustingLive(false)}
                    onChange={e => onUpdate(target, { height: Number(e.target.value) })}
                  />
                </>
              )}

              {showFontSize && regionCfg.fontSizeRange && (
                <>
                  <div className="control-label-row">
                    <span>Cỡ chữ dòng:</span>
                    <span className="control-value-badge">{styleValue?.fontSize ?? regionCfg.fontSizeRange.defaultVal}px</span>
                  </div>
                  <input
                    type="range"
                    className="lms-slider"
                    min={regionCfg.fontSizeRange.min}
                    max={regionCfg.fontSizeRange.max}
                    value={styleValue?.fontSize ?? regionCfg.fontSizeRange.defaultVal}
                    onPointerDown={() => setAdjustingLive(true)}
                    onPointerUp={() => setAdjustingLive(false)}
                    onChange={e => onUpdate(target, { fontSize: Number(e.target.value) })}
                  />
                </>
              )}

              {showOpacity && (
                <>
                  <div className="control-label-row">
                    <span>Độ đậm nền:</span>
                    <span className="control-value-badge">{Math.round((styleValue?.opacity ?? 1) * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    className="lms-slider"
                    min="0.3"
                    max="1"
                    step="0.05"
                    value={styleValue?.opacity ?? 1}
                    onPointerDown={() => setAdjustingLive(true)}
                    onPointerUp={() => setAdjustingLive(false)}
                    onChange={e => onUpdate(target, { opacity: Number(e.target.value) })}
                  />
                </>
              )}
            </div>
          )}

          {showShadow && (
            <div>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                Bóng đổ:
              </span>
              <div className="styler-effect-grid">
                {(['none', 'soft', 'deep', 'glow'] as const).map(sh => (
                  <button
                    key={sh}
                    type="button"
                    className={`styler-effect-btn ${styleValue?.boxShadow === sh ? 'active' : ''}`}
                    onClick={() => onUpdate(target, { boxShadow: sh })}
                  >
                    {sh === 'none' ? 'Phẳng' : sh === 'soft' ? 'Nhẹ' : sh === 'deep' ? 'Sâu' : 'Sáng'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lms-popover-footer">
          <button type="button" className="drawer-secondary-btn" onClick={() => onReset(target)}>
            <RotateCcw size={11} />
            <span>Reset</span>
          </button>
          <button type="button" className="drawer-primary-btn" onClick={() => onOpenDrawerElementsTab(target)}>
            <Sliders size={11} />
            <span>Mở chi tiết</span>
          </button>
        </div>
      </div>

      {activeRowMeta && (
        <ColorWheelPopover
          isOpen={Boolean(activeRowMeta)}
          anchorEl={colorAnchorEl}
          label={`${label} - ${activeRowMeta.title}`}
          value={styleValue?.[activeRowMeta.field] || activeRowMeta.fallback}
          onChange={hex => onUpdate(target, { [activeRowMeta.field]: hex })}
          onClose={() => setActiveColorField(null)}
        />
      )}
    </>
  );
};
