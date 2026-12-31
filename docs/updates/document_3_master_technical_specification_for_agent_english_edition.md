# DAILYPLAN V2 — MASTER TECHNICAL SPECIFICATION & AGENT EXECUTION DIRECTIVE (ENGLISH CANONICAL EDITION)

* **Canonical File Path:** `docs/app_specification/00_master_specification_EN.md`
* **Target Reader:** AI Coding Agent / Principal TypeScript & Electron Systems Architect
* **Runtime & Tech Stack:** Electron 43.4 + React 19 + TypeScript 5.7 + Vite 6 + Recharts 3.8 + Lucide React 1.8
* **Document Status:** SINGLE SOURCE OF TRUTH — ZERO-CONFLICT, ZERO AI-SLOP, PRODUCTION-READY

---

## 1. ARCHITECTURAL INVARIANTS & CONFLICT RESOLUTION MATRIX

Before modifying any source file in **DailyPlan V2**, the Coding Agent MUST strictly enforce the following 7 non-negotiable architectural invariants:

| Rule ID | Architectural Domain | Deprecated Legacy Pattern (FORBIDDEN) | Canonical Specification (MANDATORY ENFORCEMENT) |
| :--- | :--- | :--- | :--- |
| **INV-01** | **Weekly 8-Grid Matrix (`weekly`)** | 8 narrow horizontal columns (~180px/col) with a leading row-number (STT) column. | **4x2 CSS Grid Layout (2 tiers $\times$ 4 columns, ~420px/card)** on 1080p viewports; each card renders **24 flat spreadsheet rows (`rowIndex: 0..23`)** with **NO row-number column**. |
| **INV-02** | **Top Command & Ribbon Hierarchy** | Mixing `File, Edit, View` menus inside the internal `HeaderBar`. | Strictly separate **ApplicationMenuBar** (Native Desktop window menu bar at the top edge) from the **70px Unified Topbar** (Tier 1: `HeaderBar` 36px + Tier 2: `ExcelFormattingStrip` & `fx` Formula Bar 34px). |
| **INV-03** | **Unscheduled Tasks on Gantt (`gantt`)** | Expandable `NONE` row at the top of each day column (which misaligns the Y-axis time grid across days). | **Completely remove the `NONE` row**. All tasks with `startTime === ""` are placed in the **Right-Side Docked Unscheduled Tray (`190px` width)**, toggled via the `B` key. |
| **INV-04** | **Real-Time Indicator (`Now Line`)** | Drawing a red horizontal line across all 7 day columns of the week. | **Single-Column Now Line:** Render the neon red line and pulsing dot **exclusively inside Today's column (`isToday === true`)**; apply `opacity: 0.6` past-dimming to elapsed days and past events. |
| **INV-05** | **Schedule Immutability (`isFromSchedule`)** | Either 100% rigid locking (no single-week absence support) or accidentally wiping schedule tasks during batch delete/move. | **Controlled Immutability:** Lock drag-and-drop (`draggable={false}`), lock title/time edits (`readOnly={true}`), and make immune to single/batch deletes; **ALLOW `isCompleted` checkbox toggling** and **`S`-key single-instance weekly overrides (`weekScheduleOverrides`)**. |
| **INV-06** | **Widget Removal & Zero Theme-Leak** | Retaining the Lo-Fi Study Canvas Widget; hardcoding dark hex colors (`#0f172a`, `#1e293b`). | **Remove 100% of the Lo-Fi Study Canvas Widget**. Use **100% CSS Custom Properties (`var(--bg-app)`, `var(--bg-card)`, `var(--text-main)`)** on `:root`. Use only `transform` and `opacity` for 60fps animations. |
| **INV-07** | **Dual-Runtime Persistence & Git Policy** | Electron-only storage or sequential IPC delete loops causing disk thrashing. | **Dual-Runtime Persistence:** Atomic write-then-rename (`.json.tmp` $\rightarrow$ `rename`) via Electron IPC (`window.api`), with automatic fallback to `window.localStorage` on Web. **100% Local Git (NEVER run `git push`)**, must pass `npm test` ($\ge 51$ tests) and `npm run build` (exit code 0). |

---

## 2. REPOSITORY DIRECTORY STRUCTURE & MODULE MAPPING

```text
dailyPlan_v2/
├── docs/app_specification/
│   ├── 00_master_specification.md        # Canonical Vietnamese Specification
│   └── 00_master_specification_EN.md     # Canonical English Specification (This File)
├── electron/
│   ├── db.ts                             # Atomic JSON storage (.tmp -> rename), deleteBatchTasks, backup/restore
│   ├── main.ts                           # BrowserWindow, Native Menu, IPC handlers, webContents.printToPDF
│   └── preload.ts                        # ContextBridge API (`window.api`)
├── scripts/
│   └── ensure-platform.cjs               # Cross-platform Electron binary synchronization (Windows/Linux)
└── src/
    ├── components/
    │   ├── HeaderBar.tsx                 # Tier 1 Unified Topbar (36px): Week Navigator, 5 Module Tabs, Utilities
    │   ├── GridSheetTable.tsx            # Weekly 8-Grid Matrix in a 4x2 CSS Grid Layout (2 tiers x 4 columns)
    │   ├── DayCell.tsx                   # 24 flat spreadsheet rows per card (rowIndex 0..23), no row numbers
    │   ├── DayHeaderStats.tsx            # Pinned Header (34px) per day card with mini progress bar & time sort
    │   ├── UrgentBox.tsx                 # Urgent / Weekly Priority Card (Tier 1, Column 1)
    │   ├── WeeklyGanttTimelineView.tsx   # 24h Gantt Timeline + Docked Unscheduled Tray + Single-Column Now Line
    │   ├── analytics/
    │   │   └── BentoAnalyticsDashboard.tsx # Zero-Scroll 3-Row Bento BI Executive Dashboard
    │   ├── common/
    │   │   ├── ActionHistoryDrawer.tsx   # Audit Log & Multi-Step Undo/Redo Drawer (Max depth = 50)
    │   │   ├── CommandPaletteModal.tsx   # Global Fuzzy Search & Command Palette (Ctrl+K)
    │   │   └── Toast.tsx                 # Global Toast Notifications & 22:30 Night Curfew Alert
    │   ├── excel/
    │   │   ├── ApplicationMenuBar.tsx    # Native Desktop Menu Bar (File, Edit, View, Format, Tools, Help)
    │   │   ├── ExcelFormattingStrip.tsx  # Tier 2 Unified Topbar (34px): B/I/U/S, Color, Border & fx Formula Bar
    │   │   ├── AppearanceDrawer.tsx      # 16-Parameter LMS Appearance Customizer (Zero Lo-Fi Widget)
    │   │   ├── BorderPickerDropdown.tsx  # Spreadsheet cell border style selector
    │   │   ├── FloatingBatchActionBar.tsx# Floating Multi-Select Batch Action Bar (>= 2 selected rows)
    │   │   ├── MultiScreenPdfModal.tsx   # Split-Screen Backstage Multi-Module Vector PDF Export Modal
    │   │   └── PrintDocumentView.tsx     # 300 DPI Vector Print Renderer & Ink-Saver B&W Engine
    │   ├── schedule/
    │   │   ├── ScheduleDashboardView.tsx # Master Semester Schedule Manager
    │   │   ├── ScheduleMatrixTable.tsx   # 3-Session x 7-Day Schedule Matrix (Stacked Subject Cards)
    │   │   ├── SubjectBox.tsx            # 4-Color Subject Card + S-Key Single-Instance Override
    │   │   └── SubjectEditModal.tsx      # Subject Editor with applyMode, B-Learning & customWeeks parser
    │   └── yearly/
    │       ├── YearlyPlanView.tsx        # Yearly Strategic Plan & Pacing Velocity Index
    │       ├── WorkloadProgressPanel.tsx # 52-Week Contribution Heatmap grouped by dateStr / weekNumber
    │       └── AreaTableCard.tsx         # 7 Life Area Cards (Milestone & Numeric Goals + 1-Click Weekly Push)
    ├── hooks/
    │   ├── useAppearanceSettings.ts      # Manages 16 LMS parameters, 7 presets, HSL Harmonic Palette
    │   ├── useActionHistory.ts           # Command-Pattern Undo/Redo stack manager (MAX_DEPTH = 50)
    │   ├── useGanttKeyboardShortcuts.ts  # Centralized keyboard navigation & time-shifting hook for Gantt
    │   ├── useScheduleManager.ts         # Schedule CRUD, resolveSubjectForWeek, Weekly Overrides
    │   ├── useTaskManager.ts             # Weekly Task CRUD, mergeWithScheduleTasks, atomic batch operations
    │   ├── useWeekNavigation.ts          # ISO 8601 week navigation & 1-Click Time Travel
    │   └── useYearlyManager.ts           # Manages 7 Life Areas & bi-directional numeric goal sync
    ├── services/
    │   └── taskService.ts                # Dual-Runtime Bridge (Electron IPC <-> Browser LocalStorage)
    ├── styles/                           # Modular CSS stylesheets powered 100% by CSS Custom Properties
    ├── tests/
    │   └── runAllTests.ts                # Automated verification suite (>= 51 unit & integration tests)
    ├── types/
    │   ├── domain.ts                     # Unified TypeScript Domain Interfaces
    │   └── global.d.ts                   # Type declarations for `window.api`
    └── utils/
        ├── colorUtils.ts                 # HEX/HSL conversions & +51.4 deg HSL rotation for 7 Harmonic Colors
        ├── dateUtils.ts                  # ISO 8601 week math & Sunday-start-of-year boundary handling
        ├── ganttLayout.ts                # Collision cluster detection & horizontal column packing algorithm
        ├── productivityAdvisor.ts        # Focus Score formula, Cal Newport Deep Work, Chronotype & AI Brief
        ├── scheduleUtils.ts              # Session mapping, customWeeks range parser, weekly subject resolver
        └── themeApplier.ts               # Synchronizes AppearanceSettings tokens directly onto `:root`
```

---

## 3. UNIFIED DATA SCHEMA & IPC CONTRACT (`src/types/domain.ts` & `global.d.ts`)

### 3.1. Canonical TypeScript Domain Schema (`src/types/domain.ts`)

```typescript
export type DayType = 'urgent' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type SubjectClassType = 'theory' | 'practice' | 'suspended' | 'online';
export type ScheduleSessionType = 'morning' | 'afternoon' | 'evening';
export type GoalType = 'milestone' | 'numeric';
export type SelfAssessment = 'Xuất sắc' | 'Tốt' | 'Đạt chuẩn' | 'Cần cố gắng';

export interface GridTask {
  id: string;
  dayType: DayType;             // Strictly lowercase: 'urgent' | 'mon'..'sun'
  dateStr?: string;             // "YYYY-MM-DD" (Canonical date used for 12-month & 52-week aggregations)
  weekNumber: number;           // 1..53 (ISO 8601 Week Number)
  year: number;                 // e.g., 2026
  rowIndex: number;             // 0..23 (Fixed flat row index inside a Day Card in the 8-Grid Matrix)
  title: string;                // Task title
  areaId?: string;              // Foreign key to 1 of the 7 Life Areas
  categoryId: string;           // Foreign key to YearlyGoal / Category
  startTime: string;            // "HH:mm" (e.g., "07:00") or "" if in the Unscheduled Backlog Tray
  endTime: string;              // "HH:mm" (e.g., "09:30") or ""
  isCompleted: boolean;         // Completion status
  orderIndex: number;
  createdAt: string;            // ISO 8601 Timestamp

  // Recurrence & Master Schedule Synchronization Flags:
  isRecurringDaily?: boolean;   // Clones task across Mon -> Sun within the active week
  recurringGroupId?: string;
  isFromSchedule?: boolean;     // IMMUTABLE FLAG: Auto-generated from the Master Semester Schedule
  scheduleSubjectId?: string;
  classType?: SubjectClassType;
  isSuspendedInstance?: boolean;// Marks a single-week class suspension via the 'S' shortcut
  isMakeUpClass?: boolean;      // Marks a make-up session generated for the current week

  // Spreadsheet Cell Formatting Attributes:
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
  sessionType: ScheduleSessionType; // 'morning' (Periods 1-6) | 'afternoon' (7-12) | 'evening' (13-16)
  name: string;
  code: string;                 // Course code (e.g., "IT3100")
  periods: string;              // Period range (e.g., "1-3")
  startTime: string;            // "07:00"
  endTime: string;              // "09:30"
  room: string;                 // Classroom (e.g., "B1-302")
  teacher: string;              // Lecturer name
  classType: SubjectClassType;
  onlineUrl?: string;           // Zoom / MS Teams / Google Meet URL
  note?: string;
  frequency?: 'weekly' | 'even' | 'odd' | 'custom';
  customWeeks?: number[];       // Lab/Practice specific weeks (e.g., [6, 8, 9, 10, 11, 12])
  onlineWeeks?: number[];       // Weeks switched to Online mode under B-Learning
  absentCount?: number;         // Accumulated personal absences
  totalSessions?: number;       // Total sessions in the semester (default: 15)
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
  applyMode?: 'week' | 'date';  // Automatically set to 'date' when valid startDate & endDate are provided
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
  goalType?: GoalType;          // 'milestone' (one-off) | 'numeric' (quantitative accumulation)
  isCompleted: boolean;
  selfAssessment?: SelfAssessment;
  currentValue?: number;        // Current accumulated value (e.g., 340)
  targetValue?: number;         // Target value (e.g., 500)
  unit?: string;                // Measurement unit (e.g., "km", "books")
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
  warmthShift: number;          // -30 to +30 degree hue shift on the HSL wheel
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

### 3.2. Electron IPC ContextBridge Contract (`src/types/global.d.ts`)

```typescript
export interface ElectronBridgeAPI {
  getTasksByWeek: (weekNumber: number, year: number) => Promise<GridTask[]>;
  getAllTasks: () => Promise<GridTask[]>;
  saveTask: (task: GridTask) => Promise<GridTask>;
  deleteTask: (taskId: string) => Promise<boolean>;
  deleteBatchTasks: (taskIds: string[]) => Promise<GridTask[]>; // Atomic single-write batch deletion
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

## 4. FIVE MANDATORY CRITICAL BUG FIXES (REQUIRED IMPLEMENTATION)

The Coding Agent **MUST** verify and implement the following 5 foundational bug fixes across the codebase:

### 4.1. Fix 1: Preserve Schedule Tasks (`isFromSchedule: true`) During Task Move/Delete (`src/hooks/useTaskManager.ts`)
* **Root Cause:** Calling `moveGridTask`, `deleteGridTask`, `deleteBatchGridTasks`, or `clearWeekTasks` overwrites the `gridTasks` state with the array returned from persistence (which only stores regular user tasks), causing all schedule-synced tasks (`isFromSchedule: true`) to vanish from the 8-Grid Matrix and Gantt views.
* **Required Implementation:**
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
  // Never delete tasks originating from the Master Schedule:
  const deletableIds = taskIds.filter((id) => {
    const target = gridTasks.find((t) => t.id === id);
    return target && !target.isFromSchedule;
  });
  if (deletableIds.length === 0) return;

  const updatedRegular = await taskService.deleteBatchGridTasks(deletableIds, selectedWeek, selectedYear);
  setGridTasks((prev) => mergeWithScheduleTasks(updatedRegular, prev));
};
```

### 4.2. Fix 2: ISO 8601 Week-Start Calculation When Year Starts on Sunday (`src/utils/dateUtils.ts`)
* **Root Cause:** Using raw `getUTCDay()` (where Sunday is `0`) shifts the Monday calculation by `-6` or `+1` days erroneously when Jan 1 or Jan 4 falls on a Sunday.
* **Required Implementation:**
```typescript
export function getWeekDateRange(year: number, weekNumber: number): {
  startDate: Date;
  endDate: Date;
  formattedRange: string;
  dayDates: Record<Exclude<DayType, 'urgent'>, string>;
} {
  // ISO 8601 Rule: Week 1 is the week containing January 4th of that year
  const jan4 = new Date(Date.UTC(year, 0, 4));
  // Normalize getUTCDay() (0=Sun..6=Sat) to ISO weekday (1=Mon..7=Sun)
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

### 4.3. Fix 3: Group 12-Month & 52-Week Heatmap Metrics by Execution Date Instead of `createdAt` (`src/components/yearly/WorkloadProgressPanel.tsx`)
* **Root Cause:** Grouping tasks by `new Date(task.createdAt).getMonth()` causes tasks planned for future or past weeks to be bucketed into the month they were typed.
* **Required Implementation:**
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

### 4.4. Fix 4: Auto-Enable `applyMode = 'date'` in Schedule Modals (`ScheduleDetailModal.tsx` & `SubjectEditModal.tsx`)
* Whenever the user inputs valid `startDate` and `endDate` (`startDate <= endDate`), automatically set `applyMode: 'date'`. If either date field is cleared, revert `applyMode` to `'week'`.

### 4.5. Fix 5: Atomic Batch Delete IPC Channel (`electron/db.ts`, `electron/main.ts`, `electron/preload.ts`, `src/services/taskService.ts`)
* **In `electron/db.ts`:**
```typescript
export function deleteBatchTasks(taskIds: string[]): GridTask[] {
  const idSet = new Set(taskIds);
  const db = readDatabase();
  db.gridTasks = db.gridTasks.filter((t) => t.isFromSchedule || !idSet.has(t.id));
  atomicWriteDatabase(db); // Single write to .json.tmp followed by fs.renameSync
  return db.gridTasks;
}
```

---

## 5. CORE FUNCTIONAL REQUIREMENTS SPECIFICATION (FR-01 TO FR-05)

### FR-01: Weekly 8-Grid Matrix (`activeTab = 'weekly'`)
1. **4x2 CSS Grid Architecture (`src/styles/grid-matrix.css`):**
   * `grid-template-columns: repeat(4, minmax(360px, 1fr))`
   * `grid-template-rows: repeat(2, calc(50vh - 47px))`
   * **Tier 1 (Top Row):** `urgent` (🚨 URGENT / WEEKLY), `mon` (MONDAY), `tue` (TUESDAY), `wed` (WEDNESDAY).
   * **Tier 2 (Bottom Row):** `thu` (THURSDAY), `fri` (FRIDAY), `sat` (SATURDAY), `sun` (SUNDAY).
2. **Day Card Structure (`.day-card`) & 24 Flat Rows (`rowIndex: 0..23`):**
   * **Pinned Header (`34px`):** Displays Day Title + Date (`DD/MM`), `[TODAY]` badge if `isToday`, a `60x6px` mini progress bar with `Done/Total` counter, `[⇅ Time Sort]` button (sorts timed tasks to top in ascending `startTime` order), and `[+]` quick-add button.
   * **24 Flat Rows (`.slot-row`):** Height `var(--row-height, 28px)`, bottom border `var(--gridline-width, 1px) solid var(--border-color)`, zero row-index numbers.
   * **Regular Task Row (`isFromSchedule: false`):** `[Checkbox 16x16]` | `[Time Pill HH:mm-HH:mm]` | `[Inline Input]` | `[Category Badge]`.
   * **Schedule Task Row (`isFromSchedule: true`):** `[Checkbox 16x16]` | `[Time Pill]` | `[🔒]` | `[Code] Subject Name • Periods X-Y • Room Z • Teacher` | `[ClassType Badge]` | `[🔗 Join Class (if Online)]`.
3. **Bi-Directional `fx` Formula Bar & Auto-Purge on Empty Title:**
   * The coordinate box on `ExcelFormattingStrip.tsx` displays `[THU_5 : DONG_04]`. Typing in the `fx` input updates the active cell's `title` in real time and vice versa (disabled if `isFromSchedule === true`).
   * On `onBlur` or `Enter`/`Escape` key press, if `title.trim() === ""`, invoke `deleteGridTask(task.id)` to purge the empty record from storage.

### FR-02: 7-Day 24-Hour Gantt Timeline (`activeTab = 'gantt'`)
1. **Coplanar Y-Axis & Right-Side Docked Unscheduled Tray:**
   * Left time-axis column (`60px` width) with dashed 15-minute sub-gridlines (`:00, :15, :30, :45`).
   * All 7 day columns (`mon` $\rightarrow$ `sun`) start at the exact same vertical pixel offset (no `NONE` row above the columns).
   * **Docked Unscheduled Tray (`190px` width on the right, toggled with `B`):** Lists all weekly tasks with `startTime === ""`. Dragging a task from the tray onto a day column at vertical offset `offsetY` snaps `startTime` to the nearest 15-minute slot:
     $$\text{snappedMinutes} = \text{round}\left(\frac{\text{offsetY}}{\text{hourHeight}} \times 4\right) \times 15 + (\text{startDayHour} \times 60)$$
     and assigns a default duration of `60 minutes`.
2. **Mathematical Positioning, 3 Zoom Scales & Collision Clustering (`src/utils/ganttLayout.ts`):**
   * Vertical positioning formulas:
     $$\text{top (px)} = \frac{\text{startMinutes} - (\text{startDayHour} \times 60)}{60} \times \text{hourHeight}, \quad \text{height (px)} = \max\left(\frac{\text{endMinutes} - \text{startMinutes}}{60} \times \text{hourHeight}, 22\right)$$
   * 3 Zoom levels (`hourHeight`): `Compact = 40px`, `Normal = 60px`, `Detailed = 85px`.
   * `layoutEventsForDay(tasks)`: Groups overlapping events ($\text{Event}_A.\text{endMinutes} > \text{Event}_B.\text{startMinutes}$) into a `Collision Cluster`, assigning equal horizontal widths $\text{width} = \frac{100\%}{\text{totalCols}}$ and $\text{left} = \text{colIndex} \times \text{width}$. When $\text{totalCols} \ge 3$, hovering over a card elevates `z-index: 50` and expands `min-width: 180px`.
3. **Single-Column Now Line & Past-Dimming:**
   * Render the `#f43f5e` `2px` neon line and `8px` pulsing dot **only inside Today's column (`day.isToday === true`)**. Apply `opacity: 0.6` to past day columns and events where `endMinutes < currentMinutes`.

### FR-03: Master Semester Schedule (`activeTab = 'schedule'`)
1. **3-Session $\times$ 7-Day Matrix & Stacked Subject Cards:**
   * **Morning (`morning`):** `07:00 - 11:45` (Periods 1-6) | **Afternoon (`afternoon`):** `13:00 - 17:30` (Periods 7-12) | **Evening (`evening`):** `18:00 - 21:15` (Periods 13-16).
   * Standardized 4-Class-Type Color Coding: `theory` (`#64748b`), `practice` (`#22c55e`), `online` (`#06b6d4` with 1-click `onlineUrl` launcher), `suspended` (`#ef4444` dashed border).
2. **Weekly Resolution Engine (`resolveSubjectForWeek` in `src/utils/scheduleUtils.ts`):**
   * Evaluates schedule range via `applyMode === 'date'` (`startDate..endDate`) or `'week'` (`startWeek..endWeek`).
   * Evaluates `frequency`: `'weekly'`, `'even'` ($W \pmod 2 === 0$), `'odd'` ($W \pmod 2 !== 0$), or `'custom'` ($W \in \text{customWeeks}$, parsed via `parseCustomWeeksString("6, 8-12, 15")`). Off-cycle weeks generate zero tasks, freeing up cells in the 8-Grid and Gantt views.
   * If $W \in \text{onlineWeeks}$, overrides `classType` to `'online'` for week $W$.
   * Evaluates single-instance overrides in `weekScheduleOverrides[W]` triggered by the `S` key:
     * `'suspended_by_school'`: Does not increment personal absences; allows scheduling a make-up session (`isMakeUpClass: true`).
     * `'absent_personal'`: Increments `absentCount += 1` and triggers a red attendance warning badge if $\frac{\text{absentCount}}{\text{totalSessions}} \ge 0.20$.

### FR-04: Yearly Strategic Plan & 52-Week Heatmap (`activeTab = 'yearly'`)
1. **Dual Pacing Velocity Index:**
   * Compares overall yearly goal completion ($P_{\text{goal}}$) against elapsed year time ($P_{\text{time}}$):
     * $P_{\text{goal}} \ge P_{\text{time}} - 5\%$: `[On Track]` (`#10b981`).
     * $P_{\text{time}} - 15\% \le P_{\text{goal}} < P_{\text{time}} - 5\%$: `[Slight Delay]` (`#f59e0b`).
     * $P_{\text{goal}} < P_{\text{time}} - 15\%$: `[Behind Schedule]` (`#f43f5e`).
2. **52-Week Heatmap (`WorkloadProgressPanel.tsx`) & Bi-Directional Goal Bridge (`AreaTableCard.tsx`):**
   * 5 density levels (`0`: 0 tasks, `1`: 1-4 tasks, `2`: 5-9 tasks, `3`: 10-14 tasks, `4`: $\ge 15$ tasks) computed via `resolveTaskMonthIndex`. Clicking any week cell executes **1-Click Time Travel** to that week.
   * 7 Default Life Areas: Academic & Semester (`#38bdf8`), Work & Projects (`#c084fc`), Research & Thesis (`#34d399`), Sports & Health (`#4ade80`), Events & Clubs (`#fb923c`), Leisure & Lifestyle (`#f472b6`), Skills & Self-Growth (`#facc15`).
   * Clicking `[⚡ Push to This Week]` creates a linked `GridTask`. Toggling `isCompleted` on a linked weekly task automatically increments/decrements `currentValue` on numeric yearly goals (`goalType === 'numeric'`).

### FR-05: Zero-Scroll Bento BI Executive Dashboard (`activeTab = 'analytics'`)
Engineered under the **3-Second Rule** inside a **Zero-Scroll 3-Row Bento Grid** (`height: calc(100vh - 70px)`):
1. **Row 1 (30% Height): Hero Focus Score Card (40% width) & 2x2 KPI Mini Cards (60% width):**
   * **Focus Score ($0..100$)** formula in `src/utils/productivityAdvisor.ts`:
     $$\text{Focus Score} = \text{clamp}\left(0, 100, \text{round}(0.40 \times C + 0.25 \times T + 0.25 \times D - P)\right)$$
     where $C$ is completion rate (%), $T$ is time-blocking coverage (%), $D$ is Cal Newport Deep Work ratio ($\ge 45\text{ min}$ continuous blocks, %), and $P = \min(25, \text{conflictCount} \times 5 + \text{lateNightTasksAfter22h} \times 3)$.
   * Displays natural-language status badge (`Excellent 85-100`, `On Track 65-84`, `Overloaded < 65`) and `WoW Delta %`.
   * 4 KPI Mini Cards: Completion Commitment (`#10b981`), Deep Work Ratio (`#38bdf8`), Time-Blocking Coverage (`#c084fc`), Total Scheduled Hours (`#f59e0b`).
2. **Row 2 (46% Height - 50% / 50% Split):**
   * **Left Column:** 7-Day Velocity Bar Chart with automatic `[★ Peak Day]` and `[⚠ Overloaded > 9h]` tags + 4-Session Chronotype Distribution Bar (`Morning 06-12h`, `Afternoon 12-18h`, `Evening 18-22h`, `Late Night 22-06h`).
   * **Right Column:** 7-Life-Area Balance Donut Chart with automated imbalance detection insight.
3. **Row 3 (24% Height): Executive AI Narrative Brief & 1-Click Actionable Chips:**
   * Generates a concise 2-3 sentence executive summary accompanied by direct database-mutating chips: `[📅 Reschedule N tasks after 22:00 to 08:00 tomorrow]`, `[📌 Open Backlog Tray to schedule M floating tasks]`, `[🔄 Roll over K unfinished past tasks to tomorrow]`.

---

## 6. AUXILIARY MODULES SPECIFICATION (FR-06 TO FR-11)

### FR-06: Multi-Screen Vector PDF Export & Print Engine (`MultiScreenPdfModal.tsx` & `PrintDocumentView.tsx`)
* **2-Column Split-Screen Backstage UI:**
  * **Left Control Panel (`340px`):** Multi-module checkboxes (`weekly`, `gantt`, `schedule`, `yearly_bi`), paper size (`A4`/`A3`), orientation (`landscape`/`portrait`), smart scaling (`fit-columns`: scales all 4 matrix columns or 7 Gantt columns onto a single page width without horizontal page splitting; `fit-sheet`; `actual-size`), **Ink-Saver Mode toggle (Default: ON)**, and dynamic Header/Footer options.
  * **Right Live Preview Canvas:** $1 : \sqrt{2}$ aspect-ratio virtual paper sheets updating at 0ms latency.
* **Ink-Saver Engine & 300 DPI Vector Output:**
  * When `inkSaverMode === true`, `#print-document-root` overrides CSS tokens to pure white paper (`#FFFFFF`), crisp black text (`#0F172A`), `0.5pt solid #CBD5E1` borders, and disables all neon box-shadows.
  * Invokes `mainWindow.webContents.printToPDF()` in `electron/main.ts` to generate selectable 300 DPI Vector PDF files.

### FR-07: Audit Log & Multi-Step Undo/Redo Stack (`ActionHistoryDrawer.tsx` & `useActionHistory.ts`)
* Maintains in-memory `undoStack` and `redoStack` (`MAX_HISTORY_DEPTH = 50`).
* Supports `Ctrl+Z` (Undo), `Ctrl+Y` / `Ctrl+Shift+Z` (Redo), and point-in-time restoration via `[↺ Revert to before this action]` inside `ActionHistoryDrawer.tsx`.
* **Schedule Safety Invariant:** Every state restoration passes through `mergeWithScheduleTasks` so Undo/Redo never deletes or corrupts `isFromSchedule: true` records.

### FR-08: Complete 16-Parameter LMS Appearance Customizer Table (`AppearanceDrawer.tsx` & `themeApplier.ts`)

| Param ID | Property Name (`AppearanceSettings`) | UI Control Type | Default Value | Valid Domain / Options | Mapped CSS Custom Property on `:root` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **LMS-01** | `themeMode` | 2 Visual Mode Cards | `'dark'` | `'light'` \| `'dark'` | `document.documentElement.dataset.themeMode` |
| **LMS-02** | `presetId` | 7 Theme Swatch Cards | `'cyber-slate'` | `'cyber-slate'`, `'nordic-snow'`, `'morandi-pastel'`, `'warm-sepia'`, `'forest-zen'`, `'dracula-pro'`, `'solarized-light'` | Updates `--bg-app`, `--bg-card`, `--bg-header`, `--text-main`, `--text-muted`, `--border-color` |
| **LMS-03** | `seedColor` & `warmthShift` | Color Picker + $10\times 5$ Matrix + Slider | `'#38bdf8'`, `0` | Any `HEX` + Hue shift `-30` $\rightarrow$ `+30` deg | Calls `generateHarmonicPalette(seedColor, warmthShift)` ($+51.4^\circ$ HSL step) $\rightarrow$ `--area-color-1..7` |
| **LMS-04** | `primaryAccent` | Free Color Input (`HEX/RGB/HSL`) | `'#38bdf8'` | Any valid CSS color string | `--accent-primary` |
| **LMS-05** | `bgApp`, `bgCard`, `bgHeader` | 3 Free Color Inputs | `'#0f172a'`, `'#1e293b'`, `'#0f172a'` | Any valid CSS color string | `--bg-app`, `--bg-card`, `--bg-header` |
| **LMS-06** | `glowToday` & `glowTodayRadius` | Color Input + Slider `0..20px` | `'#38bdf8'`, `12` | `HEX` + Integer `0..20` | `--glow-today`, `--glow-today-shadow` |
| **LMS-07** | `glowActiveCell` | Free Color Input | `'#34d399'` | Any `HEX` color | `--glow-active-cell` |
| **LMS-08** | `tkbColors` (`theory`, `practice`, `online`, `suspended`) | 4 Dedicated Color Pickers | `#64748b`, `#22c55e`, `#06b6d4`, `#ef4444` | `HEX` colors for the 4 schedule class types | `--tkb-theory`, `--tkb-practice`, `--tkb-online`, `--tkb-suspended` |
| **LMS-09** | `borderRadius` | 5 Geometric 1-Click Pickers | `8` | `0` \| `4` \| `8` \| `12` \| `20` (`px`) | `--radius-card`, `--radius-cell`, `--radius-btn` |
| **LMS-10** | `rowDensity` | 3 Density Selector Cards | `'normal'` | `'compact'` (`24px`) \| `'normal'` (`28px`) \| `'spacious'` (`34px`) | `--row-height`, `--cell-padding-y` |
| **LMS-11** | `gridlineContrast` | 3 Contrast Level Buttons | `'medium'` | `'subtle'` (`0.5px`) \| `'medium'` (`1px`) \| `'high'` (`1.5px`) | `--gridline-width`, `--border-color` |
| **LMS-12** | `fontSans` | Font Preview Cards + `.ttf/.woff2` Loader | `'Be Vietnam Pro'` | `'Be Vietnam Pro'`, `'Inter'`, `'Lexend'`, `'Segoe UI'`, Custom Font | `--font-sans` |
| **LMS-13** | `fontMono` | Monospace Font Dropdown | `'JetBrains Mono'` | `'JetBrains Mono'`, `'Fira Code'`, `'Consolas'` | `--font-mono` |
| **LMS-14** | `baseFontSize` | Numeric Stepper `11px..16px` | `13` | Integer `11..16` (`px`) | `--font-size-base` |
| **LMS-15** | `showFormattingRibbon`, `collapseEmptyRows`, `hideCellDropdownArrows` | 3 Clean-UI Toggle Switches | `true`, `false`, `true` | `boolean` | Toggles Tier 2 Topbar visibility and `.matrix-container` utility classes |
| **LMS-16** | `autoBackupDir` & Footer Actions | Native Folder Picker + Action Bar | `userData/backups` | Valid directory path | Persists to `settings.json`; sticky footer includes `[↺ Reset to Factory Default]` |

### FR-09: Floating Multi-Select Batch Action Bar (`FloatingBatchActionBar.tsx`) & Recurring Task Engine
* `Ctrl + Click` (disjoint selection) or `Shift + Click` (contiguous range selection) on $\ge 2$ rows reveals the bottom floating action bar: Mark All Complete, Move to Day, Assign Yearly Goal, Batch Fill/Text Color, Toggle 7-Day Recurrence (`isRecurringDaily: true`), and Atomic Batch Delete via `db:deleteBatchTasks` (automatically skipping `isFromSchedule: true` tasks).

### FR-10: Global Fuzzy Search & Command Palette (`CommandPaletteModal.tsx` - `Ctrl+K`)
* Sub-10ms fuzzy search across weekly tasks, schedule subjects (`code`, `name`, `teacher`, `room`), and yearly goals. Supports prefix filters `@` (Life Area), `:` (`:done`, `:todo`, `:tkb`, `:unscheduled`), and `>` (direct system commands).

### FR-11: Desktop Class Alerts & 22:30 Night Curfew Protection
* Fires a Native OS Notification `15 minutes` prior to any scheduled class (with a 1-click `onlineUrl` launch action for online classes).
* Displays a non-intrusive Night Curfew Banner when tasks extend past `22:30`, offering a 1-click action to move late tasks to `08:00` the next morning.

---

## 7. MASTER KEYBOARD SHORTCUT & QUICK-ACTION MATRIX (28 SHORTCUTS)

| # | Context | Shortcut / Trigger | Exact Technical Action Executed | Guard / Protection Rule |
| :--- | :--- | :--- | :--- | :--- |
| **01** | **Global** | `Ctrl + K` / `Cmd + K` | Opens `CommandPaletteModal` (Global Fuzzy Search & Command Runner) | Active across all modules |
| **02** | **Global** | `Ctrl + P` / `Cmd + P` | Opens `MultiScreenPdfModal` (Split-Screen Print Preview & Vector PDF) | Pre-selects current active module |
| **03** | **Global** | `Ctrl + Z` | Undoes the most recent action from `undoStack` | Preserves `isFromSchedule: true` |
| **04** | **Global** | `Ctrl + Y` / `Ctrl+Shift+Z` | Redoes the most recently undone action from `redoStack` | Preserves `isFromSchedule: true` |
| **05** | **Global** | `Ctrl + 1..5` | Switches directly between the 5 modules (`weekly`, `gantt`, `schedule`, `yearly`, `analytics`) | 0ms instant switch |
| **06** | **Global** | `Ctrl + F1` | Toggles visibility of `ExcelFormattingStrip` (Tier 2 Topbar) | Updates `showFormattingRibbon` |
| **07** | **8-Grid (`weekly`)** | `↑` / `↓` | Moves active cell focus up / down across the 24 rows (`rowIndex: 0..23`) | When not editing inside `input` |
| **08** | **8-Grid (`weekly`)** | `←` / `→` | Moves active cell focus left / right across day cards in the same tier | When not editing inside `input` |
| **09** | **8-Grid (`weekly`)** | `Shift + ↑` / `Shift + ↓` | Jumps vertically between Tier 1 (`urgent..wed`) and Tier 2 (`thu..sun`) | Preserves current `rowIndex` |
| **10** | **8-Grid (`weekly`)** | `Enter` or `F2` | Focuses the inline text `input` of the active row for editing | Disabled if `isFromSchedule: true` |
| **11** | **8-Grid (`weekly`)** | `Escape` | Exits inline editing; triggers `Auto-Purge` if `title.trim() === ""` | Never deletes schedule tasks |
| **12** | **8-Grid (`weekly`)** | `Ctrl + B` / `I` / `U` | Toggles `isBold`, `isItalic`, `isUnderline` on the active row | Persists immediately to `GridTask` |
| **13** | **8-Grid (`weekly`)** | `Ctrl+Click` / `Shift+Click`| Multi-selects disjoint or contiguous rows to open `FloatingBatchActionBar` | Activates when $\ge 2$ rows selected |
| **14** | **Gantt (`gantt`)** | `Tab` / `Shift + Tab` | Cycles focus sequentially through scheduled events in chronological order | Auto-scrolls viewport to active card |
| **15** | **Gantt (`gantt`)** | `H` / `L` (or `←` / `→`) | Jumps to the nearest event in the previous day (`H`) or next day (`L`) | Disabled when typing in `INPUT` |
| **16** | **Gantt (`gantt`)** | `K` / `J` (or `↑` / `↓`) | Jumps to the earlier event (`K`) or later event (`J`) within the same day | Disabled when typing in `INPUT` |
| **17** | **Gantt (`gantt`)** | `Ctrl + ↑` / `Ctrl + ↓` | Shifts start & end time of the selected event earlier / later by `±15 minutes` | Locked if `isFromSchedule: true` |
| **18** | **Gantt (`gantt`)** | `Ctrl+Shift+↑` / `↓` | Shifts start & end time of the selected event earlier / later by `±60 minutes` | Locked if `isFromSchedule: true` |
| **19** | **Gantt (`gantt`)** | `Alt + ←` / `Alt + →` | Moves the selected event to the previous / next day (preserving time slot) | Locked if `isFromSchedule: true` |
| **20** | **Gantt (`gantt`)** | `Shift + ↓` / `Shift + ↑` | Extends duration (`+15 min`) / Shortens duration (`-15 min`, min `15m`) | Locked if `isFromSchedule: true` |
| **21** | **Gantt (`gantt`)** | `Space` | Toggles `isCompleted` status on the selected event | Allowed on both regular & TKB tasks |
| **22** | **Gantt (`gantt`)** | `U` | Unschedules the selected event (`startTime = "", endTime = ""`), moving it to the Backlog Tray | Locked if `isFromSchedule: true` |
| **23** | **Gantt (`gantt`)** | `B` | Toggles the Right-Side Docked Unscheduled Tray (`190px` width) | Expands 7-day timeline width |
| **24** | **Gantt (`gantt`)** | `T` | Smooth-scrolls the timeline vertically to center Today's `Now Line` | Targets `isToday` column |
| **25** | **Gantt (`gantt`)** | `W` | Toggles between Active Working Hours (`06:00-23:00`) and Full `24h` view | Auto-expands if night tasks exist |
| **26** | **Gantt (`gantt`)** | `Z` / `Shift + Z` | Cycles vertical zoom scale: `Compact (40px)` $\leftrightarrow$ `Normal (60px)` $\leftrightarrow$ `Detailed (85px)` | Preserves center time anchor |
| **27** | **Schedule & Gantt** | `S` | Opens Single-Instance Weekly Override Modal (`weekScheduleOverrides[W]`) | Scoped strictly to active week `W` |
| **28** | **Schedule & Gantt** | `O` | Launches the subject's `onlineUrl` (Zoom / Teams / Meet) in default browser | Active when `onlineUrl` is defined |

---

## 8. MANDATORY QA VERIFICATION GATES (`src/tests/runAllTests.ts`)

Before concluding any implementation session or creating a local Git commit, the Agent MUST execute the following verification commands and achieve 100% pass rates:

```bash
# 1. Execute the automated unit & integration test suite (>= 51 test cases, including regression tests for all 5 critical bugs):
npm test

# 2. Verify strict TypeScript compilation and Vite production bundle build (must exit with code 0):
npm run build

# 3. Verify clean Local Git status (Commit locally ONLY — NEVER run git push):
git status
```