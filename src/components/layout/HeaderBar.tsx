import { formatWeekLabel, weekLabels } from '../../utils/dateUtils';
import React, { useState } from 'react';
import { WeekInfo, DayStats, NavigationTabType } from '../../types/domain';
import {
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Calendar,
  BarChart2,
  CalendarDays,
  Target,
  BookOpen,
  Printer,
  Palette,
  TrendingUp,
  Sliders,
  Bell,
  BellOff,
} from 'lucide-react';

import { QuickBellPopover } from '../notifications/QuickBellPopover';
import { GridTask, NotificationSettings } from '../../types/domain';
import { ReminderNotification } from '../../utils/notificationScheduler';


interface HeaderBarProps {
  activeTab: NavigationTabType;
  onTabChange: (tab: NavigationTabType) => void;
  weekInfo: WeekInfo;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onCurrentWeek: () => void;
  weekStats: DayStats;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenPdfModal?: () => void;
  onToggleLmsMode?: () => void;
  isLmsMode?: boolean;
  isDrawerOpen?: boolean;
  onInspectElement?: (target: string, rect?: { top: number; left: number; width: number; height: number }) => void;
  onOpenWeekAnchor: () => void;
  notificationCount?: number;
  isDndActive?: boolean;
  todayTasks?: GridTask[];
  notificationHistory?: ReminderNotification[];
  notificationSettings?: NotificationSettings;
  onSetDndDuration?: (choice: 'off' | '30m' | '1h' | '2h' | 'today') => void;
  onCompleteTaskFromBell?: (taskId: string) => void;
  onSnoozeFromBell?: (alert: ReminderNotification, minutes: number) => void;
  onTestNotification?: (target?: 'in_app' | 'overlay') => void;
  onOpenNotificationCenter?: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  activeTab,
  onTabChange,
  weekInfo,
  onPrevWeek,
  onNextWeek,
  onCurrentWeek,
  weekStats,
  theme,
  onToggleTheme,
  onOpenPdfModal,
  onToggleLmsMode,
  isLmsMode = false,
  isDrawerOpen,
  onInspectElement,
  onOpenWeekAnchor,
  notificationCount = 0,
  isDndActive = false,
  todayTasks = [],
  notificationHistory = [],
  notificationSettings,
  onSetDndDuration,
  onCompleteTaskFromBell,
  onSnoozeFromBell,
  onTestNotification,
  onOpenNotificationCenter,
}) => {
  const [showBellPopover, setShowBellPopover] = useState(false);

  const showWeek = activeTab === 'weekly' || activeTab === 'gantt';
  const now = new Date();
  const dayOfWeekNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dayName = dayOfWeekNames[now.getDay()];
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const todayFormatted = `${dayName}, ${dd}/${mm}/${yyyy}`;

  return (
    <header
      className={`app-top-header ${isLmsMode ? 'lms-inspectable' : ''}`}
      data-inspect-label="Thanh điều hướng"
      onClick={e => {
        if (isLmsMode && !(e.target as HTMLElement).closest('button')) {
          e.stopPropagation();
          onInspectElement?.('headerBar', e.currentTarget.getBoundingClientRect());
        }
      }}
    >
      {/* 1. Page Navigation Tabs */}
      <div className="header-page-tabs">
        <button
          aria-current={activeTab === 'weekly' ? 'page' : undefined}
          className={`btn-page-tab ${activeTab === 'weekly' ? 'tab-active' : ''}`}
          onClick={() => onTabChange('weekly')}
          title="Lịch tuần (Lưới 8 ô) - Phím tắt: Alt+1"
        >
          <CalendarDays size={14} />
          <span className="tab-label">Lịch tuần</span>
          <span className="tab-label-short">Tuần</span>
        </button>

        <button
          aria-current={activeTab === 'gantt' ? 'page' : undefined}
          className={`btn-page-tab ${activeTab === 'gantt' ? 'tab-active' : ''}`}
          onClick={() => onTabChange('gantt')}
          title="Lịch theo giờ - Phím tắt: Alt+2"
        >
          <BarChart2 size={14} />
          <span className="tab-label">Lịch theo giờ</span>
          <span className="tab-label-short">Theo giờ</span>
        </button>

        <button
          aria-current={activeTab === 'schedule' ? 'page' : undefined}
          className={`btn-page-tab ${activeTab === 'schedule' ? 'tab-active' : ''}`}
          onClick={() => onTabChange('schedule')}
          title="Thời khóa biểu - Phím tắt: Alt+3"
        >
          <BookOpen size={14} />
          <span className="tab-label">Thời khóa biểu</span>
          <span className="tab-label-short">TKB</span>
        </button>

        <button
          aria-current={activeTab === 'yearly' ? 'page' : undefined}
          className={`btn-page-tab ${activeTab === 'yearly' ? 'tab-active' : ''}`}
          onClick={() => onTabChange('yearly')}
          title="Mục tiêu năm - Phím tắt: Alt+4"
        >
          <Target size={14} />
          <span className="tab-label">Mục tiêu năm</span>
          <span className="tab-label-short">Năm</span>
        </button>

        <button
          aria-current={activeTab === 'analytics' ? 'page' : undefined}
          className={`btn-page-tab ${activeTab === 'analytics' ? 'tab-active' : ''}`}
          onClick={() => onTabChange('analytics')}
          title="Báo cáo tiến độ - Phím tắt: Alt+5"
        >
          <TrendingUp size={14} />
          <span className="tab-label">Báo cáo tiến độ</span>
          <span className="tab-label-short">Báo cáo</span>
        </button>
      </div>

      {showWeek && <div className="header-center-nav">
        {/* Standalone Today Quick Return Capsule */}
        <button
          onClick={onCurrentWeek}
          className="btn-current-week"
          title={`Trở về hôm nay (${todayFormatted})`}
          aria-label={`Trở về hôm nay (${todayFormatted})`}
        >
          <Calendar size={14} />
          <span className="btn-today-text">Hôm nay</span>
          <span className="btn-today-dot">•</span>
          <span className="btn-today-date">{dd}/{mm}</span>
        </button>

        {/* Dedicated Week Navigation Controls (Moved < and > to surround Week pill) */}
        <div className="week-navigator-cluster">
          <button onClick={onPrevWeek} className="btn-nav-week" title="Tuần trước" aria-label="Tuần trước">
            <ChevronLeft size={14} />
          </button>

          <button type="button" className="week-badge-info" onClick={onOpenWeekAnchor}
            title={formatWeekLabel(weekInfo) + ' · ' + weekInfo.formattedRange + ' · Chọn học kỳ'}>
            <span className="week-number-pill">
              {weekLabels(weekInfo).map((line, i) => <span key={i}>{line}</span>)}
            </span>
            <span className="week-range-text">{weekInfo.formattedRange}</span>
          </button>
          <button onClick={onNextWeek} className="btn-nav-week" title="Tuần sau" aria-label="Tuần sau">
            <ChevronRight size={14} />
          </button>

          <button
            type="button"
            onClick={onOpenWeekAnchor}
            className="btn-nav-week"
            title="Cài đặt mốc Ngày bắt đầu Tuần 1 học kỳ"
            aria-label="Cài đặt mốc Tuần 1"
            style={{ marginLeft: 3 }}
          >
            <Sliders size={13} color="#38bdf8" />
          </button>
        </div>
      </div>}

      {/* 4. Right Actions */}
      <div className="header-right-actions">
        {/* Overall Weekly Progress */}
        {showWeek && <div className="header-stats-pill" title={weekStats.completed + '/' + weekStats.total + ' việc có ngày trong tuần, không tính buổi nghỉ'}>
          <span className="stats-pill-label">Tiến độ:</span>
          <div className="stats-mini-bar">
            <div className="stats-mini-bar-fill" style={{ width: `${weekStats.percentage}%` }} />
          </div>
          <span className="stats-pill-rate">{weekStats.percentage}%</span>
          <span className="stats-pill-count">
            ({weekStats.completed}/{weekStats.total})
          </span>
        </div>}

        {/* PDF Export Button */}
        {onOpenPdfModal && (
          <button
            onClick={onOpenPdfModal}
            className="btn-header-action"
            title="Xuất bản in đa màn hình (PDF) - Phím tắt: Ctrl+P"
            aria-label="Xuất bản in đa màn hình (PDF)"
          >
            <Printer size={14} />
            <span>In PDF</span>
          </button>
        )}

        {/* LMS Appearance Drawer Button */}
        {onToggleLmsMode && (
          <button
            onClick={onToggleLmsMode}
            className={`btn-header-action ${(isDrawerOpen ?? isLmsMode) ? 'active' : ''}`}
            title="Tùy chỉnh giao diện - Phím tắt: F2"
            aria-label="Tùy chỉnh giao diện"
            style={(isDrawerOpen ?? isLmsMode) ? { background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', borderColor: '#38bdf8' } : undefined}
          >
            <Palette size={14} />
            <span>Giao diện</span>
          </button>
        )}

        {/* Quick Bell Popover Button */}
        {onOpenNotificationCenter && (
          <div className="header-bell-wrap">
            <button
              type="button"
              className={`btn-header-bell ${isDndActive ? 'is-dnd' : ''}`}
              onClick={() => setShowBellPopover(prev => !prev)}
              title={isDndActive ? 'Đang tạm dừng làm phiền' : 'Nhắc lịch & Thông báo hôm nay'}
              aria-label="Mở hộp chuông nhắc lịch"
            >
              {isDndActive ? <BellOff size={14} /> : <Bell size={14} />}
              {!isDndActive && notificationCount > 0 && (
                <span className="header-bell-badge">{notificationCount > 9 ? '9+' : notificationCount}</span>
              )}
            </button>
            <QuickBellPopover
              isOpen={showBellPopover}
              onClose={() => setShowBellPopover(false)}
              tasks={todayTasks}
              notificationHistory={notificationHistory}
              settings={notificationSettings}
              onSetDndDuration={choice => onSetDndDuration?.(choice)}
              onCompleteTask={taskId => onCompleteTaskFromBell?.(taskId)}
              onSnooze={(alert, mins) => onSnoozeFromBell?.(alert, mins)}
              onTestNotification={(target) => onTestNotification?.(target)}
              onOpenSettings={onOpenNotificationCenter}
            />
          </div>
        )}

        {/* Theme Switcher */}
        <button
          onClick={onToggleTheme}
          className="btn-header-theme"
          title={`Chuyển sang giao diện ${theme === 'dark' ? 'Sáng' : 'Tối'}`}
          aria-label={`Chuyển sang giao diện ${theme === 'dark' ? 'Sáng' : 'Tối'}`}
        >
          {theme === 'dark' ? <Sun size={14} color="#fbbf24" /> : <Moon size={14} color="#0284c7" />}
        </button>
      </div>

    </header>
  );
};
