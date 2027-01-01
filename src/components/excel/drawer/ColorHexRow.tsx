import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { normalizeHex } from '../../../utils/colorUtils';
import { ColorWheelPicker } from '../ColorWheelPicker';

export interface ColorHexRowProps {
  label: string;
  value: string;
  onChangeHex: (hex: string) => void;
  onReset: () => void;
  isPaletteOpen: boolean;
  onTogglePalette: () => void;
  onClosePalette: () => void;
}

export const ColorHexRow: React.FC<ColorHexRowProps> = ({
  label,
  value,
  onChangeHex,
  onReset,
  isPaletteOpen,
  onTogglePalette,
  onClosePalette,
}) => {
  const normalizedVal = normalizeHex(value) || '#ffffff';
  const [draft, setDraft] = useState(value);
  useEffect(() => {
    setDraft(value);
  }, [value]);

  return (
    <div className="custom-color-item">
      <div className="custom-color-row">
        <span>{label}:</span>
        <div className="custom-color-inputs">
          <button
            type="button"
            className={`color-swatch-trigger ${isPaletteOpen ? 'active' : ''}`}
            style={{ backgroundColor: normalizedVal }}
            onClick={onTogglePalette}
            aria-expanded={isPaletteOpen}
            aria-label={`Chọn bảng màu cho ${label}`}
            title="Mở vòng tròn chọn màu"
          />
          <input
            type="text"
            className="hex-text-input"
            maxLength={7}
            value={draft}
            aria-label={`${label} HEX`}
            onChange={e => {
              const raw = e.target.value;
              setDraft(raw);
              const norm = normalizeHex(raw);
              if (norm && raw.replace(/^#/, '').length === 6) onChangeHex(norm);
            }}
            onBlur={e => {
              const norm = normalizeHex(e.currentTarget.value);
              if (norm && norm !== normalizedVal) onChangeHex(norm);
              setDraft(norm || value);
            }}
          />
          <button type="button" className="control-reset-mini-btn" onClick={onReset} title={`Đặt lại ${label}`}>
            <RotateCcw size={10} />
          </button>
        </div>
      </div>

      {isPaletteOpen && (
        <ColorWheelPicker
          label={label}
          value={normalizedVal}
          onChange={onChangeHex}
          onClose={onClosePalette}
        />
      )}
    </div>
  );
};
