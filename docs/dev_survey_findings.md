# BÁO CÁO KHẢO SÁT HIỆN TRẠNG TẦNG FRONTEND & LOGIC NGHIỆP VỤ (AS-IS SPEC)
**Người thực hiện:** DEV (`swarm-sharp-delta`)  
**Đối tượng bàn giao:** MANAGER (`swarm-opal-grove`)  
**Mục tiêu:** Cung cấp dữ liệu thực tế 100% từ mã nguồn (`src/`) làm đầu vào cho `docs/CURRENT_SYSTEM_SPEC.md` và kế hoạch nâng cấp hệ thống.

---

## 1. TỔNG QUAN TẦNG DỮ LIỆU THỰC TẾ (`src/types/**`)

Toàn bộ kiểu dữ liệu được định nghĩa tập trung tại 2 file:
- `src/types/domain.ts` (327 dòng): Định nghĩa toàn bộ thực thể và cấu hình ứng dụng.
- `src/types/global.d.ts` (56 dòng): Khai báo giao diện `Window.api` (Electron IPC bridge).

### 1.1. Bảng thực thể cốt lõi
| Tên Interface / Type | File:Dòng | Các trường quan trọng | Mục đích nghiệp vụ thực tế |
| :--- | :--- | :--- | :--- |
| `DayType` | `src/types/domain.ts:1` | `'urgent' \| 'mon' \| 'tue' \| 'wed' \| 'thu' \| 'fri' \| 'sat' \| 'sun'` | Định danh 8 ô ngày tuần + việc gấp. |
| `Area` | `src/types/domain.ts:3-10` | `id, name, color, icon, orderIndex, createdAt?` | Lĩnh vực cuộc sống (Sức khỏe, Công việc...). |
| `Category` | `src/types/domain.ts:14-27` | `id, areaId, name, color, icon, selfAssessment, isChecked, goalType, targetValue, currentValue, unit` | Mục tiêu năm & danh mục công việc (hỗ trợ mục tiêu định lượng `numeric` và cột mốc `milestone`). |
| `Schedule` | `src/types/domain.ts:80-94` | `id, name, semester, academicYear, startWeek, endWeek, startDate?, endDate?, applyMode?, isActive, subjects, weekScheduleOverrides?` | Bản ghi Thời khóa biểu, hỗ trợ áp dụng theo tuần hoặc theo khoảng ngày thực tế. |
| `ScheduleSubject` | `src/types/domain.ts:42-67` | `id, scheduleId, dayType, sessionType, name, code, periods, startTime, endTime, room, teacher, classType, onlineUrl?, frequency?, startWeek?, endWeek?, customWeeks?, onlineWeeks?, practiceWeeks?, practiceRoom?` | Môn học TKB (hỗ trợ xen kẽ LT/TH, B-Learning, tuần chẵn/lẻ/tùy chỉnh). |
| `WeekScheduleOverride` | `src/types/domain.ts:69-78` | `subjectId, weekNumber, year, status, overrideRoom?, makeUpDay?, makeUpStartTime?, makeUpEndTime?` | Ngoại lệ tuần (nghỉ trường, vắng riêng, học bù, đổi phòng, chuyển online/offline/thực hành). |
| `GridTask` | `src/types/domain.ts:96-133` | `id, dayType, dateStr?, weekNumber, year, rowIndex, title, areaId?, categoryId, startTime, endTime, isCompleted, orderIndex, isRecurringDaily?, recurringGroupId?, isFromSchedule?, scheduleSubjectId?, classType?, isSuspendedInstance?, isMakeUpClass?, subjectName?, subjectCode?, subjectRoom?, formatting flags...` | Nhiệm vụ thực tế trên lưới 8 ô và Gantt. Chứa các cờ miễn nhiễm TKB (`isFromSchedule`). |
| `WeekInfo` | `src/types/domain.ts:135-144` | `weekNumber, year, startDate, endDate, formattedRange, academicWeekNumber?, semesterName?, displayWeekMode?` | Tọa độ kép tuần ISO và tuần học kỳ (Semester Week 1 Anchor). |
| `AppearanceSettings` | `src/types/domain.ts:205-268` | `themePreset, fontFamily, customFonts, fontSizeBase, accentColor, appBgColor, cardBgColor, borderRadiusCard, borderWidth, rowHeight, gridGap, taskFontSize, columnOrder, colTimeWidth, colCatWidth, ganttBarHeight, scheduleSlotHeight, densityMode, customWeek1StartDate, weekDisplayMode, glowToday, gridlineContrast...` | 16 tham số tùy biến giao diện chuẩn LMS + Excel Workspace. |
| `ActionHistoryEntry` | `src/types/domain.ts:291-313` | `id, timestamp, formattedTime, actionType, title, description, targetType?, previousTask?, currentTask?, previousTasks?, currentTasks?...` | Lịch sử thao tác phục vụ Undo/Redo đa tầng (Task, Schedule, Area, Category). |
| `MultiScreenPdfOptions` | `src/types/domain.ts:315-327` | `screens, layoutMode, orientation, inkSaver, includeStats, includeTimestamp` | Cấu hình xuất bản in ấn đa màn hình. |
| `Window.api` | `src/types/global.d.ts:5-54` | CRUD Areas, Categories, Tasks, Schedules; Backup/Restore; File Dialogs; Window Controls; Menu Listeners | Cổng giao tiếp IPC với Electron Main process. |

---

## 2. TẦNG LOGIC & DỊCH VỤ (`src/services/**`, `src/hooks/**`, `src/utils/**`)

### 2.1. Luồng dữ liệu & Cơ chế Fallback
- **Cơ chế lưu trữ kép (`src/services/taskService.ts:14-19`):**
  - Hàm `getApi()` kiểm tra `window.api`. Nếu chạy trong Electron desktop, gọi qua IPC (`ipcRenderer.invoke`).
  - Nếu chạy trên Web / Dev preview hoặc IPC không sẵn sàng, tự động fallback sang `localStorage` với 4 key định danh: `dailyplan_v2_areas`, `dailyplan_v2_categories`, `dailyplan_v2_grid_tasks`, `dailyplan_v2_schedules`.
- **Dữ liệu mầm (Seeding Defaults):**
  - `src/utils/defaults.ts:1-125` cung cấp danh sách chuẩn ban đầu: 4 Lĩnh vực (`area-academic`, `area-career`, `area-finance`, `area-health`), 8 Danh mục, và TKB mẫu (Học kỳ 1).

### 2.2. Các logic nghiệp vụ cốt lõi
1. **Bảo vệ bất biến Thời khóa biểu (Schedule Immunity):**
   - File: `src/services/taskService.ts:193-207`, `src/services/taskService.ts:209-235`, `src/services/taskService.ts:255-268`, `src/services/taskService.ts:399-442`.
   - Logic: Mọi task có cờ `isFromSchedule === true` được miễn nhiễm tuyệt đối:
     - `deleteGridTask`: Bỏ qua không xóa nếu là TKB (`line 196`).
     - `deleteBatchGridTasks`: Lọc bỏ ID task TKB trước khi gọi API xóa (`line 215-217`).
     - `clearWeekTasks`: Chỉ xóa task thông thường, giữ nguyên task TKB (`line 262-263`).
     - `moveGridTask`: Chặn kéo thả task TKB hoặc kéo task khác đè lên slot của task TKB (`line 402, 415-417`).
2. **Đồng bộ hóa TKB sang nhiệm vụ tuần (`syncSchedulesToWeek`):**
   - File: `src/services/taskService.ts:505-724`.
   - Tự động quét các TKB đang kích hoạt (`isActive`), kiểm tra phạm vi tuần (`startWeek..endWeek`) hoặc ngày (`startDate..endDate`), tần suất (`even`, `odd`, `custom`), tuần online (`onlineWeeks`), tuần thực hành (`practiceWeeks`).
   - Xử lý các ngoại lệ tuần (`weekScheduleOverrides`): nghỉ (`suspended`), học bù (`makeup`), chuyển online/offline, đổi phòng.
   - Định danh task đồng bộ: `task-sch-${scheduleId}-${subjectId}-${weekNumber}-${year}`, bảo toàn trạng thái `isCompleted` nếu người dùng đã đánh dấu trước đó.
3. **Thuật toán xếp chồng Gantt (Calendar Overlap Clustering):**
   - File: `src/utils/ganttLayout.ts:39-116`.
   - Gom các công việc giao nhau về thời gian vào cùng 1 cụm (`cluster`), chia đều độ rộng (`width = 100 / numCols`) và tính toán tọa độ `left`, `top`, `height` chính xác theo đơn vị slot 15 phút (slotHeight = 22px mặc định).
4. **Hệ tọa độ kép ISO Week & Semester Week:**
   - File: `src/utils/dateUtils.ts:3-16`, `src/utils/dateUtils.ts:49-77`.
   - `getISOWeek`: Tính chuẩn theo ISO 8601 (Thứ Hai là ngày đầu tuần, tuần 1 chứa ngày 04/01).
   - `calculateAcademicWeek`: Cho phép neo ngày bắt đầu Tuần 1 học kỳ (`customWeek1StartDate`), tính số tuần học kỳ tương ứng chu kỳ tuần hoàn 52 tuần.
5. **Hệ thống Lịch sử & Undo/Redo đa tầng:**
   - File: `src/hooks/useActionHistory.ts:1-246`.
   - Lưu tối đa 60 thao tác gần nhất vào `localStorage` (`dailyplan_action_history`).
   - Hỗ trợ hoàn tác đa thực thể: Task (đơn lẻ, hàng loạt, dán), Schedule, Lĩnh vực, Danh mục mục tiêu năm.

---

## 3. TẦNG GIAO DIỆN COMPONENT HIỆN CÓ (`src/components/**`)

| Nhóm phân hệ | Các Component thực tế | Vai trò nghiệp vụ thực tế |
| :--- | :--- | :--- |
| **8-Grid Matrix** | `src/components/GridSheetTable.tsx`<br>`src/components/DayCell.tsx`<br>`src/components/DayHeaderStats.tsx`<br>`src/components/SpecialUrgentHeader.tsx`<br>`src/components/UrgentBox.tsx` | Hiển thị ma trận 8 ô (Việc gấp + 7 ngày). Hỗ trợ inline edit kiểu Excel, phím mũi tên điều hướng, kéo thả sắp xếp cột, đổi màu danh mục, gắn cờ việc gấp. |
| **Gantt Timeline** | `src/components/WeeklyGanttTimelineView.tsx` | Trục thời gian 24h (96 slot x 15 phút). Tự động cuộn đến giờ hiện tại, thước kẻ giờ thời gian thực, zoom 3 mức, kéo chọn vùng (marquee), khay chờ việc chưa xếp giờ (Docked Unscheduled Tray). |
| **Thời khóa biểu** | `src/components/schedule/ScheduleDashboardView.tsx`<br>`src/components/schedule/ScheduleMatrixTable.tsx`<br>`src/components/schedule/ScheduleCard.tsx`<br>`src/components/schedule/ScheduleCreateModal.tsx`<br>`src/components/schedule/ScheduleDetailModal.tsx`<br>`src/components/schedule/ScheduleOverrideModal.tsx`<br>`src/components/schedule/SubjectBox.tsx`<br>`src/components/schedule/SubjectEditModal.tsx`<br>`src/components/schedule/SubjectInlineEditor.tsx`<br>`src/components/schedule/WeekAnchorModal.tsx` | Quản lý toàn diện TKB: lưới 8 cột x 3 ca (Sáng/Chiều/Tối), gán tuần chẵn lẻ, tuần thực hành/online xen kẽ, sửa nhanh inline, đặt tuần bắt đầu học kỳ, xử lý ngoại lệ theo tuần. |
| **Kế hoạch năm** | `src/components/yearly/YearlyPlanView.tsx`<br>`src/components/yearly/AreaTableCard.tsx`<br>`src/components/yearly/WorkloadProgressPanel.tsx` | Quản lý mục tiêu năm theo các Lĩnh vực và Danh mục, đồng bộ 2 chiều mục tiêu định lượng (`currentValue / targetValue`), đo lường độ tải công việc. |
| **Analytics & BI** | `src/components/analytics/BentoAnalyticsDashboard.tsx`<br>`src/components/WeeklyAnalyticsModal.tsx` | Dashboard Bento Grid phân tích năng suất tuần, phát hiện Chronotype thức khuya, điểm tập trung, gợi ý cân bằng khối lượng công việc. |
| **Cài đặt & LMS** | `src/components/excel/AppearanceDrawer.tsx`<br>`src/components/excel/BorderPickerDropdown.tsx`<br>`src/components/excel/ExcelFormattingStrip.tsx`<br>`src/components/excel/FloatingBatchActionBar.tsx`<br>`src/components/excel/ApplicationMenuBar.tsx` | Bảng điều khiển giao diện (Themes, Presets, Fonts, Density, Harmonic Palette), thanh định dạng ô kiểu Excel, thanh tác vụ hàng loạt nổi, menu ứng dụng. |
| **In ấn & PDF** | `src/components/excel/MultiScreenPdfModal.tsx`<br>`src/components/excel/PrintDocumentView.tsx` | Hộp thoại chọn màn hình in ấn (Tuần, Gantt, TKB, Năm), bố cục tài liệu in A4 chuyên nghiệp. |
| **Thông báo & Phụ trợ** | `src/components/common/Toast.tsx`<br>`src/components/common/ActionHistoryDrawer.tsx`<br>`src/components/common/CommandPaletteModal.tsx` | Hệ thống thông báo Toast nội bộ (top-right, tự tắt), ngăn kéo lịch sử thao tác Undo/Redo, bảng lệnh tìm kiếm nhanh (Ctrl+K). |

---

## 4. KHẢO SÁT SÂU 4 MẢNG TRỌNG TÂM SẮP NÂNG CẤP

### 4.1. UI/UX & Quản lý Theme (Theme Leak)
- **Xác nhận thực tế Ma trận 8 Ô:**
  - Bố cục: Đang là **4x2** (2 hàng x 4 cột trong `src/styles/grid-matrix.css:16` và `src/App.tsx:1080, 1146`). Hàng 1 gồm Ô 1 (Việc gấp), Thứ 2, Thứ 3, Thứ 4; Hàng 2 gồm Thứ 5, Thứ 6, Thứ 7, Chủ Nhật.
  - Cột STT: **KHÔNG CÒN CỘT STT**. Cột hiển thị thực tế chỉ gồm: `check` (ô chọn), `title` (nội dung), `cat` (danh mục), `time` (giờ bắt đầu), `timeEnd` (giờ kết thúc).
- **Xác nhận thực tế Gantt Timeline:**
  - Hàng `NONE`: **ĐÃ XÓA BỎ HOÀN TOÀN**. Thay thế bằng **Khay Chờ Cố Định (Docked Unscheduled Tray)** bên phải (`src/components/WeeklyGanttTimelineView.tsx:150, 1606-1680`), bật/tắt bằng phím tắt `B`.
  - Lo-Fi Widget: **ĐÃ ĐƯỢC ẨN HOÀN TOÀN** khỏi UI (`src/components/UrgentBox.tsx:108`), không render rác.
- **Hiện trạng Theme Leak (Rò rỉ màu tĩnh):**
  - Quét được **1699 vị trí** hardcode mã màu tĩnh (`#...`) trong các file `.tsx` và `.css`.
  - Tiêu biểu:
    - `src/App.tsx:1442, 1454, 1456, 1467` hardcode màu vàng `#f59e0b` và nền `#0f172a`.
    - `src/components/DayHeaderStats.tsx:18-25` hardcode bảng màu pastel cho từng thứ (`#f43f5e`, `#0284c7`, `#7c3aed`, `#059669`...).
    - `src/components/HeaderBar.tsx:194, 279` hardcode gradient `#0284c7, #0369a1` và màu icon `#fbbf24`.
    - `src/styles/variables.css:38` dùng `--text-primary`, trong khi `src/utils/themeApplier.ts:137` lại gán `--text-main`, dẫn đến không ăn khớp biến màu chữ khi đổi theme.

### 4.2. Dashboard Cài đặt / LMS Appearance
- **Các tùy chọn đang hoạt động (`src/components/excel/AppearanceDrawer.tsx`):**
  - **Themes tab:** 7 Theme Presets (Cyber Slate, Nordic Snow, Morandi Pastel, Warm Sepia, Forest Zen, Dracula Pro, Solarized Light), chỉnh màu Accent (`accentColor`), màu nền app (`appBgColor`), tạo bảng màu hài hòa (Smart Harmonic Palette).
  - **Geometry tab:** Bo góc thẻ (`borderRadiusCard`: 0..24px), chiều cao hàng (`rowHeight`), khoảng cách lưới (`gridGap`), cỡ chữ task (`taskFontSize`), viền task (all, horizontal, dashed, none), chế độ mật độ hiển thị (`densityMode`: compact, normal, spacious).
  - **Typography tab:** Chọn font chữ hệ thống hoặc tải lên file font cá nhân (`.ttf`, `.woff`, `.woff2`) chuyển thành Base64 DataUrl lưu trữ.
  - **Data tab:** Xuất/Nhập bản sao lưu Full JSON, hiển thị đường dẫn thư mục sao lưu.
- **Điểm thiếu & nợ kỹ thuật:**
  - `backupDirectoryPath` (`AppearanceSettings:249`): Hiện chỉ lưu chuỗi đường dẫn tĩnh trong `localStorage`, chưa có nút Browse gọi `window.api.showOpenDialog` để chọn thư mục native từ desktop.
  - Các tham số LMS như `glowToday`, `gridlineContrast`, `fontMono` đã có trong interface nhưng chưa có giao diện thanh trượt/picker trực quan trong Drawer.

### 4.3. In ấn & Xuất PDF Đa Màn Hình
- **Hiện trạng Modal in:**
  - Có sẵn modal chọn màn hình in `src/components/excel/MultiScreenPdfModal.tsx` và view tài liệu in `src/components/excel/PrintDocumentView.tsx`.
  - Các màn hình hỗ trợ in: Tuần (8 ô), Gantt (danh sách công việc theo giờ), Thời khóa biểu (lưới ca học), Kế hoạch năm (bảng lĩnh vực).
  - Tùy chọn in: Định dạng giấy A4 Ngang (Landscape) hoặc Dọc (Portrait), Chế độ tiết kiệm mực (Ink-Saver), In kèm thống kê tiến độ, In kèm timestamp.
- **Cơ chế xuất PDF thực tế:**
  - Hiện tại chỉ dùng **`window.print()` của trình duyệt** (`src/App.tsx:1332`), chèn thẻ style `@page { size: A4 ... }` động rồi gọi hộp thoại in mặc định của hệ điều hành.
  - **CHƯA CÓ:**
    - Chưa có Split-Screen live preview (xem trước bản in dạng 2 trang song song trực tiếp trên modal).
    - Chưa kết nối kênh Electron IPC `webContents.printToPDF` để xuất thẳng ra file `.pdf` vector mà không phải qua popup máy in của OS.
    - Chưa có tùy chọn tùy biến tỷ lệ scale % A4 linh hoạt.

### 4.4. Hệ thống Thông báo Ra Màn Hình
- **Hệ thống Toast nội bộ:**
  - `src/components/common/Toast.tsx`: Hiển thị danh sách Toast nổi ở góc phải màn hình, hỗ trợ 3 trạng thái (`success`, `error`, `info`), tự động biến mất sau 3.2 giây.
- **Thông báo Native OS & Quét thời gian thực:**
  - File: `src/hooks/useDesktopNotifications.ts:1-169`.
  - Cơ chế quét: Sử dụng `setInterval(checkUpcomingAndCurfew, 45000)` (quét mỗi 45 giây).
  - Nghiệp vụ 1: Báo trước 15 phút khi sắp đến giờ môn học hoặc công việc có giờ bắt đầu (`startTime`). Khi bấm vào thông báo native, tự động mở link lớp học online (`task.subjectOnlineUrl`).
  - Nghiệp vụ 2: Báo giờ giới nghiêm (Night Curfew) sau 22:30 nếu còn việc trễ, cung cấp nút 1-click dời các việc muộn sang 08:00 sáng hôm sau.
- **Điểm thiếu & nợ kỹ thuật:**
  - Hiện đang gọi qua `new Notification(...)` của Web Browser API (`useDesktopNotifications.ts:74`). Cơ chế này **chỉ hoạt động khi cửa sổ ứng dụng đang mở/focus**.
  - **CHƯA CÓ:** Chưa có background service / main process daemon trong Electron để gửi Native OS notification khi ứng dụng thu nhỏ xuống khay hệ thống (System Tray).

---

## 5. BẢNG TỔNG HỢP GẮN NHÃN AS-IS THEO QUY CHUẨN

| Hạng mục chức năng | Nhãn thực tế | Vị trí file mã nguồn | Ghi chú kỹ thuật thực tế |
| :--- | :---: | :--- | :--- |
| **8-Grid: Bố cục 4x2** | `[ĐÃ CÓ]` | `src/styles/grid-matrix.css:16`<br>`src/App.tsx:1080, 1146` | Đã chia 2 hàng x 4 cột (Ô 1 + 7 ngày). |
| **8-Grid: Cột STT** | `[CHƯA CÓ]` | `src/components/GridSheetTable.tsx:534` | Đã bỏ hoàn toàn cột STT, chỉ hiển thị check, title, cat, time, timeEnd. |
| **Gantt: Khay chờ Backlog** | `[ĐÃ CÓ]` | `src/components/WeeklyGanttTimelineView.tsx:150, 1606` | Docked Tray cố định bên phải, phím tắt B. |
| **Gantt: Hàng NONE** | `[CHƯA CÓ]` | `src/components/WeeklyGanttTimelineView.tsx` | Đã dọn sạch hàng NONE cũ, thay thế bằng Khay Chờ. |
| **Lo-Fi Widget hình ảnh** | `[CHƯA CÓ]` | `src/components/UrgentBox.tsx:108` | Đã ẩn hoàn toàn khỏi UI theo chỉ thị tối ưu hiệu năng. |
| **Bảo vệ bất biến TKB** | `[ĐÃ CÓ]` | `src/services/taskService.ts:196, 215, 262, 402` | Miễn nhiễm xóa, xóa hàng loạt, clear tuần và kéo thả va chạm. |
| **Hệ tọa độ kép ISO & Học kỳ** | `[ĐÃ CÓ]` | `src/utils/dateUtils.ts:63-110` | Neo tuần 1 học kỳ, hiển thị song song tuần ISO và tuần học. |
| **Bảng màu Harmonic thông minh** | `[ĐÃ CÓ]` | `src/utils/colorUtils.ts:54-106`<br>`src/components/excel/AppearanceDrawer.tsx:107` | Tính toán palette hài hòa dựa trên seed color và warmth shift. |
| **Phím tắt toàn diện** | `[ĐÃ CÓ]` | `src/hooks/useAppKeyboardShortcuts.ts:48-208` | Đầy đủ phím tắt chuyển tab (Alt/Ctrl+1..5), Undo/Redo, Copy/Cut/Paste/Delete, In (Ctrl+P), Command Palette (Ctrl+K). |
| **Khử Theme Leak (Màu tĩnh)** | `[LỖI / NỢ KỸ THUẬT]` | `src/components/**/*.tsx` (1699 vị trí)<br>`src/styles/variables.css:38` vs `src/utils/themeApplier.ts:137` | Cần quy hoạch lại toàn bộ mã màu về CSS token `:root` chuẩn. |
| **Dashboard Cài đặt LMS** | `[MỘT PHẦN]` | `src/components/excel/AppearanceDrawer.tsx` | Đã có Preset, Bo góc, Mật độ, Font upload; Chưa có native folder picker, chưa phơi hết tham số glow/contrast. |
| **In & Xuất PDF Đa Màn Hình** | `[MỘT PHẦN]` | `src/components/excel/MultiScreenPdfModal.tsx`<br>`src/App.tsx:1332` | Đã có view in A4 và modal chọn màn hình; Mới dùng `window.print()`, chưa có Split-Screen live preview và `printToPDF` vector. |
| **Thông báo ra màn hình** | `[MỘT PHẦN]` | `src/hooks/useDesktopNotifications.ts:74`<br>`src/components/common/Toast.tsx` | Đã có Toast nội bộ và Web Notification API báo trước 15m; Chưa có Native Daemon chạy ngầm khi đóng cửa sổ. |

---

## 6. KẾT QUẢ KIỂM THỬ & SỨC KHỎE DỰ ÁN (HEALTH CHECK)

- **Kết quả Unit & Integration Test:**
  - Lệnh chạy: `npm test` (`npx tsx src/tests/runAllTests.ts`)
  - Kết quả: **78 / 78 test cases PASS 100%** (16 bộ suite kiểm thử hoàn toàn xanh).
- **Kết quả Build TypeScript & Bundler:**
  - Lệnh chạy: `npm run build` (`tsc && vite build`)
  - Kết quả: **Thành công 100%**, không có lỗi TypeScript hay bundle.
  - Render chunks: `dist/index.html`, `dist/assets/index-BgU_tt8L.js` (413 kB), `dist-electron/main.js` (23.9 kB), `dist-electron/preload.js` (2.3 kB).
- **Trạng thái Git:**
  - `git status -s`: Thư mục mã nguồn `src/**`, `electron/**`, `package.json` **HOÀN TOÀN SẠCH**, không bị chỉnh sửa, format hay biến đổi.
  - `git log -n 5 --oneline`:
    - `0fd598d` fix(ui): eliminate duplicate header brand cluster and enforce zero-overflow universal responsive invariants
    - `96df2bc` feat(ui): add contextual screen search pill, remove redundant menubar grid buttons, and upgrade history drawer to modern timeline
    - `c33e0ec` feat(ui): align menubar with windows controls on titlebar and streamline headerbar with prominent progress, pdf, and lms buttons
    - `c8079f4` refactor(ui): implement responsive headerbar ensuring 5 navigation buttons, today, week, and progress bar remain visible across all viewport sizes
    - `d89eae8` feat(header): guarantee 5 navigation tabs, today button, week navigator and progress bar visible at all screen sizes

---

## 7. ĐỊNH HƯỚNG BỔ SUNG TỪ MODERATOR VỀ UI/UX & NGHIỆM THU THỊ GIÁC

1. **Chuẩn thiết kế UX cho Dashboard LMS (AppearanceDrawer.tsx):**
   - **Bố cục Non-Blocking Dock:** Độ rộng 360px, không dùng backdrop đen kịt che mờ app; có nút đổi vị trí Dock (Trái / Phải); khi kéo slider tạm giảm opacity Drawer xuống ~0.25 để nhìn rõ :root cập nhật 0ms; thanh tìm kiếm control cố định trên cùng.
   - **Phân tầng 3 Cấp (Progressive Disclosure):**
     - *Cấp 1 (1-Click):* 7 Presets + Light/Dark, Smart Harmonic Palette (Seed Color + Ấm/Mát), 5 ô bo góc trực quan (0, 4, 8, 12, 20px), 3 thẻ Mật độ (24px, 28px, 34px), Font tiếng Việt có câu mẫu có dấu thật.
     - *Cấp 2 (Nâng cao):* Accordion gộp, phơi đầy đủ cardBgColor, orderWidth, gridlineContrast, glowToday, ontMono, scheduleColors, colTimeWidth, colCatWidth, ganttBarHeight, scheduleSlotHeight... kèm nút reset lẻ từng mục và min/max an toàn.
     - *Cấp 3 (In-Context Inspector):* Bật chế độ "Bấm đâu chỉnh đó", hover hiện viền đứt nét, click mở Mini Popover / tiêu điểm điều khiển tương ứng.
   - **Rào chắn an toàn:** Tự động kiểm tra độ tương phản WCAG khi chỉnh màu nền app/card, nút tự động cân màu chữ, footer ghim cố định nút Khôi phục mặc định + Hoàn tác.

2. **Chuẩn thiết kế UX In PDF & Thông báo:**
   - **PDF Backstage Split-Screen:** Cột trái 320px (chọn màn hình, khổ A4, zoom Fit / %, Ink-Saver), cột phải hiển thị trang A4 tỷ lệ thật có bóng đổ giấy, phân trang Trang 1/N, không bị cắt chữ.
   - **Thông báo đa tầng:** Tách riêng Toast hệ thống (3.2s) với Thẻ Nhắc Lịch Nổi góc dưới-phải (tối đa 3 thẻ, ăn theo theme, 3 phân cấp: Class Alert Cyan, Task Reminder Accent, Night Curfew Amber).

3. **5 Cổng nghiệm thu thị giác (Manager kiểm chứng trước khi Approve):**
   - Zero Theme Leak thật qua cả 5 theme (Light, Dark, Nordic, Sepia, Dracula).
   - Responsive chuẩn cả 1366x768 và 1920x1080 (0 tràn ngang, 0 vỡ chữ).
   - LMS Usability Walkthrough (0ms :root sync, Non-Blocking, Reset đơn lẻ).
   - PDF Preview vs Output vector khớp nhau.
   - Notification UX đẹp, thẻ nổi không đè UI và Native OS Notification bắn chuẩn qua Electron Main.