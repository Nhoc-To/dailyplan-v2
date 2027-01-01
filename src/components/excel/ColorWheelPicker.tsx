import React, { useEffect,useRef,useState } from 'react';
import { ChevronDown, ChevronRight, Pipette, Plus, X } from 'lucide-react';
import {
  getAccessibleTextColor,
  hexToHsl,
  hexToHsv,
  hexToRgb,
  hslToHex,
  hslToHsv,
  hsvToHex,
  hsvToHsl,
  normalizeHex,
  rgbToHex,
  HSL,
  HSV,
  RGB,
} from '../../utils/colorUtils';
import {
  CURATED_SWATCH_PALETTE,
  SWATCHES_EVENT,
  loadSavedSwatches,
  addSavedSwatch,
  removeSavedSwatch,
} from './colorSwatchesStorage';
import { ColorWheelSliders } from './ColorWheelSliders';
export { loadSavedSwatches, addSavedSwatch, removeSavedSwatch } from './colorSwatchesStorage';
export { ColorWheelPopover } from './ColorWheelPopover';

const WHEEL_SIZE = 184;
const WHEEL_CENTER = WHEEL_SIZE / 2;
const WHEEL_RADIUS = 82;

interface ColorWheelPickerProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  onClose: () => void;
}

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

export const ColorWheelPicker: React.FC<ColorWheelPickerProps> = ({
  label,
  value,
  onChange,
  onClose,
}) => {
  const normalizedProp = normalizeHex(value) || '#ffffff';

  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(normalizedProp));
  const [hsl, setHsl] = useState<HSL>(() => hexToHsl(normalizedProp));
  const [mode, setMode] = useState<'hsl' | 'rgb'>('hsl');
  const [hexDraft, setHexDraft] = useState<string>(() => normalizedProp.slice(1).toUpperCase());
  const [showDefaults, setShowDefaults] = useState<boolean>(true);
  const [savedSwatches, setSavedSwatches] = useState<string[]>(() => loadSavedSwatches());

  const lastEmittedRef = useRef<string>(normalizedProp);
  const hsvRef = useRef<HSV>(hsv);
  hsvRef.current = hsv;

  const isDraggingRingRef = useRef(false);
  const isDraggingSvRef = useRef(false);
  const nativePickerRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncSwatches = () => setSavedSwatches(loadSavedSwatches());
    if (typeof window === 'undefined') return;
    window.addEventListener(SWATCHES_EVENT, syncSwatches);
    return () => window.removeEventListener(SWATCHES_EVENT, syncSwatches);
  }, []);

  useEffect(() => {
    const incoming = normalizeHex(value) || '#ffffff';
    if (incoming !== lastEmittedRef.current) {
      lastEmittedRef.current = incoming;
      const nextHsv = hexToHsv(incoming);
      const nextHsl = hexToHsl(incoming);
      setHsv(nextHsv);
      setHsl(nextHsl);
      setHexDraft(incoming.slice(1).toUpperCase());
    }
  }, [value]);

  const emitFromHsv = (nextHsv: HSV) => {
    const clamped: HSV = {
      h: ((Math.round(nextHsv.h) % 360) + 360) % 360,
      s: clamp(Math.round(nextHsv.s), 0, 100),
      v: clamp(Math.round(nextHsv.v), 0, 100),
    };
    const hex = hsvToHex(clamped);
    lastEmittedRef.current = hex;
    hsvRef.current = clamped;
    setHsv(clamped);
    setHsl({ ...hsvToHsl(clamped), h: clamped.h });
    setHexDraft(hex.slice(1).toUpperCase());
    onChange(hex);
  };

  const emitFromHsl = (nextHsl: HSL, changedChannel: 'h' | 's' | 'l') => {
    let h = ((Math.round(nextHsl.h) % 360) + 360) % 360;
    let s = clamp(Math.round(nextHsl.s), 0, 100);
    let l = clamp(Math.round(nextHsl.l), 0, 100);

    // Prevent HSL sliders from getting stuck on pure white/black/gray
    if (changedChannel === 'h' && (l >= 99 || l <= 1 || s === 0)) {
      s = s === 0 ? 80 : s;
      l = l >= 99 || l <= 1 ? 55 : l;
    } else if (changedChannel === 's' && (l >= 99 || l <= 1) && s > 0) {
      l = 50;
    }

    const adjusted: HSL = { h, s, l };
    const hex = hslToHex(adjusted);
    const derivedHsv = { ...hslToHsv(adjusted), h: adjusted.h };
    lastEmittedRef.current = hex;
    hsvRef.current = derivedHsv;
    setHsl(adjusted);
    setHsv(derivedHsv);
    setHexDraft(hex.slice(1).toUpperCase());
    onChange(hex);
  };

  const emitFromRgb = (nextRgb: RGB) => {
    const hex = rgbToHex(nextRgb.r, nextRgb.g, nextRgb.b);
    lastEmittedRef.current = hex;
    const nextHsv = hexToHsv(hex);
    const nextHsl = hexToHsl(hex);
    hsvRef.current = nextHsv;
    setHsv(nextHsv);
    setHsl(nextHsl);
    setHexDraft(hex.slice(1).toUpperCase());
    onChange(hex);
  };

  const emitFromHex = (rawHex: string) => {
    const norm = normalizeHex(rawHex);
    if (!norm) return;
    lastEmittedRef.current = norm;
    const nextHsv = hexToHsv(norm);
    const nextHsl = hexToHsl(norm);
    hsvRef.current = nextHsv;
    setHsv(nextHsv);
    setHsl(nextHsl);
    setHexDraft(norm.slice(1).toUpperCase());
    onChange(norm);
  };

  const updateHueFromRingPointer = (clientX: number, clientY: number, rect: DOMRect) => {
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const angle = Math.round(((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360);
    const cur = hsvRef.current;
    const nextS = cur.s === 0 ? 75 : cur.s;
    const nextV = cur.v === 0 ? 85 : cur.v;
    emitFromHsv({ h: angle, s: nextS, v: nextV });
  };

  const updateSvFromSquarePointer = (clientX: number, clientY: number, rect: DOMRect) => {
    const s = Math.round(clamp((clientX - rect.left) / rect.width, 0, 1) * 100);
    const v = Math.round((1 - clamp((clientY - rect.top) / rect.height, 0, 1)) * 100);
    emitFromHsv({ h: hsvRef.current.h, s, v });
  };

  const handleEyedropper = async () => {
    if (typeof window !== 'undefined' && 'EyeDropper' in window) {
      try {
        const dropper = new (window as any).EyeDropper();
        const result = await dropper.open();
        if (result?.sRGBHex) {
          emitFromHex(result.sRGBHex);
          return;
        }
      } catch {
        // User cancelled EyeDropper
        return;
      }
    }
    nativePickerRef.current?.click();
  };

  const currentHex = lastEmittedRef.current;
  const rgb = hexToRgb(currentHex);
  const pureHueHex = hslToHex({ h: hsv.h, s: 100, l: 50 });

  const hueRad = (hsv.h * Math.PI) / 180;
  const hueThumbX = WHEEL_CENTER + WHEEL_RADIUS * Math.cos(hueRad);
  const hueThumbY = WHEEL_CENTER + WHEEL_RADIUS * Math.sin(hueRad);

  return (
    <div className="cwp-panel" role="region" aria-label={`Bảng màu ${label}`}>
      {/* Top Bar: Eyedropper + Live Color Pill */}
      <div className="cwp-top-bar">
        <button
          type="button"
          className="cwp-eyedropper-btn"
          onClick={handleEyedropper}
          title="Hút màu trên màn hình (Eyedropper)"
          aria-label={`Hút màu cho ${label}`}
        >
          <Pipette size={13} />
        </button>
        <div
          className="cwp-preview-pill"
          style={{
            backgroundColor: currentHex,
            color: getAccessibleTextColor(currentHex),
          }}
        >
          {currentHex.toUpperCase()}
        </div>
      </div>

      {/* Outer 360° Hue Color Wheel + Inner 2D SV Square */}
      <div className="cwp-wheel-wrap">
        <div className="cwp-wheel-stage">
          <div
            className="cwp-hue-ring"
            role="slider"
            aria-label={`${label} Vòng tròn màu`}
            aria-valuemin={0}
            aria-valuemax={360}
            aria-valuenow={hsv.h}
            onPointerDown={e => {
              isDraggingRingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateHueFromRingPointer(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
            }}
            onPointerMove={e => {
              if (!isDraggingRingRef.current) return;
              updateHueFromRingPointer(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
            }}
            onPointerUp={() => {
              isDraggingRingRef.current = false;
            }}
            onPointerCancel={() => {
              isDraggingRingRef.current = false;
            }}
          />

          <div
            className="cwp-hue-thumb"
            style={{
              left: `${hueThumbX}px`,
              top: `${hueThumbY}px`,
              backgroundColor: pureHueHex,
            }}
          />

          <div
            className="cwp-sv-square"
            aria-label={`${label} Ô sắc độ`}
            style={{ backgroundColor: pureHueHex }}
            onPointerDown={e => {
              e.stopPropagation();
              isDraggingSvRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateSvFromSquarePointer(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
            }}
            onPointerMove={e => {
              if (!isDraggingSvRef.current) return;
              updateSvFromSquarePointer(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
            }}
            onPointerUp={() => {
              isDraggingSvRef.current = false;
            }}
            onPointerCancel={() => {
              isDraggingSvRef.current = false;
            }}
          >
            <div className="cwp-sv-white-overlay" />
            <div className="cwp-sv-black-overlay" />
            <div
              className="cwp-sv-thumb"
              style={{
                left: `${hsv.s}%`,
                top: `${100 - hsv.v}%`,
                backgroundColor: currentHex,
              }}
            />
          </div>
        </div>
      </div>

      <ColorWheelSliders
        label={label}
        mode={mode}
        hsl={hsl}
        rgb={rgb}
        onChangeMode={setMode}
        onEmitHsl={emitFromHsl}
        onEmitRgb={emitFromRgb}
      />

      {/* Hexadecimal Row */}
      <div className="cwp-hex-row">
        <span>Hexadecimal</span>
        <input
          type="text"
          className="cwp-hex-input"
          maxLength={7}
          value={hexDraft}
          aria-label={`${label} Hexadecimal`}
          onChange={e => {
            const raw = e.target.value;
            setHexDraft(raw.toUpperCase());
            const norm = normalizeHex(raw);
            if (norm && raw.replace(/^#/, '').length === 6) emitFromHex(norm);
          }}
          onBlur={e => {
            const norm = normalizeHex(e.currentTarget.value);
            if (norm && norm !== currentHex) emitFromHex(norm);
            else setHexDraft(currentHex.slice(1).toUpperCase());
          }}
        />
      </div>

      {/* Collapsible Defaults Swatches */}
      <div>
        <button
          type="button"
          className="cwp-collapse-btn"
          onClick={() => setShowDefaults(v => !v)}
          aria-expanded={showDefaults}
        >
          {showDefaults ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          <span>Màu mẫu (Defaults)</span>
        </button>
        {showDefaults && (
          <div className="color-swatch-grid">
            {CURATED_SWATCH_PALETTE.map(hex => (
              <button
                key={hex}
                type="button"
                className={`color-swatch-cell ${hex === currentHex ? 'active' : ''}`}
                style={{ backgroundColor: hex }}
                onClick={() => emitFromHex(hex)}
                title={hex.toUpperCase()}
                aria-label={hex}
              />
            ))}
          </div>
        )}
      </div>

      {/* Shared Saved Swatches Across App */}
      <div className="cwp-swatches-section">
        <div className="cwp-swatches-header">
          <span>Màu đã lưu (Swatches)</span>
          <button
            type="button"
            className="cwp-add-swatch-btn"
            onClick={() => setSavedSwatches(addSavedSwatch(currentHex))}
            title={`Lưu ${currentHex.toUpperCase()} vào bộ yêu thích`}
            aria-label={`Lưu màu ${label} vào Swatches`}
          >
            <Plus size={11} />
            <span>Lưu</span>
          </button>
        </div>
        <div className="cwp-saved-swatches-row">
          {savedSwatches.length === 0 ? (
            <span className="cwp-swatches-empty">Bấm + Lưu để dùng lại ở mọi nơi</span>
          ) : (
            savedSwatches.map(hex => (
              <div key={hex} className="cwp-saved-swatch-wrap">
                <button
                  type="button"
                  className={`color-swatch-cell ${hex === currentHex ? 'active' : ''}`}
                  style={{ backgroundColor: hex, width: 20, height: 18 }}
                  onClick={() => emitFromHex(hex)}
                  onContextMenu={e => {
                    e.preventDefault();
                    setSavedSwatches(removeSavedSwatch(hex));
                  }}
                  title={`${hex.toUpperCase()} (Nhấp chọn, bấm × để xóa)`}
                  aria-label={`Swatch đã lưu ${hex}`}
                />
                <button
                  type="button"
                  className="cwp-swatch-del-btn"
                  onClick={() => setSavedSwatches(removeSavedSwatch(hex))}
                  title="Xóa màu đã lưu"
                  aria-label={`Xóa swatch ${hex}`}
                >
                  <X size={8} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="color-palette-footer">
        <label className="color-native-fallback-btn">
          <span>Bảng màu hệ thống</span>
          <input
            ref={nativePickerRef}
            type="color"
            value={currentHex}
            onChange={e => emitFromHex(e.target.value)}
            style={{ position: 'absolute', opacity: 0, width: 1, height: 1, overflow: 'hidden' }}
          />
        </label>
        <button type="button" className="drawer-search-chip" onClick={onClose}>
          Đóng
        </button>
      </div>
    </div>
  );
};
