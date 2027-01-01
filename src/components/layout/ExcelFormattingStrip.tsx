import React, { useState, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Baseline,
  PaintBucket,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ChevronUp,
  ChevronDown,
  X,
  ArrowUpDown,
} from 'lucide-react';
import { BorderPresetType, ActiveCellCoordinate, Category, ColumnKeyType } from '../../types/domain';
import { BorderPickerDropdown } from '../excel/BorderPickerDropdown';
import { OfficeColorPaletteDropdown } from '../common/OfficeColorPaletteDropdown';
import { START_TIME_OPTIONS, END_TIME_OPTIONS } from '../../utils/ganttLayout';

export type LmsInspectRect = { top: number; left: number; width: number; height: number };

interface ExcelFormattingStripProps {
  columnOrder: ColumnKeyType[];
  fontSize: number;
  onChangeFontSize: (size: number) => void;
  borderStyle: BorderPresetType;
  borderThickness: number;
  onSelectBorder: (style: BorderPresetType, thicknessPx?: number) => void;
  activeCell?: ActiveCellCoordinate | null;
  activeCellText?: string;
  onChangeActiveCellText?: (text: string) => void;
  isCompact?: boolean;
  isLmsMode?: boolean;
  onInspectElement?: (target: string, rect?: LmsInspectRect) => void;
  categories?: Category[];
  onUpdateActiveTaskMeta?: (meta: {
    startTime?: string;
    endTime?: string;
    categoryId?: string;
    textColor?: string;
    bgColor?: string;
    fontFamily?: string;
    textAlign?: 'left' | 'center' | 'right';
  }) => void;
  onToggleFormat?: (format: 'bold' | 'italic' | 'underline' | 'strikethrough') => void;
  onSortActiveDay?: () => void;
}

export const ExcelFormattingStrip: React.FC<ExcelFormattingStripProps> = ({
  columnOrder,
  fontSize,
  onChangeFontSize,
  borderStyle,
  borderThickness,
  onSelectBorder,
  activeCell,
  activeCellText = '',
  onChangeActiveCellText,
  isCompact = false,
  isLmsMode = false,
  onInspectElement,
  categories,
  onUpdateActiveTaskMeta,
  onToggleFormat,
  onSortActiveDay,
}) => {
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [localFormulaText, setLocalFormulaText] = useState(activeCellText);

  useEffect(() => {
    setLocalFormulaText(activeCellText);
  }, [activeCellText]);

  useEffect(() => {
    setIsBold(Boolean(activeCell?.isBold));
    setIsItalic(Boolean(activeCell?.isItalic));
    setIsUnderline(Boolean(activeCell?.isUnderline));
    setIsStrikethrough(Boolean(activeCell?.isStrikethrough));
  }, [
    activeCell?.taskId,
    activeCell?.isBold,
    activeCell?.isItalic,
    activeCell?.isUnderline,
    activeCell?.isStrikethrough,
  ]);

  const handleStepFontSize = (delta: number) => {
    const next = Math.max(10, Math.min(18, fontSize + delta));
    onChangeFontSize(next);
  };

  const handleFormulaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalFormulaText(e.target.value);
  };

  const dayLabelMap: Record<string, string> = {
    urgent: 'Việc Gấp',
    mon: 'Thứ Hai',
    tue: 'Thứ Ba',
    wed: 'Thứ Tư',
    thu: 'Thứ Năm',
    fri: 'Thứ Sáu',
    sat: 'Thứ Bảy',
    sun: 'Chủ Nhật',
  };

  const activeCoordinateLabel = activeCell
    ? `${dayLabelMap[activeCell.dayType] || activeCell.dayType} : Dòng ${activeCell.slotIndex + 1}`
    : 'Chọn ô để sửa';

  return (
    <div
      className={`excel-formatting-strip ${isCompact ? 'is-compact' : ''} ${isLmsMode ? 'lms-inspectable' : ''}`}
      data-inspect-label="Thanh Công Thức Excel"
      onClickCapture={e => {
        if (isLmsMode) {
          e.preventDefault();
          e.stopPropagation();
          onInspectElement?.('formulaStrip', e.currentTarget.getBoundingClientRect());
        }
      }}
    >
      <div className="format-tools-group">
        {/* Font Family */}
        <select
          className="font-family-select"
          value={activeCell?.fontFamily || 'Segoe UI'}
          onChange={e => onUpdateActiveTaskMeta?.({ fontFamily: e.target.value })}
          title="Phông chữ (Font Family)"
        >
          <option value="Segoe UI">Segoe UI</option>
          <option value="Calibri">Calibri</option>
          <option value="Arial">Arial</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Inter">Inter</option>
          <option value="Roboto">Roboto</option>
          <option value="JetBrains Mono">JetBrains Mono</option>
        </select>

        {/* Font Size & Steps */}
        <select
          className="font-size-select"
          value={fontSize}
          onChange={e => onChangeFontSize(Number(e.target.value))}
          title="Cỡ chữ bảng công việc"
        >
          <option value={10}>10px</option>
          <option value={11}>11px</option>
          <option value={12}>12px (Chuẩn)</option>
          <option value={13}>13px</option>
          <option value={14}>14px</option>
          <option value={15}>15px</option>
          <option value={16}>16px</option>
        </select>

        <button
          type="button"
          className="format-btn"
          title="Tăng cỡ chữ"
          onClick={() => handleStepFontSize(1)}
        >
          <ChevronUp size={13} />
        </button>
        <button
          type="button"
          className="format-btn"
          title="Giảm cỡ chữ"
          onClick={() => handleStepFontSize(-1)}
        >
          <ChevronDown size={13} />
        </button>

        <div className="format-divider" />

        {/* Text Style: B, I, U, S */}
        <button
          type="button"
          className={`format-btn ${isBold ? 'active' : ''}`}
          title="In đậm (Ctrl+B)"
          onClick={() => {
            setIsBold(prev => !prev);
            onToggleFormat?.('bold');
          }}
        >
          <Bold size={13} />
        </button>
        <button
          type="button"
          className={`format-btn ${isItalic ? 'active' : ''}`}
          title="In nghiêng (Ctrl+I)"
          onClick={() => {
            setIsItalic(prev => !prev);
            onToggleFormat?.('italic');
          }}
        >
          <Italic size={13} />
        </button>
        <button
          type="button"
          className={`format-btn ${isUnderline ? 'active' : ''}`}
          title="Gạch chân (Ctrl+U)"
          onClick={() => {
            setIsUnderline(prev => !prev);
            onToggleFormat?.('underline');
          }}
        >
          <Underline size={13} />
        </button>
        <button
          type="button"
          className={`format-btn ${isStrikethrough ? 'active' : ''}`}
          title="Gạch ngang chữ"
          onClick={() => {
            setIsStrikethrough(prev => !prev);
            onToggleFormat?.('strikethrough');
          }}
        >
          <Strikethrough size={13} />
        </button>

        <div className="format-divider" />

        {/* Text Color (Màu chữ chuẩn Office 10x5) */}
        <OfficeColorPaletteDropdown
          currentColor={activeCell?.textColor || ''}
          onSelectColor={hex => onUpdateActiveTaskMeta?.({ textColor: hex })}
          title="Màu chữ (Office 10×5 & Không màu)"
          trigger={
            <button type="button" className="format-color-btn" title="Màu chữ">
              <Baseline size={13} style={{ color: activeCell?.textColor || 'currentColor' }} />
              <span className="color-indicator-bar" style={{ backgroundColor: activeCell?.textColor || '#ef4444' }} />
            </button>
          }
        />

        {/* Fill Color / Highlight (Màu nền ô chuẩn Office 10x5) */}
        <OfficeColorPaletteDropdown
          currentColor={activeCell?.bgColor || ''}
          onSelectColor={hex => onUpdateActiveTaskMeta?.({ bgColor: hex })}
          title="Màu nền ô (Office 10×5 & Không màu)"
          trigger={
            <button type="button" className="format-color-btn" title="Màu nền ô">
              <PaintBucket size={13} style={{ color: activeCell?.bgColor || 'currentColor' }} />
              <span className="color-indicator-bar" style={{ backgroundColor: activeCell?.bgColor || '#fef08a' }} />
            </button>
          }
        />

        <div className="format-divider" />

        {/* Text Alignment */}
        <button
          type="button"
          className={`format-btn ${activeCell?.textAlign === 'left' || !activeCell?.textAlign ? 'active' : ''}`}
          title="Căn lề trái"
          onClick={() => onUpdateActiveTaskMeta?.({ textAlign: 'left' })}
        >
          <AlignLeft size={13} />
        </button>
        <button
          type="button"
          className={`format-btn ${activeCell?.textAlign === 'center' ? 'active' : ''}`}
          title="Căn lề giữa"
          onClick={() => onUpdateActiveTaskMeta?.({ textAlign: 'center' })}
        >
          <AlignCenter size={13} />
        </button>
        <button
          type="button"
          className={`format-btn ${activeCell?.textAlign === 'right' ? 'active' : ''}`}
          title="Căn lề phải"
          onClick={() => onUpdateActiveTaskMeta?.({ textAlign: 'right' })}
        >
          <AlignRight size={13} />
        </button>

        {onSortActiveDay && (
          <button
            type="button"
            className="format-btn btn-ribbon-sort"
            title="Sắp xếp các việc trong ngày đang chọn theo giờ (từ sớm đến muộn)"
            onClick={onSortActiveDay}
          >
            <ArrowUpDown size={13} />
            <span style={{ fontSize: '0.72rem', marginLeft: 3 }}>Sắp xếp</span>
          </button>
        )}

        <div className="format-divider" />

        {/* Border Picker Dropdown */}
        <BorderPickerDropdown
          currentStyle={borderStyle}
          currentThickness={borderThickness}
          onSelectBorder={onSelectBorder}
        />
      </div>

      <div className="format-divider" />

      {/* Formula Bar fx */}
      <div className="formula-bar-container">
        <span className="formula-name-box" title="Vị trí ô công việc hiện tại">
          {activeCoordinateLabel}
        </span>

        {columnOrder.map((key, index) => {
          if (key === 'title') return (
            <div key={key} className="formula-title-group">
              <span className="formula-fx-symbol">fx</span>
              <input
                type="text"
                className="formula-input"
                aria-label="Tên việc đang chọn"
                onBlur={() => {
                  if (localFormulaText.trim() && localFormulaText !== activeCellText) {
                    onChangeActiveCellText?.(localFormulaText);
                  } else setLocalFormulaText(activeCellText);
                }}
                readOnly={Boolean(activeCell?.isFromSchedule)}
                placeholder={
                  activeCell?.isFromSchedule
                    ? 'Môn học cố định từ Thời khóa biểu (Nhấn phím S nếu muốn báo nghỉ tuần này)'
                    : activeCell
                    ? 'Nhập nội dung công việc... (Nhấn Enter để lưu)'
                    : 'Nhấp vào một ô trên bảng để nhập trực tiếp'
                }
                title={activeCell?.isFromSchedule ? `${localFormulaText} (Môn học Thời khoá biểu - Chỉ sửa tại màn hình Thời khoá biểu)` : undefined}
                value={localFormulaText}
                disabled={!activeCell}
                onChange={activeCell?.isFromSchedule ? undefined : handleFormulaChange}
                onKeyDown={e => {
                  if (e.nativeEvent.isComposing) return;
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setLocalFormulaText(activeCellText);
                  }
                  if (e.key === 'Enter') {
                    (e.target as HTMLInputElement).blur();
                  }
                }}
              />
              {localFormulaText && activeCell && !activeCell.isFromSchedule && (
                <button
                  type="button"
                  className="btn-formula-clear"
                  onMouseDown={event => event.preventDefault()}
                  onClick={() => {
                    setLocalFormulaText('');
                    document.querySelector<HTMLInputElement>('.formula-input')?.focus();
                  }}
                  title="Xóa nhanh nội dung ô"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          );
          if (!activeCell || key === 'check') return null;
          if (key === 'cat') {
            if (activeCell.isFromSchedule) return (
              <span key={key} className="formula-cat-fixed" title="Phân loại cố định của thời khóa biểu">TKB</span>
            );
            if (!categories?.length) return null;
            return (
              <select key={key} className="formula-cat-select" aria-label="Loại việc"
                disabled={!activeCell.taskId}
                value={activeCell.categoryId ?? ''}
                onChange={e => onUpdateActiveTaskMeta?.({ categoryId: e.target.value })}
                title="Đổi phân loại môn / nhãn"
              >
                <option value="">Chưa phân nhóm</option>
                {categories.filter(c => c.id !== 'cat-schedule').map(c => (
                  <option key={c.id} value={c.id} style={{ color: c.color }}>{c.name}</option>
                ))}
              </select>
            );
          }
          if (activeCell.dayType === 'urgent') return null;
          const start = key === 'time';
          const field = start ? 'startTime' : 'endTime';
          const label = start ? 'Giờ bắt đầu' : 'Giờ kết thúc';
          return (
            <React.Fragment key={key}>
              {!start && columnOrder[index - 1] === 'time' && <span aria-hidden="true">–</span>}
              <select className="formula-time-select" aria-label={label}
                disabled={!activeCell.taskId || activeCell.isFromSchedule}
                value={activeCell[field] || '--:--'}
                onChange={e => onUpdateActiveTaskMeta?.({ [field]: e.target.value === '--:--' ? '' : e.target.value })}
                title={activeCell.isFromSchedule ? 'Chỉnh giờ học trong thời khóa biểu' : label}
              >
                {(start ? START_TIME_OPTIONS : END_TIME_OPTIONS).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
