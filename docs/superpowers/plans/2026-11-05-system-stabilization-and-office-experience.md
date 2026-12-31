# Kế Hoạch Ổn Định Hệ Thống & Nâng Cấp Trải Nghiệm Chuẩn Office (DailyPlan V2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Khắc phục triệt để các lỗ hổng phát hiện từ Systematic Debugging (schema TKB ở backend, lỗi in ấn PDF khổ Dọc/Ngang), hoàn thiện hệ thống phím tắt điều hướng bảng tính 8 ô & Gantt, tích hợp công tắc Auto-Save và khử 100% AI slop theo chuẩn Desktop Office.

**Architecture:** Kiến trúc Electron Desktop với SQLite/JSON backend và LocalStorage offline-first fallback. Luồng dữ liệu hai chiều giữa 8 Ô Ma Trận, Gantt Timeline và Formula Bar qua state tập trung tại `App.tsx`. Giao diện tối giản, phi quảng cáo, mô phỏng trải nghiệm Microsoft Office / Excel Desktop.

**Tech Stack:** React 19, TypeScript 5.7, Vite 6, Electron 43, Recharts, Lucide React, Node.js Test Runner / TSX.

## Global Constraints

- **Local Git Only:** Tuyệt đối không chạy `git push`, chỉ commit trên local repository.
- **Cross-Platform:** Duy trì tương thích song song Windows & Ubuntu qua `scripts/ensure-platform.cjs`.
- **TDD & Verification:** Mọi bugfix và feature đều có test case kiểm chứng trước khi commit. 100% test pass (`npm test`) và build 0 lỗi (`npm run build`).
- **Clean Copywriting (Zero AI Slop):** Ngắn gọn, tinh tế, không dùng từ ngữ quảng cáo, không AI hoa mỹ.
- **Impeccable Visuals:** Viền highlight rõ ràng (cyan focus ring), tỷ lệ typographic chuẩn `pt`/`mm` khi in ấn.

---

### Task 1: Khắc Phục Lỗ Hổng Schema `cat-schedule` Ở Backend Electron (Systematic Debugging & TDD)

**Files:**
- Modify: `electron/db.ts:97-108`
- Test: `src/tests/runAllTests.ts`

**Interfaces:**
- Consumes: `Category` interface từ `types/domain.ts`
- Produces: `DEFAULT_CATEGORIES` chứa đầy đủ 8 danh mục mặc định bao gồm `cat-schedule`.

- [x] **Step 1: Viết test kiểm tra tính toàn vẹn của danh mục TKB giữa frontend và backend**
- [x] **Step 2: Chạy `npm test` để xác nhận test phát hiện thiếu sót (RED)**
- [x] **Step 3: Bổ sung record `cat-schedule` vào `DEFAULT_CATEGORIES` trong `electron/db.ts`**
```ts
{ id: 'cat-schedule', areaId: 'area-academic', name: 'Thời khoá biểu', color: '#06b6d4', icon: 'BookOpen', selfAssessment: 'Cố định', isChecked: true },
```
- [x] **Step 4: Chạy lại `npm test` xác nhận pass 100% (GREEN)**
- [x] **Step 5: Git commit local: `fix(db): add missing cat-schedule to electron default categories`** (Commit `69239f6`)

---

### Task 2: Sửa Lỗi Hardcoded Landscape Khi In Ấn & Xuất PDF (Dynamic Page Orientation)

**Files:**
- Modify: `src/components/excel/MultiScreenPdfModal.tsx`
- Modify: `src/styles/print.css:363-375`
- Test: `src/tests/runAllTests.ts`

**Interfaces:**
- Consumes: `MultiScreenPdfOptions.orientation` ('portrait' | 'landscape')
- Produces: Dynamic `@page { size: A4 portrait; }` hoặc `A4 landscape` khi gọi `window.print()`.

- [x] **Step 1: Tạo thẻ `<style id="dailyplan-dynamic-print-style">` tiêm động luật `@page` theo `options.orientation`**
- [x] **Step 2: Thêm layout responsive 2x4 cho `body.print-orientation-portrait` trong `src/styles/print.css`**
- [x] **Step 3: Kiểm tra chế độ Dọc (Portrait) và Ngang (Landscape) không bị tràn trang A4**
- [x] **Step 4: Chạy `npm test` và `npm run build` xác nhận pass 100%**
- [x] **Step 5: Git commit local: `fix(print): support dynamic A4 portrait and landscape orientation`** (Commit `69239f6`)

---

### Task 3: Hệ Thống Thao Tác Bàn Phím Toàn Diện 8 Ô Ma Trận & Gantt (Đồng Bộ Cùng Dev)

**Files:**
- Modify: `src/components/GridSheetTable.tsx`
- Modify: `src/components/WeeklyGanttTimelineView.tsx`
- Modify: `src/styles/grid-matrix.css`
- Modify: `src/styles/gantt.css`
- Test: `src/tests/runAllTests.ts`

**Interfaces:**
- Consumes: Phím mũi tên (ArrowUp, ArrowDown, ArrowLeft, ArrowRight), Enter, Shift+Enter, Space, Delete, Tab.
- Produces: Di chuyển con trỏ giữa Checkbox <-> Title <-> StartTime <-> EndTime; Space toggle hoàn thành; Enter nhảy dòng tiếp theo; Gantt active keyboard focus.

- [x] **Step 1: Viết test case mô phỏng điều hướng phím mũi tên nội bộ trong ô và nhảy cột**
- [x] **Step 2: Dev hoàn thiện các phím điều hướng trong `GridSheetTable.tsx` và `WeeklyGanttTimelineView.tsx`**
- [x] **Step 3: Bổ sung chỉ báo viền cyan focus ring cho ô đang chọn trên Gantt timeline**
- [x] **Step 4: Chạy `npm test` và `npm run build` xác minh không lỗi syntax hay crash**
- [x] **Step 5: Git commit local: `feat(navigation): add complete keyboard navigation for 8 matrix boxes and weekly gantt timeline`** (Commit `72a7d5f`)

---

### Task 4: Nâng Cấp Auto-Save (Chọn Vị Trí Lưu File) & Cụm Nút Quick-Access Chuẩn Office (Hoàn Thiện Ctrl+Y & Dropdown Lịch Sử Các Bước Đã Làm)
*(Nâng cấp theo chỉ đạo trực tiếp từ Moderator - Message Seq 214)*

**Files:**
- Modify: `src/components/HeaderBar.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles/header.css`
- Test: `src/tests/runAllTests.ts`

**Interfaces:**
- Consumes: `isAutoSave: boolean`, `onToggleAutoSave`, `onManualSave`, `onUndo`, `onRedo`, `actionHistory`, `redoHistory`.
- Produces:
  1. Khắc phục triệt để lỗi phím tắt `Ctrl + Y` và nút Redo bằng cơ chế `redoHistory` hai chiều trong `App.tsx`.
  2. Nút mũi tên sổ xuống `<ChevronDown size={10} />` bên cạnh nút Undo/Redo: Mở dropdown hiển thị danh sách các bước đã làm để xem và hoàn tác/làm lại tới bước chỉ định.
  3. Bổ sung tính năng chọn vị trí/thư mục lưu file kế hoạch (File Storage Location) cho Auto-Save; học hỏi cách xuất file Excel (`.xlsx`) và PDF A4 chuẩn.

- [ ] **Step 1: Viết test case cho logic stack hai chiều `actionHistory` & `redoHistory` (Undo `Ctrl+Z` & Redo `Ctrl+Y`)**
- [ ] **Step 2: Triển khai `redoHistory` trong `App.tsx`, truyền đầy đủ `onRedo` và `canRedo` vào `HeaderBar.tsx`**
- [ ] **Step 3: Thêm nút mũi tên sổ xuống `<ChevronDown size={10} />` cạnh nút Undo / Redo trên HeaderBar và popover hiển thị các bước đã làm**
- [ ] **Step 4: Bổ sung tùy chọn "Chọn vị trí lưu file" (File Location Picker) cho Auto-Save, học hỏi cách xuất file Excel `.xlsx` và PDF A4 chuẩn**
- [ ] **Step 5: Kiểm thử tự động `npm test` và `npm run build` xác nhận pass 100%**
- [ ] **Step 6: Git commit local: `feat(history): fix ctrl+y redo stack, add action history dropdown, and custom save location`**

---

### Task 5: Rà Soát Khử 100% AI Slop & Chuẩn Hóa Văn Bản Giao Diện

**Files:**
- Modify: `src/components/WeeklyAnalyticsModal.tsx`
- Modify: `src/utils/productivityAdvisor.ts`
- Modify: `src/components/excel/ApplicationMenuBar.tsx`

- [x] **Step 1: Tìm kiếm toàn bộ các từ khoá "Trợ Lý AI", "AI Insights", "Trí Tuệ Nhân Tạo"**
- [x] **Step 2: Thay thế bằng ngôn ngữ nghiệp vụ khách quan: "Cố Vấn Hiệu Suất", "Phân Tích So Sánh", "Chỉ Số Hoạt Động"**
- [x] **Step 3: Rà soát copywriting trên Header, Menu và Dialog đảm bảo câu từ súc tích, thanh lịch**
- [x] **Step 4: Chạy `npm test` xác nhận các assert text trong bộ test vẫn pass**
- [x] **Step 5: Git commit local: `refactor(copywriting): eliminate AI slop across analytics and menus`** (Commit `69239f6`)

---

### Task 6: Tinh Gọn Layout Môn Học Ngắn Trên Gantt & Donut Chart Việc Gấp

**Files:**
- Modify: `src/components/WeeklyGanttTimelineView.tsx`
- Modify: `src/components/SpecialUrgentHeader.tsx`
- Modify: `src/styles/gantt.css`
- Modify: `src/styles/grid-matrix.css`

- [x] **Step 1: Bổ sung lớp CSS `.gantt-event-box.is-compact` cho task có thời lượng < 45 phút**
- [x] **Step 2: Tích hợp mini Donut Chart SVG (~44px) hiển thị tiến độ việc gấp trong `SpecialUrgentHeader.tsx`**
- [x] **Step 3: Chạy `npm test` và `npm run build` xác nhận pass 100%**
- [x] **Step 4: Git commit local: `feat(urgent): add mini svg donut progress chart in special urgent header`** (Commit `7455312`)

---

### Task 7: Hoàn Thiện Redo Stack (`Ctrl+Y`) & Dropdown Mũi Tên Xổ Xuống Lịch Sử Thao Tác (Yêu Cầu Mới Từ Moderator)

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/HeaderBar.tsx`
- Modify: `src/styles/header.css`
- Test: `src/tests/runAllTests.ts`

**Interfaces:**
- Consumes: `actionHistory`, `redoHistory`, `onUndo`, `onRedo`, `onUndoSteps(n)`, `onRedoSteps(n)`.
- Produces:
  1. Hoạt động thực sự của phím tắt `Ctrl + Y` và nút Redo thông qua ngăn xếp `redoHistory`.
  2. Mũi tên xổ xuống `ChevronDown` (10px) bên cạnh nút Undo và Redo. Khi bấm vào, hiển thị popover menu danh sách các bước thao tác gần nhất (ví dụ: *"Nhập việc: Họp team"*, *"Hoàn thành: Bài tập lớn"*).
  3. Cho phép rê chuột chọn hoàn tác/làm lại đồng loạt N bước (Multi-step Undo/Redo) chuẩn Microsoft Word / Excel.

- [ ] **Step 1: Thiết kế state `redoHistory: ActionHistoryEntry[]` và luồng push/pop hai chiều giữa undoHistory và redoHistory**
- [ ] **Step 2: Viết test TDD kiểm chứng hành vi Redo (`Ctrl+Y`) và dọn dẹp Redo khi có hành động mới**
- [ ] **Step 3: Tạo component Dropdown Popover hiển thị danh sách thao tác khi nhấp vào mũi tên cạnh nút Undo / Redo**
- [ ] **Step 4: Đăng ký phím tắt `Ctrl+Y` kích hoạt `handleRedo` chính xác**
- [ ] **Step 5: Git commit local: `feat(history): implement full redo stack and office dropdown history popover`**

---

### Task 8: Tùy Chọn Vị Trí Lưu & Cơ Chế Xuất/Lưu File Chuẩn Excel (Yêu Cầu Mới Từ Moderator)

**Files:**
- Modify: `electron/main.ts`
- Modify: `electron/preload.ts`
- Modify: `src/types/global.d.ts`
- Modify: `src/App.tsx`
- Modify: `src/components/HeaderBar.tsx`
- Modify: `src/services/taskService.ts`

**Interfaces:**
- Consumes: Electron `dialog.showSaveDialog` và `dialog.showOpenDialog`
- Produces: Cho phép người dùng chọn đường dẫn thư mục lưu tự động ngoài máy tính (Desktop/Documents) và tính năng "Lưu dưới dạng..." (Save As file JSON / CSV / Excel).

- [ ] **Step 1: Khai báo IPC handlers `dialog:saveFileAs` và `dialog:selectCustomStorageDir` trong `electron/main.ts`**
- [ ] **Step 2: Phơi bày qua `preload.ts` và khai báo type trong `src/types/global.d.ts`**
- [ ] **Step 3: Thêm tùy chọn "Đổi vị trí lưu dữ liệu..." và "Lưu file ra máy tính (Save As)..." vào dropdown menu của Logo / Quick Access**
- [ ] **Step 4: Hỗ trợ fallback tải file trực tiếp trên trình duyệt Web khi không chạy trong Electron**
- [ ] **Step 5: Git commit local: `feat(storage): support custom save directory and native save-as dialog`**

---

### Task 9: Bảng Màu Chuẩn Word/Office & Bộ Nạp Font Ngoài App

**Files:**
- Modify: `src/components/excel/ExcelFormattingStrip.tsx`
- Modify: `src/styles/excel-workspace.css`
- Modify: `src/services/taskService.ts`

- [ ] **Step 1: Xây dựng Popover lưới màu Office: Theme Colors (10 cột x 5 độ sáng) + Standard Colors (10 màu cơ bản) + Không màu**
- [ ] **Step 2: Xây dựng module nạp font động hỗ trợ import file font ngoài (`.ttf`/`.otf`/`.woff2`) và Google Fonts**
- [ ] **Step 3: Tích hợp font mới vào Combobox lựa chọn font chữ trên Formula Bar**
- [ ] **Step 4: Git commit local: `feat(formatting): add office theme color picker and custom font importer`**

---

### Task 10: Nâng Cấp Form Thêm Môn TKB Tại Chỗ, Tùy Biến Tiết Học & Bảng Màu Kế Hoạch Năm

**Files:**
- Modify: `src/components/schedule/ScheduleDashboardView.tsx`
- Modify: `src/components/schedule/SubjectEditModal.tsx`
- Modify: `src/components/yearly/YearlyPlanView.tsx`
- Modify: `src/components/yearly/AreaTableCard.tsx`

- [ ] **Step 1: Chuyển form Thêm môn học thành modal popup mở rộng tại chỗ với đầy đủ trường dữ liệu**
- [ ] **Step 2: Tùy biến Tiết 1 bắt đầu từ mấy giờ và thời lượng mỗi tiết (45p / 50p), tự động tính bảng giờ 16 tiết**
- [ ] **Step 3: Nâng cấp modal Thêm lĩnh vực mới của Kế hoạch năm sử dụng bảng màu Office Palette**
- [ ] **Step 4: Chạy toàn bộ 40+ test cases `npm test` và `npm run build` xác nhận pass 100%**
- [ ] **Step 5: Git commit local: `feat(schedule): add in-place subject modal, custom periods, and office yearly palette`**

---

### Task 7: Nghiệm Thu Chất Lượng Cuối Cùng (Verification Gateway)

- [ ] **Step 1: Chạy toàn bộ test suite `npm test` (kỳ vọng 40+ test cases pass 100%)**
- [ ] **Step 2: Chạy `npm run build` (kỳ vọng exit code 0, 0 lỗi TypeScript & bundler)**
- [ ] **Step 3: Kiểm tra `git status` đảm bảo không có file lạ hoặc uncommitted changes**
- [ ] **Step 4: Báo cáo kết quả hoàn thành cho Moderator trên Control Room**
