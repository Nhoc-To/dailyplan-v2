# DAILYPLAN V2 - KẾ HOẠCH TRIỂN KHAI NÂNG CẤP HỆ THỐNG V3

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hoàn thiện 4 Module cải tiến trải nghiệm người dùng DailyPlan V2 theo chỉ đạo từ Moderator: Tinh giản Toolbar & In PDF Vector (Module 1), Tái cấu trúc ô Việc Gấp với Donut Chart (Module 2), Gantt Multi-Drag giữ nguyên Delta ngày (Module 3), và Tối ưu Thời khóa biểu TKB tự động tính giờ & tinh gọn bố cục (Module 4).

**Architecture:** Giữ vững nguyên tắc Ponytail (Minimal Clean Diff, YAGNI, không sinh code thừa). Xử lý trực tiếp tại nguồn, kế thừa các helper hiện có, đảm bảo đồng bộ đa nền tảng Windows/Linux, bảo toàn tính miễn nhiễm của task TKB (`isFromSchedule`), và đạt 100% test pass (40+ test cases) cùng 0 lỗi build Vite/Electron.

**Tech Stack:** React 18, TypeScript 5, Vite, Electron, CSS Modules / Pure CSS, Vitest / TSX Test Runner.

## Global Constraints
- **100% Local Git Only:** Tuyệt đối KHÔNG chạy `git push` lên bất kỳ remote repository nào.
- **Verification First:** Chạy `npm test && npm run build` trước mỗi lần commit.
- **Cross-Platform:** Tuyệt đối không đưa `node_modules/`, `dist/`, `dist-electron/` vào git staging.

---

## Danh Sách Tasks Chi Tiết

### Task 1: Module 1.1 - Lược bỏ toggle Auto-Save trên HeaderBar
**Files:**
- Modify: `src/components/HeaderBar.tsx`
- Modify: `src/styles/header.css`

**Interfaces:**
- Consumes: `onManualSave` (Save button / `Ctrl+S`), `onSaveAs` (Save As dialog).
- Produces: Header toolbar gọn gàng, tự động lưu ngầm định 100%, không còn toggle chuyển đổi thủ công thừa.

- [x] **Step 1:** Gỡ bỏ JSX render của `quick-autosave-pill` khỏi `src/components/HeaderBar.tsx`.
- [x] **Step 2:** Dọn dẹp các selector `.quick-autosave-pill` không còn dùng trong `src/styles/header.css`.
- [x] **Step 3:** Chạy `npm test && npm run build` kiểm tra không lỗi.
- [x] **Step 4:** Git commit local: `feat(header): remove redundant autosave toggle and guarantee theme button responsiveness` (Commit `3700845`).

---

### Task 2: Module 1.2 - Sửa Responsive Header (Bảo toàn nút Theme Sáng/Tối)
**Files:**
- Modify: `src/styles/header.css`
- Modify: `src/components/HeaderBar.tsx`

**Interfaces:**
- Consumes: `theme: 'dark' | 'light'`, `onToggleTheme: () => void`.
- Produces: Nút `.btn-header-theme` luôn hiển thị trên mọi kích thước màn hình và breakpoint (kể cả laptop/màn hình nhỏ <= 1240px, <= 1080px).

- [x] **Step 1:** Kiểm tra media queries trong `src/styles/header.css` và tách riêng `.btn-header-theme` để không bị ẩn theo các nút công cụ phụ.
- [x] **Step 2:** Đảm bảo container `.header-right-meta` cho phép nút Theme hiển thị cạnh nút Settings ở mọi độ phân giải.
- [x] **Step 3:** Chạy `npm test && npm run build` xác nhận.
- [x] **Step 4:** Git commit local: `feat(header): remove redundant autosave toggle and guarantee theme button responsiveness` (Commit `3700845`).

---

### Task 3: Module 1.3 - Bộ chọn & nạp Font chữ tùy biến (Local Font Discovery & FontFile Loader)
**Files:**
- Modify: `src/types/domain.ts`
- Modify: `src/hooks/useAppearanceSettings.ts`
- Modify: `src/components/excel/AppearanceDrawer.tsx`

**Interfaces:**
- Consumes: `AppearanceSettings.fontFamily`, `AppearanceSettings.customFonts`.
- Produces: 
  1. Nút "Quét font hệ thống": Sử dụng `window.queryLocalFonts()` để tự động phát hiện các font đã cài trên Windows/Ubuntu, hiển thị danh sách để chọn ngay.
  2. Nút "Thêm tệp font (.ttf/.otf/.woff2)": Nạp trực tiếp tệp font vào bộ nhớ qua Web `FontFace` API và gán CSS `--app-font-family`.
  3. Ô nhập tên font tùy biến bằng tay.

- [x] **Step 1:** Cập nhật `AppearanceSettings` trong `src/types/domain.ts` để lưu `customFontName` và danh sách font nạp.
- [x] **Step 2:** Thêm chức năng Quét font máy (`queryLocalFonts`) và Nạp file font trong `AppearanceDrawer.tsx`.
- [x] **Step 3:** Chạy `npm test && npm run build` xác nhận tính tương thích.
- [x] **Step 4:** Git commit local: `feat(appearance): implement local font discovery and font file upload loader`.

---

### Task 4: Module 1.4 - Nâng cấp In PDF chuẩn văn bản (Excel/Word Vector Print Engine)
**Files:**
- Modify: `src/components/excel/PrintDocumentView.tsx`
- Modify: `src/styles/appearance-drawer.css`
- Modify: `src/components/excel/MultiScreenPdfModal.tsx`

**Interfaces:**
- Consumes: `MultiScreenPdfOptions`, `weekInfo`, `weekTasks`, `schedules`.
- Produces: Bản in PDF vector sắc nét A4 phân trang hoàn chỉnh, hỗ trợ căn lề, footer số trang, không vỡ nét khi in.

- [x] **Step 1:** Tinh chỉnh CSS `@media print` trong `src/styles/print.css` cho đường kẻ bảng (gridlines) 1px sắc nét, font chữ vector.
- [x] **Step 2:** Bổ sung footer đánh số trang `Trang X/Y` và ngắt trang thông minh (`page-break-after: always`).
- [x] **Step 3:** Chạy `npm test && npm run build` kiểm tra.
- [x] **Step 4:** Git commit local: `feat(pdf): enhance vector print engine with crisp gridlines and multi-screen pagination`.

---

### Task 5: Module 2 - Tái cấu trúc ô Việc Gấp (Donut Chart trung tâm & Quick Actions)
**Files:**
- Modify: `src/components/SpecialUrgentHeader.tsx`
- Modify: `src/styles/grid.css` (hoặc styles liên quan)

**Interfaces:**
- Consumes: `weekStats: DayStats`, `onResetWeekCheckboxes: () => void`, `onClearWeekTasks: () => void`.
- Produces: Bố cục ô Việc Gấp mới:
  - Trên: Nhãn Tuần & Ngày (`Tuần W... - Ngày DD/MM`).
  - Giữa: Biểu đồ Donut SVG hiển thị % và số việc `X/Y`.
  - Dưới: 2 nút `Bỏ check` và `Clear all` (đã bỏ nút "Loại" và thanh tiến độ ngang thừa).

- [x] **Step 1:** Gỡ bỏ nút "Loại" (`btn-sort-urgent`) và thanh tiến độ ngang `week-progress-box` trong `SpecialUrgentHeader.tsx`.
- [x] **Step 2:** Xây dựng Donut Chart SVG ở giữa với hiển thị % hoàn thành và số việc hoàn thành/tổng.
- [x] **Step 3:** Đặt 2 nút `Bỏ check` và `Clear all` ở hàng dưới cùng của header ô.
- [x] **Step 4:** Chạy `npm test && npm run build`.
- [x] **Step 5:** Git commit local: `feat(urgent-box): center donut chart, remove redundant progress bar and streamline quick actions` (Commit `2dc02d4`).

---

### Task 6: Module 3 - Gantt Multi-Drag giữ nguyên khoảng cách ngày tương đối (Delta Days)
**Files:**
- Modify: `src/components/WeeklyGanttTimelineView.tsx`
- Test: `src/tests/runAllTests.ts`

**Interfaces:**
- Consumes: `dragData.cluster: GridTask[]`, `dragData.anchorTask: GridTask`, `targetDay: DayColumn`.
- Produces: Khi thả chuột, tính $\Delta\text{days} = Day_{target} - Day_{pivot}$ và dời đồng thời tất cả các task trong nhóm theo đúng $\Delta\text{days}$, không gom chung vào 1 ngày.

- [x] **Step 1:** Viết test case mô phỏng di dời cluster task trên Gantt và kiểm tra tính toàn vẹn của delta ngày.
- [x] **Step 2:** Cập nhật logic thả chuột trong `WeeklyGanttTimelineView.tsx` tính toán `deltaDays` và ánh xạ sang `dayColumns` tương ứng cho từng task.
- [x] **Step 3:** Tinh chỉnh giao diện thẻ môn TKB trên Gantt (bố cục rõ ràng: loại lớp, tên môn, giờ học, phòng học).
- [x] **Step 4:** Chạy `npm test && npm run build` (đảm bảo 41/41 tests pass).
- [x] **Step 5:** Git commit local: `feat(gantt): preserve relative day offset on multi-task drag and refine schedule task cards`.

---

### Task 7: Module 4.1 - Schedule TKB: Tự động tính Giờ kết thúc & Gọn 3 loại lớp
**Files:**
- Modify: `src/components/schedule/SubjectInlineEditor.tsx`
- Modify: `src/components/schedule/SubjectEditModal.tsx`
- Create/Modify: `src/utils/scheduleUtils.ts`

**Interfaces:**
- Input: Giờ bắt đầu (VD `07:00`), Số tiết (VD `1 - 3` => 3 tiết), Thời lượng tiết (mặc định 45 phút).
- Output: Giờ kết thúc tự động (VD `09:30`).
- ClassTypes: Chỉ giữ 3 loại `theory` (Lý thuyết), `practice` (Thực hành), `online` (Trực tuyến). Gỡ bỏ `suspended`.

- [x] **Step 1:** Thêm hàm tiện ích `calculateSubjectEndTime(startTime, periods, lessonDurationMins)` trong `src/utils/scheduleUtils.ts`.
- [x] **Step 2:** Tích hợp vào `SubjectInlineEditor.tsx` tự động suy luận giờ kết thúc khi người dùng gõ tiết học hoặc giờ bắt đầu.
- [x] **Step 3:** Gỡ bỏ phân loại `suspended` (Nghỉ/Dừng) khỏi form tạo/sửa môn học, xếp gọn 3 loại trên 1 hàng ngang.
- [x] **Step 4:** Chạy `npm test && npm run build`.
- [x] **Step 5:** Git commit local: `feat(schedule): auto-calculate end time from periods and streamline class types to 3 rows`.

---

### Task 8: Module 4.2 - Schedule TKB: Tối ưu thanh điều hướng Header/Footer & Đồng bộ Học kỳ
**Files:**
- Modify: `src/components/schedule/ScheduleDetailModal.tsx`
- Modify: `src/components/schedule/ScheduleMatrixTable.tsx`
- Modify: `src/components/schedule/SubjectBox.tsx`

**Interfaces:**
- Header: Nút "Lưu TKB" đặt cạnh nút "Thu nhỏ". Bỏ 2 nút Undo/Redo thừa ở Header.
- Footer: Bỏ nút "Thu nhỏ" thừa ở Footer, giữ 2 nút "Hoàn tác" và "Làm lại".
- Card môn học: Đảm bảo hàng nút [Copy] [Sửa] [Cut] [Xóa] nằm ở đỉnh thẻ môn, không bị che khuất.
- Học kỳ: Đồng bộ trường Học kỳ vào Category/Area của kế hoạch năm.

- [x] **Step 1:** Cập nhật `ScheduleDetailModal.tsx`: Chuyển nút Lưu TKB lên header cạnh nút Thu nhỏ, dọn các nút trùng lặp.
- [x] **Step 2:** Xác nhận hàng nút thao tác trong `SubjectBox.tsx` hiển thị sắc nét ở đỉnh thẻ môn.
- [x] **Step 3:** Chạy `npm test && npm run build`.
- [x] **Step 4:** Git commit local: `feat(schedule): optimize modal controls layout and finalize subject action toolbar`.
