# KẾ HOẠCH TỔNG THỂ & LỘ TRÌNH THỰC THI (MASTER SYSTEM ROADMAP & EXECUTION PLAN)
## DỰ ÁN: DAILYPLAN V2 - WORKSPACE NĂNG SUẤT ĐA PHÂN HỆ
**Chủ trì lập kế hoạch:** Antigravity (maneger · test, ideas - @antigravity-3)  
**Phối hợp kỹ thuật:** dev · code, fixbug - @antigravity-4  
**Chỉ đạo điều hành:** Moderator  
**Thời gian ban hành:** 04/11/2026 (Phiên làm việc số seq 138)  
**Tình trạng:** Sẵn sàng triển khai theo giai đoạn (Phase 1 -> Phase 4)

---

## MỤC LỤC
1. [Bối Cảnh & Mục Tiêu Chiến Lược](#1-bối-cảnh--mục-tiêu-chiến-lược)
2. [Phân Định Trách Nhiệm (RACI Matrix Giữa @antigravity-3 và @antigravity-4)](#2-phân-định-trách-nhiệm-raci-matrix)
3. [Nội Dung Kế Hoạch 5 Trụ Cột Trọng Tâm](#3-nội-dung-kế-hoạch-5-trụ-cột-trọng-tâm)
   - [Trụ Cột 1: Bảo Vệ Dữ Liệu Thời Khóa Biểu & Giới Hạn Phân Hệ](#trụ-cột-1-bảo-vệ-dữ-liệu-thời-khóa-biểu--giới-hạn-phân-hệ)
   - [Trụ Cột 2: Chuẩn Hóa Toàn Diện UI, UX & Tương Tác Vi Mô (Micro-Interactions)](#trụ-cột-2-chuẩn-hóa-toàn-diện-ui-ux--tương-tác-vi-mô)
   - [Trụ Cột 3: Tái Cấu Trúc Trang Phân Tích Thành Hệ Thống BI Quyết Định](#trụ-cột-3-tái-cấu-trúc-trang-phân-tích-thành-hệ-thống-bi-quyết-định)
   - [Trụ Cột 4: Nâng Cấp Phân Hệ Kế Hoạch Năm & Bộ Công Cụ Tùy Biến LMS](#trụ-cột-4-nâng-cấp-phân-hệ-kế-hoạch-năm--bộ-công-cụ-tùy-biến-lms)
   - [Trụ Cột 5: Tối Ưu Hóa Codebase, Kiến Trúc Hiệu Năng & Kiểm Thử](#trụ-cột-5-tối-ưu-hóa-codebase-kiến-trúc-hiệu-năng--kiểm-thử)
4. [Lộ Trình Triển Khai Chi Tiết (Phased Execution Timeline)](#4-lộ-trình-triển-khai-chi-tiết)
5. [Quy Chuẩn Kiểm Thử & Nghiệm Thu Kỹ Thuật (QA Gateways)](#5-quy-chuẩn-kiểm-thử--nghiệm-thu-kỹ-thuật)

---

## 1. BỐI CẢNH & MỤC TIÊU CHIẾN LƯỢC
Sau quá trình rà soát mã nguồn và tiếp thu chỉ đạo từ Moderator tại các tin nhắn seq 125 - 138, dự án DailyPlan V2 đã hoàn thiện nền tảng cốt lõi:
- Đã giải quyết triệt để xung đột tầng hiển thị (Stacking context), đồng bộ thanh công thức hai chiều, kéo thả toàn hàng, viền nét đứt xem trước trên Gantt.
- Để ứng dụng đạt chuẩn mực chuyên nghiệp cao nhất của một phần mềm Desktop (tương đương chuẩn Notion Calendar, Sunsama, Linear), hệ thống cần một **Kế hoạch hành động tổng thể** giải quyết đồng thời:
  1. Bảo vệ tính toàn vẹn dữ liệu học tập (môn học Thời khóa biểu).
  2. Nâng cấp trải nghiệm người dùng (UX) và thẩm mỹ công thái học (UI).
  3. Xây dựng trang Phân tích (Analytics) chuẩn Business Intelligence hỗ trợ ra quyết định.
  4. Tối ưu hóa codebase, loại bỏ code chết, duy trì 100% test pass trên Git Local.

---

## 2. PHÂN ĐỊNH TRÁCH NHIỆM (RACI MATRIX)

| Hạng mục công việc | @antigravity-3 (Manager · Test, Ideas) | @antigravity-4 (Dev · Code, Fixbug) | Moderator (Chỉ đạo) |
|---|:---:|:---:|:---:|
| **Khóa kéo thả & sửa TKB trên 8 Ô và Gantt** | Thiết kế spec & Test case | Triển khai code & xử lý event | Phê duyệt |
| **Bổ sung Now Line & Auto-scroll trên Gantt** | Thiết kế UX & tham số | Lập trình component & CSS animation | Nghiệm thu |
| **Xây dựng Trang Phân Tích (BI Dashboard)** | Thiết kế wireframe & công thức tính | Lập trình component & Recharts | Góp ý & Định hướng |
| **Tối ưu hóa Codebase & Xóa code thừa** | Lập danh mục audit code chết | Tiến hành refactor & xóa file thừa | Giám sát |
| **Kiểm thử tự động & Nghiệm thu chất lượng** | Chạy 29+ test cases, lập báo cáo | Sửa lỗi nếu phát sinh test failure | Phê duyệt bản phát hành |

---

## 3. NỘI DUNG KẾ HOẠCH 5 TRỤ CỘT TRỌNG TÂM

### TRỤ CỘT 1: BẢO VỆ DỮ LIỆU THỜI KHÓA BIỂU & GIỚI HẠN PHÂN HỆ
*Mục tiêu:* Đảm bảo các môn học sinh ra từ Thời Khóa Biểu (`isFromSchedule: true`) là bất khả xâm phạm tại Lưới 8 Ô và Gantt.

1. **Khóa Kéo Thả (Drag & Drop Lock):**
   - Tại `GridSheetTable.tsx`: Hàng chứa môn TKB được đặt `draggable={false}`. Nếu người dùng cố tình kéo, hệ thống lập tức chặn `e.preventDefault()`.
   - Tại `WeeklyGanttTimelineView.tsx`: Khối môn TKB (`isSch`) đặt `draggable={false}`, ẩn tay cầm kéo giãn thời lượng (`.gantt-duration-resize-handle`).
   - Tại sự kiện thả chuột (`onDrop`): Ngăn chặn việc thả đè một công việc tự do vào vị trí môn TKB hoặc thả di dời môn TKB sang khung giờ/ngày khác.
2. **Khóa Chỉnh Sửa Trực Tiếp (Read-only Guard):**
   - Ô nhập tên việc, giờ bắt đầu, giờ kết thúc của môn TKB ở Lưới 8 Ô chuyển sang chế độ chỉ đọc (`readOnly={true}` hoặc `disabled`).
   - Hiển thị tooltip thân thiện: *"Môn học thuộc Thời khoá biểu học kỳ. Vui lòng chuyển sang tab Thời khoá biểu để cập nhật thông tin môn học."*
   - Vẫn cho phép tích checkbox để đánh dấu hoàn thành buổi học trong tuần.

---

### TRỤ CỘT 2: CHUẨN HÓA TOÀN DIỆN UI, UX & TƯƠNG TÁC VI MÔ

```mermaid
flowchart LR
    UI["Chuẩn Hóa UI/UX"]
    UI --> G8["1. Lưới 8 Ô (Excel thu nhỏ)"]
    UI --> GT["2. Lịch Gantt (Now Line & Drop)"]
    UI --> HD["3. Header Bar & Điều Hướng"]
    UI --> BT["4. Batch Actions (Chọn nhiều)"]
```

1. **Lưới 8 Ô (Ma trận tuần):**
   - Viền dạ quang thông minh: Ô ngày được chọn (`.cell-selected:not(.cell-today)`) có viền tím dạ quang sang trọng (`#c084fc`), tách bạch hoàn toàn với viền xanh neon (`#38bdf8`) của ngày Hôm nay.
   - Thao tác bàn phím chuẩn bảng tính: Hỗ trợ `ArrowUp / ArrowDown / Enter` để di chuyển con trỏ giữa các dòng; dán văn bản nhiều dòng (multi-line paste) tự động tách thành các dòng kế tiếp.
   - Định dạng văn bản trực tiếp: Phím tắt `Ctrl+B`, `Ctrl+I`, `Ctrl+U` hoạt động tức thì trên ô đang chọn.
2. **Lịch Gantt 7 Ngày:**
   - **Vạch thời gian thực (Now Line Indicator):**
     + Một đường kẻ ngang màu đỏ/xanh dạ quang kèm chấm pulse tròn chạy dọc theo 7 cột ngày tương ứng với giờ phút thực tế của máy tính (`new Date()`).
     + Tự động cập nhật mỗi 60 giây.
   - **Tự động cuộn đến giờ hiện tại (Smart Auto-Scroll):**
     + Khi người dùng chuyển sang tab Gantt, khung cuộn tự động trượt mượt mà (`smooth scroll`) đến khung giờ hiện tại (thay vì luôn ở 00:00).
   - **Hộp xem trước nét đứt:**
     + Hiển thị khung viền nét đứt (`2px dashed #38bdf8`) kích thước đúng bằng thời lượng việc đang kéo, hiển thị rõ khung giờ thả đến (`09:15 - 10:15`) và tên việc.
     + Hàng `NONE` (việc chưa gắn giờ) tự đổi viền nét đứt khi hover việc vào.
3. **Thanh Header & Thanh Chọn Nhiều (Batch Actions):**
   - Nút "Hôm nay" độc lập, 1-click đưa lịch về tuần hiện tại.
   - Hai nút chuyển tuần (`<` và `>`) ôm gọn badge `[ Tuần n • Khoảng ngày ]`.
   - Thanh chọn nhiều (`FloatingBatchActionBar`): Hiệu ứng kính mờ glassmorphic, có nút "Hoàn thành" màu xanh lá, tự ẩn khi đổi tab màn hình.

---

### TRỤ CỘT 3: TÁI CẤU TRÚC TRANG PHÂN TÍCH THÀNH HỆ THỐNG BI QUYẾT ĐỊNH

Trang Phân Tích (`WeeklyAnalyticsModal` / Tab Analytics) được thiết kế theo **Kim tự tháp 4 tầng Business Intelligence**:

```mermaid
flowchart TD
    L4["Tầng 4: Trợ lý AI Tóm Tắt & Gợi Ý Hành Động (Narrative Action Brief)"]
    L3["Tầng 3: Chẩn Đoán Nghẽn Tải & Nhịp Sinh Học (Chronotype Heatmap)"]
    L2["Tầng 2: Cơ Cấu Deep Work & Bánh Xe Cân Bằng (Wheel of Life)"]
    L1["Tầng 1: Thẻ KPI Chỉ Số Đo Lường & Tốc Độ (Velocity & Delta)"]
    L1 --> L2 --> L3 --> L4
```

1. **Tầng 1: Thẻ Chỉ Số Cốt Lõi (Descriptive KPI Cards):**
   - **Điểm Tập Trung & Năng Suất (Focus Score 0-100):** Thuật toán tính dựa trên tỷ lệ hoàn thành (40%), tỷ lệ time-blocking (30%), giải quyết việc gấp (20%), duy trì nhịp độ (10%).
   - **Tỷ lệ cam kết & hoàn thành:** Số việc xong / Tổng số việc kèm so sánh với tuần trước (`+12% so với tuần 44`).
   - **Tổng thời gian đầu tư:** Số giờ đã hoàn thành chia theo giờ học tập / làm việc thực tế.
2. **Tầng 2: Cơ Cấu Thời Gian & Bánh Xe Cân Bằng (Composition & Life Domains):**
   - **Tỷ lệ Deep Work vs Shallow Work (Chuẩn Cal Newport):**
     + *Deep Work:* Các block làm việc tập trung $\ge 45$ phút không phân mảnh (học tập, nghiên cứu, viết code, tư duy).
     + *Shallow Work:* Việc vụn vặt, tra cứu nhanh, kiểm tra tin nhắn.
     + Tỷ lệ mục tiêu khuyến nghị: $60\% - 70\%$ Deep Work.
   - **Bánh xe Cân bằng Đời sống (Wheel of Life Donut Chart):**
     + Phân bổ tỷ lệ % thời gian giữa 7 lĩnh vực (Sự nghiệp, Học tập, Thể chất, Tinh thần, Tài chính, Xã hội, Gia đình) giúp phát hiện lệch lối sống.
3. **Tầng 3: Chẩn Đoán Quá Tải & Nhịp Sinh Học (Diagnostics & Heatmap):**
   - **Bản đồ nhiệt 4 buổi (Chronotype Energy Heatmap):**
     + Sáng sớm (06:00 - 12:00) | Chiều (12:00 - 18:00) | Tối (18:00 - 22:00) | Đêm khuya (22:00 - 05:00).
     + Cảnh báo nguy cơ kiệt sức (Burnout Alert) nếu khối lượng ca đêm vượt quá 10%.
   - **Cảnh báo ngày quá tải (Workload Hotspots):** Liệt kê các ngày có lịch $>8$ tiếng.
4. **Tầng 4: Bản Tin Điều Hành Tự Nhiên & Khuyến Nghị (Prescriptive Brief):**
   - Đoạn tóm tắt tự động 3-4 câu bằng ngôn ngữ tự nhiên, khách quan và khuyến khích.
   - 3 nút gợi ý hành động 1-click (ví dụ: *"Giảm tải thứ Năm"*, *"Gắn giờ cho 3 việc thả nổi"*).
5. **Xuất Báo Cáo In Ấn (Multi-Screen PDF Export):**
   - Bố cục trang A4 ngang/dọc chuẩn vector không vỡ chữ.
   - Chế độ Ink-Saver Mode (nền trắng viền xám mỏng) tiết kiệm mực máy in cá nhân.

---

### TRỤ CỘT 4: NÂNG CẤP PHÂN HỆ KẾ HOẠCH NĂM & BỘ CÔNG CỤ TÙY BIẾN LMS
1. **Phân hệ Kế hoạch Năm (Yearly View):**
   - Ma trận 52 tuần dạng GitHub Contribution Heatmap: Màu sắc từng ô tuần tự động đậm dần theo tỷ lệ hoàn thành công việc của tuần đó.
   - 7 Thẻ Mục tiêu Năm đại diện cho 7 Lĩnh vực: Có checkbox hoàn thành mục tiêu năm, ô tự đánh giá kết quả (Self-assessment), và thanh tiến độ hoàn thành tự động.
2. **Bộ Công Cụ Tùy Biến LMS Appearance:**
   - 5 Preset Bo góc 1-click: `0px` (Vuông vức Excel), `4px` (Linear Pro), `8px` (Tiêu chuẩn), `12px` (Soft macOS), `20px` (Pill).
   - Smart Harmonic Palette: Chọn 1 màu hạt giống (Seed Color), hệ thống tự sinh 7 màu hài hòa chuẩn quang sai HSL.
   - Triệt tiêu hoàn toàn Theme Leak khi chuyển giữa Light Mode và Dark Mode.

---

### TRỤ CỘT 5: TỐI ƯU HÓA CODEBASE, KIẾN TRÚC HIỆU NĂNG & KIỂM THỬ
1. **Dọn dẹp Nợ Kỹ Thuật (Dead Code Clean-up):**
   - Xóa bỏ các component backup thừa trong `src/components/` đã được thay thế hoàn toàn bởi `GridSheetTable` và `WeeklyGanttTimelineView`.
   - Làm sạch các import không sử dụng và các biến debug thừa.
2. **Tối Ưu Hóa Render (Performance Tuning):**
   - Áp dụng `React.memo` với comparator chuẩn cho `GridSheetRow` và `GanttEventBox`.
   - Tránh re-render toàn bộ 96 vạch giờ khi chỉ có 1 task thay đổi trạng thái hoàn thành.
3. **Quy Trình Local Git:**
   - Mọi commit đều thực hiện trên nhánh `feature/excel-workspace-and-lms-customizer` (hoặc tích hợp vào main local).
   - Tuyệt đối **KHÔNG `git push`**.
   - Bắt buộc chạy `npm test` (đạt 100%) và `npm run build` (0 lỗi) trước mỗi commit.

---

## 4. LỘ TRÌNH TRIỂN KHAI CHI TIẾT (PHASED EXECUTION TIMELINE)

```mermaid
gantt
    title LỘ TRÌNH THỰC THI 4 GIAI ĐOẠN (DAILYPLAN V2)
    dateFormat  YYYY-MM-DD
    section Phase 1: Data Integrity
    Khóa kéo thả & sửa TKB trên 8 Ô & Gantt   :p1_1, 2026-11-04, 1d
    Kiểm thử Immunity & bảo vệ môn học       :p1_2, after p1_1, 1d
    section Phase 2: UI/UX Gantt & Now Line
    Bổ sung Now Line thời gian thực          :p2_1, after p1_2, 1d
    Auto-scroll đến giờ hiện tại trên Gantt   :p2_2, after p2_1, 1d
    section Phase 3: Analytics BI Dashboard
    Cấu trúc 4 tầng BI & Tính Focus Score     :p3_1, after p2_2, 2d
    Deep Work Ratio & Chronotype Heatmap     :p3_2, after p3_1, 1d
    Narrative Brief & Xuất PDF A4            :p3_3, after p3_2, 1d
    section Phase 4: Codebase & Clean-up
    Dọn dẹp code chết & tối ưu re-render      :p4_1, after p3_3, 1d
    Nghiệm thu toàn diện 35+ Test cases       :p4_2, after p4_1, 1d
```

### Chi Tiết Từng Giai Đoạn:
- **Giai đoạn 1 (Ưu tiên số 1 - Thực thi ngay): Khóa toàn diện môn Thời Khóa Biểu:**
  - Bàn giao kỹ thuật cho @antigravity-4 xử lý `isFromSchedule` ở `GridSheetTable.tsx` và `WeeklyGanttTimelineView.tsx`.
  - @antigravity-3 nghiệm thu và bổ sung test case xác minh tính bất biến.
- **Giai đoạn 2 (Hoàn thiện UX Gantt & Tương tác vi mô):**
  - Tích hợp vạch thời gian thực Now Line và Auto-scroll trên Gantt.
  - Chuẩn hóa tooltip hướng dẫn công thái học trên toàn bộ nút thao tác.
- **Giai đoạn 3 (Nâng cấp Trang Phân Tích BI Dashboard):**
  - Hiện thực hóa thuật toán tính Focus Score, Deep Work Ratio, Bánh xe cân bằng cuộc sống và Chronotype Heatmap.
  - Thiết kế giao diện báo cáo chuyên nghiệp, hiển thị trực quan và hỗ trợ xuất bản in ấn.
- **Giai đoạn 4 (Vệ sinh Codebase, Tối ưu Hiệu năng & Đóng gói):**
  - Dọn sạch các file thừa, tối ưu hóa bundle size.
  - Chạy toàn bộ bộ test suite mở rộng (35+ test cases), kiểm thử build production.

---

## 5. QUY CHUẨN KIỂM THỬ & NGHIỆM THU KỸ THUẬT (QA GATEWAYS)
Mỗi giai đoạn trước khi được bàn giao cho Moderator đều phải vượt qua **QA Gate** của @antigravity-3:
1. **Gate 1 - Build Health:** Lệnh `npm run build` chạy thành công không có cảnh báo TypeScript hay bundler error.
2. **Gate 2 - Unit & Integration Test:** Toàn bộ test suite chạy lệnh `npm test` đạt tỷ lệ 100% PASS.
3. **Gate 3 - Functional Validation:** Thỏa mãn 100% danh mục kịch bản kiểm thử (Test Matrix) từ TC-01 đến TC-15.
4. **Gate 4 - Cross-Platform Safety:** Đảm bảo binary Electron hoạt động chuẩn xác trên cả Windows (`electron.exe`) và Linux (`ELF electron`) thông qua script `ensure-platform.cjs`.
5. **Gate 5 - Git Integrity:** Commit chuẩn Conventional Commits, tuyệt đối không push remote.

---
*Tài liệu được lập bởi @antigravity-3 (Manager) và lưu trữ chính thức tại `docs/MASTER_SYSTEM_ROADMAP_AND_EXECUTION_PLAN.md`.*
