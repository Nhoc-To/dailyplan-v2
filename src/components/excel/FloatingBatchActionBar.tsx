import React, { useState, useEffect, useRef } from 'react';
import {
  Trash2,
  X,
  CheckSquare,
  AlertTriangle,
  CalendarArrowUp,
  Tag,
  Palette,
  Repeat,
} from 'lucide-react';
import { Area, Category, DayType } from '../../types/domain';
import { ColorWheelPicker, loadSavedSwatches } from './ColorWheelPicker';

type ActivePopover = 'none' | 'day' | 'category' | 'color';

interface FloatingBatchActionBarProps {
  selectedCount: number;
  areas?: Area[];
  categories?: Category[];
  onDeleteSelected: () => void;
  onClearSelection: () => void;
  onToggleCompleteSelected?: () => void;
  onBatchMoveToDay?: (targetDay: DayType) => void;
  onBatchAssignCategory?: (categoryId: string, areaId?: string) => void;
  onBatchApplyColor?: (patch: { bgColor?: string | null; textColor?: string | null }) => void;
  onBatchToggleRecurring?: () => void;
}

const DAY_CHIPS: Array<{ key: DayType; label: string }> = [
  { key: 'urgent', label: 'Gấp' },
  { key: 'mon', label: 'T2' },
  { key: 'tue', label: 'T3' },
  { key: 'wed', label: 'T4' },
  { key: 'thu', label: 'T5' },
  { key: 'fri', label: 'T6' },
  { key: 'sat', label: 'T7' },
  { key: 'sun', label: 'CN' },
];

const QUICK_BG_SWATCHES = [
  '#fef9c3', '#dcfce7', '#e0f2fe', '#ede9fe', '#fce7f3', '#ffedd5', '#fee2e2', '#f1f5f9',
];
const QUICK_TEXT_SWATCHES = [
  '#0f172a', '#dc2626', '#d97706', '#16a34a', '#0284c7', '#7c3aed', '#db2777', '#ffffff',
];

export const FloatingBatchActionBar: React.FC<FloatingBatchActionBarProps> = ({
  selectedCount,
  areas = [],
  categories = [],
  onDeleteSelected,
  onClearSelection,
  onToggleCompleteSelected,
  onBatchMoveToDay,
  onBatchAssignCategory,
  onBatchApplyColor,
  onBatchToggleRecurring,
}) => {
  const isVisible = selectedCount > 0;
  const [isConfirming, setIsConfirming] = useState(false);
  const [activePopover, setActivePopover] = useState<ActivePopover>('none');
  const [colorTab, setColorTab] = useState<'bg' | 'text'>('bg');
  const [showColorWheel, setShowColorWheel] = useState(false);
  const [savedSwatches, setSavedSwatches] = useState<string[]>([]);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activePopover === 'color') {
      setSavedSwatches(loadSavedSwatches());
    }
  }, [activePopover]);

  useEffect(() => {
    if (!isVisible) {
      setIsConfirming(false);
      setActivePopover('none');
      setShowColorWheel(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        setActivePopover('none');
        if (isConfirming) {
          onDeleteSelected();
          setIsConfirming(false);
        } else {
          setIsConfirming(true);
        }
      } else if (e.key === 'Enter') {
        if (isConfirming) {
          e.preventDefault();
          onDeleteSelected();
          setIsConfirming(false);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (showColorWheel) {
          setShowColorWheel(false);
        } else if (activePopover !== 'none') {
          setActivePopover('none');
        } else if (isConfirming) {
          setIsConfirming(false);
        } else {
          onClearSelection();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, isConfirming, activePopover, showColorWheel, onDeleteSelected, onClearSelection]);

  if (!isVisible) return null;

  const togglePopover = (key: ActivePopover) => {
    setIsConfirming(false);
    setShowColorWheel(false);
    setActivePopover(prev => (prev === key ? 'none' : key));
  };

  const applyColorValue = (hex: string | null) => {
    if (!onBatchApplyColor) return;
    if (colorTab === 'bg') {
      onBatchApplyColor({ bgColor: hex });
    } else {
      onBatchApplyColor({ textColor: hex });
    }
  };

  const quickSwatches = colorTab === 'bg' ? QUICK_BG_SWATCHES : QUICK_TEXT_SWATCHES;
  const mergedSwatches = Array.from(new Set([...savedSwatches.slice(0, 8), ...quickSwatches]));

  return (
    <div ref={barRef} className={`batch-action-bar show ${isConfirming ? 'is-confirming' : ''}`}>
      {/* Drop-up Popover: Move Day */}
      {activePopover === 'day' && onBatchMoveToDay && (
        <div className="batch-dropup-popover">
          <div className="batch-dropup-title">Chuyển {selectedCount} việc sang ngày</div>
          <div className="batch-day-chip-grid">
            {DAY_CHIPS.map(chip => (
              <button
                key={chip.key}
                type="button"
                className={`batch-day-chip ${chip.key === 'urgent' ? 'is-urgent' : ''}`}
                onClick={() => {
                  onBatchMoveToDay(chip.key);
                  setActivePopover('none');
                }}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Drop-up Popover: Assign Category / Yearly Goal */}
      {activePopover === 'category' && onBatchAssignCategory && (
        <div className="batch-dropup-popover batch-category-popover">
          <div className="batch-dropup-title">Gán phân loại / mục tiêu năm</div>
          <button
            type="button"
            className="batch-cat-item is-clear"
            onClick={() => {
              onBatchAssignCategory('', undefined);
              setActivePopover('none');
            }}
          >
            Bỏ phân loại
          </button>
          <div className="batch-cat-scroll">
            {areas.map(area => {
              const areaCats = categories.filter(c => c.areaId === area.id && c.id !== 'cat-schedule');
              if (areaCats.length === 0) return null;
              return (
                <div key={area.id} className="batch-cat-group">
                  <div className="batch-cat-group-header" style={{ color: area.color }}>
                    {area.name}
                  </div>
                  {areaCats.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      className="batch-cat-item"
                      onClick={() => {
                        onBatchAssignCategory(cat.id, area.id);
                        setActivePopover('none');
                      }}
                    >
                      <span className="batch-cat-dot" style={{ backgroundColor: cat.color || area.color }} />
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Drop-up Popover: Background / Text Color */}
      {activePopover === 'color' && onBatchApplyColor && (
        <div className="batch-dropup-popover batch-color-popover">
          <div className="batch-color-tabs">
            <button
              type="button"
              className={`batch-color-tab ${colorTab === 'bg' ? 'active' : ''}`}
              onClick={() => setColorTab('bg')}
            >
              Màu nền
            </button>
            <button
              type="button"
              className={`batch-color-tab ${colorTab === 'text' ? 'active' : ''}`}
              onClick={() => setColorTab('text')}
            >
              Màu chữ
            </button>
          </div>
          <div className="batch-swatch-grid">
            {mergedSwatches.map(hex => (
              <button
                key={hex}
                type="button"
                className="batch-swatch-btn"
                style={{ backgroundColor: hex }}
                title={hex}
                onClick={() => {
                  applyColorValue(hex);
                  setActivePopover('none');
                }}
              />
            ))}
          </div>
          <div className="batch-color-actions">
            <button
              type="button"
              className="batch-color-footer-btn"
              onClick={() => {
                applyColorValue(null);
                setActivePopover('none');
              }}
            >
              Mặc định
            </button>
            <button
              type="button"
              className="batch-color-footer-btn accent"
              onClick={() => setShowColorWheel(true)}
            >
              Bánh xe màu...
            </button>
          </div>
          {showColorWheel && (
            <div className="batch-color-wheel-wrap">
              <ColorWheelPicker
                label={colorTab === 'bg' ? 'Màu nền hàng loạt' : 'Màu chữ hàng loạt'}
                value={colorTab === 'bg' ? '#e0f2fe' : '#0284c7'}
                onChange={hex => applyColorValue(hex)}
                onClose={() => setShowColorWheel(false)}
              />
            </div>
          )}
        </div>
      )}

      {/* Selection Count */}
      <div className="batch-count-badge">
        <CheckSquare size={14} color="#0284c7" />
        <span>
          <strong>{selectedCount}</strong> việc
        </span>
      </div>

      {isConfirming ? (
        <>
          <span style={{ fontSize: '0.74rem', color: '#f87171', display: 'flex', alignItems: 'center', gap: 3, fontWeight: 600 }}>
            <AlertTriangle size={13} color="#ef4444" />
            Xóa {selectedCount} việc?
          </span>

          <button
            type="button"
            className="batch-btn delete-batch-btn"
            style={{ backgroundColor: '#dc2626', color: '#ffffff' }}
            onClick={() => {
              onDeleteSelected();
              setIsConfirming(false);
            }}
            title="Xác nhận xóa ngay (Enter)"
          >
            <Trash2 size={12} />
            <span>Xác nhận</span>
          </button>

          <button
            type="button"
            className="batch-btn cancel-batch-btn"
            onClick={() => setIsConfirming(false)}
            title="Hủy bỏ (Esc)"
          >
            <X size={12} />
            <span>Hủy</span>
          </button>
        </>
      ) : (
        <>
          {/* 1. Complete / Uncomplete */}
          {onToggleCompleteSelected && (
            <button
              type="button"
              className="batch-btn complete-batch-btn"
              onClick={onToggleCompleteSelected}
              title="Hoàn thành / Bỏ hoàn thành các việc đã chọn"
              style={{ backgroundColor: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', border: '1px solid rgba(34, 197, 94, 0.3)' }}
            >
              <CheckSquare size={13} color="#4ade80" />
              <span>Xong</span>
            </button>
          )}

          {/* 2. Move Day */}
          {onBatchMoveToDay && (
            <button
              type="button"
              className={`batch-btn action-batch-btn ${activePopover === 'day' ? 'is-active' : ''}`}
              onClick={() => togglePopover('day')}
              title="Chuyển nhanh sang ngày khác"
            >
              <CalendarArrowUp size={13} />
              <span>Chuyển ngày</span>
            </button>
          )}

          {/* 3. Assign Category */}
          {onBatchAssignCategory && (
            <button
              type="button"
              className={`batch-btn action-batch-btn ${activePopover === 'category' ? 'is-active' : ''}`}
              onClick={() => togglePopover('category')}
              title="Gán phân loại / mục tiêu năm"
            >
              <Tag size={13} />
              <span>Phân loại</span>
            </button>
          )}

          {/* 4. Color Fill / Text */}
          {onBatchApplyColor && (
            <button
              type="button"
              className={`batch-btn action-batch-btn ${activePopover === 'color' ? 'is-active' : ''}`}
              onClick={() => togglePopover('color')}
              title="Tô màu nền / màu chữ hàng loạt"
            >
              <Palette size={13} />
              <span>Màu</span>
            </button>
          )}

          {/* 5. Repeat 7 Days */}
          {onBatchToggleRecurring && (
            <button
              type="button"
              className="batch-btn action-batch-btn"
              onClick={onBatchToggleRecurring}
              title="Lặp lại 7 ngày trong tuần"
            >
              <Repeat size={13} />
              <span>Lặp cả tuần</span>
            </button>
          )}

          {/* 6. Delete & Clear Selection */}
          <button
            type="button"
            className="batch-btn delete-batch-btn"
            onClick={() => {
              setActivePopover('none');
              setIsConfirming(true);
            }}
            title="Xóa tất cả việc đã chọn (Del)"
          >
            <Trash2 size={12} />
            <span>Xóa</span>
          </button>

          <button
            type="button"
            className="batch-btn cancel-batch-btn"
            onClick={onClearSelection}
            title="Bỏ chọn (Esc)"
          >
            <X size={12} />
            <span>Esc</span>
          </button>
        </>
      )}
    </div>
  );
};
