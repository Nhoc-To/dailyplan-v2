export type DayType = 'urgent' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface Area {
  id: string;
  name: string;
  color: string;
  icon: string;
  orderIndex: number;
  createdAt?: string;
}

export type GoalType = 'milestone' | 'numeric';
export type GoalQuarter = 'all' | 'Q1' | 'Q2' | 'Q3' | 'Q4';

export interface Category {
  scheduleId?: string;
  scheduleSubjectId?: string;
  id: string;
  areaId: string; // Liên kết tới Lĩnh Vực
  name: string;
  color: string;
  icon: string;
  selfAssessment: string; // Tự đánh giá: 'Tốt', 'Xuất sắc', '8/10', etc.
  isChecked: boolean; // Checkbox mục tiêu năm
  createdAt?: string;
  goalType?: GoalType; // 'milestone' (Cột mốc) | 'numeric' (Tích lũy định lượng)
  targetValue?: number; // Giá trị đích định lượng (vd: 50 cuốn sách, 100km chạy bộ)
  currentValue?: number; // Giá trị đã tích lũy thực tế
  unit?: string; // Đơn vị: 'cuốn', 'km', 'giờ', 'bài viết'
  quarter?: GoalQuarter; // Quý mục tiêu: 'all' | 'Q1' | 'Q2' | 'Q3' | 'Q4'
}

// --- Phân Hệ Thời Khoá Biểu (Schedule) ---
export type SubjectClassType = 'theory' | 'practice' | 'suspended' | 'online' | 'blearning';
// 'theory': Lớp lý thuyết (Màu trắng #f8fafc)
// 'practice': Lớp thực hành (Màu xanh lá #22c55e)
// 'suspended': Lớp tạm dừng / nghỉ (Màu đỏ #ef4444)
// 'online': Học trực tuyến (Màu xanh lục/cyan #06b6d4)
// 'blearning': Học kết hợp B-Learning (Màu tím #8b5cf6)

export type ScheduleSessionType = 'morning' | 'afternoon' | 'evening';
// 'morning': Ca Sáng (Tiết 1 - 6)
// 'afternoon': Ca Chiều (Tiết 7 - 12)
// 'evening': Ca Tối (Tiết 13 - 16)

export interface ScheduleSubject {
  id: string;
  scheduleId: string;
  dayType: DayType; // 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
  sessionType: ScheduleSessionType; // 'morning' | 'afternoon' | 'evening'
  name: string; // Tên môn học
  code: string; // Mã lớp / Mã học phần
  periods: string; // Tiết học (ví dụ: "1-3", "4-6")
  startTime: string; // "07:00", "09:30", "13:00", etc.
  endTime: string;   // "09:15", "11:45", "15:15", etc.
  room: string; // Phòng học (ví dụ: "B1-302", "Zoom Online")
  teacher: string; // Tên Giảng viên
  classType: SubjectClassType; // 'theory' | 'practice' | 'suspended' | 'online'
  note?: string;
  onlineUrl?: string; // Link lớp học online (Teams, Zoom, Google Meet...)
  frequency?: 'weekly' | 'even' | 'odd' | 'custom';
  startWeek?: number;           // Tuần bắt đầu môn học (ví dụ: 1, 3, 5...)
  endWeek?: number;             // Tuần kết thúc môn học (ví dụ: 15, 18...)
  customWeeks?: number[];       // Danh sách tuần học (ví dụ: [6, 8, 9, 10, 11, 12])
  onlineWeeks?: number[];       // Các tuần chuyển sang học Online (B-Learning)
  practiceWeeks?: number[];     // Các tuần học Thực hành (Xen kẽ LT/TH)
  practiceRoom?: string;        // Phòng học Thực hành (khi xen kẽ LT/TH)
  practiceTeacher?: string;     // Giảng viên Thực hành
  absentCount?: number;         // Số buổi nghỉ cá nhân tích lũy
  totalSessions?: number;       // Tổng số buổi học phần (mặc định 15)
}

export interface WeekScheduleOverride {
  id?: string;
  subjectId: string;
  weekNumber: number;
  year: number;
  status: 'suspended_by_school' | 'absent_personal' | 'makeup' | 'room_changed' | 'switch_to_online' | 'switch_to_offline' | 'switch_to_practice' | 'switch_to_theory';
  overrideRoom?: string;
  onlineUrl?: string;
  makeUpOnline?: boolean;
  makeUpDay?: Exclude<DayType, 'urgent'>;
  makeUpStartTime?: string;
  makeUpEndTime?: string;
}

export interface Schedule {
  id: string;
  name: string; // "Thời Khoá Biểu Học Kỳ 1 (2026-2027)"
  semester?: string; // "Học kỳ 1"
  academicYear?: string; // "2026-2027"
  startWeek: number; // Tuần bắt đầu áp dụng (vd: 1)
  endWeek: number;   // Tuần kết thúc áp dụng (vd: 20 hoặc 52)
  startDate?: string; // "YYYY-MM-DD"
  endDate?: string;   // "YYYY-MM-DD"
  applyMode?: 'week' | 'date'; // 'week' hoặc 'date'
  isActive: boolean; // Đang kích hoạt đồng bộ sang Ma Trận 8 Ô & Gantt
  createdAt: string;
  subjects: ScheduleSubject[];
  weekScheduleOverrides?: Record<number, WeekScheduleOverride[]>;
  firstPeriodStartTime?: string; // Giờ bắt đầu tiết 1 (mặc định "07:00")
  lessonDurationMins?: number; // Thời lượng 1 tiết (phút, mặc định 45)
}

export interface GridTask {
  id: string;
  dayType: DayType;
  dateStr?: string; // YYYY-MM-DD
  weekNumber: number; // ISO 1..52 hoặc 53
  year: number;
  rowIndex: number; // 0..23 (vị trí slot giờ)
  title: string;
  areaId?: string;
  categoryId: string;
  startTime: string; // "06:00", "08:15", etc.
  endTime: string;   // "09:00", "11:30", etc.
  isCompleted: boolean;
  orderIndex: number;
  createdAt: string;
  isRecurringDaily?: boolean; // Lặp lại hàng ngày (Thứ 2 -> Chủ Nhật)
  recurringGroupId?: string;  // ID chuỗi lặp lại chung
  isFromSchedule?: boolean;   // Đánh dấu nhiệm vụ sinh ra từ Thời Khoá Biểu (miễn nhiễm Clear All)
  scheduleId?: string;
  makeupId?: string;
  absence?: 'school' | 'personal';
  scheduleSubjectId?: string; // ID môn học liên kết
  classType?: SubjectClassType; // Phân loại màu sắc
  isSuspendedInstance?: boolean; // Buổi học nghỉ/tạm ngưng tuần này
  isMakeUpClass?: boolean;      // Buổi học bù
  subjectName?: string;       // Tên môn học nguyên bản
  subjectCode?: string;       // Mã học phần / mã lớp
  subjectRoom?: string;       // Phòng học
  subjectPeriods?: string;    // Tiết học (ví dụ: "1-3")
  subjectTeacher?: string;    // Giảng viên phụ trách
  subjectOnlineUrl?: string;   // Link lớp học trực tuyến
  subjectPracticeRoom?: string; // Phòng thực hành (nếu có)
  isBold?: boolean;           // In đậm
  isItalic?: boolean;         // In nghiêng
  isUnderline?: boolean;      // Gạch chân
  isStrikethrough?: boolean;  // Gạch ngang
  textColor?: string;         // Màu chữ tùy chỉnh
  bgColor?: string;           // Màu nền ô / highlight
  fontFamily?: string;        // Font chữ (Calibri, Arial, Segoe UI, etc.)
  textAlign?: 'left' | 'center' | 'right'; // Căn lề text
  customLeadMinutes?: number; // Ghi đè nhắc riêng: 0 = tắt thông báo việc này, 1..180 = nhắc trước X phút, undefined = mặc định
}

export interface WeekInfo {
  weekNumber: number;
  year: number;
  startDate: string;
  endDate: string;
  formattedRange: string;
  semesterStatus?: 'before' | 'after';
  academicWeekNumber?: number; // Số tuần tính theo mốc Học kỳ / Niên khóa tùy chỉnh
  semesterName?: string;       // Tên học kỳ (ví dụ: "Học kỳ 1", "HK 2026-2027")
  displayWeekMode?: 'iso' | 'semester' | 'both'; // Chế độ hiển thị tuần
}

export interface DayStats {
  completed: number;
  pending: number;
  total: number;
  percentage: number;
}

export interface FullDatabaseBackup {
  version: string;
  exportedAt: string;
  areas: Area[];
  categories: Category[];
  tasks: GridTask[];
  schedules: Schedule[];
  appearanceSettings?: AppearanceSettings;
}

// --- Phân Hệ LMS Appearance Customizer & Excel Workspace ---
export type CanonicalThemePreset =
  | 'cyber-slate'
  | 'nordic-snow'
  | 'morandi-pastel'
  | 'warm-sepia'
  | 'forest-zen'
  | 'dracula-pro'
  | 'solarized-light';

export type ThemePresetType =
  | 'pastel'
  | 'dark'
  | 'nordic'
  | 'sepia'
  | 'cyberpunk'
  | 'forest'
  | 'dracula'
  | CanonicalThemePreset
  | 'custom';
export type BorderPresetType = 'all' | 'horizontal' | 'dashed' | 'dotted' | 'thick-bottom' | 'none';
export const GRID_COLUMNS = ['check', 'title', 'cat', 'time', 'timeEnd'] as const;
export type ColumnKeyType = typeof GRID_COLUMNS[number];

export function normalizeColumnOrder(value: unknown): ColumnKeyType[] {
  const valid = Array.isArray(value) ? value.filter((key): key is ColumnKeyType => GRID_COLUMNS.includes(key)) : [];
  const order = [...new Set(valid)];
  if (order.includes('time') && !order.includes('timeEnd')) order.splice(order.indexOf('time') + 1, 0, 'timeEnd');
  return [...order, ...GRID_COLUMNS.filter(key => !order.includes(key))];
}

export interface ElementCustomStyle {
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted' | 'none';
  borderRadius?: number;
  padding?: number;
  fontSize?: number;
  height?: number;
  boxShadow?: 'none' | 'soft' | 'deep' | 'glow';
  backdropBlur?: number;
  opacity?: number;
}

export interface CustomFontItem {
  name: string;
  source: 'system' | 'file';
  dataUrl?: string;
}

export interface SavedThemeProfile {
  id: string;
  name: string;
  createdAt: string;
  settings: Partial<AppearanceSettings>;
}

export type NotificationChannelMode = 'both' | 'os_only' | 'in_app_only';
export type NotificationCardStyle = 'full' | 'compact';
export type NotificationPosition = 'bottom-right' | 'top-right' | 'bottom-left' | 'top-left';
export type NotificationSoundMode =
  | 'gentle_chime'
  | 'crystal_ping'
  | 'clear_bell'
  | 'custom_file'
  | 'os_default'
  | 'silent';
export type NotificationPresetMode = 'balanced' | 'focus' | 'strict' | 'custom';

export interface NotificationCardAppearance {
  colorMode?: 'theme' | 'custom';
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  accentColors?: {
    classAlert?: string;
    taskReminder?: string;
    deadlineReminder?: string;
    curfew?: string;
  };
  widthPx?: number;
  fontSizePx?: number;
  borderRadiusPx?: number;
  opacityPercent?: number;
  backdropBlurPx?: number;
  showCountdownBar?: boolean;
  maxVisibleCards?: 1 | 2 | 3 | 4;
  edgeOffsetPx?: number;
}

export interface OverlayThemePalette {
  isDark: boolean;
  bgCard: string;
  textMain: string;
  textMuted: string;
  borderColor: string;
  accent: string;
}

export interface NotificationSettings {
  enabled?: boolean;
  presetMode?: NotificationPresetMode;
  dndEnabled?: boolean;
  dndUntilMs?: number;
  quietHoursEnabled?: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;

  channelInApp?: boolean;
  channelOs?: boolean;
  channelDesktopOverlay?: boolean;
  displayChannel?: NotificationChannelMode;

  position?: NotificationPosition;
  displayStyle?: NotificationCardStyle;
  autoDismissSeconds?: number;
  soundMode?: NotificationSoundMode;
  soundVolume?: number;
  customSoundName?: string;
  customSoundFile?: string;
  silentOs?: boolean;

  notifyScheduleEnabled?: boolean;
  notifyPersonalTasksEnabled?: boolean;
  beforeStartEnabled?: boolean;
  leadMinutes?: number;
  scheduleLeadMinutes?: number;
  atStartEnabled?: boolean;
  beforeDeadlineEnabled?: boolean;
  deadlineLeadMinutes?: number;
  curfewEnabled?: boolean;
  curfewTime?: string;
  curfewPreAlertEnabled?: boolean;
  curfewPreLeadMinutes?: number;
  snoozeEnabled?: boolean;
  snoozeDefaultMinutes?: number;
  minimizeToTray?: boolean;

  cardAppearance?: NotificationCardAppearance;
}

export interface AppearanceSettings {
  themePreset: ThemePresetType;
  fontFamily: string;
  customFontName?: string;
  customFonts?: CustomFontItem[];
  fontSizeBase: number;
  accentColor: string;
  appBgColor: string;

  cardBgColor: string;
  headerBgColor?: string;
  textMainColor?: string;
  textMutedColor?: string;
  borderColor?: string;
  appBgMode?: 'solid' | 'gradient';
  appBgGradientEnd?: string;
  appBgGradientAngle?: number;
  cardSurfaceStyle?: 'flat' | 'elevated' | 'glass';
  borderRadiusCard: number;
  borderWidth: number;
  rowHeight: number;
  gridGap: number;
  taskFontSize: number;
  taskBorderWidth: number;
  taskBorderStyle: BorderPresetType;

  // Column order & widths (Draggable Column Reordering without extra header rows)
  columnOrder: ColumnKeyType[];
  colTimeWidth: number;
  colCatWidth: number;

  ganttBarHeight: number;
  ganttHourWidth: number;
  showGanttTimeLabels: boolean;
  showGanttGridLines: boolean;

  scheduleSlotHeight: number;
  scheduleSlotsPerDay: 8 | 12;
  showScheduleRoomInfo: boolean;

  yearlyCellSize: number;
  yearlyHeatMapPalette: 'emerald' | 'cyber-blue' | 'purple';

  // Compact Header & Universal Element Customizer
  compactHeader?: boolean;
  customElementStyles?: Record<string, ElementCustomStyle>;
  activeHarmonicPalette?: string[];

  // UP1 Visual Controls & Density settings
  densityMode?: 'compact' | 'normal' | 'spacious';
  hideDropdownArrows?: boolean;
  autoCollapseEmptyRows?: boolean;
  backupDirectoryPath?: string;

  // Dual Week Coordinate & Semester Week 1 Anchor
  weekScheduleId?: string; // TKB hiển thị số tuần, không đổi lịch khác
  customWeek1StartDate?: string; // YYYY-MM-DD (Mốc ngày bắt đầu Tuần 1 học kỳ)
  weekDisplayMode?: 'iso' | 'semester' | 'both'; // Chế độ hiển thị tuần trên Header
  semesterName?: string; // Tên học kỳ tùy biến

  // LMS 16 Canonical Parameters (LMS-06, LMS-07, LMS-08, LMS-11, LMS-13)
  glowToday?: string;
  glowTodayRadius?: number;
  glowActiveCell?: string;
  scheduleColors?: {
    theory?: string;
    practice?: string;
    online?: string;
    suspended?: string;
  };
  gridlineContrast?: 'subtle' | 'medium' | 'high';
  fontMono?: string;
  drawerDockSide?: 'left' | 'right';
  savedProfiles?: SavedThemeProfile[];
  uiVisibility?: {
    showDayFooterBar?: boolean;
    showDaySortButtons?: boolean;
    showMiniCalDots?: boolean;
    showFormulaStrip?: boolean;
  };
  dayAccentColors?: {
    urgent?: string;
    toneA?: string;
    toneB?: string;
    sun?: string;
  };
  notificationSettings?: NotificationSettings;
}

export type NavigationTabType = 'weekly' | 'gantt' | 'schedule' | 'yearly' | 'analytics';

export interface ActiveCellCoordinate {
  dayType: DayType;
  slotIndex: number;
  taskId?: string;
  field?: 'title' | 'startTime' | 'endTime' | 'categoryId';
  startTime?: string;
  endTime?: string;
  categoryId?: string;
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
  isStrikethrough?: boolean;
  textColor?: string;
  bgColor?: string;
  fontFamily?: string;
  textAlign?: 'left' | 'center' | 'right';
  isFromSchedule?: boolean;
}

export interface ActionHistoryEntry {
  id: string;
  timestamp: number;
  formattedTime: string;
  actionType: 'create' | 'update' | 'delete' | 'toggle_complete' | 'move' | 'sort' | 'clear' | 'batch_delete' | 'paste';
  title: string;
  description: string;
  targetType?: 'task' | 'schedule' | 'yearly_area' | 'yearly_category';
  dayType?: DayType;
  // Task payload
  previousTask?: GridTask;
  currentTask?: GridTask;
  previousTasks?: GridTask[];
  currentTasks?: GridTask[];
  // Schedule payload
  previousSchedule?: Schedule;
  currentSchedule?: Schedule;
  // Yearly payload
  previousArea?: Area;
  currentArea?: Area;
  previousCategory?: Category;
  currentCategory?: Category;
}

export interface MultiScreenPdfOptions {
  screens: {
    weekly: boolean;
    gantt: boolean;
    schedule: boolean;
    yearly: boolean;
    analytics?: boolean;
  };
  layoutMode: 'single' | 'multi';
  pageSize?: 'A4' | 'A3';
  scalingMode?: 'fit-columns' | 'fit-page' | 'custom';
  orientation?: 'landscape' | 'portrait';
  marginMode?: 'narrow' | 'normal' | 'wide';
  printScale?: 100 | 90 | 80;
  inkSaver?: boolean;
  includeStats?: boolean;
  includeTimestamp?: boolean;
}
