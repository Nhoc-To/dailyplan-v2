# DAILYPLAN V2 — MASTER TECHNICAL SPECIFICATION & AGENT EXECUTION DIRECTIVE

* **Canonical File Path:** `docs/app_specification/00_master_specification.md`
* **Target Reader:** AI Coding Agent / Senior TypeScript & Electron Systems Architect
* **Tech Stack:** Electron 43.4 + React 19 + TypeScript 5.7 + Vite 6 + Recharts 3.8 + Lucide React 1.8
* **Specification Status:** SINGLE SOURCE OF TRUTH (ZERO-CONFLICT, ZERO AI-SLOP, PRODUCTION-READY)

---

## 1. MANDATORY ENGINEERING RULES & ARCHITECTURAL INVARIANTS

Trước khi sửa đổi bất kỳ tệp mã nguồn nào trong dự án **DailyPlan V2**, Agent phải tuân thủ tuyệt đối 6 quy tắc kỹ thuật bất biến sau:

1. **Ponytail & YAGNI Principle:** Viết mã TypeScript tường minh, chặt chẽ (`strict: true`, không dùng `any` bừa bãi), giải quyết trực diện yêu cầu nghiệp vụ, không cài thêm thư viện ngày tháng cồng kềnh (sử dụng thuật toán chuẩn ISO 8601 tại `src/utils/dateUtils.ts`).
2. **Dual-Runtime Persistence (`Electron IPC` + `Web LocalStorage`):** Mọi hàm đọc/ghi dữ liệu tại `src/services/taskService.ts` phải kiểm tra `if (window.api)` để gọi kênh Electron IPC nguyên tử (`electron/db.ts`), và có nhánh `else` xử lý tương đương trên `localStorage` để ứng dụng chạy hoàn hảo trên cả Desktop lẫn trình duyệt Web.
3. **100% CSS Custom Properties (Zero Theme-Leak):**
   * **NGHIÊM CẤM** gán cứng mã màu tối tĩnh (như `#0f172a`, `#1e293b`, `#111a2e`, `#334155`) vào JSX inline style, thẻ `<option>`, Modal hoặc Tooltip của biểu đồ Recharts.
   * **BẮT BUỘC** sử dụng 100% biến CSS trên `:root` (`var(--bg-app)`, `var(--bg-card)`, `var(--bg-header)`, `var(--text-main)`, `var(--text-muted)`, `var(--border-color)`, `var(--glow-today)`, `var(--glow-active-cell)`).
4. **Canonical Layout Standardization:**
   * **Ma trận 8 Ô (`weekly`):** Bố cục **Lưới 4x2 (2 tầng $\times$ 4 cột)**, mỗi ô khởi tạo cố định **24 dòng phẳng (`rowIndex: 0..23`)**, ẩn hoàn toàn cột số thứ tự (STT).
   * **Lịch Gantt 24h (`gantt`):** **Xóa bỏ hoàn toàn hàng `NONE`** trên đỉnh các cột ngày; chuyển toàn bộ công việc chưa gắn giờ (`startTime === ""`) sang **Khay Chờ Ghim Cố Định bên phải (`Docked Unscheduled Tray`)** bật/tắt bằng phím `B`. Vạch đỏ **Now Line chỉ được vẽ duy nhất tại cột Hôm Nay (`isToday`)**.
   * **Trung tâm Bento BI (`analytics`):** Thiết kế theo **Lưới Bento 3 Hàng Không Cuộn Trang (`Zero-Scroll 3-Row Bento Grid`)**.
   * **Bảng tùy biến LMS (`AppearanceDrawer.tsx`):** **Loại bỏ 100% Lo-Fi Study Canvas Widget**.
5. **Schedule Immutability with Controlled Single-Instance Override:**
   * Các bản ghi có `isFromSchedule: true` bị khóa kéo thả (`draggable={false}`), khóa sửa tiêu đề/giờ (`readOnly={true}`) và miễn nhiễm hoàn toàn với lệnh xóa đơn lẻ, xóa hàng loạt (`deleteBatchGridTasks`) hay dọn sạch tuần (`clearWeekTasks`).
   * Tuy nhiên, cho phép người dùng tích `isCompleted` và nhấn phím `S` để ghi nhận ngoại lệ nghỉ học/học bù cho riêng tuần hiện tại vào `weekScheduleOverrides[weekNumber]`.
6. **Local Git & Verification Gates:**
   * Chỉ làm việc và commit trên Local Git (**TUYỆT ĐỐI KHÔNG CHẠY `git push`**).
   * Bắt buộc chạy và đạt 100% PASS cho cả `npm test` (tối thiểu 51 test cases) và `npm run build` (exit code 0) trước khi kết thúc phiên làm việc.

---

## 2. UNIFIED DATA SCHEMA (`src/types/domain.ts`)

Toàn bộ hệ thống sử dụng thống nhất bộ TypeScript Interfaces dưới đây:

```typescript
export type DayType = 'urgent' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type SubjectClassType = 'theory' | 'practice' | 'suspended' | 'online';
export type ScheduleSessionType = 'morning' | 'afternoon' | 'evening';
export type GoalType = 'milestone' | 'numeric';
export type SelfAssessment = 'Xuất sắc' | 'Tốt' | 'Đạt chuẩn' | 'Cần cố gắng';

export interface GridTask {
  id: string;
  dayType: DayType;             // Bắt buộc chữ thường: 'urgent' | 'mon'..'sun'
  dateStr?: string;             // Định dạng chuẩn "YYYY-MM-DD" (Dùng cho thống kê 12 tháng & Heatmap)
  weekNumber: number;           // 1..53 (Tuần chuẩn ISO 8601)
  year: number;                 // VD: 2026
  rowIndex: number;             // 0..23 (Vị trí dòng cố định trong ô ngày của Ma trận 8 Ô)
  title: string;                // Nội dung công việc
  areaId?: string;              // Liên kết Lĩnh vực cuộc sống (1..7)
  categoryId: string;           // Liên kết Mục tiêu năm (Category / YearlyGoal)
  startTime: string;            // "HH:mm" (VD: "07:00") hoặc "" nếu nằm trong Khay Chờ
  endTime: string;              // "HH:mm" (VD: "09:30") hoặc ""
  isCompleted: boolean;         // Trạng thái hoàn thành
  orderIndex: number;
  createdAt: string;            // ISO Timestamp

  // Chuỗi lặp lại & Đồng bộ Thời khóa biểu:
  isRecurringDaily?: boolean;   // Nhân bản tự động từ Thứ 2 -> Chủ Nhật
  recurringGroupId?: string;
  isFromSchedule?: boolean;     // Cờ bất biến: Sinh tự động từ Thời khóa biểu học kỳ
  scheduleSubjectId?: string;
  classType?: SubjectClassType;
  isSuspendedInstance?: boolean;// Đánh dấu nghỉ học riêng tuần hiện tại (Phím S)
  isMakeUpClass?: boolean;      // Đánh dấu buổi học bù trong tuần

  // Định dạng ô bảng tính (Excel Cell Formatting):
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
  onlineUrl?: string;           // Đường dẫn Zoom / Teams / Google Meet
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
  applyMode?: 'week' | 'date';  // Tự động kích hoạt 'date' khi có startDate & endDate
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
  currentValue?: number;        // Giá trị hiện tại (VD: 340)
  targetValue?: number;         // Giá trị mục tiêu (VD: 500)
  unit?: string;                // Đơn vị tính (VD: "km", "cuốn sách")
}

export type LifeArea = Area;
export type YearlyGoal = Category;

export interface AppearanceSettings {
  themeMode: 'light' | 'dark';
  presetId: 'cyber-slate' | 'nordic-snow' | 'morandi-pastel' | 'warm-sepia' | 'forest-zen' | 'dracula-pro' | 'solarized-light';
  seedColor: string;
  primaryAccent: string;
  bgApp: string;
  bgCard: string;
  bgHeader: string;
  textMain: string;
  textMuted: string;
  borderColor: string;
  glowToday: string;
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
  baseFontSize: number;
  showFormattingRibbon: boolean;
  collapseEmptyRows: boolean;
  hideCellDropdownArrows: boolean;
  autoBackupDir?: string;
}
```

---

## 3. CRITICAL BUG FIXES & IMPLEMENTATION ALGORITHMS (MANDATORY EXECUTION)

Agent **BẮT BUỘC** kiểm tra và áp dụng chính xác 5 bản vá kỹ thuật dưới đây vào mã nguồn:

### 3.1. Fix 1: Bảo toàn 100% Môn TKB khi Di chuyển hoặc Xóa hàng loạt (`src/hooks/useTaskManager.ts`)
* **Lỗi gốc:** Khi gọi `moveGridTask`, `deleteGridTask`, `deleteBatchGridTasks` hoặc `clearWeekTasks`, hàm ghi đè `gridTasks` bằng danh sách trả về từ DB (chỉ chứa regular tasks), làm biến mất các môn học có `isFromSchedule: true`.
* **Cấu trúc mã nguồn bắt buộc áp dụng:**
```typescript
// Trong src/hooks/useTaskManager.ts:
const mergeWithScheduleTasks = (
  persistedRegularTasks: GridTask[],
  currentAllTasks: GridTask[]
): GridTask[] => {
  const scheduleTasks = currentAllTasks.filter((t) => t.isFromSchedule === true);
  const regularTasksOnly = persistedRegularTasks.filter((t) => !t.isFromSchedule);
  return [...scheduleTasks, ...regularTasksOnly];
};

const deleteBatchGridTasks = async (taskIds: string[]) => {
  // Tuyệt đối không xóa các bản ghi sinh từ Thời khóa biểu:
  const deletableIds = taskIds.filter((id) => {
    const target = gridTasks.find((t) => t.id === id);
    return target && !target.isFromSchedule;
  });
  if (deletableIds.length === 0) return;

  const updatedRegular = await taskService.deleteBatchGridTasks(deletableIds, selectedWeek, selectedYear);
  setGridTasks((prev) => mergeWithScheduleTasks(updatedRegular, prev));
};
```

### 3.2. Fix 2: Chuẩn hóa Công thức Tuần ISO 8601 khi Năm bắt đầu vào Chủ Nhật (`src/utils/dateUtils.ts`)
* **Lỗi gốc:** Sử dụng `getUTCDay()` trực tiếp (Chủ Nhật = `0`) làm phép tính ngày Thứ Hai đầu tuần bị nhảy sai khi ngày 01/01 hoặc 04/01 rơi vào Chủ Nhật.
* **Cấu trúc mã nguồn bắt buộc áp dụng:**
```typescript
// Trong src/utils/dateUtils.ts:
export function getWeekDateRange(year: number, weekNumber: number): {
  startDate: Date;
  endDate: Date;
  formattedRange: string;
  dayDates: Record<Exclude<DayType, 'urgent'>, string>;
} {
  // Theo chuẩn ISO 8601: Tuần 1 là tuần chứa ngày 04 tháng 01 của năm đó
  const jan4 = new Date(Date.UTC(year, 0, 4));
  // Chuyển đổi getUTCDay() (0=CN..6=T7) sang chuẩn ISO (1=T2..7=CN)
  const jan4IsoDay = jan4.getUTCDay() === 0 ? 7 : jan4.getUTCDay();

  // Tìm ngày Thứ Hai của Tuần 1
  const week1Monday = new Date(jan4);
  week1Monday.setUTCDate(jan4.getUTCDate() - (jan4IsoDay - 1));

  // Cộng độ lệch tuần để ra ngày Thứ Hai của weekNumber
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

### 3.3. Fix 3: Thống kê 12 Tháng & Heatmap 52 Tuần theo Ngày thực thi (`WorkloadProgressPanel.tsx`)
* **Lỗi gốc:** Gom nhóm công việc vào 12 tháng bằng `new Date(task.createdAt).getMonth()`, khiến việc lên kế hoạch cho các tháng tương lai bị dồn hết vào tháng hiện tại.
* **Cấu trúc mã nguồn bắt buộc áp dụng:**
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

### 3.4. Fix 4: Tự động Kích hoạt `applyMode = 'date'` trong Modal Thời Khóa Biểu (`ScheduleDetailModal.tsx` & `SubjectEditModal.tsx`)
* Khi người dùng nhập `startDate` và `endDate` hợp lệ (`startDate <= endDate`), biểu mẫu tự động gán `applyMode: 'date'`. Nếu người dùng xóa trống `startDate` hoặc `endDate`, tự động lùi về `applyMode: 'week'`.

### 3.5. Fix 5: Kênh IPC Xóa Hàng Loạt Nguyên Tử (`electron/db.ts`, `electron/main.ts`, `electron/preload.ts`, `src/services/taskService.ts`)
* **Tại `electron/db.ts`:**
```typescript
export function deleteBatchTasks(taskIds: string[]): GridTask[] {
  const idSet = new Set(taskIds);
  const db = readDatabase();
  db.gridTasks = db.gridTasks.filter((t) => t.isFromSchedule || !idSet.has(t.id));
  atomicWriteDatabase(db); // Ghi đĩa đúng 1 lần duy nhất (.json.tmp -> rename)
  return db.gridTasks;
}
```
* **Tại `electron/main.ts`:** Đăng ký `ipcMain.handle('db:deleteBatchTasks', (_event, taskIds: string[]) => db.deleteBatchTasks(taskIds));`.
* **Tại `electron/preload.ts`:** Bổ sung `deleteBatchTasks: (taskIds: string[]) => ipcRenderer.invoke('db:deleteBatchTasks', taskIds)`.

---

## 4. MODULE-BY-MODULE TECHNICAL SPECIFICATIONS

### 4.1. Module 1: Weekly 8-Grid Matrix (`src/components/GridSheetTable.tsx` & `DayCell.tsx`)
* **CSS Grid 4x2 (`src/styles/grid-matrix.css`):**
  ```css
  .matrix-container {
    display: grid;
    grid-template-columns: repeat(4, minmax(360px, 1fr));
    grid-template-rows: repeat(2, calc(50vh - 47px));
    gap: 12px;
    padding: 12px;
    background-color: var(--bg-app);
    width: 100vw;
    height: calc(100vh - 70px);
    box-sizing: border-box;
  }
  .day-card {
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-card, 8px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .day-card.is-today {
    border: 2px solid var(--glow-today, #38bdf8);
    box-shadow: 0 0 12px var(--glow-today-shadow, rgba(56, 189, 248, 0.35));
  }
  .slot-row {
    min-height: var(--row-height, 28px);
    padding: 0 8px;
    border-bottom: var(--gridline-width, 1px) solid var(--border-color);
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .slot-row.is-active {
    outline: 1.5px solid var(--glow-active-cell, #34d399);
    background: rgba(52, 211, 153, 0.08);
    z-index: 2;
  }
  ```
* **Bi-directional Formula Bar (`ExcelFormattingStrip.tsx`):**
  * Hiển thị tọa độ `[DAY_CODE : DONG_XX]` (VD: `[THU_4 : DONG_09]`).
  * Đồng bộ 2 chiều `title` của dòng đang active. Nếu dòng active có `isFromSchedule === true`, khóa `readOnly` trên cả dòng lẫn thanh `fx`.
* **Auto-Purge Empty Title:** Khi `onBlur` hoặc nhấn `Enter`/`Escape` mà `title.trim() === ''`, tự động xóa bản ghi rỗng khỏi CSDL.

### 4.2. Module 2: 24-Hour Gantt Timeline (`src/components/WeeklyGanttTimelineView.tsx` & `src/utils/ganttLayout.ts`)
* **Docked Unscheduled Tray (Khay Chờ bên phải):**
  * Hiển thị danh sách các công việc trong tuần có `startTime === ''`.
  * Chiều rộng `190px`, đóng/mở bằng phím `B`.
  * Khi kéo thả 1 task từ Khay Chờ vào cột ngày tại tọa độ Y, tính `startMinutes = Math.round((offsetY / hourHeight) * 60 / 15) * 15 + startDayHour * 60` và gán thời lượng mặc định `60 phút`.
* **Single-Column Now Line:** Chỉ render `<div className="gantt-now-line" />` bên trong cột ngày có `day.isToday === true`.
* **Overlap Clustering (`layoutEventsForDay`):** Chia đều `width = 100 / clusterCols (%)` và `left = colIdx * width (%)`. Nếu `clusterCols >= 3`, thêm class `.is-crowded-event` để khi `:hover` tự động bung rộng `min-width: 180px; z-index: 50`.

### 4.3. Module 3: Master Schedule & Single-Instance Override (`src/hooks/useScheduleManager.ts`)
* Cung cấp hàm `resolveSubjectForWeek(schedule, subject, weekNumber, year)` xử lý đầy đủ:
  1. Chế độ `applyMode: 'date'` (`startDate`..`endDate`) và `'week'` (`startWeek`..`endWeek`).
  2. Tần suất `'weekly'`, `'even'`, `'odd'`, `'custom'` (`customWeeks`).
  3. Tuần học trực tuyến B-Learning (`onlineWeeks`).
  4. Ngoại lệ từng tuần `weekScheduleOverrides[weekNumber]` (báo nghỉ do trường `'suspended_by_school'`, nghỉ cá nhân `'absent_personal'` kèm cảnh báo khi `absentCount / totalSessions >= 0.2`, và tạo buổi học bù `'makeup'`).

### 4.4. Module 4: Yearly Plan & 52-Week Heatmap (`src/components/yearly/YearlyPlanView.tsx`)
* **Pacing Velocity Index:** Đối chiếu `goalCompletionPercent` với `yearTimeElapsedPercent`.
* **52-Week Heatmap:** Tính mật độ 5 mức (`0..4`) dựa trên `resolveTaskMonthIndex` và `weekNumber`, hỗ trợ nhấp chọn tuần bất kỳ để chuyển thẳng sang tuần đó (`1-Click Time Travel`).
* **Bi-directional Numeric Goal Bridge:** Khi hoàn thành một `GridTask` được đẩy từ mục tiêu năm có `goalType === 'numeric'`, tự động tăng `currentValue` của mục tiêu đó lên `+1` (và giảm `-1` nếu bỏ tích hoàn thành).

### 4.5. Module 5: Zero-Scroll Bento BI Dashboard (`src/components/analytics/BentoAnalyticsDashboard.tsx` & `src/utils/productivityAdvisor.ts`)
* Hiển thị trọn vẹn trong `calc(100vh - 70px)` gồm 3 hàng:
  * **Hàng 1:** Hero Donut Card hiển thị `Focus Score (0..100)` + Nhãn ngôn ngữ tự nhiên + `WoW Delta %` (40% ngang) và Lưới 2x2 KPI Cards: Cam kết hoàn thành, Deep Work $\ge 45\text{p}$, Độ phủ Time-Blocking, Tổng quỹ giờ (60% ngang).
  * **Hàng 2:** Biểu đồ cột 7 ngày tự động gắn nhãn `[★ Hiệu quả nhất]` / `[⚠ Quá tải]` kèm thanh Chronotype 4 ca (50% ngang) và Biểu đồ Donut cân bằng 7 Lĩnh vực cuộc sống (50% ngang).
  * **Hàng 3:** Hộp nhận xét tự động `Executive AI Brief` kèm 3 nút hành động `1-Click Actionable Chips` can thiệp trực tiếp vào danh sách công việc tuần.

### 4.6. Auxiliary Systems: PDF Export, Action History, LMS Customizer & Batch Bar
* **Multi-Screen Vector PDF (`MultiScreenPdfModal.tsx` & `PrintDocumentView.tsx`):** Giao diện Split-Screen 2 cột, hỗ trợ `Fit All Columns on One Page`, chế độ tiết kiệm mực `Ink-Saver Mode` (nền trắng `#FFFFFF`, tắt hiệu ứng dạ quang) và gọi `webContents.printToPDF` xuất PDF Vector 300 DPI.
* **Action History (`ActionHistoryDrawer.tsx`):** Ngăn xếp Undo/Redo tối đa 50 bước (`Ctrl+Z` / `Ctrl+Y`), cho phép khôi phục về bất kỳ bước nào mà không làm hỏng các môn học TKB cố định.
* **LMS Appearance Customizer (`AppearanceDrawer.tsx` & `src/utils/colorUtils.ts`):**
  * Cung cấp hàm xoay góc HSL sinh tự động 7 màu hài hòa từ 1 màu hạt giống (`generateHarmonicPalette(seedHex: string, warmthShift: number): string[]`).
  * Áp dụng tức thì toàn bộ 16 thông số LMS (`LMS-01` $\rightarrow$ `LMS-16`) lên `:root` thông qua `src/utils/themeApplier.ts`.

---

## 5. QA VERIFICATION & TEST SUITE GATE (`src/tests/runAllTests.ts`)

Sau khi hoàn tất triển khai hoặc chỉnh sửa bất kỳ phân hệ nào, Agent bắt buộc chạy các lệnh kiểm thử sau trên Terminal và đảm bảo đạt 100% tiêu chuẩn nghiệm thu:

```bash
# 1. Chạy toàn bộ bộ kiểm thử tự động (Unit & Integration Tests >= 51 cases):
npm test

# 2. Kiểm tra kiểu tĩnh TypeScript và đóng gói Production Bundle:
npm run build

# 3. Kiểm tra trạng thái Local Git (Chỉ commit local, TUYỆT ĐỐI KHÔNG git push):
git status
```