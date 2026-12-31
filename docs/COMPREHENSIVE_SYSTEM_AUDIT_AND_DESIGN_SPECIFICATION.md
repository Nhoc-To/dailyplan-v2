# BÁO CÁO RÀ SOÁT TOÀN DIỆN CODEBASE, KẾ HOẠCH & BẢN THIẾT KẾ CHUYÊN SÂU CÁC PHÂN HỆ
## HỆ THỐNG DAILYPLAN V2 - WORKSPACE QUẢN TRỊ NĂNG SUẤT ĐA PHÂN HỆ
**Người lập báo cáo:** Antigravity (maneger · test, ideas - @antigravity-3)  
**Kính gửi:** Moderator  
**Đơn vị phối hợp:** dev · code, fixbug - @antigravity-4  
**Thời gian lập:** 04/11/2026 (Phiên làm việc số seq 141)  
**Quy chuẩn áp dụng:** YAGNI, Ponytail Minimal Code, Local-Only Git, BI Decision Intelligence  

---

## MỤC LỤC
1. [Rà Soát Trạng Thái Codebase & Kế Hoạch 5 Nhóm Trạng Thái](#1-rà-soát-trạng-thái-codebase--kế-hoạch-5-nhóm-trạng-thái)
   - 1.1. Đã Làm (Done)
   - 1.2. Đang Làm (In Progress)
   - 1.3. Chưa Làm (To Do / Backlog)
   - 1.4. Cần Cải Thiện (Needs Improvement)
   - 1.5. Cần Lược Bỏ (To Remove / Clean up)
2. [Thiết Kế Chuyên Sâu: Trang Phân Tích (Analytics BI Dashboard)](#2-thiết-kế-chuyên-sâu-trang-phân-tích-analytics-bi-dashboard)
3. [Thiết Kế Chuyên Sâu: Chế Độ Chỉnh Sửa Giao Diện (Edit Mode & LMS Customizer)](#3-thiết-kế-chuyên-sâu-chế-độ-chỉnh-sửa-giao-diện-edit-mode--lms-customizer)
4. [Thiết Kế Chuyên Sâu: Phân Hệ Thời Khóa Biểu (Schedule Dashboard & Immutability)](#4-thiết-kế-chuyên-sâu-phân-hệ-thời-khóa-biểu-schedule-dashboard--immutability)
5. [Thiết Kế Chuyên Sâu: Phân Hệ Kế Hoạch Năm (Yearly Plan & 52-Week Heatmap)](#5-thiết-kế-chuyên-sâu-phân-hệ-kế-hoạch-năm-yearly-plan--52-week-heatmap)
6. [Kế Hoạch Thực Hiện & Phương Pháp Triển Khai Kỹ Thuật Chi Tiết](#6-kế-hoạch-thực-hiện--phương-pháp-triển-khai-kỹ-thuật-chi-tiết)
7. [Ma Trận Nghiệm Thu Kỹ Thuật (QA Gateways)](#7-ma-trận-nghiệm-thu-kỹ-thuật-qa-gateways)

---

## 1. RÀ SOÁT TRẠNG THÁI CODEBASE & KẾ HOẠCH (5 NHÓM TRẠNG THÁI)

### 1.1. Đã Làm (Done - 100% Hoàn Thành & Đã Kiểm Thử)
1. **Lưới Ma Trận 8 Ô (`GridSheetTable.tsx` & `DayCell.tsx`):**
   - Xóa bỏ icon kéo `GripVertical` khỏi ô checkbox, khôi phục ô checkbox tiêu chuẩn 28px.
   - Toàn bộ hàng (`<tr>`) draggable mượt mà, hỗ trợ kéo thả đổi dòng và đổi ngày.
   - Đồng bộ 2 chiều dữ liệu và thanh công thức (Formula Bar).
   - Tích hợp viền dạ quang thông minh: Viền xanh neon (`#38bdf8`) cho ngày Hôm nay, viền tím dạ quang (`#c084fc`) cho ngày được chọn (`.cell-selected:not(.cell-today)`).
   - Hiệu ứng gạch ngang (`line-through`) kèm làm mờ (`opacity: 0.52`) khi hoàn thành task.
   - Nút Sắp xếp nhanh (Giờ / Loại) hiển thị rõ nét trên Header từng ngày.
2. **Lịch Gantt 7 Ngày (`WeeklyGanttTimelineView.tsx`):**
   - Hộp xem trước nét đứt (`2px dashed #38bdf8`) hiển thị chính xác slot 15 phút, thời gian thả đến và tên task khi kéo việc.
   - Hàng `NONE` (việc chưa gắn giờ) tự động đổi viền nét đứt khi hover kéo việc vào.
   - Hỗ trợ chọn nhiều việc (`selectedTaskIds`) với phím Ctrl/Shift, hiển thị viền dạ quang `.box-selected`.
   - Xử lý xếp chồng sự kiện xiên lịch (Overlap clustering layout) chia đôi/ba độ rộng cột.
   - Kéo giãn thời lượng (Duration resize handle) cạnh dưới hộp việc (bước nhảy 15 phút).
3. **Thanh Header & Điều Hướng Toàn Cục (`HeaderBar.tsx`):**
   - Tách hai nút `<` và `>` khỏi nút "Hôm nay", chuyển sang ôm quanh badge `[ Tuần n • Khoảng ngày ]`.
   - Nút "Hôm nay" độc lập, 1-click đưa lịch về tuần và ngày hiện tại.
   - Nâng `z-index: 100` giải quyết triệt để lỗi menu dropdown bị dải công cụ che khuất.
4. **Thanh Thao Tác Hàng Loạt (`FloatingBatchActionBar.tsx`):**
   - Thiết kế kính mờ glassmorphic, thu gọn kích thước, nhãn phím tắt rõ ràng.
   - Bổ sung nút "Hoàn thành" màu xanh lá đổi trạng thái hàng loạt việc.
   - Tự động hủy và ẩn thanh khi người dùng chuyển sang màn hình khác.
5. **Định Dạng Văn Bản Trực Tiếp:**
   - Bộ 3 nút In Đậm (`B`), In Nghiêng (`I`), Gạch Chân (`U`) và phím tắt `Ctrl+B/I/U` liên kết trực tiếp với dữ liệu task (`isBold`, `isItalic`, `isUnderline`), lưu bền vững và hiển thị đồng bộ cả ở 8 Ô và Gantt.
6. **Hạ Tầng Kỹ Thuật & Tự Động Hóa:**
   - Script tự động phát hiện hệ điều hành (`ensure-platform.cjs`) đồng bộ đa nền tảng Windows & Ubuntu.
   - Bộ kiểm thử tự động đạt **29/29 tests PASS 100%**. Lệnh `npm run build` hoàn thành sạch sẽ 0 lỗi.
   - Tuân thủ nghiêm ngặt quy tắc Git Local (không push remote).

---

### 1.2. Đang Làm (In Progress - Đang Triển Khai)
1. **Khóa Toàn Diện Môn Thời Khóa Biểu (`isFromSchedule`) Trên 8 Ô & Gantt:**
   - @antigravity-4 đang triển khai khóa kéo thả (`draggable={false}`) và khóa sửa text/giờ trên thẻ `<tr>` và hộp `gantt-event-box`.
   - Ngăn chặn triệt để hành vi thả đè hoặc di dời môn TKB tại sự kiện `onDrop`.
2. **Vạch Thời Gian Thực (Now Line Indicator) Trên Gantt:**
   - Đang chuẩn bị tích hợp vạch đỏ/xanh dạ quang kèm chấm pulse tự động cập nhật theo phút thực tế.
3. **Cơ Chế Auto-Scroll Đến Khung Giờ Hiện Tại Trên Gantt:**
   - Đang cấu hình tự động trượt mượt mà đến giờ máy tính khi chuyển tab.

---

### 1.3. Chưa Làm (To Do / Backlog)
1. **Tái cấu trúc Trang Phân Tích thành Màn hình BI Dashboard 4 tầng:**
   - Tầng 1: KPI Velocity & Delta % so với tuần trước.
   - Tầng 2: Tỷ lệ Deep Work vs Shallow Work (chuẩn Cal Newport $\ge 45$m) & Bánh xe Cân bằng Cuộc sống (Donut Chart 7 Lĩnh vực).
   - Tầng 3: Bản đồ nhiệt nhịp sinh học (Chronotype Heatmap 4 buổi) & Cảnh báo quá tải ngày ($>8$h) / làm việc ban đêm.
   - Tầng 4: Bản tin điều hành AI Brief tự nhiên & 3 gợi ý hành động 1-click.
2. **Thiết Kế Lại Chế Độ Chỉnh Sửa Giao Diện (Edit Mode & LMS Customizer):**
   - Hợp nhất thành Floating Inspector tinh gọn + Live Sliders 60fps + Nút Hoàn tác (Undo/Reset).
3. **Nâng Cấp Phân Hệ Thời Khóa Biểu (Schedule Dashboard):**
   - Trực quan hóa 3 ca học (Sáng, Chiều, Tối), mã màu 4 loại lớp học (Lý thuyết, Thực hành, Tạm hoãn, Online), 1-click kích hoạt đồng bộ.
4. **Nâng Cấp Phân Hệ Kế Hoạch Năm (Yearly Plan):**
   - Ma trận 52 tuần GitHub-style Heatmap (click để nhảy tuần) + 7 Thẻ Mục tiêu Năm kèm thanh tiến độ tự động.
5. **Xuất Báo Cáo In Ấn Đa Phân Hệ (Multi-Screen PDF Export):**
   - Bố cục vector A4 ngang/dọc, chế độ Ink-Saver Mode tiết kiệm mực in.
6. **Mở Rộng Bộ Kiểm Thử Lên 35+ Tests:**
   - Bao phủ các edge cases mới về TKB Immutability, Deep Work Ratio, và Text Formatting.

---

### 1.4. Cần Cải Thiện (Needs Improvement)
1. **Công Thái Học Bàn Phím Trên Lưới 8 Ô:**
   - Bổ sung phím `Tab` và `Shift+Tab` để nhảy con trỏ giữa các ô mà không cần dùng chuột.
   - Hỗ trợ dán văn bản nhiều dòng (multi-line paste): Khi copy 5 dòng từ Notepad/Excel và paste vào 1 ô, hệ thống tự động điền vào 5 dòng kế tiếp.
2. **Tối Ưu Hóa Re-render & Bộ Nhớ (Performance Optimization):**
   - Bọc `React.memo` cho 672 ô lưới Gantt (96 slots x 7 ngày) và các hàng của Lưới 8 Ô để thao tác kéo thả đạt 60fps mượt mà tuyệt đối.
3. **Thống Nhất Hệ Thống Thông Báo (Global Toast System):**
   - Chuyển cơ chế Toast từ cục bộ trong `WeeklyAnalyticsModal` sang một hook `useToast()` toàn cục ở cấp `App.tsx`.
4. **Chuẩn Hóa Token CSS Variables (Chống Theme Leak):**
   - Đảm bảo các menu popover, dropdown `<select>`, và tooltip biểu đồ hiển thị nền sáng chuẩn khi ở Light Mode (không bị lẫn nền tối `#1e293b`).

---

### 1.5. Cần Lược Bỏ (To Remove / Clean up - Giảm Bloatware)
1. **Loại bỏ Widget Ảnh Không Sử Dụng:**
   - Gỡ bỏ hoàn toàn component `src/components/widgets/CanvasImageWidget.tsx` (hiện đang bị ẩn/comment-out trong code, không phục vụ mục tiêu quản lý công việc và thời gian biểu).
2. **Dọn dẹp CSS Thừa & Animation Lỗi Thời:**
   - Xóa bỏ các class CSS cũ không còn sử dụng trong `grid-matrix.css` (như `.row-drag-handle`, `.dim-check` dư thừa).
3. **Xóa Bỏ Các Biến Debug & Console Logs Dư Thừa:**
   - Rà soát và xóa các đoạn `console.log` debug trong các hook và service trước khi phát hành.

---

## 2. THIẾT KẾ CHUYÊN SÂU: TRANG PHÂN TÍCH (ANALYTICS BI DASHBOARD)

### 2.1. Triết Lý Thiết Kế: Decision Intelligence (Hệ Sinh Thái Quyết Định)
Trang Phân Tích không phải là nơi "vẽ biểu đồ cho đẹp", mà phải trả lời được 3 câu hỏi của người dùng:
1. *Tuần này tôi làm việc hiệu quả như thế nào so với tuần trước?*
2. *Thời gian của tôi đang bị phân mảnh hay tập trung (Deep Work)?*
3. *Tôi cần điều chỉnh điều gì ngay bây giờ để tuần tới bớt quá tải?*

### 2.2. Kiến Trúc Bố Cục 4 Tầng BI (Kim Tự Tháp Phân Tích)

```mermaid
flowchart TD
    subgraph T1["TẦNG 1: THẺ CHỈ SỐ CỐT LÕI (KPI CARDS & VELOCITY)"]
        K1["Focus Score: 85/100 (+6% so với T44)"]
        K2["Tỷ lệ Hoàn Thành: 88% (28/32 việc)"]
        K3["Tổng Giờ Hoàn Thành: 36.5h"]
        K4["Tỷ lệ Deep Work: 64% (Chuẩn Cal Newport)"]
    end

    subgraph T2["TẦNG 2: PHÂN BỔ & CÂN BẰNG (COMPOSITION)"]
        C1["Bánh Xe Cân Bằng (Wheel of Life Donut Chart 7 Lĩnh Vực)"]
        C2["Biểu Đồ Cột So Sánh Khối Lượng Tải 7 Ngày (T2 -> CN)"]
    end

    subgraph T3["TẦNG 3: CHẨN ĐOÁN & NHỊP SINH HỌC (DIAGNOSTICS)"]
        D1["Bản Đồ Nhiệt 4 Buổi (Chronotype Heatmap: Sáng, Chiều, Tối, Đêm)"]
        D2["Cảnh Báo Quá Tải (>8h/ngày) & Cảnh Báo Làm Khuya"]
    end

    subgraph T4["TẦNG 4: TRỢ LÝ ĐIỀU HÀNH & HÀNH ĐỘNG (ACTIONABLE BRIEF)"]
        A1["Bản Tin Tóm Tắt Tự Nhiên (AI Narrative Brief 3-4 câu)"]
        A2["3 Nút Khuyến Nghị 1-Click: Giảm tải T5, Gắn giờ cho việc thả nổi"]
        A3["Nút Xuất Báo Cáo Vector PDF A4 (Ink-Saver Mode)"]
    end

    T1 --> T2 --> T3 --> T4
```

### 2.3. Bố Cục Giao Diện Màn Hình (Screen Wireframe)
- **Header:** Tiêu đề tuần, khoảng ngày, nút xuất báo cáo PDF, nút sao lưu toàn diện.
- **Top Row (4 KPI Cards):** Focus Score (vòng tròn tiến độ phát sáng), Tỷ lệ hoàn thành, Tổng thời gian, Tỷ lệ Deep Work.
- **Middle Row (2 Cột 50/50):**
  - *Cột trái:* Donut Chart Bánh xe cuộc sống (hiển thị màu sắc của từng lĩnh vực, hover hiển thị số giờ).
  - *Cột phải:* Stacked Bar Chart hiển thị số việc Hoàn thành / Đang làm theo từng ngày trong tuần.
- **Bottom Row (2 Cột):**
  - *Cột trái:* Chronotype Heatmap 4 buổi (Sáng, Chiều, Tối, Đêm) cảnh báo nguy cơ kiệt sức.
  - *Cột phải:* Khung Trợ lý Cố vấn với văn phong khuyến khích, danh sách khuyến nghị hành động 1-click.

---

## 3. THIẾT KẾ CHUYÊN SÂU: CHẾ ĐỘ CHỈNH SỬA GIAO DIỆN (EDIT MODE & LMS CUSTOMIZER)

### 3.1. Vấn Đề Hiện Tại
- Thanh Formatting Ribbon và Drawer cài đặt giao diện hiện đang bị tách rời, khiến người dùng phải thao tác ở nhiều vị trí khác nhau.
- Tính năng chỉnh sửa chưa có Live Preview tức thì và chưa có nút Hoàn tác (Undo/Redo).

### 3.2. Thiết Kế Mới: Unified Floating Inspector & Live Customizer
1. **Thanh Chuyển Đổi Chế Độ (Mode Toggle):**
   - Trên Header có nút chuyển đổi: `Chế độ Xem (View Mode)` và `Chế độ Thiết Kế (Edit/Design Mode)`.
   - Khi bật Chế độ Thiết Kế: Giao diện hiển thị các đường gióng căn chỉnh (alignment guides), các icon bút chì chỉnh sửa tại chỗ (inline inspect anchors).
2. **Ngăn Kéo Tùy Biến Tinh Gọn (Slide-over Customizer Panel):**
   - **Tab 1: Bảng Màu & Chủ Đề (Themes & Palettes):**
     + Chuyển đổi Light Mode / Dark Mode 1-click.
     + **Smart Harmonic Palette Engine:** Chọn 1 màu hạt giống (Seed Color), tự động sinh 7 màu hài hòa cho 7 Lĩnh vực theo quang sai HSL.
     + Thư viện Preset quốc tế: *Nordic Snow, Morandi Pastel, Cyberpunk Midnight, Forest Zen, Warm Sepia*.
   - **Tab 2: Hình Khối & Bo Góc (Geometry & Radius):**
     + Thanh trượt `0px` -> `24px` kèm 5 nút preset 1-click: `0px` (Vuông Excel), `4px` (Linear Pro), `8px` (Tiêu chuẩn), `12px` (Soft macOS), `20px` (Pill).
     + Áp dụng đồng bộ cho thẻ ngày, ô việc, hộp Gantt và modal.
   - **Tab 3: Mật Độ Bảng Tính (Density & Columns):**
     + Kéo thả sắp xếp thứ tự cột: Checkbox, Tiêu đề, Phân loại, Giờ bắt đầu, Giờ kết thúc.
     + Điều chỉnh độ cao dòng (Row Height: 24px - 36px) và cỡ chữ task (10px - 16px).
3. **Cơ Chế Phản Hồi Thời Gian Thực (60fps Live Preview):**
   - Mọi thay đổi thanh trượt được gán trực tiếp vào CSS Custom Properties (`--lms-border-radius`, `--accent-color`) trên `:root`, không gây giật lag.
   - Có nút **"Khôi phục mặc định (Reset to Default)"** và **"Hoàn tác (Undo)"** an toàn.

---

## 4. THIẾT KẾ CHUYÊN SÂU: PHÂN HỆ THỜI KHÓA BIỂU (SCHEDULE DASHBOARD & IMMUTABILITY)

### 4.1. Kiến Trúc Phân Hệ Thời Khóa Biểu
Phân hệ Thời Khóa Biểu (`ScheduleDashboardView`) quản lý các thời khóa biểu học kỳ định kỳ:

```mermaid
flowchart LR
    SCH["Thời Khóa Biểu Học Kỳ (Schedule)"]
    SCH --> CA["3 Ca Học: Sáng (T1-6), Chiều (T7-12), Tối (T13-16)"]
    SCH --> CL["4 Loại Lớp: Lý thuyết, Thực hành, Tạm nghỉ, Online"]
    SCH --> SY["Đồng Bộ 1 Chiều An Toàn Sang 8 Ô & Gantt"]
    SY --> IM["Khóa Bất Biến (Immutability): Không Kéo Thả, Không Sửa Giờ"]
```

### 4.2. Nguyên Tắc Bất Biến & Bảo Vệ Toàn Vẹn (Data Integrity):
1. **Tại Lưới 8 Ô:**
   - Môn học TKB hiển thị với nhãn phân loại lớp học (`Lý thuyết` / `Thực hành` / `TKB`).
   - Hàng TKB đặt `draggable={false}`. Nếu kéo thả, chặn `e.preventDefault()`.
   - Ô nhập tên việc đặt `readOnly={true}`. Ô chọn giờ đặt `disabled={true}`.
   - Checkbox vẫn hoạt động bình thường để người dùng đánh dấu đã đi học buổi đó.
   - Miễn nhiễm 100% với thao tác "Xóa tất cả việc trong tuần" (Clear Week Tasks).
2. **Tại Lịch Gantt:**
   - Hộp môn học TKB hiển thị màu sắc theo loại lớp học (Thực hành: xanh lá `#22c55e`, Online: cyan `#06b6d4`, Tạm nghỉ: đỏ viền gạch `#ef4444`).
   - Khóa kéo thả (`draggable={false}`), ẩn tay cầm thay đổi thời lượng ở cạnh dưới.
   - Ngăn chặn việc thả bất kỳ việc nào đè lên khung giờ môn TKB.
3. **Chỉ Chỉnh Sửa Tại Nguồn (Single Source of Truth):**
   - Muốn đổi phòng học, giảng viên, dời tiết, hoặc đổi ca: Người dùng chuyển sang tab **Thời Khóa Biểu**, mở modal chỉnh sửa môn học (`SubjectEditModal`). Mọi thay đổi tự động cập nhật sang 8 Ô và Gantt.

---

## 5. THIẾT KẾ CHUYÊN SÂU: PHÂN HỆ KẾ HOẠCH NĂM (YEARLY PLAN & 52-WEEK HEATMAP)

### 5.1. Bố Cục Phân Hệ Kế Hoạch Năm
1. **Ma Trận 52 Tuần Dạng GitHub Contribution Heatmap:**
   - Hiển thị 52 ô vuông đại diện cho 52 tuần trong năm, chia thành 12 cột đại diện cho 12 tháng.
   - Mức độ đậm nhạt của màu xanh ngọc (`#22c55e`) phản ánh tỷ lệ hoàn thành công việc của từng tuần:
     + *Cấp độ 0 (0% hoặc chưa có việc):* Xám tối nhạt (`#1e293b`).
     + *Cấp độ 1 (1% - 39%):* Xanh ngọc nhạt (`#05966940`).
     + *Cấp độ 2 (40% - 69%):* Xanh ngọc vừa (`#10b981`).
     + *Cấp độ 3 (70% - 100%):* Xanh ngọc đậm rực rỡ (`#22c55e`).
   - **Tương tác 1-Click Nhảy Tuần:** Nhấp vào bất kỳ ô tuần nào trên Heatmap sẽ tự động chuyển sang Lưới 8 Ô của tuần đó, giúp người dùng duyệt lại lịch sử làm việc cực nhanh.
2. **7 Thẻ Mục Tiêu Năm Đại Diện Cho 7 Lĩnh Vực Cuộc Sống:**
   - Mỗi thẻ đại diện cho 1 Lĩnh vực (Sự nghiệp, Học tập, Thể chất, Tinh thần, Tài chính, Xã hội, Gia đình).
   - Danh sách các mục tiêu lớn trong năm với checkbox hoàn thành.
   - Ô **Tự đánh giá kết quả (Self-Assessment):** Người dùng nhập đánh giá cá nhân (ví dụ: *"Đạt 9/10"*, *"Hoàn thành vượt chỉ tiêu"*).
   - Thanh tiến độ % tự động tính toán dựa trên số lượng mục tiêu đã hoàn thành trong năm.
3. **Thanh Chỉ Số Tích Lũy Cả Năm (Yearly Streak & Milestone):**
   - Tổng số đầu việc đã hoàn thành trong cả năm.
   - Chuỗi tuần duy trì năng suất cao liên tục (Productive Streak).
   - Tiến độ tổng thể của năm 2026.

---

## 6. KẾ HOẠCH THỰC HIỆN & PHƯƠNG PHÁP TRIỂN KHAI KỸ THUẬT CHI TIẾT

```mermaid
gantt
    title KẾ HOẠCH THỰC HIỆN TOÀN DIỆN (DAILYPLAN V2)
    dateFormat  YYYY-MM-DD
    section Phase 1: Data Integrity
    Khóa kéo thả & sửa TKB trên 8 Ô & Gantt (@antigravity-4) :active, p1_1, 2026-11-04, 1d
    Nghiệm thu Immunity & Khóa bất biến (@antigravity-3)      :p1_2, after p1_1, 1d
    section Phase 2: Gantt Now Line & UX
    Bổ sung Now Line & Auto-scroll trên Gantt                :p2_1, after p1_2, 1d
    Chuẩn hóa phím tắt Tab/Enter & Multi-line paste 8 Ô      :p2_2, after p2_1, 1d
    section Phase 3: Analytics BI Dashboard
    Xây dựng 4 tầng BI & Công thức Focus Score/Deep Work     :p3_1, after p2_2, 2d
    Tích hợp Recharts Donut & Chronotype Heatmap 4 buổi      :p3_2, after p3_1, 1d
    Narrative Action Brief & Xuất PDF Vector A4              :p3_3, after p3_2, 1d
    section Phase 4: Clean-up & Final QA
    Xóa code thừa (CanvasImageWidget, CSS rác)               :p4_1, after p3_3, 1d
    Tối ưu re-render 672 ô Gantt & Bộ 35+ Test Cases         :p4_2, after p4_1, 1d
```

### Phương Pháp Triển Khai Kỹ Thuật Chi Tiết Theo Từng Giai Đoạn:
- **Phase 1 (Thực thi ngay): Bảo vệ Môn học Thời Khóa Biểu:**
  - @antigravity-4 xử lý `isFromSchedule` tại `GridSheetTable.tsx` và `WeeklyGanttTimelineView.tsx`.
  - @antigravity-3 nghiệm thu theo TC-07 và TC-08, kiểm tra bằng test case tự động.
- **Phase 2: Hoàn thiện UX Gantt & Tương tác Lưới 8 Ô:**
  - Lập trình component `GanttNowLine.tsx` tính vị trí `top = (currentMins / 15) * 22px`.
  - Viết hook `useAutoScrollCurrentTime()` kích hoạt khi chuyển sang tab Gantt.
- **Phase 3: Hiện thực hóa Màn hình BI Dashboard Phân Tích:**
  - Nâng cấp `WeeklyAnalyticsModal.tsx` thành màn hình Dashboard trực quan với các component con: `ExecutiveKpiStrip`, `LifeBalanceDonut`, `WorkloadBarChart`, `ChronotypeHeatmap`, `AiNarrativeBrief`.
- **Phase 4: Dọn dẹp Codebase, Tối ưu Hiệu năng & Kiểm thử mở rộng:**
  - Xóa bỏ `CanvasImageWidget.tsx` và dọn CSS mồ côi.
  - Bổ sung các test case mới nâng tổng số test lên 35+, xác minh 100% PASS và build sạch 0 lỗi.

---

## 7. MA TRẬN NGHIỆM THU KỸ THUẬT (QA GATEWAYS)

Mỗi tính năng trước khi báo cáo hoàn thành cho Moderator bắt buộc phải vượt qua **5 Cổng Kiểm Soát Chất Lượng (QA Gateways)** của @antigravity-3:

| QA Gateway | Tiêu chuẩn bắt buộc | Công cụ xác minh |
|---|---|---|
| **Gate 1: Build Health** | TypeScript biên dịch 0 lỗi, Vite bundler 0 cảnh báo | `npm run build` |
| **Gate 2: Automated Tests** | Toàn bộ 29+ test cases vượt qua 100% | `npm test` |
| **Gate 3: Functional Matrix** | Đáp ứng 100% danh mục kịch bản kiểm thử (TC-01 -> TC-15) | Manual & Automated Matrix |
| **Gate 4: Cross-Platform** | Tương thích nhị phân kép Windows (`electron.exe`) và Ubuntu (`ELF`) | `scripts/ensure-platform.cjs` |
| **Gate 5: Local Git Rule** | Commit chuẩn Conventional Commits, tuyệt đối không push remote | `git status && git log` |

---
*Báo cáo được lập bởi @antigravity-3 (Manager) và lưu trữ chính thức tại `docs/COMPREHENSIVE_SYSTEM_AUDIT_AND_DESIGN_SPECIFICATION.md`.*
