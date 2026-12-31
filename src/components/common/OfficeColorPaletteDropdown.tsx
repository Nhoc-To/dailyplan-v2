import React, { useState, useRef, useEffect } from 'react';
import { Ban, Check } from 'lucide-react';
import { ColorWheelPopover } from '../excel/ColorWheelPicker';

// Classic Microsoft Office 10-column Theme Colors (Base + 4 Tints/Shades = 5 rows)
const OFFICE_THEME_ROWS: string[][] = [
  ['#ffffff', '#000000', '#e7e6e6', '#44546a', '#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47'],
  ['#f2f2f2', '#7f7f7f', '#d0cece', '#d6dce4', '#d9e2f3', '#fbe5d5', '#ededed', '#fff2cc', '#deebf6', '#e2efda'],
  ['#d8d8d8', '#595959', '#aeabab', '#adb9ca', '#b4c6e7', '#f7cbac', '#dbdbdb', '#ffe599', '#bdd7ee', '#c5e0b3'],
  ['#bfbfbf', '#3f3f3f', '#757070', '#8496b0', '#8eaadb', '#f4b183', '#c9c9c9', '#ffd965', '#9cc3e5', '#a8d08d'],
  ['#a5a5a5', '#262626', '#3a3838', '#323f4f', '#2f5496', '#c55a11', '#7b7b7b', '#bf8f00', '#2e75b5', '#538135'],
];

const OFFICE_STANDARD_COLORS: string[] = [
  '#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050',
  '#00b050', '#00b0f0', '#0070c0', '#002060', '#7030a0',
];

interface OfficeColorPaletteDropdownProps {
  currentColor?: string;
  onSelectColor: (hex: string) => void;
  trigger: React.ReactNode;
  title?: string;
  allowNoColor?: boolean;
  alignRight?: boolean;
}

export const OfficeColorPaletteDropdown: React.FC<OfficeColorPaletteDropdownProps> = ({
  currentColor = '',
  onSelectColor,
  trigger,
  title = 'Chọn màu chuẩn Office',
  allowNoColor = true,
  alignRight = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showWheel, setShowWheel] = useState(false);
  const [hexInput, setHexInput] = useState(currentColor || '');
  const containerRef = useRef<HTMLDivElement>(null);
  const wheelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setHexInput(currentColor || '');
  }, [currentColor]);

  useEffect(() => {
    if (!isOpen) {
      setShowWheel(false);
      return;
    }
    const handleOutside = (e: MouseEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-cwp-portal="true"]')) return;
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !showWheel) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, showWheel]);

  const handlePick = (hex: string) => {
    onSelectColor(hex);
    setIsOpen(false);
  };

  const applyCustomHex = () => {
    const clean = hexInput.trim();
    if (!clean) {
      handlePick('');
      return;
    }
    const normalized = clean.startsWith('#') ? clean : `#${clean}`;
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(normalized)) {
      handlePick(normalized);
    }
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-flex' }}>
      <div onClick={() => setIsOpen(prev => !prev)} title={title} style={{ display: 'inline-flex' }}>
        {trigger}
      </div>

      {isOpen && (
        <div
          onClick={e => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: 'calc(100% + 5px)',
            ...(alignRight ? { right: 0 } : { left: 0 }),
            width: 236,
            padding: 10,
            borderRadius: 10,
            background: 'var(--bg-modal, var(--bg-card))',
            color: 'var(--text-main)',
            border: '1px solid var(--border-color)',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.28)',
            zIndex: 1300,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Theme Colors (Office 10×5)
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {OFFICE_THEME_ROWS.map((row, rIdx) => (
              <div key={rIdx} style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 3 }}>
                {row.map(hex => {
                  const selected = currentColor?.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={`${rIdx}-${hex}`}
                      type="button"
                      onClick={() => handlePick(hex)}
                      title={hex}
                      style={{
                        width: '100%',
                        height: 17,
                        borderRadius: 3,
                        backgroundColor: hex,
                        border: selected ? '2px solid var(--accent-color, #38bdf8)' : '1px solid rgba(128,128,128,0.28)',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Standard Colors
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 3 }}>
            {OFFICE_STANDARD_COLORS.map(hex => {
              const selected = currentColor?.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => handlePick(hex)}
                  title={hex}
                  style={{
                    width: '100%',
                    height: 17,
                    borderRadius: 3,
                    backgroundColor: hex,
                    border: selected ? '2px solid var(--accent-color, #38bdf8)' : '1px solid rgba(128,128,128,0.28)',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                />
              );
            })}
          </div>

          {allowNoColor && (
            <button
              type="button"
              onClick={() => handlePick('')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 8px',
                borderRadius: 6,
                border: '1px solid var(--border-color)',
                background: 'var(--bg-subtle)',
                color: 'var(--text-main)',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Ban size={12} color="#ef4444" />
              <span>Không màu (Mặc định)</span>
            </button>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <button
              ref={wheelBtnRef}
              type="button"
              className={`color-swatch-trigger ${showWheel ? 'active' : ''}`}
              style={{ backgroundColor: /^#[0-9a-fA-F]{6}$/.test(hexInput) ? hexInput : '#38bdf8' }}
              onClick={() => setShowWheel(prev => !prev)}
              title="Mở Vòng tròn màu tùy chỉnh"
              aria-label="Mở Vòng tròn màu tùy chỉnh"
            />
            <ColorWheelPopover
              isOpen={isOpen && showWheel}
              anchorEl={wheelBtnRef.current}
              label="Màu tự chọn"
              value={/^#[0-9a-fA-F]{6}$/.test(hexInput) ? hexInput : '#38bdf8'}
              onChange={hex => {
                setHexInput(hex);
                onSelectColor(hex);
              }}
              onClose={() => setShowWheel(false)}
            />
            <input
              type="text"
              value={hexInput}
              onChange={e => setHexInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyCustomHex()}
              placeholder="#38bdf8"
              style={{
                flex: 1,
                padding: '4px 7px',
                borderRadius: 5,
                border: '1px solid var(--border-color)',
                background: 'var(--bg-subtle)',
                color: 'var(--text-main)',
                fontSize: '0.72rem',
                fontFamily: 'var(--font-mono, monospace)',
              }}
            />
            <button
              type="button"
              onClick={applyCustomHex}
              title="Áp dụng mã Hex"
              style={{
                width: 24,
                height: 24,
                borderRadius: 5,
                border: 'none',
                background: 'var(--accent-color, #38bdf8)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Check size={12} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
