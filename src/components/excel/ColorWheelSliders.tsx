import React from 'react';
import { HSL, RGB, hslToHex, rgbToHex } from '../../utils/colorUtils';

interface ColorWheelSlidersProps {
  label: string;
  mode: 'hsl' | 'rgb';
  hsl: HSL;
  rgb: RGB;
  onChangeMode: (mode: 'hsl' | 'rgb') => void;
  onEmitHsl: (next: HSL, channel: 'h' | 's' | 'l') => void;
  onEmitRgb: (next: RGB) => void;
}

export const ColorWheelSliders: React.FC<ColorWheelSlidersProps> = ({
  label, mode, hsl, rgb, onChangeMode, onEmitHsl, onEmitRgb,
}) => {
  const neutralL = hsl.l === 100 || hsl.l === 0 ? 50 : hsl.l;
  const rows = mode === 'hsl'
    ? [
        { key: 'h' as const, ch: 'H', max: 360, val: hsl.h, aria: 'Hue', bg: 'linear-gradient(to right, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #8b5cf6, #ec4899, #ef4444)', onChange: (v: number) => onEmitHsl({ h: v, s: hsl.s, l: hsl.l }, 'h') },
        { key: 's' as const, ch: 'S', max: 100, val: hsl.s, aria: 'Saturation', bg: `linear-gradient(to right, ${hslToHex({ h: hsl.h, s: 0, l: neutralL })}, ${hslToHex({ h: hsl.h, s: 100, l: neutralL })})`, onChange: (v: number) => onEmitHsl({ h: hsl.h, s: v, l: hsl.l }, 's') },
        { key: 'l' as const, ch: 'L', max: 100, val: hsl.l, aria: 'Lightness', bg: `linear-gradient(to right, #000000, ${hslToHex({ h: hsl.h, s: hsl.s || 80, l: 50 })}, #ffffff)`, onChange: (v: number) => onEmitHsl({ h: hsl.h, s: hsl.s, l: v }, 'l') },
      ]
    : [
        { key: 'r' as const, ch: 'R', max: 255, val: rgb.r, aria: 'Red', bg: `linear-gradient(to right, ${rgbToHex(0, rgb.g, rgb.b)}, ${rgbToHex(255, rgb.g, rgb.b)})`, onChange: (v: number) => onEmitRgb({ ...rgb, r: v }) },
        { key: 'g' as const, ch: 'G', max: 255, val: rgb.g, aria: 'Green', bg: `linear-gradient(to right, ${rgbToHex(rgb.r, 0, rgb.b)}, ${rgbToHex(rgb.r, 255, rgb.b)})`, onChange: (v: number) => onEmitRgb({ ...rgb, g: v }) },
        { key: 'b' as const, ch: 'B', max: 255, val: rgb.b, aria: 'Blue', bg: `linear-gradient(to right, ${rgbToHex(rgb.r, rgb.g, 0)}, ${rgbToHex(rgb.r, rgb.g, 255)})`, onChange: (v: number) => onEmitRgb({ ...rgb, b: v }) },
      ];

  return (
    <>
      <div className="cwp-mode-row">
        <span>Thông số màu</span>
        <select className="cwp-mode-select" aria-label={`Chế độ thông số màu ${label}`} value={mode} onChange={e => onChangeMode(e.target.value as 'hsl' | 'rgb')}>
          <option value="hsl">HSL</option>
          <option value="rgb">RGB 0-255</option>
        </select>
      </div>
      <div className="color-hsl-sliders">
        {rows.map(r => (
          <div key={r.key} className="cwp-slider-row">
            <span className="cwp-ch-label">{r.ch}</span>
            <input type="range" className="color-hsl-range" min={0} max={r.max} value={r.val} aria-label={`${label} ${r.aria}`} style={{ background: r.bg }} onChange={e => r.onChange(Number(e.target.value))} />
            <input type="number" className="cwp-num-input" min={0} max={r.max} value={r.val} aria-label={`${label} ${r.aria} số`} onChange={e => r.onChange(Number(e.target.value) || 0)} />
          </div>
        ))}
      </div>
    </>
  );
};
