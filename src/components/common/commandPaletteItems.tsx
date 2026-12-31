import React from 'react';
import {
  Command, CheckCircle2, Circle, Calendar, Layers, Sun, Moon, Printer,
  Download, Upload, Settings, Target, BarChart3, Tag, Clock,
} from 'lucide-react';
import { Area, Category, GridTask, NavigationTabType, Schedule } from '../../types/domain';

export interface PaletteItem {
  id: string;
  type: 'command' | 'task' | 'subject' | 'goal' | 'area';
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: string;
  action: () => void;
}

const DAY_LABELS_VI: Record<string, string> = {
  urgent: 'Việc gấp', mon: 'Thứ Hai', tue: 'Thứ Ba', wed: 'Thứ Tư',
  thu: 'Thứ Năm', fri: 'Thứ Sáu', sat: 'Thứ Bảy', sun: 'Chủ Nhật',
};

export function formatDayVi(dayType: string): string {
  return DAY_LABELS_VI[dayType] || dayType;
}

interface BuildCommandsParams {
  currentTheme: 'dark' | 'light';
  onNavigateTab: (tab: NavigationTabType) => void;
  onToggleTheme: () => void;
  onOpenAppearance: () => void;
  onOpenPdf: () => void;
  onExportBackup: () => void;
  onImportBackup: () => void;
  onOpenShortcuts?: () => void;
  onExportCsv?: () => void;
  onExportXlsx?: (scope: 'week' | 'all') => void;
  onExportIcs?: (scope: 'week' | 'all') => void;
  onJumpCurrentWeek?: () => void;
  onClose: () => void;
}

export function buildSystemCommands(p: BuildCommandsParams): PaletteItem[] {
  const { onClose } = p;
  return [
    { id: 'cmd-nav-weekly', type: 'command', title: 'Chuyển sang Lịch tuần', subtitle: 'Xem lưới công việc 4x2 chuẩn Full HD', icon: <Layers size={16} color="#38bdf8" />, badge: 'Tab 1', badgeColor: '#38bdf8', action: () => { p.onNavigateTab('weekly'); onClose(); } },
    { id: 'cmd-nav-gantt', type: 'command', title: 'Chuyển sang Lịch theo giờ & Khay chờ', subtitle: 'Lập lịch Time-blocking trực quan', icon: <Clock size={16} color="#c084fc" />, badge: 'Tab 2', badgeColor: '#c084fc', action: () => { p.onNavigateTab('gantt'); onClose(); } },
    { id: 'cmd-nav-schedule', type: 'command', title: 'Chuyển sang Thời khóa biểu học kỳ', subtitle: 'Ma trận 3 Ca x 7 Ngày', icon: <Calendar size={16} color="#22c55e" />, badge: 'Tab 3', badgeColor: '#22c55e', action: () => { p.onNavigateTab('schedule'); onClose(); } },
    { id: 'cmd-nav-yearly', type: 'command', title: 'Chuyển sang Mục tiêu năm', subtitle: 'Xem lĩnh vực, tiến độ và bản đồ năm', icon: <Target size={16} color="#f59e0b" />, badge: 'Tab 4', badgeColor: '#f59e0b', action: () => { p.onNavigateTab('yearly'); onClose(); } },
    { id: 'cmd-nav-analytics', type: 'command', title: 'Chuyển sang Báo cáo tiến độ', subtitle: 'Tổng hợp năng suất & điểm tập trung', icon: <BarChart3 size={16} color="#06b6d4" />, badge: 'Tab 5', badgeColor: '#06b6d4', action: () => { p.onNavigateTab('analytics'); onClose(); } },
    { id: 'cmd-toggle-theme', type: 'command', title: p.currentTheme === 'dark' ? 'Chuyển sang Giao diện Sáng (Light Mode)' : 'Chuyển sang Giao diện Tối (Dark Mode)', subtitle: 'Đổi chế độ màu nền và chữ tức thì', icon: p.currentTheme === 'dark' ? <Sun size={16} color="#facc15" /> : <Moon size={16} color="#38bdf8" />, badge: 'Theme', badgeColor: '#facc15', action: () => { p.onToggleTheme(); onClose(); } },
    { id: 'cmd-open-appearance', type: 'command', title: 'Mở Bảng Tùy Biến Giao Diện LMS (16 Tham số)', subtitle: 'Chỉnh phông chữ, bo góc, mật độ dòng và bảng màu', icon: <Settings size={16} color="#94a3b8" />, badge: 'Cài đặt', badgeColor: '#94a3b8', action: () => { p.onOpenAppearance(); onClose(); } },
    { id: 'cmd-export-pdf', type: 'command', title: 'Xuất Báo Cáo PDF Vector Đa Phân Hệ', subtitle: 'Hỗ trợ chế độ tiết kiệm mực Ink-Saver Mode', icon: <Printer size={16} color="#ef4444" />, badge: 'Ctrl+P', badgeColor: '#ef4444', action: () => { p.onOpenPdf(); onClose(); } },
    { id: 'cmd-export-json', type: 'command', title: 'Sao lưu Cơ Sở Dữ Liệu Toàn Phần (.json)', subtitle: 'Tải file JSON lưu trữ an toàn trên máy tính', icon: <Download size={16} color="#10b981" />, badge: 'Ctrl+Shift+S', badgeColor: '#10b981', action: () => { p.onExportBackup(); onClose(); } },
    { id: 'cmd-import-json', type: 'command', title: 'Khôi phục Dữ Liệu từ File Sao Lưu (.json)', subtitle: 'Nhập file JSON đã sao lưu trước đó', icon: <Upload size={16} color="#3b82f6" />, badge: 'Ctrl+O', badgeColor: '#3b82f6', action: () => { p.onImportBackup(); onClose(); } },
    ...(p.onJumpCurrentWeek ? [{ id: 'cmd-jump-today', type: 'command' as const, title: 'Quay về Tuần hiện tại (Hôm nay)', subtitle: 'Đưa lịch tuần về đúng tuần chứa ngày hôm nay', icon: <Calendar size={16} color="#38bdf8" />, badge: 'Alt+0', badgeColor: '#38bdf8', action: () => { p.onJumpCurrentWeek!(); onClose(); } }] : []),
    ...(p.onExportXlsx ? [
      { id: 'cmd-export-xlsx-week', type: 'command' as const, title: 'Xuất bảng tính Excel (.xlsx) — Tuần đang xem', subtitle: 'Bảng tính tương thích Excel có màu tiêu đề, trạng thái và môn học', icon: <Download size={16} color="#0284c7" />, badge: 'XLSX', badgeColor: '#0284c7', action: () => { p.onExportXlsx!('week'); onClose(); } },
      { id: 'cmd-export-xlsx-all', type: 'command' as const, title: 'Xuất bảng tính Excel (.xlsx) — Toàn bộ dữ liệu', subtitle: 'Xuất tất cả công việc và lịch học sang .xlsx', icon: <Download size={16} color="#0284c7" />, badge: 'XLSX', badgeColor: '#0284c7', action: () => { p.onExportXlsx!('all'); onClose(); } },
    ] : []),
    ...(p.onExportIcs ? [
      { id: 'cmd-export-ics-week', type: 'command' as const, title: 'Xuất lịch iCalendar (.ics) — Tuần đang xem', subtitle: 'Tương thích Google Calendar, Apple Calendar, Outlook', icon: <Calendar size={16} color="#f59e0b" />, badge: 'ICS', badgeColor: '#f59e0b', action: () => { p.onExportIcs!('week'); onClose(); } },
      { id: 'cmd-export-ics-all', type: 'command' as const, title: 'Xuất lịch iCalendar (.ics) — Toàn bộ dữ liệu', subtitle: 'Nhập dễ dàng vào Google Calendar / Outlook / Apple Calendar', icon: <Calendar size={16} color="#f59e0b" />, badge: 'ICS', badgeColor: '#f59e0b', action: () => { p.onExportIcs!('all'); onClose(); } },
    ] : []),
    ...(p.onExportCsv ? [{ id: 'cmd-export-csv', type: 'command' as const, title: 'Xuất bảng tính CSV (Excel UTF-8)', subtitle: 'Xuất toàn bộ công việc ra tệp .csv', icon: <Download size={16} color="#10b981" />, badge: 'CSV', badgeColor: '#10b981', action: () => { p.onExportCsv!(); onClose(); } }] : []),
    ...(p.onOpenShortcuts ? [{ id: 'cmd-help-shortcuts', type: 'command' as const, title: 'Tra cứu Phím tắt & Hướng dẫn nhanh', subtitle: 'Mở bảng tổng hợp toàn bộ phím tắt ứng dụng', icon: <Command size={16} color="#a855f7" />, badge: 'F1 / ?', badgeColor: '#a855f7', action: () => { onClose(); p.onOpenShortcuts!(); } }] : []),
  ];
}

export function filterPaletteItems(
  query: string,
  tasks: GridTask[],
  systemCommands: PaletteItem[],
  areas: Area[],
  categories: Category[],
  schedules: Schedule[],
  onSelectTask: ((task: GridTask) => void) | undefined,
  onNavigateTab: (tab: NavigationTabType, target?: string) => void,
  onClose: () => void
): PaletteItem[] {
  const raw = query.trim();
  const toTaskItem = (t: GridTask, prefix = 'task'): PaletteItem => {
    const cat = categories.find(c => c.id === t.categoryId);
    return {
      id: `${prefix}-${t.id}`, type: 'task', title: t.title,
      subtitle: `${formatDayVi(t.dayType)} • ${t.startTime ? `${t.startTime}-${t.endTime}` : 'Khay chờ'}${cat ? ` • ${cat.name}` : ''}`,
      icon: t.isCompleted ? <CheckCircle2 size={15} color="#22c55e" /> : <Circle size={15} color="#94a3b8" />,
      badge: t.isFromSchedule ? 'TKB' : (cat?.name || 'Việc'),
      badgeColor: t.isFromSchedule ? '#06b6d4' : (cat?.color || '#94a3b8'),
      action: () => { onSelectTask?.(t); onClose(); },
    };
  };

  if (!raw) {
    return [...systemCommands.slice(0, 5), ...tasks.filter(t => t.title?.trim()).slice(0, 6).map(t => toTaskItem(t))];
  }
  if (raw.startsWith('>')) {
    const q = raw.slice(1).trim().toLowerCase();
    return q ? systemCommands.filter(c => c.title.toLowerCase().includes(q) || c.subtitle?.toLowerCase().includes(q)) : systemCommands;
  }
  if (raw.startsWith('@')) {
    const q = raw.slice(1).trim().toLowerCase();
    const areaIds = new Set(areas.filter(a => a.name.toLowerCase().includes(q)).map(a => a.id));
    return tasks.filter(t => t.areaId && areaIds.has(t.areaId) && t.title.trim()).map(t => ({
      ...toTaskItem(t, 'area-task'),
      subtitle: `Lĩnh vực: ${areas.find(a => a.id === t.areaId)?.name} • ${formatDayVi(t.dayType)}`,
      badge: areas.find(a => a.id === t.areaId)?.name || 'Lĩnh vực',
      badgeColor: areas.find(a => a.id === t.areaId)?.color || '#38bdf8',
    }));
  }
  if (raw.startsWith(':')) {
    const q = raw.slice(1).trim().toLowerCase();
    let list = tasks.filter(t => t.title?.trim());
    if (q.startsWith('done')) list = list.filter(t => t.isCompleted);
    else if (q.startsWith('todo')) list = list.filter(t => !t.isCompleted);
    else if (q.startsWith('tkb')) list = list.filter(t => t.isFromSchedule);
    else if (q.startsWith('unscheduled')) list = list.filter(t => !t.startTime || t.startTime === '--:--');
    return list.slice(0, 20).map(t => ({
      ...toTaskItem(t, 'status-task'),
      badge: t.isCompleted ? 'Hoàn thành' : 'Chưa xong',
      badgeColor: t.isCompleted ? '#22c55e' : '#f59e0b',
    }));
  }

  const q = raw.toLowerCase();
  const matchedCommands = systemCommands.filter(c => c.title.toLowerCase().includes(q) || c.subtitle?.toLowerCase().includes(q));
  const matchedTasks = tasks.filter(t => t.title?.toLowerCase().includes(q)).slice(0, 10).map(t => toTaskItem(t));
  const matchedSubjects: PaletteItem[] = [];
  schedules.forEach(s => s.subjects.forEach(sub => {
    if ([sub.name, sub.code, sub.room, sub.teacher].some(v => v.toLowerCase().includes(q))) {
      matchedSubjects.push({
        id: JSON.stringify([s.id, sub.id]), type: 'subject', title: `${sub.name} (${sub.code})`,
        subtitle: `Phòng ${sub.room} • GV ${sub.teacher} • ${formatDayVi(sub.dayType)} ${sub.startTime}-${sub.endTime}`,
        icon: <Calendar size={15} color="#06b6d4" />, badge: 'TKB Học kỳ', badgeColor: '#06b6d4',
        action: () => { onNavigateTab('schedule', JSON.stringify([s.id, sub.id])); onClose(); },
      });
    }
  }));
  const matchedGoals: PaletteItem[] = categories.filter(c => c.name.toLowerCase().includes(q)).map(c => ({
    id: `goal-${c.id}`, type: 'goal', title: c.name,
    subtitle: `Mục tiêu năm • Lĩnh vực: ${areas.find(a => a.id === c.areaId)?.name || 'N/A'}`,
    icon: <Tag size={15} color={c.color || '#f59e0b'} />, badge: 'Mục tiêu', badgeColor: c.color || '#f59e0b',
    action: () => { onNavigateTab('yearly', 'goal:' + c.id); onClose(); },
  }));

  return [...matchedCommands, ...matchedTasks, ...matchedSubjects.slice(0, 5), ...matchedGoals.slice(0, 5)];
}
