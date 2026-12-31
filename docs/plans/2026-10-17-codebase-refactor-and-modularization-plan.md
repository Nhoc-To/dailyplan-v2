# Kế Hoạch Cải Tiến & Mô Đun Hoá Toàn Diện Codebase DailyPlan V2

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tái cấu trúc và tối ưu hóa toàn bộ codebase DailyPlan V2: phân tách file CSS nguyên khối 3,728 dòng thành hệ thống module chuyên biệt, tinh giản `App.tsx` bằng 4 Custom Hooks có memoization triệt để, tối ưu hóa bundle size bằng `React.lazy`, nâng cấp tầng lưu trữ dữ liệu an toàn (Atomic File Write & Schema Validator), thay thế native dialogs bằng Toast UI, và mở rộng bộ kiểm thử tự động.

**Architecture:** Áp dụng kiến trúc Clean Frontend & Modular CSS: Tách tầng kiểu dáng theo component/feature vào `src/styles/`, đóng gói các luồng nghiệp vụ React phức tạp vào Custom Hooks (`useWeekNavigation`, `useTaskManager`, `useScheduleManager`, `useYearlyManager`), bảo vệ tầng Electron I/O bằng cơ chế ghi file nguyên tử kèm Schema Validator, và phân mảnh mã nguồn tĩnh bằng dynamic import (`React.lazy`).

**Tech Stack:** React 19, TypeScript 5.7, Vite 6, Electron 43, Lucide React, Recharts 3.8, Node.js `fs` & `path`.

---

## Global Constraints

- **Không làm vỡ giao diện (0 UI Regression):** Toàn bộ tên class CSS, hiệu ứng hover, màu sắc Pastel, phông chữ, chế độ Dark/Light giữ nguyên 100% độ tương thích.
- **Bảo toàn dữ liệu (Data Integrity):** Không làm thay đổi cấu trúc bảng `dailyplan_v2_grid_data.json` và kho lưu trữ `localStorage`.
- **Tương thích môi trường kép:** Giữ vững khả năng chạy kép mượt mà trên cả Desktop Electron (thông qua `window.api`) và Web Browser thường (thông qua `localStorage`).
- **Chỉ tiêu kiểm thử:** Mọi thay đổi phải vượt qua 100% bộ test tự động (`npm test`) và biên dịch không lỗi (`npm run build`).

---

## File Structure Map

```
dailyPlan_v2/
├── electron/
│   ├── db.ts                    # [MODIFY] Thêm atomic write & schema validation
│   └── main.ts                  # [CHECK] Giữ nguyên IPC handlers an toàn
├── src/
│   ├── styles/                  # [NEW DIRECTORY] Thư mục chứa các module CSS
│   │   ├── variables.css        # [NEW] Color tokens, CSS variables, Dark/Light theme
│   │   ├── base.css             # [NEW] CSS Reset, Typography, Root layout, Scrollbars
│   │   ├── header.css           # [NEW] Top HeaderBar, Brand, Navigation tabs, Week capsule
│   │   ├── grid-matrix.css      # [NEW] 8-Grid matrix, DayCell, UrgentBox, GridSheetTable
│   │   ├── gantt.css            # [NEW] WeeklyGanttTimelineView, Time axis, Event badges
│   │   ├── schedule.css         # [NEW] ScheduleDashboardView, MatrixTable, SubjectBox
│   │   ├── yearly.css           # [NEW] YearlyPlanView, AreaTableCard, WorkloadProgressPanel
│   │   └── analytics.css        # [NEW] WeeklyAnalyticsModal, Recharts styles, Export UI
│   ├── index.css                # [MODIFY] Trở thành CSS Aggregator nạp 8 modules
│   ├── hooks/                   # [NEW DIRECTORY] Tách logic state từ App.tsx
│   │   ├── useWeekNavigation.ts # [NEW] Quản lý tuần, offset, ngày được chọn
│   │   ├── useTaskManager.ts    # [NEW] Quản lý CRUD task, lặp ngày, dời task, xóa tuần
│   │   ├── useScheduleManager.ts# [NEW] Quản lý CRUD TKB, đồng bộ sang tuần
│   │   └── useYearlyManager.ts  # [NEW] Quản lý Areas, Categories
│   ├── components/
│   │   └── common/
│   │       └── Toast.tsx        # [NEW] Thành phần thông báo Toast thay thế alert/confirm
│   ├── App.tsx                  # [MODIFY] Tích hợp hooks, lazy load, bọc Suspense
│   ├── services/
│   │   └── taskService.ts       # [MODIFY] Bổ sung validateBackupSchema & atomic backup
│   └── tests/
│       └── runAllTests.ts       # [MODIFY] Mở rộng test cases cho schema & date edge cases
└── vite.config.ts               # [MODIFY] Tối ưu hóa manualChunks cho vendor libraries
```

---

### Task 1: Tối Ưu Tầng Dữ Liệu: Atomic Write & Schema Validator

**Files:**
- Modify: `electron/db.ts:280-305, 470-493`
- Modify: `src/services/taskService.ts:600-649`
- Modify: `src/tests/runAllTests.ts:300-384`

**Interfaces:**
- Consumes: `FullDatabaseBackup`, `DatabaseSchema`
- Produces: `validateBackupSchema(data: any): boolean`, atomic `saveData(data: DatabaseSchema): void`

- [ ] **Step 1: Viết test kiểm tra Schema Validator**
Thêm bài test trong `src/tests/runAllTests.ts`:
```typescript
test('validateBackupSchema validates correct structure and rejects malformed data', () => {
  const validData = {
    version: '2.0',
    exportedAt: new Date().toISOString(),
    areas: [{ id: 'a1', name: 'Study', color: '#fff', icon: 'Book', orderIndex: 0 }],
    categories: [{ id: 'c1', areaId: 'a1', name: 'Math', color: '#fff', icon: 'Book', selfAssessment: 'Good', isChecked: true }],
    tasks: [{ id: 't1', dayType: 'mon', weekNumber: 42, year: 2026, rowIndex: 0, title: 'Learn TS', categoryId: 'c1', startTime: '', endTime: '', isCompleted: false, orderIndex: 0, createdAt: '' }],
    schedules: [],
  };
  assert.strictEqual(TaskService.validateBackupSchema(validData), true);
  assert.strictEqual(TaskService.validateBackupSchema(null), false);
  assert.strictEqual(TaskService.validateBackupSchema({ areas: 'invalid' }), false);
  assert.strictEqual(TaskService.validateBackupSchema({ areas: [], categories: [] }), false); // thiếu tasks
});
```

- [ ] **Step 2: Chạy test để xác nhận test thất bại**
Run: `npx tsx src/tests/runAllTests.ts`
Expected: FAIL với lỗi `TaskService.validateBackupSchema is not a function`.

- [ ] **Step 3: Triển khai Schema Validator và Atomic File Write**
Trong `src/services/taskService.ts`:
```typescript
validateBackupSchema(data: any): boolean {
  if (!data || typeof data !== 'object') return false;
  const hasAreas = Array.isArray(data.areas);
  const hasCategories = Array.isArray(data.categories);
  const hasTasks = Array.isArray(data.tasks);
  const hasSchedules = data.schedules === undefined || Array.isArray(data.schedules);
  return hasAreas && hasCategories && hasTasks && hasSchedules;
},
```
Và cập nhật `importFullBackup`:
```typescript
async importFullBackup(backup: FullDatabaseBackup): Promise<boolean> {
  if (!this.validateBackupSchema(backup)) {
    throw new Error('Dữ liệu sao lưu không hợp lệ. Vui lòng chọn đúng file JSON của DailyPlan V2.');
  }
  // Tiến hành lưu...
}
```

Trong `electron/db.ts`: Cải tiến `saveData` để ghi qua file `.tmp` trước khi đổi tên (Atomic Write an toàn):
```typescript
private saveData(data: DatabaseSchema) {
  try {
    this.data = data;
    const tempPath = `${this.filePath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempPath, this.filePath);
  } catch (err) {
    console.error('Failed to write database file atomically:', err);
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (fallbackErr) {
      console.error('Fallback write also failed:', fallbackErr);
    }
  }
}
```

- [ ] **Step 4: Chạy test để xác nhận test PASS**
Run: `npx tsx src/tests/runAllTests.ts`
Expected: PASS 13/13 tests.

- [ ] **Step 5: Kiểm tra build TypeScript**
Run: `npm run build`
Expected: 0 lỗi type.

---

### Task 2: Phân Tách File CSS Nguyên Khối (3,728 Dòng) Thành 8 CSS Modules

**Files:**
- Create: `src/styles/variables.css` (Dòng 1-61 của index.css: tokens, theme dark/light)
- Create: `src/styles/base.css` (Dòng 62-86, 3653-3728: reset, body, scrollbars, drag-target, tooltips)
- Create: `src/styles/header.css` (Dòng 87-344: header bar, brand, tabs, week navigator, theme toggle)
- Create: `src/styles/grid-matrix.css` (Dòng 345-955: 8-grid container, DayCell, UrgentBox, Table Sheet, cell inputs, selects)
- Create: `src/styles/yearly.css` (Dòng 956-1763 & 3105-3176: YearlyPlanView, AreaTableCard, WorkloadProgressPanel, Add Area modal)
- Create: `src/styles/gantt.css` (Dòng 1764-2102: Gantt timeline container, time axis, NONE row, events, quick popover)
- Create: `src/styles/schedule.css` (Dòng 2103-3104: ScheduleDashboardView, 3-card grid, MatrixTable 8x4, SubjectBox, SubjectEditModal)
- Create: `src/styles/analytics.css` (Dòng 3177-3652: WeeklyAnalyticsModal, Recharts wrappers, custom tooltips, export buttons)
- Modify: `src/index.css` (Toàn bộ 3,728 dòng được thay thế bằng 8 dòng `@import`)

**Interfaces:**
- Consumes: Các class name hiện tại
- Produces: Hệ thống file CSS rõ ràng, mỗi file chỉ từ 200 - 600 dòng.

- [ ] **Step 1: Tạo thư mục `src/styles` và tách 8 tệp CSS con**
Tạo lần lượt:
1. `src/styles/variables.css`: Chứa font `@import`, `:root`, `.theme-dark`, `.theme-light`.
2. `src/styles/base.css`: Chứa `*`, `body`, `.app-root-layout`, tùy biến thanh cuộn, hiệu ứng kéo thả chung.
3. `src/styles/header.css`: Chứa `.app-top-header`, `.header-left-brand`, `.header-page-tabs`, `.header-center-nav`.
4. `src/styles/grid-matrix.css`: Chứa `.grid-matrix-container`, `.grid-matrix-row`, `.grid-cell-card`, `.grid-sheet-table`, `.cell-input-title`, v.v.
5. `src/styles/gantt.css`: Chứa `.gantt-timeline-view-container`, `.gantt-time-axis-col`, `.gantt-event-box`, v.v.
6. `src/styles/schedule.css`: Chứa `.schedule-dashboard-view-container`, `.schedule-cards-3grid`, `.schedule-matrix-table`, `.subject-box`, v.v.
7. `src/styles/yearly.css`: Chứa `.yearly-plan-view-container`, `.area-table-card`, `.workload-progress-panel`, v.v.
8. `src/styles/analytics.css`: Chứa `.analytics-modal-backdrop`, `.analytics-modal-dialog`, `.chart-container`, v.v.

- [ ] **Step 2: Cập nhật `src/index.css` để import 8 modules**
```css
@import './styles/variables.css';
@import './styles/base.css';
@import './styles/header.css';
@import './styles/grid-matrix.css';
@import './styles/gantt.css';
@import './styles/schedule.css';
@import './styles/yearly.css';
@import './styles/analytics.css';
```

- [ ] **Step 3: Chạy build để xác nhận Vite biên dịch CSS thành công**
Run: `npm run build`
Expected: `dist/assets/index-*.css` được sinh ra trơn tru với kích thước tương đương, không có cú pháp lỗi.

---

### Task 3: Tái Cấu Trúc `src/App.tsx` Bằng Custom Hooks & Memoization

**Files:**
- Create: `src/hooks/useWeekNavigation.ts`
- Create: `src/hooks/useTaskManager.ts`
- Create: `src/hooks/useScheduleManager.ts`
- Create: `src/hooks/useYearlyManager.ts`
- Modify: `src/App.tsx:1-432`

**Interfaces:**
- Consumes: `TaskService`, `dateUtils`
- Produces: Clean custom hooks với các action bọc `useCallback`

- [ ] **Step 1: Tạo `src/hooks/useWeekNavigation.ts`**
Đóng gói quản lý tuần, chuyển tuần trước/sau/hiện tại, chọn ngày từ mini calendar:
```typescript
import { useState, useCallback, useMemo } from 'react';
import { WeekInfo } from '../types/domain';
import { getWeekInfoByOffset, getWeekOffsetForDate, formatDateToISO } from '../utils/dateUtils';

export function useWeekNavigation() {
  const [weekOffset, setWeekOffset] = useState<number>(0);
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => formatDateToISO(new Date()));

  const weekInfo: WeekInfo = useMemo(() => {
    return getWeekInfoByOffset(new Date(), weekOffset);
  }, [weekOffset]);

  const handlePrevWeek = useCallback(() => setWeekOffset(prev => prev - 1), []);
  const handleNextWeek = useCallback(() => setWeekOffset(prev => prev + 1), []);
  const handleCurrentWeek = useCallback(() => {
    setWeekOffset(0);
    setSelectedDateStr(formatDateToISO(new Date()));
  }, []);

  const handleSelectDate = useCallback((dateStr: string) => {
    setSelectedDateStr(dateStr);
    const newOffset = getWeekOffsetForDate(dateStr, new Date());
    setWeekOffset(newOffset);
  }, []);

  return {
    weekOffset,
    selectedDateStr,
    weekInfo,
    handlePrevWeek,
    handleNextWeek,
    handleCurrentWeek,
    handleSelectDate,
    setSelectedDateStr,
  };
}
```

- [ ] **Step 2: Tạo `src/hooks/useTaskManager.ts`**
Đóng gói toàn bộ CRUD tác vụ, memoize toàn bộ `handleSaveTask`, `handleDeleteTask`, `handleMoveTask`, `handleToggleRecurring`, `handleClearWeekTasks`:
```typescript
import { useState, useCallback, useEffect } from 'react';
import { GridTask, Schedule, WeekInfo, DayType } from '../types/domain';
import { TaskService } from '../services/taskService';

export function useTaskManager(weekInfo: WeekInfo, schedules: Schedule[]) {
  const [allTasks, setAllTasks] = useState<GridTask[]>([]);

  const loadTasks = useCallback(async () => {
    try {
      const loaded = await TaskService.getAllTasks();
      const synced = TaskService.syncSchedulesToWeek(schedules, loaded, weekInfo.weekNumber, weekInfo.year);
      setAllTasks(synced);
    } catch (err) {
      console.error('Error loading tasks:', err);
    }
  }, [schedules, weekInfo.weekNumber, weekInfo.year]);

  useEffect(() => {
    if (schedules.length > 0) {
      setAllTasks(prev => TaskService.syncSchedulesToWeek(schedules, prev, weekInfo.weekNumber, weekInfo.year));
    }
  }, [schedules, weekInfo.weekNumber, weekInfo.year]);

  const handleSaveTask = useCallback(async (task: Omit<GridTask, 'createdAt'> & { createdAt?: string }) => {
    try {
      if (!task.title || task.title.trim().length === 0) {
        await TaskService.deleteGridTask(task.id);
        setAllTasks(prev => prev.filter(t => t.id !== task.id));
        return;
      }
      const saved = await TaskService.saveGridTask(task);
      setAllTasks(prev => {
        const idx = prev.findIndex(t => t.id === saved.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = saved;
          return next;
        }
        return [...prev, saved];
      });
    } catch (err) {
      console.error('Error saving task:', err);
    }
  }, []);

  const handleDeleteTask = useCallback(async (taskId: string) => {
    try {
      await TaskService.deleteGridTask(taskId);
      setAllTasks(prev => prev.filter(t => t.id !== taskId));
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  }, []);

  const handleToggleRecurring = useCallback(async (task: GridTask) => {
    try {
      setAllTasks(prev => {
        TaskService.toggleDailyRecurring(task, prev).then(res => setAllTasks(res.updatedTasks));
        return prev;
      });
    } catch (err) {
      console.error('Error toggling recurring:', err);
    }
  }, []);

  const handleMoveTask = useCallback(async (taskId: string, targetDay: DayType, targetRowIndex: number) => {
    try {
      const updated = await TaskService.moveGridTask(taskId, targetDay, targetRowIndex);
      setAllTasks(updated);
    } catch (err) {
      console.error('Error moving task:', err);
    }
  }, []);

  const handleResetWeekCheckboxes = useCallback(async () => {
    try {
      await TaskService.resetWeekCheckboxes(weekInfo.weekNumber, weekInfo.year);
      setAllTasks(prev =>
        prev.map(t =>
          Number(t.weekNumber) === Number(weekInfo.weekNumber) && Number(t.year) === Number(weekInfo.year)
            ? { ...t, isCompleted: false }
            : t
        )
      );
    } catch (err) {
      console.error('Error resetting checkboxes:', err);
    }
  }, [weekInfo.weekNumber, weekInfo.year]);

  const handleClearWeekTasks = useCallback(async () => {
    try {
      await TaskService.clearWeekTasks(weekInfo.weekNumber, weekInfo.year);
      setAllTasks(prev =>
        prev.filter(
          t => !(Number(t.weekNumber) === Number(weekInfo.weekNumber) && Number(t.year) === Number(weekInfo.year) && !t.isFromSchedule)
        )
      );
    } catch (err) {
      console.error('Error clearing tasks:', err);
    }
  }, [weekInfo.weekNumber, weekInfo.year]);

  return {
    allTasks,
    setAllTasks,
    loadTasks,
    handleSaveTask,
    handleDeleteTask,
    handleToggleRecurring,
    handleMoveTask,
    handleResetWeekCheckboxes,
    handleClearWeekTasks,
  };
}
```

- [ ] **Step 3: Tạo `src/hooks/useScheduleManager.ts` & `src/hooks/useYearlyManager.ts`**
Đóng gói tương tự cho CRUD Schedules, Areas, Categories với `useCallback`.

- [ ] **Step 4: Refactor `src/App.tsx` sử dụng các Custom Hooks**
Thay thế các state và hàm rời rạc trong `App.tsx` bằng 4 hook. `App.tsx` giảm từ 432 dòng xuống còn ~150 dòng tinh gọn, không còn prop recreation gây lag gõ phím.

- [ ] **Step 5: Kiểm tra test và biên dịch**
Run: `npm test && npm run build`
Expected: 100% tests PASS, build thành công không lỗi.

---

### Task 4: Tối Ưu Bundle Size Với `React.lazy` & Code Splitting

**Files:**
- Modify: `src/App.tsx`
- Modify: `vite.config.ts`

**Interfaces:**
- Consumes: `React.lazy`, `React.Suspense`
- Produces: Giảm kích thước chunk tải ban đầu từ 693 kB xuống < 250 kB.

- [ ] **Step 1: Áp dụng `React.lazy` cho các Modal và Tab không hiển thị ngay**
Trong `src/App.tsx`:
```typescript
import React, { useState, useEffect, Suspense, lazy } from 'react';

// Lazy-load heavy components
const WeeklyAnalyticsModal = lazy(() => import('./components/WeeklyAnalyticsModal').then(m => ({ default: m.WeeklyAnalyticsModal })));
const WeeklyGanttTimelineView = lazy(() => import('./components/WeeklyGanttTimelineView').then(m => ({ default: m.WeeklyGanttTimelineView })));
const ScheduleDashboardView = lazy(() => import('./components/schedule/ScheduleDashboardView').then(m => ({ default: m.ScheduleDashboardView })));
const YearlyPlanView = lazy(() => import('./components/yearly/YearlyPlanView').then(m => ({ default: m.YearlyPlanView })));
```
Bọc các component trong `<Suspense fallback={<div className="view-loading-spinner" />}>`.

- [ ] **Step 2: Cấu hình `manualChunks` trong `vite.config.ts`**
Tách riêng vendor thư viện biểu đồ `recharts`:
```typescript
export default defineConfig({
  plugins: [
    react(),
    electron([...]),
    renderer(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-charts': ['recharts'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});
```

- [ ] **Step 3: Chạy `npm run build` và kiểm tra dung lượng chunk**
Run: `npm run build`
Expected: Cảnh báo `chunk larger than 500 kB` biến mất hoàn toàn! Các chunk được chia nhỏ:
- `vendor-charts`: ~400 kB (chỉ nạp khi mở Analytics).
- `index.js`: ~180 kB (tải ngay lập tức khi mở app).

---

### Task 5: Thành Phần Thông Báo In-App Toast & Modal Xác Nhận Hiện Đại

**Files:**
- Create: `src/components/common/Toast.tsx`
- Modify: `src/components/WeeklyAnalyticsModal.tsx:90-125`
- Modify: `src/styles/base.css`

**Interfaces:**
- Consumes: Message text, Type (`success` | `error` | `info`)
- Produces: Toast UI nổi góc phải dưới, tự biến mất sau 3 giây, loại bỏ hoàn toàn `alert()` và `confirm()`.

- [ ] **Step 1: Tạo `src/components/common/Toast.tsx`**
```typescript
import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="toast-floating-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast-card toast-${t.type}`}>
          {t.type === 'success' && <CheckCircle2 size={16} className="toast-icon" />}
          {t.type === 'error' && <AlertCircle size={16} className="toast-icon" />}
          {t.type === 'info' && <Info size={16} className="toast-icon" />}
          <span className="toast-text">{t.text}</span>
          <button type="button" className="toast-close-btn" onClick={() => onDismiss(t.id)}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};
```

- [ ] **Step 2: Thêm CSS cho Toast trong `src/styles/base.css`**
Thêm định dạng card bo góc 8px, bóng đổ mềm mại, màu sắc Pastel nhẹ nhàng, hiệu ứng slide-in mượt mà.

- [ ] **Step 3: Thay thế `alert()` trong `WeeklyAnalyticsModal.tsx`**
Thay thế `alert(...)` và dialog `window.confirm` trong quá trình import/export bằng Toast và modal xác nhận thân thiện.

- [ ] **Step 4: Chạy kiểm thử tự động & build**
Run: `npm test && npm run build`
Expected: 100% tests PASS, 0 lỗi.

---

### Task 6: Mở Rộng Kiểm Thử Tự Động Toàn Diện Cho Các Trường Hợp Biên (Edge Cases)

**Files:**
- Modify: `src/tests/runAllTests.ts`

**Interfaces:**
- Consumes: `dateUtils.ts`, `ganttLayout.ts`, `taskService.ts`
- Produces: Bộ test mở rộng từ 12 lên ít nhất 16 bài test kiểm tra các trường hợp biên.

- [ ] **Step 1: Thêm test case cho chuyển giao tuần cuối năm (Year Boundary)**
```typescript
test('getWeekInfoByOffset handles year boundary transition correctly', () => {
  // Test ngày 31/12/2026 hoặc tuần 52/53
  const endOfYear = new Date(2026, 11, 31);
  const info = getWeekInfoByOffset(endOfYear, 1);
  assert.ok(info.weekNumber >= 1);
  assert.strictEqual(typeof info.formattedRange, 'string');
});
```

- [ ] **Step 2: Thêm test case cho Gantt với các tác vụ trùng hoàn toàn khung giờ**
```typescript
test('layoutEventsForDay handles 3 identical time slots without crashing', () => {
  const tasks: GridTask[] = [
    { id: 't1', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 0, title: 'T1', categoryId: 'c1', startTime: '10:00', endTime: '11:00', isCompleted: false, orderIndex: 0, createdAt: '' },
    { id: 't2', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 1, title: 'T2', categoryId: 'c1', startTime: '10:00', endTime: '11:00', isCompleted: false, orderIndex: 1, createdAt: '' },
    { id: 't3', dayType: 'mon', weekNumber: 1, year: 2026, rowIndex: 2, title: 'T3', categoryId: 'c1', startTime: '10:00', endTime: '11:00', isCompleted: false, orderIndex: 2, createdAt: '' },
  ];
  const events = layoutEventsForDay(tasks);
  assert.strictEqual(events.length, 3);
  assert.ok(Math.abs(events[0].width - 33.33) < 1);
});
```

- [ ] **Step 3: Chạy toàn bộ test suite**
Run: `npm test`
Expected: Ít nhất 16/16 bài test VƯỢT QUA (100% PASS).

- [ ] **Step 4: Chạy kiểm tra đóng gói bản phân phối**
Run: `npm run dist:dir` hoặc `npm run build`
Expected: Hoàn thành đóng gói thành công.

---

## Verification Plan

### Automated Tests
1. **Chạy toàn bộ unit test suite:**
   ```bash
   npm test
   ```
   *Yêu cầu:* 100% test cases PASS (≥ 16/16 tests).

2. **Kiểm tra biên dịch Type checking & Vite bundling:**
   ```bash
   npm run build
   ```
   *Yêu cầu:* 0 lỗi Type checking, không còn warning bundle > 500 kB.

### Manual Verification
1. **Kiểm tra trực quan CSS 8 modules:**
   - Mở giao diện `npm run dev` hoặc electron, kiểm tra cả 4 tab: Kế hoạch tuần, Tiến độ Gantt, Thời khóa biểu, Kế hoạch năm. Đảm bảo màu sắc, khoảng cách, font chữ giống hệt 100% trước khi tách.
2. **Kiểm tra độ mượt khi nhập liệu (IME & Typing):**
   - Nhập tiếng Việt nhanh có dấu ("Học lập trình hệ thống") vào bảng 8 ô, kiểm tra không bị mất chữ hay giật lag.
3. **Kiểm tra tính năng Lặp lại hàng ngày (Daily Recurring):**
   - Bấm nút lặp lại, xác nhận task nhân bản đều 7 ngày.
4. **Kiểm tra chuyển theme Dark/Light:**
   - Nhấp biểu tượng Sun/Moon ở header, xác nhận giao diện chuyển đổi mượt mà không lỗi màu.
5. **Kiểm tra Sao lưu & Khôi phục (Backup & Restore):**
   - Xuất Full Backup JSON, sau đó nhập lại file JSON và xác nhận Toast thông báo thành công xuất hiện.
