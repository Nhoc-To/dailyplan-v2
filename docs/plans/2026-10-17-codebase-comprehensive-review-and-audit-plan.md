# Kế Hoạch Review & Tối Ưu Toàn Diện Codebase DailyPlan V2

> **Mục tiêu:** Thực hiện cuộc đại rà soát và đánh giá chất lượng toàn bộ codebase DailyPlan V2 (Electron 43 + React 19 + TypeScript + Vite), nhận diện triệt để các rủi ro kiến trúc, nghẽn hiệu năng, lỗ hổng đồng bộ dữ liệu và nợ kỹ thuật (technical debt), từ đó đề xuất và triển khai lộ trình tối ưu hóa bài bản.

---

## 1. Mục Tiêu & Bối Cảnh (Goal Description)

DailyPlan V2 hiện là ứng dụng lập kế hoạch số kết hợp 4 phân hệ chính:
1. **Kế hoạch tuần 8 ô (Weekly 8-Grid):** Ô Việc Gấp + 7 ngày trong tuần, tích hợp bảng tính nhập liệu trực tiếp (1 việc / 1 dòng), phân loại danh mục, tính năng lặp hàng ngày (Daily Recurring), kéo thả (Drag & Drop).
2. **Tiến độ Gantt (Weekly Gantt Timeline):** Trục thời gian 48 khung giờ (00:00 - 23:30) kết hợp hàng `NONE`, thuật toán phân cụm chia cột thông minh chống đè chữ (Google Calendar Overlap Clustering).
3. **Thời khóa biểu (Schedule Matrix):** Lưới 8 cột x 4 ca, quản lý phân loại tiết học (lý thuyết, thực hành, nghỉ, online), hỗ trợ Copy/Cut/Paste và tự động đồng bộ sang lịch tuần có cơ chế bảo vệ miễn nhiễm xóa (`isFromSchedule`).
4. **Kế hoạch năm (Yearly Plan):** Bảng các Lĩnh vực (Areas), Danh mục (Categories), quản lý tiến độ hoàn thành năm và phân tích biểu đồ thống kê.

### Bối Cảnh Kỹ Thuật Hiện Tại:
- **Tập tin nguồn:** Khoảng 30 files trong `src/` và `electron/`.
- **Trạng thái biên dịch:** `tsc && vite build` hoàn thành trong 9 giây, xuất hiện cảnh báo bundle JS > 693 kB minified.
- **Trạng thái kiểm thử:** 12/12 unit tests hiện tại đạt 100% PASS.
- **Tồn đọng kỹ thuật chính:**
  - File kiểu dáng `src/index.css` quá lớn (3,728 dòng, ~75 KB), gây khó khăn khi bảo trì và dễ xung đột specificity.
  - `src/App.tsx` đóng vai trò "God Component" chứa tới 11 state độc lập và hàng chục hàm xử lý chưa được tối ưu memoization (`useCallback`), gây re-render lan truyền toàn bộ 8 ô lưới khi người dùng gõ phím.
  - Tầng dữ liệu `electron/db.ts` đang sử dụng I/O đồng bộ (`fs.readFileSync`, `fs.writeFileSync`) trên tiến trình chính (Main Process).
  - Trùng lặp dữ liệu khởi tạo mặc định (`DEFAULT_AREAS`, `DEFAULT_CATEGORIES`, `DEFAULT_SCHEDULES`) giữa `electron/db.ts` và `src/services/taskService.ts`.
  - Cần nâng cấp trải nghiệm người dùng: Dialog xác nhận nguyên bản (`window.confirm`, `window.alert`) trong các modal cần chuyển đổi sang Toast/Modal hiện đại.

---

## 2. Kiến Trúc & Luồng Dữ Liệu Tổng Thể (System Architecture)

```mermaid
flowchart TD
    subgraph Electron_Main_Process [Electron Main Process]
        MainTS["electron/main.ts (App Lifecycle & IPC Dispatcher)"]
        DBTS["electron/db.ts (AppDatabase: JSON Store & Seed Defaults)"]
        JSONFile[("dailyplan_v2_grid_data.json (userData)")]
        MainTS --> DBTS
        DBTS <--> JSONFile
    end

    subgraph Preload_Bridge [Preload Isolation Layer]
        PreloadTS["electron/preload.ts (contextBridge: window.api)"]
    end

    subgraph React_Renderer_Process [React 19 Frontend Renderer]
        AppRoot["src/App.tsx (Main Layout & State Coordinator)"]
        TaskSvc["src/services/taskService.ts (Dual Storage Adapter)"]
        LocalStorage[("Browser localStorage Fallback")]
        
        Header["HeaderBar (Nav & Global Date/Week Info)"]
        ViewWeekly["Weekly 8-Grid (UrgentBox + 7 DayCells)"]
        ViewGantt["WeeklyGanttTimelineView (48 Slots + NONE)"]
        ViewSchedule["ScheduleDashboardView (Matrix & Modals)"]
        ViewYearly["YearlyPlanView (Area Cards & Metrics)"]
        ModalAnalytics["WeeklyAnalyticsModal (Recharts & Backup/Restore)"]
        
        AppRoot --> TaskSvc
        TaskSvc -- "In Electron" --> PreloadTS
        TaskSvc -- "In Browser" --> LocalStorage
        PreloadTS <--> MainTS
        
        AppRoot --> Header
        AppRoot --> ViewWeekly
        AppRoot --> ViewGantt
        AppRoot --> ViewSchedule
        AppRoot --> ViewYearly
        AppRoot --> ModalAnalytics
    end
```

---

## 3. Các Trụ Cột Đánh Giá & Kế Hoạch Rà Soát (6 Review Pillars)

### Trụ Cột 1: Kiến Trúc Codebase & Tách Mô Đun (Modularity & Architecture)
- [ ] **1.1. Chuẩn hóa Nguồn Chân Lý Dữ Liệu Khởi Tạo (Single Source of Truth):**
  - Trích xuất `DEFAULT_AREAS`, `DEFAULT_CATEGORIES`, `DEFAULT_SCHEDULES` ra một file chung `src/types/constants.ts` hoặc chia sẻ giữa Electron và Renderer để chấm dứt tình trạng duplicate dữ liệu giữa `electron/db.ts` và `src/services/taskService.ts`.
- [ ] **1.2. Kế hoạch Mô-đun hóa `src/index.css` (3,728 dòng):**
  - Đánh giá và phân tách CSS nguyên khối thành các file chuyên biệt theo tính năng trong thư mục `src/styles/`:
    - `variables.css`: Biến màu Pastel, CSS tokens, Dark/Light theme variables.
    - `base.css`: Reset, Typography, Layout toàn cục.
    - `header.css`: HeaderBar, Brand, Navigation tabs, Mini calendar popover.
    - `grid-sheet.css`: 8-Grid matrix, DayCell, UrgentBox, Table rows, Input cells.
    - `gantt.css`: Gantt timeline, Time axis, Event badges, Overlap clusters.
    - `schedule.css`: Schedule matrix, Liveview cards, Subject boxes.
    - `yearly.css`: Area cards, Categories progress, Workload metrics.
    - `modal.css`: Shared modal backdrop, Analytics charts, Backup/Restore dialogs.
  - File `src/index.css` trở thành file nạp trung tâm thông qua `@import`.

---

### Trụ Cột 2: Tối Ưu State & Hiệu Năng React 19 (State Management & Performance)
- [ ] **2.1. Tái Cấu Trúc "God Component" `src/App.tsx` bằng Custom Hooks:**
  - `useWeekNavigation`: Quản lý `weekOffset`, `selectedDateStr`, `weekInfo`, chuyển tuần, nhảy về ngày hiện tại.
  - `useTaskManager`: Quản lý nạp danh sách công việc, thêm/sửa/xóa task, bật/tắt lặp hàng ngày (`toggleDailyRecurring`), di chuyển vị trí (`moveGridTask`), xóa toàn tuần có chọn lọc.
  - `useScheduleManager`: Quản lý CRUD thời khóa biểu, kích hoạt/hủy kích hoạt và trigger đồng bộ sang tuần.
  - `useYearlyManager`: Quản lý Lĩnh vực (Areas) và Danh mục (Categories).
- [ ] **2.2. Khắc Phục Lỗi Cascade Re-render & Thiếu `useCallback`:**
  - Trong `src/App.tsx`, hiện tại các handler (`handleSaveTask`, `handleDeleteTask`, `handleMoveTask`, `handleToggleRecurring`) được tạo mới mỗi khi render lại. Cần bọc toàn bộ bằng `useCallback` kết hợp state updater callback `setAllTasks(prev => ...)`.
  - Giúp `GridSheetRow` (đã được `memo`) thật sự tránh được việc re-render hàng loạt khi gõ text.
- [ ] **2.3. Giải Quyết Cảnh Báo Bundle Size (>693 kB) qua Code Splitting (`React.lazy`):**
  - Thư viện `recharts` trong `WeeklyAnalyticsModal` chiếm dung lượng bundle rất lớn.
  - Triển khai `React.lazy` và `Suspense` cho:
    - `WeeklyAnalyticsModal` (chỉ tải khi người dùng nhấn mở modal thống kê).
    - `WeeklyGanttTimelineView`, `ScheduleDashboardView`, `YearlyPlanView` (tải theo tab tương ứng).
  - Giảm kích thước bundle tải lần đầu xuống dưới 250 kB, tăng tốc khởi động ứng dụng Desktop.

---

### Trụ Cột 3: Tầng Dữ Liệu, Đồng Bộ & An Toàn Electron (Persistence & Security)
- [ ] **3.1. Đánh Giá & Tối Ưu I/O Tệp JSON trong `electron/db.ts`:**
  - `fs.writeFileSync` đồng bộ có thể làm giật lag giao diện người dùng nếu tần suất lưu cao.
  - Đánh giá việc áp dụng cơ chế ghi bất đồng bộ có hàng đợi (Async Debounced Write Queue) hoặc ghi nguyên tử (Atomic Write thông qua file tạm `.tmp` rồi rename) để tránh file JSON bị hỏng nếu ứng dụng tắt đột ngột lúc đang ghi.
- [ ] **3.2. Kiểm Tra Ràng Buộc Schema Khi Import File Sao Lưu (Backup Validation):**
  - Bổ sung hàm kiểm tra cấu trúc nghiêm ngặt (`validateBackupSchema`) trong `TaskService.importFullBackup` và `electron/db.ts` trước khi ghi đè dữ liệu, đảm bảo các mảng `areas`, `categories`, `tasks`, `schedules` đều hợp lệ, không chứa mã độc hoặc trường dữ liệu rác.
- [ ] **3.3. Rà Soát Bảo Mật Shell Electron:**
  - Kiểm tra các liên kết mở ngoài: Đảm bảo không cho phép renderer navigate trực tiếp ra internet; sử dụng `shell.openExternal` với whitelist giao thức an toàn (`http:`, `https:`).
  - Khử trùng (Sanitize) các tham số truyền qua kênh `ipcMain.handle`.

---

### Trụ Cột 4: Logic Nghiệp Vụ, Khung Giờ & Xử Lý Biên (Business Logic & Edge Cases)
- [ ] **4.1. Rà Soát Logic Lịch ISO & Biên Niên Độ (`src/utils/dateUtils.ts`):**
  - Kiểm tra trường hợp chuyển giao giữa Tuần 52 / Tuần 53 và Tuần 1 của năm tiếp theo.
  - Đảm bảo tính toán `weekOffset` không bị sai lệch khi chuyển múi giờ hoặc vào các ngày nhuận.
- [ ] **4.2. Rà Soát Thuật Toán Gantt Clustering (`src/utils/ganttLayout.ts`):**
  - Kiểm tra trường hợp các công việc có cùng giờ bắt đầu và kết thúc.
  - Xử lý các công việc có thời lượng cực ngắn (ví dụ: 5 phút hoặc 0 phút) để đảm bảo chiều cao tối thiểu hiển thị rõ ràng trên timeline.
- [ ] **4.3. Rà Soát Xung Đột `rowIndex` & Đồng Bộ TKB (`syncSchedulesToWeek`):**
  - Đảm bảo khi đồng bộ môn học TKB vào lưới ngày, môn học không đè lên các việc người dùng đã nhập thủ công tại cùng một `rowIndex`.
  - Xác nhận cơ chế bảo vệ miễn nhiễm xóa (`isFromSchedule: true`) hoạt động tuyệt đối an toàn trên cả 2 môi trường Electron và Web LocalStorage.

---

### Trụ Cột 5: Trải Nghiệm Người Dùng (UI/UX), Phím Tắt & Khả Năng Tiếp Cận (Accessibility)
- [ ] **5.1. Thay Thế Native Browser Dialogs (`alert()`, `confirm()`):**
  - Hiện tại trong `WeeklyAnalyticsModal` và một số vị trí vẫn đang dùng `window.alert()` và `window.confirm()`.
  - Thiết kế một thành phần Toast thông báo nhẹ nhàng (Feedback Toast / Confirm Dialog) đồng bộ với phong cách thiết kế hiện đại của DailyPlan.
- [ ] **5.2. Đồng Bộ Tương Phản Màu Sắc (Color Contrast & Theme Parity):**
  - Kiểm tra độ tương phản giữa chữ và nền trên cả 2 theme Dark và Light:
    - Theme Dark: Nền `#080c14`, viền mờ `rgba(255,255,255,0.09)`, chữ `#f8fafc`.
    - Theme Light: Nền giấy ấm `#fbf9f5`, thẻ trắng `#ffffff`, viền `#ede8de`, chữ `#2d3748`.
  - Đảm bảo các huy hiệu môn học Pastel có độ tương phản đạt chuẩn WCAG AA trên cả 2 nền.
- [ ] **5.3. Hoàn Thiện Phím Tắt & Điều Hướng Bàn Phím:**
  - Phím mũi tên (ArrowUp / ArrowDown) và Enter chuyển ô mượt mà trong bảng tính.
  - Phím Esc để đóng nhanh các modal (Analytics, Schedule Detail, Subject Edit, Month Picker).
  - Phím tắt Ctrl+C, Ctrl+X, Ctrl+V trong ma trận Thời khóa biểu hoạt động ổn định và có thông báo trực quan khi sao chép thành công.

---

### Trụ Cột 6: Mở Rộng Bộ Kiểm Thử Tự Động (Automated Testing Expansion)
- [ ] **6.1. Bổ Sung Test Cases Cho Các Tình Huống Biên (Edge Cases):**
  - Test chuyển năm (Năm nhuận, Tuần 52 -> Tuần 1).
  - Test thuật toán phân cụm Gantt với 3-5 sự kiện lồng nhau phức tạp.
  - Test schema validator cho tính năng khôi phục sao lưu (Import Backup).
- [ ] **6.2. Kiểm Tra Tự Động Cho Tính Năng Tránh Va Chạm `rowIndex`:**
  - Viết test đảm bảo `freeSlot` gán chính xác khi chèn thêm việc hoặc môn học mới.
- [ ] **6.3. Giữ Vững Tỷ Lệ Đạt 100% Cho Bộ Test:**
  - Mọi thay đổi mã nguồn sau review đều phải vượt qua 100% bài test hiện có và bài test bổ sung.

---

## 4. Bảng Kế Hoạch Triển Khai Chi Tiết (Actionable Implementation Phases)

| Giai đoạn | Nội dung trọng tâm | Kết quả bàn giao mong đợi | Mức độ ưu tiên |
| :--- | :--- | :--- | :--- |
| **P1** | **Rà soát & Tối ưu Tầng Dữ liệu & Hooks** | Tách shared constants, refactor hooks (`useTaskManager`, `useWeekNavigation`), bọc `useCallback` | 🔴 Cao |
| **P2** | **Tách Mô-đun CSS & Tinh chỉnh Theme** | Chia nhỏ `index.css` (3.7k dòng) thành 8 file modular CSS trong `src/styles/` | 🟡 Trung bình |
| **P3** | **Tối ưu Bundle Size & Lazy Loading** | Tích hợp `React.lazy` cho Modals/Tabs, giải quyết cảnh báo chunk > 500 kB của Vite | 🟡 Trung bình |
| **P4** | **Bổ sung In-App Toast & Hoàn thiện UX** | Loại bỏ hoàn toàn `alert()`/`confirm()`, hoàn thiện phím tắt và a11y | 🟢 Tiêu chuẩn |
| **P5** | **Mở rộng Test Suite & Bàn giao** | Viết thêm test cases cho edge cases, chạy `npm test` và `npm run build` xác minh 100% | 🔴 Cao |

---

## 5. Hướng Dẫn Đánh Giá Cho Người Dùng (User Review Required)

> [!IMPORTANT]
> **Về việc tách nhỏ file CSS:** Việc chia tách `src/index.css` thành 8 file nhỏ hơn sẽ giúp mã nguồn sạch và dễ bảo trì, nhưng cần kiểm tra kỹ trực quan để đảm bảo không bị sai lệch bất kỳ thuộc tính hiển thị nào so với bản gốc.

> [!TIP]
> **Về việc Lazy-load `recharts`:** Việc tách `WeeklyAnalyticsModal` và các tab phụ sang `React.lazy()` sẽ giúp ứng dụng mở lên gần như tức thì trên máy tính Windows, tiết kiệm RAM và giảm kích thước tệp tải ban đầu.

---

## 6. Kế Hoạch Kiểm Thử & Xác Minh (Verification Plan)

### Kiểm Thử Tự Động (Automated Tests)
1. Chạy toàn bộ test suite:
   ```bash
   npm test
   ```
   *Yêu cầu:* 100% tests PASS (bao gồm các test mới được mở rộng).

2. Kiểm tra biên dịch TypeScript và đóng gói Vite:
   ```bash
   npm run build
   ```
   *Yêu cầu:* 0 lỗi Type checking, bundle phân mảnh tối ưu không còn cảnh báo chunk lớn.

### Kiểm Tra Thủ Công (Manual Verification)
1. **Kiểm tra 8 ô lưới tuần:** Gõ nhanh các đầu việc, bấm checkbox, gán giờ bắt đầu/kết thúc, kiểm tra thanh tiến độ phần trăm ở chân ô.
2. **Kiểm tra lặp hàng ngày (Repeat):** Bật nút lặp lại, kiểm tra công việc xuất hiện đủ 7 ngày; sửa trạng thái xong của từng ngày độc lập; hủy lặp lại.
3. **Kiểm tra biểu đồ Gantt:** Mở tab Tiến độ, kiểm tra các việc có giờ hiển thị đúng dải thời gian, việc không giờ nằm tại hàng `NONE`.
4. **Kiểm tra Thời khóa biểu:** Mở tab TKB, kiểm tra phím tắt Copy (Ctrl+C), Dán môn (Ctrl+V) giữa các ca học, kiểm tra đồng bộ sang tuần.
5. **Kiểm tra Sao lưu & Khôi phục:** Xuất file JSON Full Backup và nhập lại dữ liệu để xác nhận tính toàn vẹn.
6. **Kiểm tra Chuyển đổi Giao diện (Theme):** Bật/tắt Dark/Light theme, kiểm tra tương phản màu sắc và độ sắc nét.
