# BÁO CÁO NGHIÊN CỨU & KẾ HOẠCH CHUẨN HOÁ UI/UX TOÀN DIỆN (DAILYPLAN V2)
**Đơn vị thực hiện:** Antigravity (maneger · test, ideas - @antigravity-3)  
**Thời gian lập:** 04/11/2026  
**Chỉ đạo trực tiếp:** Moderator (seq 114)  
**Mục tiêu:** Rà soát UI/UX toàn bộ hệ thống; nghiên cứu cách các nhà phân tích số liệu chuyên nghiệp (Data Analysts / BI) và các ứng dụng thời gian biểu hàng đầu thế giới (Notion Calendar, Sunsama, Akiflow, Morgen, Toggl) thiết kế tính năng; chuẩn hoá hệ thống tùy biến giao diện (màu sắc, bo góc, thêm màu, hiển thị); xây dựng kịch bản kiểm thử (Test Matrix) để nghiệm thu công việc của dev (@antigravity-4).

---

## MỤC LỤC
1. [Nghiên Cứu Phương Pháp Thiết Kế Thống Kê Của Nhà Phân Tích Dữ Liệu Chuyên Nghiệp](#1-nghiên-cứu-phương-pháp-thiết-kế-thống-kê-của-nhà-phân-tích-dữ-liệu-chuyên-nghiệp)
2. [Khảo Sát & Học Hỏi Từ Các Ứng Dụng Quản Lý Thời Gian Biểu Đỉnh Cao](#2-khảo-sát--học-hỏi-từ-các-ứng-dụng-quản-lý-thời-gian-biểu-đỉnh-cao)
3. [Rà Soát UI/UX Hệ Thống & Bộ Quy Chuẩn Tùy Biến Giao Diện Đa Chiều](#3-rà-soát-uiux-hệ-thống--bộ-quy-chuẩn-tùy-biến-giao-diện-đa-chiều)
4. [Đề Xuất Cải Tiến Cụ Thể Cho Từng Phân Hệ Của DailyPlan V2](#4-đề-xuất-cải-tiến-cụ-thể-cho-từng-phân-hệ-của-dailyplan-v2)
5. [Kế Hoạch Phối Hợp & Ma Trận Kiểm Thử (QA / Test Matrix Cho @antigravity-4)](#5-kế-hoạch-phối-hợp--ma-trận-kiểm-thử-qa--test-matrix-cho-antigravity-4)
6. [Báo Cáo Rà Soát Codebase: Các Yếu Tố Thừa, Code Chết & Thành Phần Cần Loại Bỏ](#6-báo-cáo-rà-soát-codebase-các-yếu-tố-thừa-code-chết--thành-phần-cần-loại-bỏ)
7. [Kết Luận & Quy Trình Bàn Giao Cho Dev](#7-kết-luận--quy-trình-bàn-giao-cho-dev)

---

## 1. NGHIÊN CỨU PHƯƠNG PHÁP THIẾT KẾ THỐNG KÊ CỦA NHÀ PHÂN TÍCH DỮ LIỆU CHUYÊN NGHIỆP

Các nhà phân tích dữ liệu chuyên nghiệp (Business Intelligence / Data Visualization Specialists) tiếp cận tính năng phân tích không đơn thuần là "vẽ vài biểu đồ đẹp", mà xây dựng một **Hệ sinh thái Thông tin Ra Quyết Định (Actionable Decision Intelligence)** theo kim tự tháp 4 tầng:

```mermaid
flowchart TD
    T4["Tầng 4: Prescriptive Analytics (Hành động & Khuyến nghị tối ưu)"]
    T3["Tầng 3: Diagnostic Analytics (Chẩn đoán nguyên nhân, nghẽn tải, xung đột)"]
    T2["Tầng 2: Comparative & Contextual (So sánh xu hướng, phân bổ, độ lệch)"]
    T1["Tầng 1: Descriptive KPI Cards (Chỉ số đo lường hiệu suất tức thời)"]
    T1 --> T2 --> T3 --> T4
```

### 1.1. Tầng 1: Descriptive KPI Cards (Chỉ số cốt lõi kèm ngữ cảnh - Delta & Velocity)
Nhà phân tích chuyên nghiệp không bao giờ hiển thị một con số trơ trọi (ví dụ: "28 việc"). Mọi con số phải có **Context (ngữ cảnh so sánh)** và **Velocity (tốc độ hoàn thành)**:
- **Tỷ lệ cam kết & hoàn thành (Commitment Adherence Rate):** `% việc đã hoàn thành / Tổng số việc đã đặt ra`.
- **Chỉ số Tập trung & Năng suất (Productivity & Focus Score 0-100):** Tính dựa trên trọng số giữa tỷ lệ hoàn thành, mức độ time-blocking và việc giải quyết các đầu việc khẩn cấp.
- **Deep Work vs. Shallow Work Ratio:** 
  - Phân tách thời gian làm việc thành: **Deep Work** (học tập, nghiên cứu, viết code, tư duy sáng tạo - các block thời gian liên tục $\ge 45$ phút không phân mảnh) và **Shallow Work** (việc vặt, trả lời tin nhắn, dọn dẹp, kiểm tra thông báo).
  - Tỷ lệ Deep Work lý tưởng theo chuẩn Cal Newport là từ **55% - 70%** tổng thời gian làm việc trí óc.
- **So sánh với chu kỳ trước (Period-over-Period / Week-over-Week Delta):**
  - Mũi tên xanh/đỏ thể hiện tiến bộ: `+8% so với tuần trước`, `Giảm 1.5h làm khuya`, `+45m thời gian tập trung/ngày`.

### 1.2. Tầng 2: Phân Tích Cơ Cấu & Tương Quan (Composition & Distribution)
- **Life-Domain Balance (Cân bằng Lĩnh vực Cuộc sống):**
  - Sử dụng **Donut Chart** hoặc **Bánh xe Cân bằng (Wheel of Life)** để đo lường tỷ lệ phân bổ công việc giữa các lĩnh vực: *Học tập/Công việc, Sức khỏe/Thể thao, Phát triển bản thân, Gia đình/Xã hội*.
  - Giúp phát hiện sớm dấu hiệu "mất cân bằng cuộc sống" (ví dụ: Công việc chiếm 90%, Sức khỏe 0%).
- **Chronotype & Peak Energy Heatmap (Bản đồ phân bổ năng lượng sinh học theo giờ):**
  - Trực quan hóa khối lượng công việc được xếp vào các buổi trong ngày:
    - *Buổi sáng (06:00 - 12:00):* Thời điểm vàng cho Deep Work & tư duy logic.
    - *Buổi chiều (12:00 - 18:00):* Thời điểm thực hiện các công việc phối hợp, trao đổi, xử lý dữ liệu.
    - *Buổi tối (18:00 - 22:00):* Ôn tập, thư giãn, lập kế hoạch.
    - *Đêm khuya (22:00 - 05:00):* Vùng cảnh báo kiệt sức (Late-Night Burnout Risk Zone).

### 1.3. Tầng 3: Chẩn Đoán Nghẽn Tải & Xung Đột Lịch Trình (Diagnostics & Friction Detection)
- **Time-Blocking Ratio (Tỷ lệ đóng gói thời gian):**
  - Đo lường bao nhiêu phần trăm công việc có giờ bắt đầu - kết thúc rõ ràng so với việc "thả nổi" (floating tasks). Nghiên cứu cho thấy công việc có block thời gian cụ thể có xác suất hoàn thành cao gấp 2.4 lần.
- **Xung đột khung giờ (Schedule Conflicts & Overlaps):**
  - Tự động quét và liệt kê chi tiết các công việc bị trùng hoặc đè giờ lên nhau trong cùng một ngày.
- **Phát hiện ngày quá tải (Workload Hotspots):**
  - Cảnh báo các ngày có tổng số giờ lên lịch $> 8$ giờ hoặc số lượng việc $> 10$ việc để người dùng chủ động san sẻ tải sang ngày khác.

### 1.4. Tầng 4: Prescriptive Analytics & Narrative Executive Summary (Bản tin đề xuất hành động)
- **Bản tin điều hành dạng ngôn ngữ tự nhiên (Narrative Executive Brief):**
  - Một đoạn văn bản ngắn 3-4 câu đúc kết tuần làm việc bằng giọng điệu khách quan, ấm áp như một "Huấn luyện viên năng suất AI":
    > *"Tuần này bạn duy trì nhịp độ làm việc rất tốt với điểm tập trung đạt 82/100. Tỷ lệ hoàn thành nhiệm vụ trọng tâm đạt 87%. Tuy nhiên, thứ Năm đang có dấu hiệu quá tải với 9.5 giờ lên lịch. Hãy cân nhắc chuyển 1-2 việc phụ sang chiều thứ Sáu."*
- **Danh mục khuyến nghị hành động tức thì (Actionable Recommendations):**
  - Đưa ra 3-4 gạch đầu dòng hành động thực tế có thể bấm vào để thực thi ngay (ví dụ: "Giảm bớt 1 việc ngày Thứ Năm", "Bổ sung thời gian kết thúc cho 3 việc thả nổi").

---

## 2. KHẢO SÁT & HỌC HỎI TỪ CÁC ỨNG DỤNG QUẢN LÝ THỜI GIAN BIỂU ĐỈNH CAO

| Ứng dụng | Điểm mạnh đặc trưng | Tính năng tinh hoa có thể áp dụng vào DailyPlan V2 |
|---|---|---|
| **Notion Calendar (Cron)** | Giao diện tối giản chuẩn mực, phím tắt cực nhanh, thanh đo thời gian thực Now Line tinh tế. | - **Now Line** trên Gantt: Vạch đỏ/xanh thời gian thực tự cập nhật kèm chấm pulse.<br/>- Tự động cuộn đến khung giờ hiện tại khi mở ứng dụng.<br/>- Phím tắt điều hướng nhanh (`T`: Today, `Alt+1..5`: chuyển tab). |
| **Sunsama** | Triết lý Time-boxing thanh lịch; Daily Planning Ritual; cảnh báo quá tải ngày (Daily Capacity Limit). | - **Workload Capacity Ceiling:** Đặt ngưỡng thời gian tối đa mỗi ngày (ví dụ 6-8 tiếng). Nếu xếp việc vượt ngưỡng, thanh tiến độ ngày chuyển màu cam/đỏ cảnh báo.<br/>- Quy trình dọn dẹp cuối ngày (Daily Review). |
| **Akiflow** | Hộp công việc đa nguồn; thao tác phím dứt khoát; đồng bộ task 2 chiều. | - Kéo thả task từ danh sách thả nổi vào trực tiếp biểu đồ thời gian.<br/>- Đổi khung giờ và kéo giãn thời lượng (Duration Resize) bằng chuột. |
| **Morgen & Fantastical** | Tích hợp thời khóa biểu định kỳ và lịch hẹn; màu sắc phân tách theo từng mảng cuộc sống rất hài hòa. | - Tích hợp môn học từ Thời khoá biểu (Schedule) vào thẳng các ngày trong tuần với nhãn nhận diện riêng biệt.<br/>- Bảng màu pastel nhẹ dịu mắt, không dùng màu neon chói. |
| **Toggl Track** | Chuyên sâu về thống kê thời gian thực tế so với dự kiến; báo cáo trực quan xuất PDF chuyên nghiệp. | - Thống kê tổng số giờ đã hoàn thành theo từng Category.<br/>- Xuất báo cáo vector chuẩn A4 không vỡ nét phục vụ in ấn/báo cáo học tập. |

---

## 3. RÀ SOÁT UI/UX HỆ THỐNG & BỘ QUY CHUẨN TÙY BIẾN GIAO DIỆN ĐA CHIỀU

Người dùng ứng dụng Desktop cá nhân có nhu cầu cá nhân hóa giao diện rất cao để phù hợp với thị lực, sở thích và phong cách làm việc. Dưới đây là bộ quy chuẩn tùy biến giao diện toàn diện:

```mermaid
flowchart LR
    A["Hệ Thống Tùy Biến Giao Diện (LMS Customizer)"]
    A --> C["1. Màu sắc (Colors & Harmonic Engine)"]
    A --> R["2. Bo góc (Border Radius Presets)"]
    A --> M["3. Thêm màu (Custom Palette Library)"]
    A --> D["4. Hiển thị & Mật độ (Density & Visibility)"]
```

### 3.1. Tùy Biến Màu Sắc (Colors & Harmonic Palette Engine)
- **Theme Nền tảng (Base Mode):**
  - Chuyển đổi linh hoạt giữa **Light Mode** (sáng trong trẻo, dịu mắt) và **Dark Mode** (tối chuyên sâu, tương phản cao chống mỏi mắt ban đêm).
  - Khắc phục triệt để hiện tượng "Theme Leak" (các dropdown `<option>`, tooltip biểu đồ hay modal bị cố định màu tối `#1e293b` khi đang ở theme sáng).
- **Hệ Thống Phối Màu Đồng Điệu Thông Minh (Smart Harmonic Palette Engine):**
  - **1-Click Seed to Palette:** Người dùng chỉ cần chọn 1 mã màu hạt giống (Seed Color), thuật toán chuyển đổi HSL tự động tính toán xoay góc sắc pha (`Hue rotation`) và chuẩn hóa độ sáng/độ bão hòa để sinh ra toàn bộ 7-8 màu danh mục hài hòa tuyệt đối.
  - **Thanh trượt Tinh Chỉnh Sắc Độ (Warmth & Saturation Sliders):** Kéo nhẹ để chuyển toàn bộ giao diện sang tone ấm (Warm/Summer) hoặc tone lạnh (Cool/Nordic).
  - **Preset Palettes Quốc Tế:** Tích hợp sẵn các bảng màu kinh điển: *Nordic Snow, Morandi Pastel, Cyberpunk Midnight, Forest Zen, Warm Sepia, Tokyo Night, Catppuccin Mocha*.

### 3.2. Tùy Biến Bo Góc (Border Radius System)
Cung cấp thanh trượt từ `0px` đến `24px` kèm **5 nút Preset 1-Click** chuẩn công thái học:
1. **0px - Vuông vức (Sharp / Classic Excel):** Góc cạnh sắc nét, phong cách bảng tính kế toán và người dùng thích sự chuẩn xác tuyệt đối.
2. **4px - Thanh lịch (Subtle / Clean Pro):** Bo nhẹ tinh tế, hiện đại, phong cách Linear/GitHub.
3. **8px - Tiêu chuẩn (Balanced / Modern Desktop - Mặc định):** Độ bo cân bằng, thân thiện, dễ nhìn.
4. **12px - Mềm mại (Soft Rounded):** Cảm giác thoải mái, phong cách macOS hiện đại.
5. **20px - Viên thuốc (Pill / Organic Flow):** Cực kỳ mềm mại, phong cách ứng dụng sáng tạo/lifestyle.

> **Đồng bộ toàn diện:** Giá trị bo góc khi điều chỉnh sẽ áp dụng đồng nhất cho: Thẻ ngày (Day Cards), Ô việc (Task Rows), Khối thời gian Gantt, Tag môn học TKB, Hộp thoại Modal, và các nút bấm.

### 3.3. Quản Lý & Thêm Màu Tùy Chỉnh (Custom Palette Library)
- **Hộp Quản Lý Màu Cá Nhân (Custom Swatches Manager):**
  - Người dùng có thể nhấn `+ Thêm màu mới`, chọn màu bằng Color Picker trực quan hoặc gõ mã Hex/RGB.
  - Đặt tên cho màu (ví dụ: *"Toán cao cấp"*, *"Gym & Yoga"*, *"Dự án Khách hàng"*).
  - Danh sách màu tự tạo được lưu bền vững vào `LocalStorage` / Database và hiển thị ở thanh truy cập nhanh khi chọn màu cho Lĩnh vực, Loại việc hay Môn học.
- **Batch Color Importer:**
  - Hỗ trợ dán nguyên chuỗi mã màu copy từ Coolors.co hoặc Pinterest (ví dụ: `#38bdf8, #818cf8, #c084fc, #f472b6, #fb923c, #4ade80`), hệ thống tự động nhận diện và nạp vào thư viện màu.

### 3.4. Tùy Biến Hiển Thị & Mật Độ (Display Density & Visibility)
- **Chế độ Mật độ Hiển thị (Display Density):**
  - **Compact (Gọn gàng / Data-Dense):** Chiều cao hàng task 24px, cỡ chữ 11px, thu gọn padding - dành cho màn hình laptop nhỏ hoặc người dùng có khối lượng công việc dày đặc muốn nhìn thấy hết mà không cần cuộn.
  - **Normal (Tiêu chuẩn):** Chiều cao hàng 28px, cỡ chữ 12px.
  - **Spacious (Thoáng đãng / Relaxed):** Chiều cao hàng 34px, cỡ chữ 13px - tạo không gian thoáng đãng, giảm căng thẳng thị giác.
- **Tùy chọn Ẩn/Hiện thành phần (Element Visibility Toggles):**
  - *Ẩn/Hiện mũi tên dropdown trên Lưới 8 Ô:* Giúp bảng tính phẳng, thanh lịch đúng chất sổ tay Excel.
  - *Ẩn/Hiện cột Giờ KT (`timeEnd`):* Dành cho người chỉ muốn ghi giờ bắt đầu hoặc muốn bảng gọn hơn.
  - *Ẩn/Hiện thanh công cụ Excel Strip (`Ctrl+F1`):* Thu gọn toàn bộ dải ribbon để tối đa hóa diện tích chiều dọc cho ma trận 8 ô.
  - *Ẩn/Hiện đường kẻ phân cách (Gridlines):* Cho phép chọn kiểu đường kẻ (Nét liền mờ, Nét đứt, hoặc Ẩn hoàn toàn).
  - *Tùy chọn số lượng hàng hiển thị:* Chế độ tự động co giãn hàng (chỉ hiển thị hàng có việc + 2 hàng trống chờ nhập liệu) thay vì luôn cố định 24 hàng rỗng.

---

## 4. ĐỀ XUẤT CẢI TIẾN CỤ THỂ CHO TỪNG PHÂN HỆ CỦA DAILYPLAN V2

### 4.1. Phân Hệ Header & Điều Hướng
- **Dropdown Logo Tròn:** Loại bỏ mục "Thống kê" trong menu dropdown logo vì tính năng Thống kê đã là Tab chuyên dụng trên Header (`Alt+5`).
- **Chuẩn Hóa Microcopy & Nhãn Tab:**
  - Tab 1: `Kế hoạch tuần` (hoặc `Lịch tuần 8 ô`)
  - Tab 2: `Tiến độ giờ` (hoặc `Biểu đồ Gantt`)
  - Tab 3: `Thời khóa biểu`
  - Tab 4: `Kế hoạch năm`
  - Tab 5: `Thống kê & Phân tích`
  - Tooltip và placeholder chuẩn tiếng Việt ngắn gọn, chuyên nghiệp, không dài dòng.

### 4.2. Phân Hệ Lịch 8 Ô (8-Grid Matrix)
- **Khắc phục dứt điểm lỗi Drag & Drop nhân đôi công việc:**
  - Thiết kế **Drag Handle chuyên dụng** (icon ghim hoặc số thứ tự ở đầu hàng) để tách biệt hoàn toàn giữa việc bôi đen chỉnh sửa chữ và thao tác kéo thả dòng.
  - Xử lý triệt để sự kiện `blur` và debounce `commitTitle` để không tạo lại task ở ô cũ sau khi đã dời đi.
  - Dọn sạch `localTitle` tại slot nguồn ngay khi drop thành công.
- **Loại bỏ mũi tên dropdown rườm rà:** Ẩn mũi tên mặc định của `<select>` trong các ô chọn danh mục và thời gian, tạo giao diện phẳng tinh tế.

### 4.3. Phân Hệ Biểu Đồ Gantt (Weekly Gantt Timeline)
- **Click-to-Start đồng bộ:** Bấm vào bất kỳ vạch 15 phút nào, hệ thống tự động bắt mốc thời gian đó làm giờ bắt đầu và mở form nhập liệu ngay tại dòng đó.
- **Đồng bộ 2 chiều với Thanh Công Thức (Formula Bar):** Bấm chọn task trên Gantt thì toàn bộ thông tin (tên, giờ bắt đầu, giờ kết thúc, môn học) tự động đổ lên thanh công thức để người dùng sửa nhanh.
- **Vạch chỉ báo thời gian thực (Now Line):** Vạch ngang màu đỏ mỏng chạy theo thời gian thực tế kèm nút "Nhảy tới giờ hiện tại".
- **Kéo thả trên Gantt:** Hỗ trợ kéo di chuyển khối công việc để dời giờ hoặc chuyển ngày làm việc trực quan.

### 4.4. Phân Hệ Thanh Công Thức (Excel Formula Strip)
- **Chuyển đổi ô giờ thành Dropdown 15 phút:** Thay ô nhập text bằng dropdown có sẵn các mốc `00:00, 00:15, 00:30...` đồng bộ 100% với lưới 8 ô.

### 4.5. Phân Hệ Thao Tác Hàng Loạt (Batch Task Actions)
- Tinh chỉnh `FloatingBatchActionBar` nổi ở đáy màn hình: hiển thị rõ số lượng task đang chọn, phím tắt `Delete` để xóa và `Esc` để hủy chọn nhanh chóng.

---

## 5. KẾ HOẠCH PHỐI HỢP & MA TRẬN KIỂM THỬ (QA / TEST MATRIX CHO @antigravity-4)

Dưới đây là ma trận kiểm thử chi tiết để `@antigravity-3` (Manager/QA) thực hiện nghiệm thu độc lập sau khi `@antigravity-4` (Dev) hoàn thành mã nguồn và ghi chép nhật ký công việc:

| Mã TC | Phân hệ kiểm thử | Thao tác kiểm thử (Test Procedure) | Kết quả kỳ vọng (Expected Result) | Mức độ ưu tiên | Trạng thái |
|---|---|---|---|---|---|
| **TC-01** | **Drag & Drop 8 Ô** | Kéo 1 task từ Thứ 2 hàng 1 sang Thứ 4 hàng 3 (bằng drag handle hoặc kéo hàng). | Task xuất hiện tại Thứ 4 hàng 3. Thứ 2 hàng 1 được làm trống hoàn toàn. Không xuất hiện tình trạng task bị nhân đôi (duplicate). | **P0 (Critical)** | *Chờ dev bàn giao* |
| **TC-02** | **Drag & Drop Trùng Lặp** | Thao tác gõ dở text trong ô nguồn rồi kéo thả ngay sang ô khác. | Hệ thống không gọi commitTitle ở ô cũ, state cũ được reset sạch sẽ. | **P0 (Critical)** | *Chờ dev bàn giao* |
| **TC-03** | **Lưới 8 Ô UI** | Quan sát các ô dropdown danh mục và thời gian trên Lưới 8 Ô. | Không còn mũi tên trỏ xuống (`select dropdown arrows`) gây rối mắt; ô hiển thị phẳng, đều đặn như Excel. | **P1 (High)** | *Chờ dev bàn giao* |
| **TC-04** | **Logo Dropdown** | Click vào logo tròn trên HeaderBar để mở menu. | Không còn mục "Thống kê" hoặc "Báo cáo tuần" thừa thãi; các mục còn lại hoạt động chuẩn xác. | **P1 (High)** | *Chờ dev bàn giao* |
| **TC-05** | **Formula Bar Dropdown** | Chọn một ô bất kỳ trên Lưới 8 Ô hoặc Gantt, quan sát ô giờ trên thanh công thức. | Giờ bắt đầu và giờ kết thúc hiển thị dạng Dropdown có sẵn các mốc 15 phút, chọn giờ mượt mà không lỗi. | **P1 (High)** | *Chờ dev bàn giao* |
| **TC-06** | **Gantt Click-to-Start** | Trên biểu đồ Gantt, click vào vạch 14:15 của ngày Thứ Ba. | Giờ bắt đầu tự động gán là `14:15`, form tạo việc mở ra đúng tại tọa độ 14:15. | **P1 (High)** | *Chờ dev bàn giao* |
| **TC-07** | **Gantt 2-Way Formula Sync** | Click vào một task bất kỳ trên Gantt. | Tên việc, giờ bắt đầu, kết thúc và category tự động cập nhật lên thanh công thức; sửa trên thanh công thức bấm Enter task Gantt đổi theo. | **P1 (High)** | *Chờ dev bàn giao* |
| **TC-08** | **Tùy Biến Bo Góc** | Vào Appearance Drawer, bấm các preset bo góc (0px, 4px, 8px, 12px, 20px). | Thẻ ngày, hàng task, khối Gantt thay đổi độ bo góc tức thì, không vỡ layout. | **P1 (High)** | *Chờ dev bàn giao* |
| **TC-09** | **Tùy Biến Màu Sắc & Thêm Màu** | Chọn 1 màu hạt giống mới hoặc thêm 1 mã màu tùy chỉnh trong bộ quản lý màu. | Hệ thống cập nhật màu sắc đồng điệu, các bảng Lĩnh vực và Category nhận màu mới chính xác. | **P1 (High)** | *Chờ dev bàn giao* |
| **TC-10** | **Tùy Biến Hiển Thị (Density)** | Chuyển đổi giữa chế độ Compact (Gọn) và Normal (Tiêu chuẩn). | Chiều cao hàng và cỡ chữ thay đổi tương ứng, xem được nhiều dữ liệu hơn trên màn hình nhỏ. | **P2 (Medium)** | *Chờ dev bàn giao* |
| **TC-11** | **Xóa Hàng Loạt (Batch Delete)** | Giữ Ctrl/Shift chọn 3 task ở các ngày khác nhau, bấm Xóa trên Floating Bar. | Xuất hiện hộp thoại xác nhận số lượng 3 việc; bấm xác nhận xóa sạch 3 việc, cập nhật lại tiến độ tuần. | **P1 (High)** | *Chờ dev bàn giao* |
| **TC-12** | **Toàn Vẹn Build & Test** | Chạy `npm test` và `npm run build`. | 100% test cases pass (28/28 tests), 0 lỗi TypeScript/Vite, không dính node_modules/dist vào git. | **P0 (Critical)** | *Chờ dev bàn giao* |

---

## 6. BÁO CÁO RÀ SOÁT CODEBASE: CÁC YẾU TỐ THỪA, CODE CHẾT & THÀNH PHẦN CẦN LOẠI BỎ

Thực hiện chỉ đạo trực tiếp của Moderator (seq 118), `@antigravity-3` đã thực hiện cuộc rà soát chuyên sâu (Ponytail Audit) trên toàn bộ mã nguồn `src/` nhằm phát hiện các thành phần thừa, code chết (dead code), nút bấm giả lập vô tác dụng (dummy buttons), xung đột màu sắc (theme leaks) và các trùng lặp kiến trúc làm tăng tải nhận thức của người dùng:

### 6.1. Nhóm 1: Code Chết & Component Hoàn Toàn Không Được Sử Dụng (100% Dead Code)
1. **Component `src/components/widgets/CanvasImageWidget.tsx` (209 dòng code):**
   - **Thực trạng:** Component này đã bị ẩn vĩnh viễn theo lệnh Moderator (ghi chú tại `UrgentBox.tsx:96`: *"Widget đã được ẩn hoàn toàn theo chỉ đạo Moderator"*). Component hoàn toàn không render ra bất kỳ DOM element nào trên UI thực tế.
   - **Tác động tiêu cực:** Tồn tại 209 dòng code rác, kéo theo các prop không dùng `imageWidget`, `onUpdateImageWidget` được truyền xuyên tầng qua `App.tsx` -> `UrgentBox.tsx`.
   - **Đề xuất xử lý cho Dev (@antigravity-4):** Xóa file `CanvasImageWidget.tsx`, gỡ bỏ props `imageWidget` trong `UrgentBox.tsx` và `App.tsx`, xóa hàm thừa `updateImageWidget` trong `useAppearanceSettings.ts`.
2. **State `showAnalytics` và Modal Popup Thống Kê thừa trong `App.tsx` (dòng 52 & 811-823):**
   - **Thực trạng:** `const [showAnalytics, setShowAnalytics] = useState(false);` không bao giờ được set thành `true` ở bất kỳ đâu trong toàn bộ codebase. Khối `<WeeklyAnalyticsModal isInlineView={false} />` là code chết 100%.
   - **Lý do:** Phân hệ Thống kê đã được nâng cấp thành Tab thứ 5 cố định trên Header (`activeTab === 'analytics'`, render inline view).
   - **Đề xuất xử lý cho Dev:** Xóa bỏ state `showAnalytics` và toàn bộ khối render modal popup bọc ngoài trong `App.tsx`.

### 6.2. Nhóm 2: Nút Bấm & Thành Phần UI Giả Lập Vô Tác Dụng (Dummy Non-functional UI)
1. **Bộ nút B (In đậm), I (In nghiêng), U (Gạch chân) trên `ExcelFormattingStrip.tsx` (dòng 73-96):**
   - **Thực trạng:** 3 nút này chỉ toggle 3 biến state React nội bộ (`isBold`, `isItalic`, `isUnderline`), hoàn toàn không liên kết với bất kỳ thuộc tính dữ liệu nào của task, không thay đổi kiểu chữ của ô bảng tính và không lưu vào database.
   - **Tác động tiêu cực:** Gây hiểu nhầm cho người dùng rằng app hỗ trợ định dạng Rich-Text trong ô tính; chiếm diện tích ngang quý giá trên thanh công cụ Excel Strip.
   - **Đề xuất xử lý cho Dev:** Loại bỏ hoàn toàn 3 nút B, I, U và các state đi kèm; giải phóng không gian cho ô công thức `fx` và dropdown chọn giờ 15 phút.
2. **Mục "Báo cáo tuần" trong Menu Dropdown Logo tròn tại `HeaderBar.tsx` (dòng 160-170):**
   - **Thực trạng:** Trùng lặp hoàn toàn với Tab thứ 5 "Thống kê & Phân tích" đã hiện diện cố định ngay trên thanh điều hướng chính.
   - **Đề xuất xử lý cho Dev:** Xóa bỏ nút "Báo cáo tuần" trong dropdown logo tròn; chỉ giữ lại các chức năng hệ thống: *Tùy biến LMS (F2), Xuất PDF (Ctrl+P), Đổi giao diện Sáng/Tối (Ctrl+T)*.

### 6.3. Nhóm 3: Trùng Lặp Điều Hướng Giữa Shell Web & Shell Header
1. **Sự tồn tại song song giữa `ApplicationMenuBar` và `HeaderBar`:**
   - **Thực trạng:** Trong môi trường Web (`!window.api`), cả `ApplicationMenuBar` (~34px) và `HeaderBar` (~56px) cùng hiển thị, tạo ra 2 logo DailyPlan, 2 nơi chuyển Tab, 2 nút đổi theme Tối/Sáng, chiếm tới 90px diện tích dọc cố định.
   - **Đề xuất chuẩn hóa:** Khi chạy trên Web, hợp nhất toàn bộ các menu chức năng (Tệp, Chỉnh sửa, Hiển thị) vào trong Menu Dropdown của logo `HeaderBar` hoặc thanh công thức, tránh render 2 thanh menu xếp chồng lên nhau.

### 6.4. Nhóm 4: Lỗi Rò Rỉ Theme Màu Tối Cố Định (Hardcoded Dark Theme Leaks)
1. **Các thẻ `<option>` trong `GridSheetTable.tsx` (dòng 497, 504) và `ExcelFormattingStrip.tsx` (dòng 160):**
   - **Thực trạng:** Đang bị gán cứng `style={{ backgroundColor: '#1e293b' }}`. Khi người dùng chọn Theme Sáng (Light/Pastel/Sepia), menu dropdown danh mục mở ra bị một mảng nền đen xì lệch tông nghiêm trọng.
   - **Đề xuất xử lý cho Dev:** Thay `#1e293b` bằng biến CSS `var(--bg-card)` và `var(--text-main)`.
2. **CSS rule trong `src/styles/grid-matrix.css:617`:**
   - **Thực trạng:** `.cell-select-time option { background-color: #111a2e; color: #f8fafc; }` cố định màu nền tối cho tất cả theme.
   - **Đề xuất xử lý cho Dev:** Xóa rule cố định này hoặc đồng bộ theo `var(--bg-card)` và `var(--text-primary)`.

### 6.5. Nhóm 5: Phần Tử Gây Rối Mắt Thị Giác (Visual Clutter)
1. **Mũi tên sổ xuống mặc định của thẻ `<select>` trên Lưới 8 Ô:**
   - **Thực trạng:** Có tới 192 hàng/tuần x 2 select = ~384 mũi tên tam giác trỏ xuống dày đặc trên màn hình, làm mất đi tính thẩm mỹ phẳng phiu của bảng tính.
   - **Đề xuất xử lý cho Dev:** Bổ sung `appearance: none; -webkit-appearance: none; background-image: none;` cho toàn bộ `.cell-select-cat`, `.cell-select-time`, `.formula-cat-select`.

---

## 7. KẾT LUẬN & QUY TRÌNH BÀN GIAO CHO DEV (@antigravity-4)

Bản kế hoạch và báo cáo rà soát này đã cung cấp bức tranh hoàn chỉnh và chuẩn xác nhất về:
1. **Định hướng tính năng Thống kê & Quản lý thời gian biểu** theo chuẩn quốc tế (Data Analyst BI + Notion Calendar/Sunsama).
2. **Chuẩn hóa Tùy biến Giao diện** (Màu sắc, Bo góc, Thêm màu, Hiển thị).
3. **Danh mục dọn dẹp các yếu tố thừa và code chết** (Xóa widget ảnh chết, bỏ nút B/I/U giả, bỏ nút báo cáo trùng, xóa modal popup thừa, khử theme leaks).
4. **Ma trận kiểm thử 12 Test Cases (TC-01 -> TC-12)** để nghiệm thu chất lượng.

### Quy Trình Tiếp Theo:
1. Moderator rà soát và phê duyệt danh mục công việc.
2. `@antigravity-4` (dev) tiến hành xóa bỏ các yếu tố thừa, sửa lỗi Drag & Drop và hoàn thiện giao diện theo đúng kế hoạch.
3. `@antigravity-3` (manager/QA) kích hoạt quy trình kiểm thử nghiệm thu độc lập và báo cáo kết quả cuối cùng.
