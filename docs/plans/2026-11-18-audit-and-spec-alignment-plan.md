# KẾ HOẠCH RÀ SOÁT ĐẶC TẢ & HOÀN THIỆN HỆ THỐNG DAILYPLAN V2
**Tài liệu:** `docs/plans/2026-11-18-audit-and-spec-alignment-plan.md`  
**Ngày lập:** 18/11/2026  
**Chỉ đạo:** Moderator  
**Thực hiện:** dev (`@antigravity-2`) & maneger (`@antigravity-3`)  
**Tài liệu đối chiếu căn cứ:**  
- `docs/app_specification/00_master_specification.md` (DP-V2-SRS-2026 Canonical)  
- `docs/specs/APP_COMPREHENSIVE_SPECIFICATION.md`
- `docs/plans/2026-11-12-v2-spec-standardization-plan.md`  
- `docs/plans/ROADMAP.md`
**Trạng thái cơ sở:** 59/59 Automated Tests Pass 100%, TypeScript & Bundler Build 0 lỗi.

---

## I. TỔNG QUAN KẾT QUẢ ĐỐI SOÁT GIỮA ĐẶC TẢ VÀ THỰC TẾ MÃ NGUỒN

Qua quá trình rà soát đối chiếu toàn diện 11 Module chức năng (FR-01 đến FR-11), 7 Bất biến kiến trúc (INV-01 đến INV-07) và Ma trận 28 Phím tắt, hệ thống đã hoàn thành xuất sắc các nền tảng kỹ thuật phức tạp (Gantt Docked Tray, Command Palette, Schedule Immunity, Atomic JSON, Undo/Redo stack).

Tuy nhiên, vẫn còn tồn tại một số **điểm chưa hợp lý về mặt UX/công thái học** và các **tính năng còn dở dang (chưa kết nối trọn vẹn)** cần được chuẩn hóa.

---

## II. DANH MỤC CÁC ĐIỂM CHƯA HỢP LÝ (INCONSISTENCIES & UX FRICTION)

### 1. Header ô Việc Gấp (`UrgentBox`) quá cồng kềnh, làm vỡ trục thị giác Hàng 1
* **Hiện trạng:** `SpecialUrgentHeader.tsx` chứa mini calendar tháng đầy đủ, nút cuộn chuột và nhiều thành phần điều hướng phụ khiến chiều cao header lên tới ~130px.
* **Chưa hợp lý:** Trong khi 3 ô ngày bên cạnh (`mon`, `tue`, `wed`) có Pinned Header chuẩn 34px, ô `urgent` bị chiếm dụng quá nhiều diện tích, làm danh sách task của ô Khẩn cấp bị bóp ngắn và lệch hoàn toàn đường gióng ngang của Hàng 1 trên màn hình Full HD.
* **Giải pháp chuẩn hóa:** Thu gọn header ô `urgent` về dạng Pinned Header gọn gàng (~34px - 40px) hiển thị huy hiệu `🚨 KHẨN CẤP / TUẦN`, tỷ lệ Done/Total, mini progress bar, và nút popover mở lịch tháng khi người dùng thực sự cần xem.

### 2. Sự phân mảnh giữa Tab 5 Analytics và Modal Thống Kê
* **Hiện trạng:** Khi chọn Tab 5 trên Topbar chính, `App.tsx` đang nạp `WeeklyAnalyticsModal` (vốn là một modal popover nhiều tab con: Bento, Cố vấn, Biểu đồ, So sánh, Dữ liệu).
* **Chưa hợp lý:** Đặc tả FR-05 quy định Tab 5 là **Trung tâm Phân tích Bento BI 3 Hàng Không Cuộn Trang (`Zero-Scroll 3-Row Bento Grid`)** hiển thị trực tiếp toàn màn hình, không phải một cửa sổ popover có nhiều tab lồng nhau.
* **Giải pháp chuẩn hóa:** Khi người dùng vào Tab 5 (`analytics`), render trực tiếp `BentoAnalyticsDashboard` vừa vặn khung nhìn `calc(100vh - 70px)`.

### 3. Phím tắt `Ctrl + F1` đang thực hiện sai chức năng
* **Hiện trạng:** Tại `src/App.tsx:1301`, tổ hợp `Ctrl + F1` đang gọi hàm `toggleCompactHeader()` (thu gọn toàn bộ Topbar).
* **Chưa hợp lý:** Theo đặc tả LMS-15 và Ma trận phím tắt số 06, `Ctrl + F1` là phím chuẩn của bộ Microsoft Office để **Ẩn / Hiện thanh công cụ định dạng Ribbon (`ExcelFormattingStrip`)**, mở rộng thêm 34px diện tích cho bảng tính chứ không làm ẩn toàn bộ thanh tiêu đề ứng dụng.
* **Giải pháp chuẩn hóa:** Đổi `Ctrl + F1` để toggle state `showFormattingRibbon`.

### 4. Bất cập về tên gọi Theme Presets giữa giao diện và đặc tả
* **Hiện trạng:** Trong `AppearanceDrawer.tsx` và `themeApplier.ts`, tên preset đang dùng các mã cũ: `nordic`, `pastel`, `cyberpunk`, `forest`, `sepia`, `dracula`.
* **Chưa hợp lý:** Bảng chuẩn hóa LMS-02 quy định 7 Presets: `cyber-slate` (mặc định), `nordic-snow`, `morandi-pastel`, `warm-sepia`, `forest-zen`, `dracula-pro`, `solarized-light`. Sự không đồng nhất này gây khó khăn khi lưu/nhập Theme JSON.

### 5. Thu phóng Gantt (`Z` / `Shift+Z`) bị gán cứng 1 tỷ lệ
* **Hiện trạng:** Lịch Gantt đang cố định mỗi slot 15p cao 22px (tương đương 88px/giờ).
* **Chưa hợp lý:** Phím tắt số 26 quy định hỗ trợ 3 mức thu phóng: `Compact` (40px/h - thấy trọn vẹn 17h trên màn hình 1080p), `Normal` (60px/h) và `Detailed` (85px/h).

---

## III. DANH MỤC CÁC PHẦN CHƯA HOÀN THIỆN (MISSING / INCOMPLETE GAPS)

### 1. Phím tắt `S` (Schedule Override) và `O` (Online Link) chưa hoạt động trên Ma trận 8 Ô
* **Mô tả:** 
  - `GridSheetTable.tsx` hiện chưa nhận prop `onOpenScheduleOverride`.
  - Khi người dùng click chọn dòng môn TKB (`isFromSchedule: true`) ở Ma trận 8 Ô và nhấn phím `S`, không có phản hồi.
  - Nhấn phím `O` chưa mở link học trực tuyến; dòng môn học Online chưa có icon/nút `[🔗 Vào lớp]` để click mở nhanh.
* **Tệp cần bổ sung:** `src/components/GridSheetTable.tsx`, `src/App.tsx`.

### 2. Thiếu thao tác Ngoại lệ tuần (`weekScheduleOverrides`) trên màn hình Thời khóa biểu
* **Mô tả:** Tại `ScheduleDashboardView` và `SubjectBox`, người dùng chỉ có thể bấm sửa môn học vĩnh viễn (`SubjectEditModal`), chưa có nút hoặc phím tắt `S` để báo nghỉ/học bù cho riêng tuần hiện tại.
* **Tệp cần bổ sung:** `src/components/schedule/SubjectBox.tsx`, `src/components/schedule/ScheduleDashboardView.tsx`.

### 3. Cầu nối 2 chiều giữa Kế hoạch năm và Ma trận tuần chưa kích hoạt với Mục tiêu định lượng
* **Mô tả:** Khi một `GridTask` được tạo từ nút `[⚡ Đẩy vào tuần này]` của mục tiêu định lượng (`goalType === 'numeric'`), khi người dùng tích hoàn thành (`isCompleted: true`) ở 8-Grid hoặc Gantt, hệ thống chưa tự động tăng `currentValue += 1` cho mục tiêu năm (và `-1` khi bỏ tích).
* **Tệp cần bổ sung:** `src/hooks/useTaskManager.ts`, `src/App.tsx`.

### 4. Hàng 3 Bento BI thiếu các Actionable Chips 1-Click thao tác thẳng vào CSDL
* **Mô tả:** Các nút tại Hàng 3 của `BentoAnalyticsDashboard.tsx` hiện chỉ điều hướng màn hình. Chưa có 2 nút hành động trực tiếp theo đặc tả FR-05:
  1. `[🌙 Dời các việc sau 22:00 sang 08:00 sáng mai]`: tự động chuyển giờ sang sáng mai.
  2. `[🔄 Đẩy việc tồn từ ngày cũ sang ngày mai]`: đẩy việc chưa xong sang hôm sau.
* **Tệp cần bổ sung:** `src/components/analytics/BentoAnalyticsDashboard.tsx`, `src/hooks/useTaskManager.ts`.

### 5. Bảng Cài đặt LMS (`AppearanceDrawer.tsx`) thiếu 6 tham số chuẩn
* **Mô tả:** Thiếu các control điều khiển UI tương ứng với:
  - **LMS-06:** Bộ chọn màu viền `glowToday` và slider bán kính tỏa sáng `glowTodayRadius` (0..20px).
  - **LMS-07:** Màu viền dạ quang cho ô đang active `glowActiveCell`.
  - **LMS-08:** Bộ 4 ô chọn mã màu cho môn TKB (`theory`, `practice`, `online`, `suspended`).
  - **LMS-11:** Độ đậm đường kẻ lưới `gridlineContrast` ('subtle' 0.5px | 'medium' 1px | 'high' 1.5px).
  - **LMS-13:** Dropdown chọn phông Monospace `fontMono` ('JetBrains Mono', 'Fira Code', 'Consolas').
  - **LMS-16:** Nút chọn thư mục sao lưu tự động qua Electron IPC `selectBackupDirectory`.
* **Tệp cần bổ sung:** `src/components/excel/AppearanceDrawer.tsx`, `src/types/domain.ts`, `src/utils/themeApplier.ts`.

### 6. Tính năng Kéo Thả (Drag & Drop) Môn Học & Copy/Paste Xuyên Thời Khóa Biểu (Chỉ đạo bổ sung từ Moderator)
* **Yêu cầu chỉ đạo trực tiếp từ Moderator:**
  1. Hỗ trợ **Kéo & Thả (Drag and Drop)** môn học trong cùng 1 Thời khóa biểu (di chuyển từ Ca/Thứ này sang Ca/Thứ khác một cách trực quan).
  2. Bổ sung cơ chế **Clipboard toàn cục (Cross-Schedule Copy/Cut/Paste)** để sao chép hoặc cắt môn học từ TKB hiện tại và dán sang một TKB học kỳ khác.
* **Tệp cần cập nhật:** `src/components/schedule/SubjectBox.tsx`, `src/components/schedule/ScheduleMatrixTable.tsx`, `src/components/schedule/ScheduleDashboardView.tsx`, `src/styles/schedule.css`.

---

## IV. KẾ HOẠCH TRIỂN KHAI THEO 5 GIAI ĐOẠN

```mermaid
flowchart TD
    G1["Giai đoạn 1: Ma trận 8 Ô & Phím tắt S/O, Khẩn cấp, Ctrl+F1"] --> G2["Giai đoạn 2: Drag & Drop TKB & Copy/Paste Xuyên TKB"]
    G2 --> G3["Giai đoạn 3: Cầu nối 2 chiều Mục tiêu năm & Bento BI 1-Click"]
    G3 --> G4["Giai đoạn 4: Cài đặt LMS 16 tham số & Dynamic Zoom Gantt"]
    G4 --> G5["Giai đoạn 5: Bộ Kiểm thử Mở rộng >= 65 Tests & Local Git Commit"]
```

### Giai đoạn 1: Chuẩn Hóa Ma Trận 8 Ô, Phím Tắt S/O & Khẩn Cấp (Ưu tiên Cao)
1. **Truyền `onOpenScheduleOverride` vào `GridSheetTable.tsx` & `DayCell.tsx`:**
   - Trong `handleKeyDown`, bắt phím `s` / `S` khi đang chọn task có `isFromSchedule: true` để mở `ScheduleOverrideModal`.
   - Bắt phím `o` / `O` hoặc click vào nút `[🔗 Vào lớp]` để mở `onlineUrl`.
   - Thêm nhãn loại lớp (`Lý thuyết`, `Thực hành`, `Online`, `Nghỉ tuần này`) và icon ổ khóa `🔒` trên dòng môn TKB.
2. **Sửa phím tắt `Ctrl + F1`:**
   - Chuyển `Ctrl + F1` thành bật/tắt `showFormattingRibbon` (Tầng 2 Topbar) thay vì thu nhỏ Header.
3. **Tinh chỉnh Header ô `UrgentBox`:**
   - Đưa chiều cao Header về chuẩn đồng phẳng, giữ lại tính năng lịch tháng dưới dạng popover tinh gọn, trả lại 24 dòng phẳng thông thoáng cho ô Việc gấp.

### Giai đoạn 2: Drag & Drop Môn Học Trong TKB & Copy/Paste Xuyên TKB (Yêu Cầu Mới Từ Moderator)
1. **Kéo & Thả môn học (`SubjectBox` ⟷ Slot `[Ca, Thứ]`):**
   - Bổ sung `draggable` và tay nắm kéo trên thẻ môn `SubjectBox.tsx`.
   - Xử lý sự kiện `onDragStart`, truyền payload `{ subjectId, sourceDay, sourceSession }`.
   - Bổ sung `onDragOver`, `onDragLeave`, `onDrop` trên các ô slot `ScheduleMatrixTable.tsx`.
   - Tự động di chuyển môn học sang Ca/Thứ đích và cập nhật khung giờ mặc định tương ứng với Ca mới (Sáng: 07:00, Chiều: 13:00, Tối: 18:00) hoặc bảo toàn thời lượng số tiết.
2. **Clipboard Môn Học Toàn Cục (Cross-Schedule Clipboard):**
   - Nâng cấp state clipboard lên `ScheduleDashboardView` hoặc `window.__scheduleSubjectClipboard` (hoặc `localStorage`).
   - Hỗ trợ nút Copy / Cut trên `SubjectBox` và hiển thị nút `[📋 Dán môn]` tại slot đích ở bất kỳ TKB nào đang chọn.
   - Thao tác phím tắt `Ctrl+C`, `Ctrl+X`, `Ctrl+V` hoạt động liền mạch giữa các TKB.

### Giai đoạn 3: Cầu Nối 2 Chiều Mục Tiêu Năm & Bento BI 1-Click Action Chips
1. **Đồng bộ 2 chiều Weekly Task <-> Yearly Numeric Goals:**
   - Khi toggle `isCompleted` trên task có `categoryId`, tìm category tương ứng: nếu `goalType === 'numeric'`, cập nhật `currentValue += 1` (hoặc `-1`).
2. **Bổ sung 1-Click Action Chips tại Hàng 3 Bento Analytics:**
   - Nút `[🌙 Dời việc sau 22:00 sang 08:00 sáng mai]`: quét các task có `endTime > 22:00` trong ngày hôm nay, tự động dời sang 08:00 ngày mai.
   - Nút `[🔄 Chuyển việc chưa xong sang hôm nay/ngày mai]`.
3. **Chuẩn hóa Tab 5:** Render trực tiếp `BentoAnalyticsDashboard` không cuộn trang.

### Giai đoạn 4: Bảng Cài Đặt LMS 16 Tham Số & Gantt Zoom Dynamic
1. **Cập nhật `AppearanceDrawer.tsx`:**
   - Bổ sung 6 control điều khiển còn thiếu (LMS-06, 07, 08, 11, 13, 16).
   - Đồng bộ danh sách 7 Canonical Theme Presets: `cyber-slate`, `nordic-snow`, `morandi-pastel`, `warm-sepia`, `forest-zen`, `dracula-pro`, `solarized-light`.
2. **Dynamic Zoom Gantt (Phím `Z` / `Shift+Z`):**
   - Hỗ trợ 3 mức tỷ lệ chiều cao giờ: Compact (40px/h), Normal (60px/h), Detailed (85px/h).

### Giai đoạn 5: Kiểm Thử Tự Động & Đóng Gói An Toàn (Verification Gate)
1. Bổ sung test cases vào `src/tests/runAllTests.ts` kiểm tra:
   - Schedule drag & drop move within schedule.
   - Cross-schedule clipboard copy/paste.
   - Schedule override trigger từ 8-Grid và phím S/O.
   - 2-way numeric goal sync khi toggle task.
   - 16 LMS parameters validation.
   - Gantt zoom levels.
2. Đảm bảo toàn bộ $\ge 65$ test cases pass 100%.
3. Chạy `npm run build` không lỗi TypeScript/bundler.
4. Git commit an toàn trên Local Git (tuân thủ quy tắc KHÔNG push remote).
