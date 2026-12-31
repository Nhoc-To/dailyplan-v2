# DAILYPLAN V2 — MASTER TECHNICAL SPECIFICATION & AGENT EXECUTION DIRECTIVE (VIETNAMESE CANONICAL EDITION)

* **Canonical File Path:** `docs/app_specification/00_master_specification.md`
* **Target Reader:** AI Coding Agent / Principal TypeScript & Electron Systems Architect
* **Runtime & Tech Stack:** Electron 43.4 + React 19 + TypeScript 5.7 + Vite 6 + Recharts 3.8 + Lucide React 1.8
* **Document Status:** SINGLE SOURCE OF TRUTH — ZERO-CONFLICT, ZERO AI-SLOP, PRODUCTION-READY

---

## 1. BẢNG KHỬ XUNG ĐỘT & QUY TẮC KIẾN TRÚC BẤT BIẾN (ARCHITECTURAL INVARIANTS)

Trước khi thực thi bất kỳ thay đổi nào trên mã nguồn **DailyPlan V2**, Agent bắt buộc tuân thủ 7 quy chuẩn kỹ thuật bất biến sau:

| Mã quy tắc | Hạng mục kỹ thuật | Trạng thái cũ (Cấm sử dụng) | Quy chuẩn bắt buộc thực thi (Canonical Standard) |
| :--- | :--- | :--- | :--- |
| **INV-01** | **Bố cục Ma trận 8 Ô (`weekly`)** | 8 cột dọc dàn ngang hẹp (~180px/cột), có cột STT đầu dòng. | **Lưới CSS Grid 4x2 (2 tầng $\times$ 4 cột, ~420px/ô)** trên màn hình Full HD; mỗi ô khởi tạo cố định **24 dòng phẳng (`rowIndex: 0..23`)**, xóa bỏ hoàn toàn cột STT. |
| **INV-02** | **Hệ thống Thanh điều khiển đỉnh** | Trộn lẫn menu `File, Edit, View` vào trong HeaderBar nội bộ. | Tách độc lập **ApplicationMenuBar** (Native Desktop ở mép trên cửa sổ) và **Unified Topbar 70px** (Tầng 1: `HeaderBar` 36px + Tầng 2: `ExcelFormattingStrip` & Formula Bar `fx` 34px). |
| **INV-03** | **Vùng việc chưa gắn giờ trên Gantt (`gantt`)** | Hàng `NONE` co giãn nằm trên đỉnh mỗi cột ngày làm lệch trục giờ Y. | **Xóa bỏ hoàn toàn hàng `NONE`**. Toàn bộ việc có `startTime === ""` chuyển sang **Khay Chờ Ghim Cố Định bên phải (`Docked Unscheduled Tray` - 190px)**, đóng/mở bằng phím `B`. |
| **INV-04** | **Vạch thời gian thực (`Now Line`)** | Kẻ vạch đỏ cắt ngang toàn bộ 7 cột ngày trong tuần. | **Single-Column Now Line:** Chỉ vẽ vạch đỏ dạ quang và chấm tròn nhịp đập tại duy nhất cột **Hôm Nay (`isToday === true`)**; các ngày/việc đã qua làm mờ `opacity: 0.6`. |
| **INV-05** | **Bảo vệ Bất biến Thời khóa biểu (`isFromSchedule`)** | Khóa cứng 100% hoặc ghi đè mất môn TKB khi xóa/di chuyển task thường. | **Bất biến có kiểm soát:** Khóa kéo thả (`draggable={false}`), khóa sửa tiêu đề/giờ (`readOnly={true}`), miễn nhiễm xóa đơn lẻ/hàng loạt; nhưng **cho phép tích `isCompleted`** và **bấm phím `S` để ghi đè ngoại lệ riêng tuần hiện tại (`weekScheduleOverrides`)**. |
| **INV-06** | **Loại bỏ Tiện ích Rườm rà & Theme Leak** | Tồn tại Lo-Fi Study Canvas Widget; gán cứng mã màu `#0f172a`, `#1e293b`. | **Xóa 100% Lo-Fi Study Canvas Widget**. Sử dụng **100% CSS Custom Properties (`var(--bg-app)`, `var(--bg-card)`, `var(--text-main)`)** trên `:root`. Chỉ dùng `transform` và `opacity` cho animation 60fps. |
| **INV-07** | **Lưu trữ Kép & Kỷ luật Local Git** | Chỉ chạy trên Electron hoặc gọi vòng lặp IPC gây nghẽn đĩa. | **Dual-Runtime Persistence:** Ghi JSON nguyên tử (`.json.tmp` $\rightarrow$ `rename`) qua Electron IPC (`window.api`), tự động fallback sang `localStorage` trên Web. **100% Local Git (TUYỆT ĐỐI KHÔNG `git push`)**, bắt buộc pass `npm test` ($\ge 51$ tests) và `npm run build` (exit code 0). |

---

## 2. CÂY THƯ MỤC DỰ ÁN & ÁNH XẠ TRÁCH NHIỆM MODULE (REPOSITORY STRUCTURE)

```text
dailyPlan_v2/
├── docs/app_specification/
│   ├── 00_master_specification.md        # Đặc tả kỹ thuật gốc bản Tiếng Việt (Tệp này)
│   └── 00_master_specification_EN.md     # Đặc tả kỹ thuật gốc bản Tiếng Anh
├── electron/
│   ├── db.ts                             # Atomic JSON storage (.tmp -> rename), deleteBatchTasks, backup/restore
│   ├── main.ts                           # BrowserWindow, Native Menu, IPC handlers, webContents.printToPDF
│   └── preload.ts                        # ContextBridge API (`window.api`)
├── scripts/
│   └── ensure-platform.cjs               # Đồng bộ binary Electron giữa Windows và Linux
└── src/
    ├── components/
    │   ├── HeaderBar.tsx                 # Tầng 1 Unified Topbar (36px): Điều hướng tuần, 5 Tabs, Utilities
    │   ├── GridSheetTable.tsx            # Ma trận 8 Ô bố cục Lưới 4x2 (2 tầng x 4 cột)
    │   ├── DayCell.tsx                   # 24 dòng phẳng/ô (rowIndex 0..23), không cột STT
    │   ├── DayHeaderStats.tsx            # Pinned Header (34px) từng ô ngày kèm thanh tiến độ mini
    │   ├── UrgentBox.tsx                 # Ô công việc Khẩn cấp / Tuần (Tầng 1, Cột 1)
    │   ├── WeeklyGanttTimelineView.tsx   # Lịch Gantt 24h + Docked Unscheduled Tray + Single-Column Now Line
    │   ├── analytics/
    │   │   └── BentoAnalyticsDashboard.tsx # Trung tâm phân tích Bento BI 3 hàng Zero-Scroll
    │   ├── common/
    │   │   ├── ActionHistoryDrawer.tsx   # Ngăn kéo Lịch sử thao tác & Undo/Redo Stack (tối đa 50 bước)
    │   │   ├── CommandPaletteModal.tsx   # Trung tâm tìm kiếm mờ toàn cục & Bảng lệnh (Ctrl+K)
    │   │   └── Toast.tsx                 # Thông báo trạng thái & Cảnh báo giờ giới nghiêm 22:30
    │   ├── excel/
    │   │   ├── ApplicationMenuBar.tsx    # Menu Desktop Native (File, Edit, View, Format, Tools, Help)
    │   │   ├── ExcelFormattingStrip.tsx  # Tầng 2 Unified Topbar (34px): B/I/U/S, Color, Border & Thanh fx
    │   │   ├── AppearanceDrawer.tsx      # Bảng tùy biến giao diện LMS 16 tham số (Không có Lo-Fi Widget)
    │   │   ├── BorderPickerDropdown.tsx  # Bộ chọn kiểu viền bảng tính
    │   │   ├── FloatingBatchActionBar.tsx# Thanh thao tác hàng loạt nổi khi chọn >= 2 dòng
    │   │   ├── MultiScreenPdfModal.tsx   # Hộp thoại xuất PDF đa phân hệ giao diện Split-Screen 2 cột
    │   │   └── PrintDocumentView.tsx     # Khung kết xuất bản in Vector 300 DPI & Ink-Saver Mode
    │   ├── schedule/
    │   │   ├── ScheduleDashboardView.tsx # Quản lý danh sách Thời khóa biểu học kỳ
    │   │   ├── ScheduleMatrixTable.tsx   # Ma trận TKB 3 Ca x 7 Ngày (Stacked Subject Cards)
    │   │   ├── SubjectBox.tsx            # Thẻ môn học 4 mã màu + Phím S báo nghỉ ngoại lệ tuần
    │   │   └── SubjectEditModal.tsx      # Modal cấu hình môn học, applyMode, B-Learning & customWeeks
    │   └── yearly/
    │       ├── YearlyPlanView.tsx        # Tổng quan Kế hoạch năm & Pacing Velocity Index
    │       ├── WorkloadProgressPanel.tsx # Bản đồ nhiệt 52 tuần tính theo dateStr / weekNumber
    │       └── AreaTableCard.tsx         # 7 Thẻ lĩnh vực cuộc sống (Milestone & Numeric Goals + 1-Click Push)
    ├── hooks/
    │   ├── useAppearanceSettings.ts      # Quản lý 16 tham số LMS, 7 presets, Harmonic Palette
    │   ├── useActionHistory.ts           # Quản lý Command Pattern Undo/Redo stack (MAX_DEPTH = 50)
    │   ├── useGanttKeyboardShortcuts.ts  # Quản lý toàn bộ phím tắt điều khiển Lịch Gantt
    │   ├── useScheduleManager.ts         # Quản lý CRUD TKB, resolveSubjectForWeek, Overrides
    │   ├── useTaskManager.ts             # Quản lý CRUD Task tuần, mergeWithScheduleTasks, batch actions
    │   ├── useWeekNavigation.ts          # Điều hướng tuần ISO 8601 & 1-Click Time Travel
    │   └── useYearlyManager.ts           # Quản lý 7 Lĩnh vực & Mục tiêu năm (đồng bộ 2 chiều)
    ├── services/
    │   └── taskService.ts                # Cầu nối tự động giữa Electron IPC và LocalStorage
    ├── styles/                           # Hệ thống CSS phân tách theo module dùng 100% biến CSS
    ├── tests/
    │   └── runAllTests.ts                # Bộ kiểm thử tự động >= 51 test cases
    ├── types/
    │   ├── domain.ts                     # Toàn bộ TypeScript Interfaces hợp nhất
    │   └── global.d.ts                   # Khai báo kiểu cho `window.api`
    └── utils/
        ├── colorUtils.ts                 # Chuyển đổi HEX/HSL & xoay góc HSL (+51.4 deg) sinh 7 màu hài hòa
        ├── dateUtils.ts                  # Tính toán tuần ISO 8601, xử lý biên Chủ Nhật đầu năm
        ├── ganttLayout.ts                # Thuật toán phân cụm xung đột giờ (Collision Cluster Layout)
        ├── productivityAdvisor.ts        # Tính Focus Score, Deep Work Cal Newport, Chronotype & AI Brief
        ├── scheduleUtils.ts              # Phân giải ca học, tiết học, customWeeks parser và tuần hiệu lực
        └── themeApplier.ts               # Áp dụng trực tiếp token CSS variables lên `:root`
```

---

## 3. MÔ HÌNH DỮ LIỆU ĐỒNG BỘ & HỢP ĐỒNG IPC (`src/types/domain.ts` & `global.d.ts`)

### 3.1. TypeScript Domain Interfaces (`src/types/domain.ts`)

```typescript
export type DayType = 'urgent' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type SubjectClassType = 'theory' | 'practice' | 'suspended' | 'online';
export type ScheduleSessionType = 'morning' | 'afternoon' | 'evening';
export type GoalType = 'milestone' | 'numeric';
export type SelfAssessment = 'Xuất sắc' | 'Tốt' | 'Đạt chuẩn' | 'Cần cố gắng';

export interface GridTask {
  id: string;
  dayType: DayType;             // Bắt buộc viết thường: 'urgent' | 'mon'..'sun'
  dateStr?: string;             // Chuẩn "YYYY-MM-DD" (Dùng cho thống kê 12 tháng & Heatmap 52 tuần)
  weekNumber: number;           // 1..53 (Tuần chuẩn ISO 8601)
  year: number;                 // VD: 2026
  rowIndex: number;             // 0..23 (Chỉ số dòng cố định trong mỗi ô ngày của Ma trận 8 Ô)
  title: string;                // Tiêu đề công việc
  areaId?: string;              // Liên kết ID của 1 trong 7 Lĩnh vực cuộc sống
  categoryId: string;           // Liên kết ID của Mục tiêu năm (Category / YearlyGoal)
  startTime: string;            // "HH:mm" (VD: "07:00") hoặc "" nếu nằm trong Khay Chờ (Unscheduled)
  endTime: string;              // "HH:mm" (VD: "09:30") hoặc ""
  isCompleted: boolean;         // Trạng thái hoàn thành
  orderIndex: number;
  createdAt: string;            // ISO 8601 Timestamp

  // Chuỗi lặp lại & Đồng bộ Thời khóa biểu:
  isRecurringDaily?: boolean;   // Nhân bản tự động từ Thứ 2 -> Chủ Nhật trong tuần
  recurringGroupId?: string;
  isFromSchedule?: boolean;     // Cờ bất biến: Sinh tự động từ Thời khóa biểu học kỳ
  scheduleSubjectId?: string;
  classType?: SubjectClassType;
  isSuspendedInstance?: boolean;// Đánh dấu nghỉ học riêng tuần hiện tại (Phím S)
  isMakeUpClass?: boolean;      // Đánh dấu buổi học bù trong tuần

  // Định dạng ô bảng tính (Spreadsheet Cell Formatting):
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
  isStrikethrough?: boolean;
  textColor?: string;
  bgColor?: string;
  fontFamily?: string;
  fontSize?: number;
  textAlign?: 'left' | 'center' | 'right';
  borderStyle?: 'none' | 'bottom' | 'all' | 'thick-box' | 'dashed';
}

export interface ScheduleSubject {
  id: string;
  scheduleId: string;
  dayType: Exclude<DayType, 'urgent'>;
  sessionType: ScheduleSessionType; // 'morning' (Tiết 1-6) | 'afternoon' (7-12) | 'evening' (13-16)
  name: string;
  code: string;                 // Mã học phần (VD: "IT3100")
  periods: string;              // Tiết học (VD: "1-3")
  startTime: string;            // "07:00"
  endTime: string;              // "09:30"
  room: string;                 // Phòng học (VD: "B1-302")
  teacher: string;              // Giảng viên
  classType: SubjectClassType;
  onlineUrl?: string;           // Đường dẫn Zoom / MS Teams / Google Meet
  note?: string;
  frequency?: 'weekly' | 'even' | 'odd' | 'custom';
  customWeeks?: number[];       // Danh sách tuần học thực hành (VD: [6, 8, 9, 10, 11, 12])
  onlineWeeks?: number[];       // Các tuần chuyển sang học Online theo mô hình B-Learning
  absentCount?: number;         // Số buổi nghỉ cá nhân tích lũy
  totalSessions?: number;       // Tổng số buổi của học phần (mặc định 15)
}

export interface WeekScheduleOverride {
  subjectId: string;
  weekNumber: number;
  year: number;
  status: 'suspended_by_school' | 'absent_personal' | 'makeup' | 'room_changed';
  overrideRoom?: string;
  makeUpDay?: Exclude<DayType, 'urgent'>;
  makeUpStartTime?: string;
  makeUpEndTime?: string;
}

export interface Schedule {
  id: string;
  name: string;
  startWeek: number;
  endWeek: number;
  startDate?: string;           // "YYYY-MM-DD"
  endDate?: string;             // "YYYY-MM-DD"
  applyMode?: 'week' | 'date';  // Tự động kích hoạt 'date' khi có startDate & endDate hợp lệ
  isActive: boolean;
  createdAt: string;
  subjects: ScheduleSubject[];
  weekScheduleOverrides?: Record<number, WeekScheduleOverride[]>;
}

export interface Area {
  id: string;
  name: string;
  color: string;
  orderIndex?: number;
}

export interface Category {
  id: string;
  areaId: string;
  name: string;
  goalType?: GoalType;          // 'milestone' (Cột mốc) | 'numeric' (Tích lũy định lượng)
  isCompleted: boolean;
  selfAssessment?: SelfAssessment;
  currentValue?: number;        // Giá trị tích lũy hiện tại (VD: 340)
  targetValue?: number;         // Giá trị mục tiêu (VD: 500)
  unit?: string;                // Đơn vị tính (VD: "km", "cuốn sách")
}

export type LifeArea = Area;
export type YearlyGoal = Category;

export type ActionType =
  | 'CREATE_TASK' | 'UPDATE_TASK' | 'DELETE_TASK' | 'BATCH_DELETE'
  | 'MOVE_TASK' | 'TOGGLE_COMPLETE' | 'FORMAT_CELL' | 'SCHEDULE_OVERRIDE'
  | 'PUSH_YEARLY_GOAL' | 'CHANGE_THEME';

export interface ActionHistoryEntry {
  id: string;
  timestamp: string;            // ISO 8601
  actionType: ActionType;
  summary: string;
  module: 'weekly' | 'gantt' | 'schedule' | 'yearly' | 'appearance';
  beforeSnapshot: unknown;
  afterSnapshot: unknown;
}

export interface PdfExportOptions {
  screens: ('weekly' | 'gantt' | 'schedule' | 'yearly_bi')[];
  pageSize: 'A4' | 'A3';
  orientation: 'landscape' | 'portrait';
  scalingMode: 'fit-columns' | 'fit-sheet' | 'actual-size';
  inkSaverMode: boolean;
  includeHeaderFooter: boolean;
}

export interface AppearanceSettings {
  themeMode: 'light' | 'dark';
  presetId: 'cyber-slate' | 'nordic-snow' | 'morandi-pastel' | 'warm-sepia' | 'forest-zen' | 'dracula-pro' | 'solarized-light';
  seedColor: string;
  warmthShift: number;          // -30 đến +30 độ trên vòng tròn sắc độ HSL
  primaryAccent: string;
  bgApp: string;
  bgCard: string;
  bgHeader: string;
  textMain: string;
  textMuted: string;
  borderColor: string;
  glowToday: string;
  glowTodayRadius: number;      // 0px -> 20px
  glowActiveCell: string;
  tkbColors: {
    theory: string;
    practice: string;
    online: string;
    suspended: string;
  };
  borderRadius: 0 | 4 | 8 | 12 | 20;
  rowDensity: 'compact' | 'normal' | 'spacious';
  gridlineContrast: 'subtle' | 'medium' | 'high';
  fontSans: string;
  fontMono: string;
  baseFontSize: number;         // 11px -> 16px
  showFormattingRibbon: boolean;
  collapseEmptyRows: boolean;
  hideCellDropdownArrows: boolean;
  autoBackupDir?: string;
}
```

### 3.2. Hợp đồng Kênh IPC giữa Renderer và Main Process (`src/types/global.d.ts`)

```typescript
export interface ElectronBridgeAPI {
  getTasksByWeek: (weekNumber: number, year: number) => Promise<GridTask[]>;
  getAllTasks: () => Promise<GridTask[]>;
  saveTask: (task: GridTask) => Promise<GridTask>;
  deleteTask: (taskId: string) => Promise<boolean>;
  deleteBatchTasks: (taskIds: string[]) => Promise<GridTask[]>; // Atomic single-write batch delete
  getSchedules: () => Promise<Schedule[]>;
  saveSchedule: (schedule: Schedule) => Promise<Schedule>;
  getAreasAndCategories: () => Promise<{ areas: Area[]; categories: Category[] }>;
  saveAreasAndCategories: (payload: { areas: Area[]; categories: Category[] }) => Promise<boolean>;
  getAppearanceSettings: () => Promise<AppearanceSettings | null>;
  saveAppearanceSettings: (settings: AppearanceSettings) => Promise<boolean>;
  exportToPDF: (options: PdfExportOptions) => Promise<{ success: boolean; filePath?: string; error?: string }>;
  selectBackupDirectory: () => Promise<string | null>;
  exportFullDatabaseJson: () => Promise<boolean>;
  importFullDatabaseJson: () => Promise<boolean>;
}

declare global {
  interface Window {
    api?: ElectronBridgeAPI;
  }
}
```

---

## 4. BẮT BUỘC SỬA 5 LỖI NỀN TẢNG (5 MANDATORY CRITICAL BUG FIXES)

Agent **BẮT BUỘC** rà soát và áp dụng chính xác 5 bản vá kỹ thuật sau trước khi thực hiện bất kỳ tính năng nào khác:

### 4.1. Fix 1: Bảo toàn 100% Môn TKB khi Di chuyển hoặc Xóa Công Việc (`src/hooks/useTaskManager.ts`)
* **Nguyên nhân gốc:** Khi gọi `moveGridTask`, `deleteGridTask`, `deleteBatchGridTasks` hoặc `clearWeekTasks`, hàm cập nhật ghi đè `gridTasks` bằng danh sách trả về từ CSDL (chỉ lưu công việc thường), làm toàn bộ các môn học có `isFromSchedule: true` biến mất khỏi Ma trận 8 Ô và Lịch Gantt.
* **Giải pháp kỹ thuật bắt buộc:**
```typescript
const mergeWithScheduleTasks = (
  persistedRegularTasks: GridTask[],
  currentAllTasks: GridTask[]
): GridTask[] => {
  const scheduleTasks = currentAllTasks.filter((t) => t.isFromSchedule === true);
  const regularTasksOnly = persistedRegularTasks.filter((t) => !t.isFromSchedule);
  return [...scheduleTasks, ...regularTasksOnly];
};

const deleteBatchGridTasks = async (taskIds: string[]) => {
  // Lọc bỏ các ID thuộc môn học Thời khóa biểu để bảo vệ bất biến:
  const deletableIds = taskIds.filter((id) => {
    const target = gridTasks.find((t) => t.id === id);
    return target && !target.isFromSchedule;
  });
  if (deletableIds.length === 0) return;

  const updatedRegular = await taskService.deleteBatchGridTasks(deletableIds, selectedWeek, selectedYear);
  setGridTasks((prev) => mergeWithScheduleTasks(updatedRegular, prev));
};
```

### 4.2. Fix 2: Chuẩn hóa Công thức Tuần ISO 8601 khi Năm bắt đầu vào Chủ Nhật (`src/utils/dateUtils.ts`)
* **Nguyên nhân gốc:** Sử dụng trực tiếp `getUTCDay()` (Chủ Nhật = `0`) làm phép tính ngày Thứ Hai đầu tuần bị nhảy sai khi ngày 01/01 hoặc 04/01 rơi vào Chủ Nhật.
* **Giải pháp kỹ thuật bắt buộc:**
```typescript
export function getWeekDateRange(year: number, weekNumber: number): {
  startDate: Date;
  endDate: Date;
  formattedRange: string;
  dayDates: Record<Exclude<DayType, 'urgent'>, string>;
} {
  // Theo chuẩn ISO 8601: Tuần 1 luôn chứa ngày 04 tháng 01 của năm đó
  const jan4 = new Date(Date.UTC(year, 0, 4));
  // Chuyển đổi getUTCDay() (0=CN..6=T7) sang chuẩn ISO (1=T2..7=CN)
  const jan4IsoDay = jan4.getUTCDay() === 0 ? 7 : jan4.getUTCDay();

  const week1Monday = new Date(jan4);
  week1Monday.setUTCDate(jan4.getUTCDate() - (jan4IsoDay - 1));

  const startDate = new Date(week1Monday);
  startDate.setUTCDate(week1Monday.getUTCDate() + (weekNumber - 1) * 7);

  const endDate = new Date(startDate);
  endDate.setUTCDate(startDate.getUTCDate() + 6);

  const dayKeys: Exclude<DayType, 'urgent'>[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const dayDates = {} as Record<Exclude<DayType, 'urgent'>, string>;

  dayKeys.forEach((key, idx) => {
    const d = new Date(startDate);
    d.setUTCDate(startDate.getUTCDate() + idx);
    dayDates[key] = d.toISOString().slice(0, 10); // "YYYY-MM-DD"
  });

  const pad = (n: number) => String(n).padStart(2, '0');
  const formattedRange = `${pad(startDate.getUTCDate())}/${pad(startDate.getUTCMonth() + 1)} - ${pad(endDate.getUTCDate())}/${pad(endDate.getUTCMonth() + 1)}/${endDate.getUTCFullYear()}`;

  return { startDate, endDate, formattedRange, dayDates };
}
```

### 4.3. Fix 3: Thống kê 12 Tháng & Bản đồ nhiệt 52 Tuần theo Ngày thực thi (`src/components/yearly/WorkloadProgressPanel.tsx`)
* **Nguyên nhân gốc:** Gom nhóm công việc vào 12 tháng bằng `new Date(task.createdAt).getMonth()`, khiến công việc được lên kế hoạch cho các tháng tương lai bị dồn hết vào tháng hiện tại lúc bấm tạo.
* **Giải pháp kỹ thuật bắt buộc:**
```typescript
export function resolveTaskMonthIndex(task: GridTask): number {
  if (task.dateStr && /^\d{4}-\d{2}-\d{2}$/.test(task.dateStr)) {
    return parseInt(task.dateStr.slice(5, 7), 10) - 1; // 0..11
  }
  const { dayDates, startDate } = getWeekDateRange(task.year, task.weekNumber);
  if (task.dayType !== 'urgent' && dayDates[task.dayType]) {
    return parseInt(dayDates[task.dayType].slice(5, 7), 10) - 1;
  }
  return startDate.getUTCMonth();
}
```

### 4.4. Fix 4: Tự động Kích hoạt `applyMode = 'date'` trong Modal Thời Khóa Biểu (`ScheduleDetailModal.tsx` & `SubjectEditModal.tsx`)
* Khi người dùng nhập `startDate` và `endDate` hợp lệ (`startDate <= endDate`), biểu mẫu tự động gán `applyMode: 'date'`. Nếu xóa trống `startDate` hoặc `endDate`, tự động lùi về `applyMode: 'week'`.

### 4.5. Fix 5: Kênh IPC Xóa Hàng Loạt Nguyên Tử (`electron/db.ts`, `electron/main.ts`, `electron/preload.ts`, `src/services/taskService.ts`)
* **Tại `electron/db.ts`:**
```typescript
export function deleteBatchTasks(taskIds: string[]): GridTask[] {
  const idSet = new Set(taskIds);
  const db = readDatabase();
  db.gridTasks = db.gridTasks.filter((t) => t.isFromSchedule || !idSet.has(t.id));
  atomicWriteDatabase(db); // Ghi vào .json.tmp rồi fs.renameSync đúng 1 lần duy nhất
  return db.gridTasks;
}
```

---

## 5. ĐẶC TẢ KỸ THUẬT CHI TIẾT 5 PHÂN HỆ CHÍNH (FR-01 ĐẾN FR-05)

### FR-01: Phân Hệ Ma Trận Tuần 8 Ô (`activeTab = 'weekly'`)
1. **Cấu trúc Lưới 4x2 (`src/styles/grid-matrix.css`):**
   * `grid-template-columns: repeat(4, minmax(360px, 1fr))`
   * `grid-template-rows: repeat(2, calc(50vh - 47px))`
   * **Tầng 1 (Top Tier):** `urgent` (🚨 KHẨN CẤP / TUẦN), `mon` (THỨ 2), `tue` (THỨ 3), `wed` (THỨ 4).
   * **Tầng 2 (Bottom Tier):** `thu` (THỨ 5), `fri` (THỨ 6), `sat` (THỨ 7), `sun` (CHỦ NHẬT).
2. **Cấu trúc Ô Ngày (`.day-card`) & 24 Dòng Phẳng (`rowIndex: 0..23`):**
   * **Pinned Header (`34px`):** Hiển thị Tên Thứ + Ngày/Tháng, huy hiệu `[HÔM NAY]` (nếu `isToday`), thanh tiến độ mini `60x6px` kèm tỷ lệ `Done/Total`, nút `[⇅ Giờ]` (sắp xếp các dòng có `startTime` lên đầu theo thứ tự tăng dần) và nút `[+]`.
   * **24 Dòng Phẳng (`.slot-row`):** Chiều cao `var(--row-height, 28px)`, viền dưới `var(--gridline-width, 1px) solid var(--border-color)`, ẩn hoàn toàn cột STT.
   * **Hiển thị Dòng Công Việc Thường (`isFromSchedule: false`):** `[Checkbox 16x16]` | `[Time Pill HH:mm-HH:mm]` | `[Inline Input]` | `[Category Badge]`.
   * **Hiển thị Dòng Môn TKB (`isFromSchedule: true`):** `[Checkbox 16x16]` | `[Time Pill]` | `[🔒]` | `[Mã HP] Tên môn • Tiết X-Y • Phòng Z • GV` | `[ClassType Badge]` | `[🔗 Vào lớp (nếu Online)]`.
3. **Đồng bộ 2 chiều Thanh công thức `fx` & Tự động xóa dòng rỗng (`Auto-Purge`):**
   * Hộp tọa độ trên `ExcelFormattingStrip.tsx` hiển thị `[THU_5 : DONG_04]`. Gõ trên thanh `fx` cập nhật tức thì xuống `title` của dòng đang chọn và ngược lại (vô hiệu hóa nếu `isFromSchedule === true`).
   * Khi `onBlur` hoặc nhấn `Enter`/`Escape` mà `title.trim() === ""`, tự động gọi `deleteGridTask(task.id)` để giải phóng dòng trống.

### FR-02: Phân Hệ Lịch Gantt 7 Ngày 24 Giờ (`activeTab = 'gantt'`)
1. **Trục Đồng Phẳng & Khay Chờ Ghim Cố Định (`Docked Unscheduled Tray`):**
   * Cột trục giờ bên trái rộng `60px`, chia vạch nét đứt mỗi `15 phút` (`:00, :15, :30, :45`).
   * 7 cột ngày (`mon` $\rightarrow$ `sun`) có đỉnh đồng phẳng tuyệt đối (không có hàng `NONE`).
   * Khay Chờ bên phải rộng `190px` (bật/tắt bằng phím `B`), chứa toàn bộ công việc trong tuần có `startTime === ""`. Khi kéo thả 1 thẻ việc từ Khay Chờ vào cột ngày tại tọa độ `offsetY`:
     $$\text{snappedMinutes} = \text{round}\left(\frac{\text{offsetY}}{\text{hourHeight}} \times 4\right) \times 15 + (\text{startDayHour} \times 60)$$
     Tự động gán `startTime = formatMinutes(snappedMinutes)` và `endTime = formatMinutes(snappedMinutes + 60)`.
2. **Định vị Toán học, 3 Mức Thu phóng & Phân cụm Xung đột (`src/utils/ganttLayout.ts`):**
   * Công thức tọa độ dọc:
     $$\text{top (px)} = \frac{\text{startMinutes} - (\text{startDayHour} \times 60)}{60} \times \text{hourHeight}, \quad \text{height (px)} = \max\left(\frac{\text{endMinutes} - \text{startMinutes}}{60} \times \text{hourHeight}, 22\right)$$
   * 3 mức `hourHeight`: `Compact = 40px`, `Normal = 60px`, `Detailed = 85px`.
   * Hàm `layoutEventsForDay(tasks)`: Gom các sự kiện giao nhau ($\text{Event}_A.\text{endMinutes} > \text{Event}_B.\text{startMinutes}$) vào 1 cụm (`Collision Cluster`), chia đều chiều ngang $\text{width} = \frac{100\%}{\text{totalCols}}$, $\text{left} = \text{colIndex} \times \text{width}$. Nếu $\text{totalCols} \ge 3$, khi `:hover` tự động nâng `z-index: 50` và mở rộng `min-width: 180px`.
3. **Single-Column Now Line & Past-Dimming:**
   * Chỉ render vạch đỏ `#f43f5e` (`height: 2px`) kèm chấm tròn phát sáng `8px` bên trong cột có `day.isToday === true`. Các ngày đã qua và sự kiện có `endMinutes < currentMinutes` tự động giảm `opacity: 0.6`.

### FR-03: Phân Hệ Thời Khóa Biểu Học Kỳ (`activeTab = 'schedule'`)
1. **Ma trận 3 Ca $\times$ 7 Ngày & Thẻ Môn Học Xếp Chồng (`Stacked Subject Cards`):**
   * **Ca Sáng (`morning`):** `07:00 - 11:45` (Tiết 1-6) | **Ca Chiều (`afternoon`):** `13:00 - 17:30` (Tiết 7-12) | **Ca Tối (`evening`):** `18:00 - 21:15` (Tiết 13-16).
   * Bảng 4 mã màu chuẩn: `theory` (`#64748b`), `practice` (`#22c55e`), `online` (`#06b6d4` kèm nút mở `onlineUrl`), `suspended` (`#ef4444` viền đứt nét).
2. **Động cơ Phân giải Tuần (`resolveSubjectForWeek` tại `src/utils/scheduleUtils.ts`):**
   * Kiểm tra phạm vi hiệu lực theo `applyMode === 'date'` (`startDate..endDate`) hoặc `'week'` (`startWeek..endWeek`).
   * Kiểm tra tần suất `frequency`: `'weekly'`, `'even'` ($W \pmod 2 === 0$), `'odd'` ($W \pmod 2 !== 0$), `'custom'` ($W \in \text{customWeeks}$, hỗ trợ hàm `parseCustomWeeksString("6, 8-12, 15")`). Nếu tuần $W$ không học, không sinh task để giải phóng ô trống trên Ma trận 8 Ô và Gantt.
   * Nếu $W \in \text{onlineWeeks}$, chuyển `classType` của tuần $W$ sang `'online'`.
   * Áp dụng ngoại lệ `weekScheduleOverrides[W]` khi người dùng nhấn phím `S`:
     * `'suspended_by_school'`: Không trừ chuyên cần, cho phép tạo buổi học bù (`isMakeUpClass: true`).
     * `'absent_personal'`: Tăng `absentCount += 1`, hiển thị cảnh báo đỏ nếu $\frac{\text{absentCount}}{\text{totalSessions}} \ge 0.20$.

### FR-04: Phân Hệ Kế Hoạch Năm & Bản Đồ Nhiệt 52 Tuần (`activeTab = 'yearly'`)
1. **Thanh Đo Nhịp Độ Kép (`Pacing Velocity Index`):**
   * Đối chiếu tỷ lệ hoàn thành mục tiêu năm ($P_{\text{goal}}$) với tỷ lệ thời gian năm đã trôi qua ($P_{\text{time}}$):
     * $P_{\text{goal}} \ge P_{\text{time}} - 5\%$: `[Đúng lộ trình • On Track]` (`#10b981`).
     * $P_{\text{time}} - 15\% \le P_{\text{goal}} < P_{\text{time}} - 5\%$: `[Chậm nhịp nhẹ • Slight Delay]` (`#f59e0b`).
     * $P_{\text{goal}} < P_{\text{time}} - 15\%$: `[Báo động trễ hạn • Behind Schedule]` (`#f43f5e`).
2. **Bản Đồ Nhiệt 52 Tuần (`WorkloadProgressPanel.tsx`) & Cầu Nối 2 Chiều (`AreaTableCard.tsx`):**
   * 5 mức mật độ (`0`: 0 việc, `1`: 1-4 việc, `2`: 5-9 việc, `3`: 10-14 việc, `4`: $\ge 15$ việc) tính theo `resolveTaskMonthIndex`. Nhấp vào ô tuần bất kỳ sẽ chuyển thẳng sang tuần đó (`1-Click Time Travel`).
   * 7 Lĩnh vực mặc định: Học tập (`#38bdf8`), Công việc (`#c084fc`), Học thuật & NCKH (`#34d399`), Thể thao & Sức khỏe (`#4ade80`), Sự kiện & CLB (`#fb923c`), Giải trí & Đời sống (`#f472b6`), Bổ trợ & Kỹ năng (`#facc15`).
   * Nút `[⚡ Đẩy vào tuần này]` tạo `GridTask` liên kết `categoryId`. Khi `GridTask` này được tích hoàn thành, nếu mục tiêu năm có `goalType === 'numeric'`, tự động cộng `+1` vào `currentValue` (và trừ `-1` nếu bỏ tích).

### FR-05: Phân Hệ Trung Tâm Phân Tích Bento BI (`activeTab = 'analytics'`)
Thiết kế theo kiến trúc **Lưới Bento 3 Hàng Không Cuộn Trang (`Zero-Scroll 3-Row Bento Grid`)** trong chiều cao `calc(100vh - 70px)`:
1. **Hàng 1 (Cao 30%): Hero Focus Score Card (40% ngang) & Lưới 2x2 KPI Mini Cards (60% ngang):**
   * Công thức tính **Focus Score ($0..100$)** tại `src/utils/productivityAdvisor.ts`:
     $$\text{Focus Score} = \text{clamp}\left(0, 100, \text{round}(0.40 \times C + 0.25 \times T + 0.25 \times D - P)\right)$$
     Với $C$: % hoàn thành, $T$: % có gắn giờ Time-blocking, $D$: % thời lượng phiên làm việc sâu liên tục $\ge 45\text{ phút}$ (tiêu chuẩn Cal Newport), $P = \min(25, \text{conflictCount} \times 5 + \text{lateNightTasksAfter22h} \times 3)$.
   * Đi kèm nhãn ngôn ngữ tự nhiên (`Xuất sắc 85-100`, `Đúng lộ trình 65-84`, `Cần giảm tải < 65`) và `WoW Delta %`.
   * 4 thẻ KPI: Cam kết hoàn thành (`#10b981`), Tập trung sâu Deep Work (`#38bdf8`), Độ phủ Time-Blocking (`#c084fc`), Tổng quỹ thời gian (`#f59e0b`).
2. **Hàng 2 (Cao 46% - Chia 50% / 50%):**
   * **Cột Trái:** Biểu đồ cột đôi 7 ngày (tự động gắn nhãn `[★ Hiệu quả nhất]` và `[⚠ Quá tải > 9h]`) + Thanh nhiệt Chronotype 4 ca (`Sáng 06-12h`, `Chiều 12-18h`, `Tối 18-22h`, `Đêm 22-06h`).
   * **Cột Phải:** Biểu đồ Donut phân bổ % thời gian 7 Lĩnh vực cuộc sống kèm câu nhận xét tự động phát hiện lệch pha.
3. **Hàng 3 (Cao 24%): Trợ lý Đọc số liệu AI (`Executive Brief`) & `1-Click Actionable Chips`:**
   * Sinh tự động 2-3 câu tóm tắt tình hình tuần kèm 3 nút hành động thực thi trực tiếp vào CSDL: `[📅 Dời N việc sau 22:00 sang 08:00 sáng hôm sau]`, `[📌 Mở Khay Chờ gán giờ cho M việc]`, `[🔄 Đẩy K việc tồn ngày cũ sang ngày mai]`.

---

## 6. ĐẶC TẢ CHỨC NĂNG PHỤ TRỢ CHUYÊN SÂU (FR-06 ĐẾN FR-11)

### FR-06: Xuất Bản Báo Cáo In Ấn & Kết Xuất PDF Vector Đa Phân Hệ (`MultiScreenPdfModal.tsx` & `PrintDocumentView.tsx`)
* **Giao diện Split-Screen 2 Cột (Chuẩn Excel Backstage):**
  * **Cột Trái (`340px`):** Chọn gộp nhiều phân hệ vào 1 tệp PDF (`weekly`, `gantt`, `schedule`, `yearly_bi`), chọn khổ giấy (`A4`/`A3`), hướng giấy (`landscape`/`portrait`), chế độ co giãn (`fit-columns`: ép vừa khít toàn bộ cột vào 1 trang ngang không bị rách cột, `fit-sheet`: ép vừa 1 mặt giấy, `actual-size`), công tắc **Chế độ Tiết kiệm mực (`Ink-Saver Mode` - Mặc định BẬT)** và tùy chọn Header/Footer.
  * **Cột Phải (Live Preview Canvas):** Hiển thị trang giấy tỷ lệ chuẩn $1 : \sqrt{2}$, phản hồi 0ms.
* **Cơ chế `Ink-Saver Mode` & Kết xuất Vector 300 DPI:**
  * Khi `inkSaverMode === true`, vùng `#print-document-root` tự động áp dụng bộ biến in: `--bg-app: #FFFFFF; --bg-card: #FFFFFF; --text-main: #0F172A; --border-color: #CBD5E1; box-shadow: none !important;`.
  * Gọi `mainWindow.webContents.printToPDF()` trong `electron/main.ts` để xuất tệp PDF Vector 100% sắc nét.

### FR-07: Lịch Sử Thao Tác & Ngăn Xếp Hoàn Tác Đa Bước (`ActionHistoryDrawer.tsx` & `useActionHistory.ts`)
* Duy trì 2 ngăn xếp `undoStack` và `redoStack` với độ sâu tối đa **50 bước (`MAX_HISTORY_DEPTH = 50`)**.
* Hỗ trợ hoàn tác từng bước (`Ctrl+Z`), làm lại (`Ctrl+Y` / `Ctrl+Shift+Z`) hoặc nhấp nút `[↺ Khôi phục về trước bước này]` trên bất kỳ dòng nhật ký nào trong `ActionHistoryDrawer.tsx`.
* **Luật bất biến khi khôi phục:** Luôn chạy qua hàm `mergeWithScheduleTasks` để đảm bảo thao tác Undo/Redo không bao giờ xóa hoặc làm hỏng các môn học cố định (`isFromSchedule: true`).

### FR-08: Bảng Đặc Tả Kỹ Thuật 16 Tham Số Cài Đặt Hiển Thị LMS (`AppearanceDrawer.tsx` & `themeApplier.ts`)

| Mã tham số | Tên thuộc tính (`AppearanceSettings`) | Loại Control UI | Giá trị mặc định | Miền giá trị hợp lệ | Biến CSS / Thuộc tính DOM ánh xạ trên `:root` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **LMS-01** | `themeMode` | 2 Thẻ Visual Mode Cards | `'dark'` | `'light'` \| `'dark'` | `document.documentElement.dataset.themeMode` |
| **LMS-02** | `presetId` | Lưới 7 Thẻ Swatch Màu | `'cyber-slate'` | `'cyber-slate'`, `'nordic-snow'`, `'morandi-pastel'`, `'warm-sepia'`, `'forest-zen'`, `'dracula-pro'`, `'solarized-light'` | Cập nhật đồng bộ `--bg-app`, `--bg-card`, `--bg-header`, `--text-main`, `--text-muted`, `--border-color` |
| **LMS-03** | `seedColor` & `warmthShift` | Color Picker + Ma trận $10\times 5$ + Slider | `'#38bdf8'`, `0` | Mã `HEX` + Góc lệch `-30` $\rightarrow$ `+30` độ | Gọi `generateHarmonicPalette(seedColor, warmthShift)` xoay vòng HSL $+51.4^\circ$ gán vào `--area-color-1` $\rightarrow$ `--area-color-7` |
| **LMS-04** | `primaryAccent` | Free Color Input (`HEX/RGB/HSL`) | `'#38bdf8'` | Mọi chuỗi màu CSS hợp lệ | `--accent-primary` |
| **LMS-05** | `bgApp`, `bgCard`, `bgHeader` | 3 Ô Free Color Input | `'#0f172a'`, `'#1e293b'`, `'#0f172a'` | Mọi chuỗi màu CSS hợp lệ | `--bg-app`, `--bg-card`, `--bg-header` |
| **LMS-06** | `glowToday` & `glowTodayRadius` | Color Input + Slider `0..20px` | `'#38bdf8'`, `12` | Mã `HEX` + Số nguyên `0..20` | `--glow-today`, `--glow-today-shadow` |
| **LMS-07** | `glowActiveCell` | Free Color Input | `'#34d399'` | Mã `HEX` bất kỳ | `--glow-active-cell` |
| **LMS-08** | `tkbColors` (`theory`, `practice`, `online`, `suspended`) | 4 Ô chọn màu chuyên biệt | `#64748b`, `#22c55e`, `#06b6d4`, `#ef4444` | Mã `HEX` cho 4 loại lớp học TKB | `--tkb-theory`, `--tkb-practice`, `--tkb-online`, `--tkb-suspended` |
| **LMS-09** | `borderRadius` | 5 Ô vuông hình học 1-Click | `8` | `0` \| `4` \| `8` \| `12` \| `20` (đơn vị `px`) | `--radius-card`, `--radius-cell`, `--radius-btn` |
| **LMS-10** | `rowDensity` | 3 Thẻ chọn mật độ dòng | `'normal'` | `'compact'` (`24px`) \| `'normal'` (`28px`) \| `'spacious'` (`34px`) | `--row-height`, `--cell-padding-y` |
| **LMS-11** | `gridlineContrast` | 3 Mức độ đậm đường kẻ lưới | `'medium'` | `'subtle'` (`0.5px`) \| `'medium'` (`1px`) \| `'high'` (`1.5px`) | `--gridline-width`, `--border-color` |
| **LMS-12** | `fontSans` | Thẻ xem trước + Nút nạp `.ttf/.woff2` | `'Be Vietnam Pro'` | `'Be Vietnam Pro'`, `'Inter'`, `'Lexend'`, `'Segoe UI'`, Custom Font | `--font-sans` |
| **LMS-13** | `fontMono` | Dropdown chọn phông Monospace | `'JetBrains Mono'` | `'JetBrains Mono'`, `'Fira Code'`, `'Consolas'` | `--font-mono` |
| **LMS-14** | `baseFontSize` | Stepper `11px` $\rightarrow$ `16px` | `13` | Số nguyên từ `11` đến `16` (`px`) | `--font-size-base` |
| **LMS-15** | `showFormattingRibbon`, `collapseEmptyRows`, `hideCellDropdownArrows` | 3 Công tắc Switch | `true`, `false`, `true` | `boolean` | Điều khiển hiển thị Tầng 2 Topbar và class trên `.matrix-container` |
| **LMS-16** | `autoBackupDir` & Footer Actions | Native Folder Picker + Cụm nút | `userData/backups` | Đường dẫn thư mục hợp lệ | Lưu vào `settings.json`, hỗ trợ `[↺ Khôi phục mặc định gốc]` ở Footer cố định |

### FR-09: Thanh Thao Tác Hàng Loạt Nổi (`FloatingBatchActionBar.tsx`) & Động Cơ Lặp Việc (`Recurring Engine`)
* Giữ `Ctrl + Click` (chọn rời rạc) hoặc `Shift + Click` (chọn dải liên tiếp) từ $\ge 2$ dòng công việc sẽ bật thanh công cụ nổi ở đáy màn hình: Hoàn thành đồng loạt, Chuyển ngày, Gán mục tiêu năm, Tô màu nền/chữ, Bật lặp lại 7 ngày (`isRecurringDaily: true`), và Xóa hàng loạt nguyên tử qua `db:deleteBatchTasks` (tự động miễn nhiễm cho `isFromSchedule: true`).

### FR-10: Trung Tâm Tìm Kiếm Toàn Cục & Bảng Lệnh (`CommandPaletteModal.tsx` - `Ctrl+K`)
* Tìm kiếm mờ (`Fuzzy Search` $< 10\text{ms}$) trên toàn bộ công việc tuần, môn học TKB (`code`, `name`, `teacher`, `room`) và mục tiêu năm. Hỗ trợ tiền tố `@` (lọc theo Lĩnh vực), `:` (`:done`, `:todo`, `:tkb`, `:unscheduled`) và `>` (chạy lệnh hệ thống).

### FR-11: Hệ Thống Nhắc Việc Desktop & Cảnh Báo Giờ Giới Nghiêm (`Notifications & Night Curfew 22:30`)
* Phát thông báo Native OS trước `15 phút` khi sắp vào ca học TKB (kèm nút mở `onlineUrl` nếu là lớp Online).
* Phát cảnh báo bảo vệ sức khỏe khi phát hiện công việc kéo dài sau `22:30` kèm nút 1-Click dời việc sang `08:00` sáng hôm sau.

---

## 7. MA TRẬN TỔNG HỢP 28 PHÍM TẮT & THAO TÁC NHANH (MASTER SHORTCUT MATRIX)

| STT | Ngữ cảnh | Tổ hợp phím | Hành động kỹ thuật thực thi | Điều kiện khóa / Bảo vệ |
| :--- | :--- | :--- | :--- | :--- |
| **01** | **Global** | `Ctrl + K` / `Cmd + K` | Mở `CommandPaletteModal` (Tìm kiếm toàn cục & Bảng lệnh) | Hoạt động mọi nơi |
| **02** | **Global** | `Ctrl + P` / `Cmd + P` | Mở `MultiScreenPdfModal` (Xem trước & Xuất PDF Vector) | Tự tích chọn phân hệ hiện tại |
| **03** | **Global** | `Ctrl + Z` | Hoàn tác (Undo) bước gần nhất từ `undoStack` | Bảo toàn `isFromSchedule: true` |
| **04** | **Global** | `Ctrl + Y` / `Ctrl+Shift+Z` | Làm lại (Redo) bước vừa hoàn tác từ `redoStack` | Bảo toàn `isFromSchedule: true` |
| **05** | **Global** | `Ctrl + 1..5` | Chuyển nhanh giữa 5 phân hệ (`weekly`, `gantt`, `schedule`, `yearly`, `analytics`) | Phản hồi 0ms |
| **06** | **Global** | `Ctrl + F1` | Ẩn / Hiện thanh `ExcelFormattingStrip` (Tầng 2 Topbar) | Cập nhật `showFormattingRibbon` |
| **07** | **8-Grid (`weekly`)** | `↑` / `↓` | Di chuyển ô active lên / xuống giữa 24 dòng (`rowIndex: 0..23`) | Khi không focus trong `input` |
| **08** | **8-Grid (`weekly`)** | `←` / `→` | Di chuyển ô active sang cột ngày trái / phải trong cùng tầng | Khi không focus trong `input` |
| **09** | **8-Grid (`weekly`)** | `Shift + ↑` / `Shift + ↓` | Nhảy xuyên tầng giữa Hàng 1 (`urgent..wed`) và Hàng 2 (`thu..sun`) | Giữ nguyên `rowIndex` |
| **10** | **8-Grid (`weekly`)** | `Enter` hoặc `F2` | Đặt con trỏ soạn thảo vào ô `input` của dòng đang chọn | Khóa nếu `isFromSchedule: true` |
| **11** | **8-Grid (`weekly`)** | `Escape` | Thoát soạn thảo dòng; kích hoạt `Auto-Purge` nếu `title.trim() === ""` | Không xóa môn TKB |
| **12** | **8-Grid (`weekly`)** | `Ctrl + B` / `I` / `U` | Bật/tắt `isBold`, `isItalic`, `isUnderline` cho dòng đang chọn | Lưu ngay vào `GridTask` |
| **13** | **8-Grid (`weekly`)** | `Ctrl+Click` / `Shift+Click`| Chọn đa dòng rời rạc hoặc dải dòng liên tiếp mở `FloatingBatchActionBar` | Kích hoạt khi chọn $\ge 2$ dòng |
| **14** | **Gantt (`gantt`)** | `Tab` / `Shift + Tab` | Duyệt chọn tuần tự các khối sự kiện trong tuần theo thời gian | Tự cuộn khung nhìn theo thẻ |
| **15** | **Gantt (`gantt`)** | `H` / `L` (hoặc `←` / `→`) | Nhảy sang sự kiện gần nhất ở ngày hôm trước (`H`) / hôm sau (`L`) | Tắt khi đang gõ trong `INPUT` |
| **16** | **Gantt (`gantt`)** | `K` / `J` (hoặc `↑` / `↓`) | Nhảy lên sự kiện sớm hơn (`K`) / muộn hơn (`J`) trong cùng ngày | Tắt khi đang gõ trong `INPUT` |
| **17** | **Gantt (`gantt`)** | `Ctrl + ↑` / `Ctrl + ↓` | Dời toàn bộ khung giờ sự kiện đang chọn sớm lên / muộn xuống `±15 phút` | Khóa nếu `isFromSchedule: true` |
| **18** | **Gantt (`gantt`)** | `Ctrl+Shift+↑` / `↓` | Dời nhanh khung giờ sự kiện đang chọn sớm lên / muộn xuống `±60 phút` | Khóa nếu `isFromSchedule: true` |
| **19** | **Gantt (`gantt`)** | `Alt + ←` / `Alt + →` | Chuyển sự kiện đang chọn sang ngày trước / ngày sau (giữ nguyên giờ) | Khóa nếu `isFromSchedule: true` |
| **20** | **Gantt (`gantt`)** | `Shift + ↓` / `Shift + ↑` | Tăng thời lượng (`+15 phút`) / Giảm thời lượng (`-15 phút`, min `15p`) | Khóa nếu `isFromSchedule: true` |
| **21** | **Gantt (`gantt`)** | `Space` | Đổi trạng thái `isCompleted` cho sự kiện đang chọn | Cho phép cả với môn TKB |
| **22** | **Gantt (`gantt`)** | `U` | Gỡ khung giờ (`startTime = "", endTime = ""`), đưa về Khay Chờ bên phải | Khóa nếu `isFromSchedule: true` |
| **23** | **Gantt (`gantt`)** | `B` | Đóng / Mở Khay Chờ Ghim Cố Định bên phải (`Docked Unscheduled Tray`) | Mở rộng diện tích 7 cột ngày |
| **24** | **Gantt (`gantt`)** | `T` | Tự động cuộn dọc đưa vạch đỏ `Now Line` của cột Hôm Nay vào giữa màn hình | Chỉ cuộn tới cột `isToday` |
| **25** | **Gantt (`gantt`)** | `W` | Chuyển đổi giữa chế độ Giờ hoạt động (`06:00-23:00`) và Khung `24h` | Tự mở rộng nếu có việc đêm |
| **26** | **Gantt (`gantt`)** | `Z` / `Shift + Z` | Chuyển đổi 3 mức thu phóng: `Compact (40px)` $\leftrightarrow$ `Normal (60px)` $\leftrightarrow$ `Detailed (85px)` | Giữ nguyên tâm khung nhìn |
| **27** | **TKB & Gantt** | `S` | Mở hộp thoại Báo nghỉ tuần này / Học bù (`weekScheduleOverrides[W]`) | Chỉ áp dụng cho tuần đang xem |
| **28** | **TKB & Gantt** | `O` | Mở trực tiếp đường dẫn học trực tuyến (`onlineUrl`) trên trình duyệt | Khi môn học có `onlineUrl` |

---

## 8. CỔNG KIỂM THỬ & NGHIỆM THU BẮT BUỘC (`QA VERIFICATION GATES`)

Trước khi kết thúc bất kỳ phiên làm việc nào và thực hiện commit trên Local Git, Agent bắt buộc chạy tuần tự các lệnh sau và đảm bảo đạt 100%:

```bash
# 1. Chạy toàn bộ bộ kiểm thử tự động (Unit & Integration Tests >= 51 cases, bao gồm 5 regression tests cho 5 lỗi cốt lõi):
npm test

# 2. Kiểm tra kiểu tĩnh TypeScript (strict mode) và đóng gói Production Bundle:
npm run build

# 3. Kiểm tra trạng thái Local Git (Chỉ commit local, TUYỆT ĐỐI KHÔNG chạy git push):
git status
```