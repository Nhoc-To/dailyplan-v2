import React, { useState, useRef, useEffect } from 'react';
import { BorderPresetType } from '../../types/domain';
import { Grid, Minus, Square } from 'lucide-react';

interface BorderPickerDropdownProps {
  currentStyle: BorderPresetType;
  currentThickness: number;
  onSelectBorder: (style: BorderPresetType, thicknessPx?: number) => void;
}

const BORDER_OPTIONS: { id: BorderPresetType; label: string; icon: React.ReactNode }[] = [
  {
    id: 'all',
    label: 'Tất cả các viền (Mặc định)',
    icon: <Grid size={14} />,
  },
  {
    id: 'horizontal',
    label: 'Chỉ viền ngang (Không viền dọc)',
    icon: <Minus size={14} />,
  },
  {
    id: 'dashed',
    label: 'Viền nét đứt (Dashed)',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2">
        <rect x="1" y="1" width="12" height="12" />
        <line x1="1" y1="7" x2="13" y2="7" />
        <line x1="7" y1="1" x2="7" y2="13" />
      </svg>
    ),
  },
  {
    id: 'dotted',
    label: 'Viền chấm bi (Dotted)',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="1 2">
        <rect x="1" y="1" width="12" height="12" />
        <line x1="1" y1="7" x2="13" y2="7" />
        <line x1="7" y1="1" x2="7" y2="13" />
      </svg>
    ),
  },
  {
    id: 'thick-bottom',
    label: 'Viền dưới dày (2px)',
    icon: (
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor">
        <rect x="1" y="1" width="12" height="12" strokeWidth="1" stroke="currentColor" />
        <line x1="1" y1="13" x2="13" y2="13" strokeWidth="2.5" stroke="currentColor" />
      </svg>
    ),
  },
  {
    id: 'none',
    label: 'Không viền (Trơn)',
    icon: <Square size={14} style={{ opacity: 0.3 }} />,
  },
];

export const BorderPickerDropdown: React.FC<BorderPickerDropdownProps> = ({
  currentStyle,
  currentThickness,
  onSelectBorder,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen]);

  const handleSelect = (id: BorderPresetType) => {
    const thickness = id === 'thick-bottom' ? 2 : currentThickness || 1;
    onSelectBorder(id, thickness);
    setIsOpen(false);
  };

  const handleThicknessChange = (thickness: number) => {
    onSelectBorder(currentStyle, thickness);
  };

  return (
    <div className="border-dropdown-wrapper" ref={containerRef}>
      <button
        type="button"
        className={`format-btn ${isOpen ? 'active' : ''}`}
        title="Kiểu viền bảng nội dung công việc"
        onClick={() => setIsOpen(prev => !prev)}
      >
        <Grid size={14} />
      </button>

      {isOpen && (
        <div className="border-popover-menu">
          <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', padding: '2px 8px 4px' }}>
            KIỂU VIỀN DÒNG VIỆC:
          </div>

          {BORDER_OPTIONS.map(opt => (
            <button
              key={opt.id}
              type="button"
              className={`border-option-btn ${currentStyle === opt.id ? 'active' : ''}`}
              onClick={() => handleSelect(opt.id)}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          ))}

          <div className="menu-hr" />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 8px' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-main)' }}>Độ dày nét:</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                type="button"
                className={`format-btn ${currentThickness === 1 ? 'active' : ''}`}
                style={{ width: 32, fontSize: '0.7rem' }}
                onClick={() => handleThicknessChange(1)}
              >
                1px
              </button>
              <button
                type="button"
                className={`format-btn ${currentThickness === 2 ? 'active' : ''}`}
                style={{ width: 32, fontSize: '0.7rem' }}
                onClick={() => handleThicknessChange(2)}
              >
                2px
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
