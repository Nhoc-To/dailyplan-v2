import { formatWeekLabel } from '../../utils/dateUtils';
import React from 'react';
import { Clock, ListTodo } from 'lucide-react';
import { WeekInfo } from '../../types/domain';

interface GanttHeaderToolbarProps {
  weekInfo: WeekInfo;
  zoomLevel: 'compact' | 'normal' | 'detailed';
  workingHoursOnly: boolean;
  hiddenNightCount: number;
  showUnscheduledTray: boolean;
  unscheduledCount: number;
  onNow: () => void;
  onSetZoomLevel: (z: 'compact' | 'normal' | 'detailed') => void;
  onToggleWorkingHours: () => void;
  onShowAllHours: () => void;
  onToggleUnscheduledTray: () => void;
}

export const GanttHeaderToolbar: React.FC<GanttHeaderToolbarProps> = ({
  weekInfo, zoomLevel, workingHoursOnly, hiddenNightCount, showUnscheduledTray, unscheduledCount,
  onNow, onSetZoomLevel, onToggleWorkingHours, onShowAllHours, onToggleUnscheduledTray,
}) => (
  <div className="gantt-header-row">
    <div className="gantt-title-group">
      <Clock size={18} color="#38bdf8" />
      <h3 className="gantt-title">
        Biểu đồ Gantt · {formatWeekLabel(weekInfo)}
      </h3>
      <span className="gantt-date-badge">{weekInfo.formattedRange}</span>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <button type="button" className="gantt-tray-toggle-btn" onClick={onNow} title="Cuộn tới giờ hiện tại (T)">Bây giờ</button>
      <div className="gantt-zoom-btn-group" title="Thu phóng Gantt (Phím Z / Shift+Z)">
        <button type="button" className={`btn-gantt-zoom ${zoomLevel === 'compact' ? 'active' : ''}`} onClick={() => onSetZoomLevel('compact')} title="Compact (40px/h - xem trọn 17h không cuộn)">40px</button>
        <button type="button" className={`btn-gantt-zoom ${zoomLevel === 'normal' ? 'active' : ''}`} onClick={() => onSetZoomLevel('normal')} title="Normal (60px/h)">60px</button>
        <button type="button" className={`btn-gantt-zoom ${zoomLevel === 'detailed' ? 'active' : ''}`} onClick={() => onSetZoomLevel('detailed')} title="Detailed (88px/h - chuẩn chi tiết 15p)">88px</button>
      </div>
      <button type="button" className={`gantt-tray-toggle-btn ${workingHoursOnly ? 'is-active' : ''}`} onClick={onToggleWorkingHours} title="Thu gọn giờ hoạt động 06:00–23:00 hoặc bung 24h (Phím W)">
        <Clock size={13} />
        <span>{workingHoursOnly ? '06h–23h (W)' : '24h (W)'}</span>
      </button>
      {workingHoursOnly && hiddenNightCount > 0 && (
        <button type="button" className="gantt-night-hidden-pill" onClick={onShowAllHours} title="Bấm để mở lại toàn bộ khung 24h">
          +{hiddenNightCount} việc ngoài 06h–23h
        </button>
      )}
      <span className="gantt-hint-text">Z: Zoom • W: 06–23h • Tab: Duyệt • B: Khay</span>
      <button type="button" className={`gantt-tray-toggle-btn ${showUnscheduledTray ? 'is-active' : ''}`} onClick={onToggleUnscheduledTray} title="Đóng / Mở Khay Chờ Ghim Cố Định bên phải (Phím B)">
        <ListTodo size={14} />
        <span>Khay Chờ ({unscheduledCount})</span>
      </button>
    </div>
  </div>
);
