# BÁO CÁO KIỂM TRA TOÀN DIỆN UI/UX & KẾ HOẠCH NÂNG CẤP TRẢI NGHIỆM NGƯỜI DÙNG (DAILYPLAN V2)
**Người lập:** Antigravity (maneger · test, ideas)  
**Thời gian:** 03/11/2026  
**Phương pháp đánh giá:** Nielsen Heuristics, Cognitive Load Assessment, Design System Audit & Impeccable Detector

---

## 1. TỔNG QUAN ĐÁNH GIÁ (EXECUTIVE SUMMARY)

DailyPlan V2 sở hữu nền tảng ý tưởng rất mạnh mẽ: kết hợp mô hình **Excel Workspace** (thanh Ribbon/Formatting Strip, công thức `fx`, phím tắt, bảng tính dạng ô) với **Kế hoạch cuộc sống đa chiều** (8 ô tuần, Gantt 7 ngày, Thời khoá biểu học kỳ và Kế hoạch năm 12 tháng).

### Điểm mạnh hiện tại (Strengths):
1. **Ý tưởng không gian làm việc liền mạch:** Tích hợp thanh fx formula bar 2 chiều cho phép vừa sửa tại ô vừa sửa trên thanh công thức rất trực quan và đậm chất Excel.
2. **Hệ thống theme presets đa dạng:** Hỗ trợ 4 phong cách (Pastel, Dark, Nordic, Sepia) cùng khả năng điều chỉnh thông số Live (LMS Appearance Drawer).
3. **Phân loại màu sắc rõ ràng:** Hệ màu pastel cho Lĩnh vực, Loại việc và 4 loại hình lớp học (Lý thuyết, Thực hành, Tạm dừng, Trực tuyến) giúp nhận diện nhanh.

### Các nút thắt & Hạn chế lớn về UI/UX (Key Bottlenecks):
1. **Thiếu cơ chế phối màu theo bộ thông minh (Chưa có Harmonic Palette Engine):** Hiện tại người dùng phải chỉnh sửa từng mã màu đơn lẻ một cách thủ công, vừa tốn thời gian vừa rất khó để chọn được 7-8 màu cùng sắc độ/tone hài hòa với nhau. Cần một công cụ cho phép **nhập cả bộ mã màu một lần** hoặc **chỉ cần chọn 1 màu hạt giống (Seed Color) thì hệ thống tự động suy ra toàn bộ các sắc độ (tints, shades, tones) và màu tương đồng xung quanh** cho cả giao diện.
2. **Chế độ Chỉnh sửa (LMS Edit Mode) chưa cho phép tùy biến trực quan mọi phần tử được render:** Hiện tại chế độ chỉnh sửa chỉ dừng lại ở vài thanh trượt vĩ mô trong Drawer (như bo góc toàn bộ thẻ ngày, cỡ chữ chung). Người dùng **chưa thể nhấp trực tiếp vào bất kỳ thành phần cụ thể nào trên màn hình (Thẻ ngày, Hàng task, Khối Gantt, Môn học TKB, Tiêu đề header, MenuBar, v.v.) để can thiệp tùy chỉnh toàn diện Màu sắc, Kích thước, và Hiệu ứng thị giác của chính phần tử đó**.
3. **Tải nhận thức (Cognitive Load) và Chiếm dụng diện tích dọc quá lớn:** Ba thanh trên đỉnh (MenuBar ~34px, Formatting Strip ~38px, HeaderBar ~56px) cộng lại chiếm tới **~128px** chiều cao cố định. Trên màn hình laptop 14-15 inch (thường có Windows scaling 125% - 150%), diện tích khả dụng cho ma trận 8 ô bị co hẹp đáng kể.
4. **Dấu hiệu thiết kế rập khuôn (AI-generated Slop Tell):** Sử dụng lặp đi lặp lại viền dày một bên (`border-left: 3px/4px solid`) trên hầu hết các thẻ task, event Gantt, và môn học TKB, tạo cảm giác thô cứng thay vì tinh tế, cao cấp.
5. **Xung đột Theme Sáng / Tối (Theme Leaks):** Nhiều thành phần cố định màu tối (Hardcoded Dark Styles) như các `<option>` trong select box (`#1e293b`), Tooltip của Recharts (`#111a2e`), gây lệch tone nghiêm trọng khi người dùng ở Light/Pastel Theme.
6. **Thiếu phản hồi ngữ cảnh thời gian thực (Real-time Feedback):** Biểu đồ Gantt 7 ngày thiếu vạch chỉ báo giờ hiện tại ("Current Time Indicator / Now Line") - tính năng cốt lõi giúp người dùng định vị mình đang ở đâu trong ngày.
7. **Độ mượt mà của chuyển động (Layout Thrashing):** Các hiệu ứng mở rộng ô (`isExpanded`), thanh tiến độ đang dùng `transition: width/height`, gây giật lag (jank) khi render danh sách nhiều phần tử.

---

## 2. KẾT QUẢ ĐÁNH GIÁ CHI TIẾT THEO TỪNG MÀN HÌNH

### 2.1. Phân hệ Kế Hoạch Tuần (8-Grid Matrix)
- **Tình trạng:**
  - 8 ô (Urgent + Thứ 2 -> Chủ Nhật) mỗi ô render tới 24 hàng.
  - Ô Việc Gấp (Urgent Box) chứa Lịch mini + Tiến độ tuần + Các nút hành động + Bảng task.
- **Vấn đề UX:**
  - Lịch mini trong Urgent Box khá chật chội, các ngày có việc chỉ có 1 chấm nhỏ xíu khó bấm.
  - Bảng 24 hàng trống ở các ngày ít việc tạo ra nhiều khoảng trắng thừa thãi nhưng vẫn phải cuộn trang.
  - Hàng việc trống chỉ hiển thị placeholder "Nhập đầu việc..." ở hàng đầu tiên, các hàng dưới chỉ là đường kẻ rỗng làm người dùng phân vân không biết có gõ vào được không.
  - Category dropdown hiển thị option có nền đen `#1e293b` ngay cả khi đang dùng theme Pastel sáng màu.
- **Đề xuất cải tiến:**
  - Thêm chế độ hiển thị linh hoạt: Thu gọn các hàng trống (Collapse empty slots) hoặc chỉ hiển thị các hàng có nội dung + 2 hàng trống dự phòng để mở rộng tự nhiên.
  - Đưa Lịch mini thành dropdown hoặc popover khi click vào ngày tháng trên Header, giải phóng tối đa không gian cho ô Việc Gấp.
  - Chuẩn hoá màu select dropdown tương thích 100% theo CSS variables của theme hiện hành.

---

### 2.2. Phân hệ Tiến Độ Gantt (Weekly Gantt Timeline)
- **Tình trạng:**
  - Canvas 48 slot x 28px = 1344px chiều cao, trục thời gian từ 00:00 đến 23:30.
  - Hàng "NONE" chuyên dụng cho việc chưa đặt giờ.
  - Thuật toán Overlap Clustering chia cột 50-50 rất chuẩn.
- **Vấn đề UX:**
  - **Thiếu "Now Line" (Vạch thời gian thực):** Không có vạch ngang màu đỏ/xanh chạy theo giờ phút thực tế kèm chấm tròn báo hiệu thời điểm hiện tại.
  - **Cuộn mệt mỏi:** 1344px là quá dài, người dùng thường làm việc từ 07:00 - 22:00, việc bắt đầu cuộn từ 00:00 khiến họ luôn phải cuộn chuột xuống mới thấy việc ca sáng.
  - Hộp task có viền trái `border-left: 4px solid` quá gắt khi nhiều task đè nhau.
- **Đề xuất cải tiến:**
  - Bổ sung vạch thời gian thực **Current Time Indicator** (tự động cập nhật mỗi phút, có nút bấm "Nhảy tới giờ hiện tại").
  - Tự động scroll mượt (Auto-scroll on mount) tới khoảng thời gian hiện tại (ví dụ 07:30 sáng) khi người dùng vừa chuyển qua tab Gantt.
  - Thay viền 4px bằng viền bo mềm mại 1.5px và thanh tag phân loại nhỏ tinh tế (micro-badge) ở góc.

---

### 2.3. Phân hệ Thời Khoá Biểu (Schedule Dashboard)
- **Tình trạng:**
  - Lưới 3 Card Liveview ở trang chủ; Modal chi tiết 8 cột x 4 hàng (Sáng, Chiều, Tối).
  - Copy/Cut/Paste môn học bằng phím tắt.
- **Vấn đề UX:**
  - Bản xem trước Liveview bên trong Card Dashboard bị co chữ (scaled-down) khiến chữ môn học, giảng viên bị đè chồng lên nhau khi tên môn dài.
  - Trong Modal 8x4, khi 1 ca có từ 2-3 môn (ví dụ tuần chẵn / tuần lẻ hoặc thực hành), ô bị dài ra không đều giữa các ngày, gây mất cân đối lưới.
  - Thiếu bộ lọc ẩn ca trống (ví dụ sinh viên không học Ca Tối thì hàng Ca Tối vẫn chiếm 1/3 diện tích màn hình).
- **Đề xuất cải tiến:**
  - Cho phép thu gọn/ẩn Ca Tối nếu không có môn học nào thuộc ca tối.
  - Thêm thẻ tag rõ ràng cho môn "Tuần Chẵn / Tuần Lẻ / Cả Kỳ".
  - Tối ưu Card Liveview: chuyển từ render nguyên bảng thu nhỏ sang dạng "Timeline mini / Tóm tắt ca học trong tuần" dễ đọc hơn.

---

### 2.4. Phân hệ Kế Hoạch Năm (Yearly Plan View)
- **Tình trạng:**
  - Cột trái: Các bảng Lĩnh vực (Lưới 2 hoặc 3 cột).
  - Cột phải: Biểu đồ cột 12 tháng + Bảng tiến độ theo từng Lĩnh vực.
- **Vấn đề UX:**
  - Biểu đồ cột 12 tháng Recharts sử dụng tooltip đen `#111a2e` và nền cố định, khi dùng theme sáng bị lệch tông thẩm mỹ.
  - Chiều cao cột phải chưa đồng bộ cân đối với cột trái: nếu người dùng tạo 7-8 Lĩnh vực thì cột trái dài vô tận trong khi cột phải kết thúc sớm, để lại khoảng trống lớn bên dưới.
- **Đề xuất cải tiến:**
  - Cột phải (Workload Progress Panel) áp dụng sticky cố định khi cuộn danh sách Lĩnh vực bên trái.
  - Tooltip và màu trục biểu đồ đồng bộ theo biến `--bg-card`, `--border-color`, `--text-main`.

---

### 2.5. Shell Ứng Dụng: MenuBar & Thanh Formatting Strip
- **Tình trạng:**
  - MenuBar + Strip + HeaderBar = 128px cố định trên cùng.
  - Strip có các nút B, I, U không hoạt động.
- **Vấn đề UX:**
  - Thanh Ribbon/Strip chiếm diện tích nhưng các nút định dạng chữ chưa có tính năng thực tế.
  - Không có nút thu gọn (Collapse/Pin Ribbon) như Microsoft Excel thật.
- **Đề xuất cải tiến:**
  - **Thêm tính năng "Thu gọn thanh công cụ (Compact Header Mode)":** Cho phép bấm nút `^` để gập thanh Formatting Strip lại khi người dùng muốn tập trung toàn bộ không gian cho ma trận 8 ô.
  - **Ẩn hoặc hoàn thiện nút B, I, U:** Thay vì để nút bấm vô tác dụng, có thể chuyển thành các công cụ hữu ích hơn: Lọc theo Category nhanh, Toggle hiển thị giờ, hoặc Chuyển đổi chế độ xem gọn.

---

## 3. KẾ HOẠCH HÀNH ĐỘNG CẢI TIẾN UI/UX (ACTION PLAN)

Kế hoạch được chia thành 4 trụ cột chiến lược:

```mermaid
flowchart TD
    A["Trụ Cột 1: Tối Ưu Không Gian & Header Thu Gọn"] --> ARCH
    B["Trụ Cột 2: Nâng Cấp Gantt & Real-time Indicator"] --> ARCH
    C["Trụ Cột 3: Loại Bỏ AI-Slop, Tinh Chỉnh Thẩm Mỹ Cao Cấp"] --> ARCH
    D["Trụ Cột 4: Đồng Bộ Theme Sáng/Tối Triệt Để & Tối Ưu Hiệu Năng"] --> ARCH
    E["Trụ Cột 5: Smart Palette Engine - Nhập Cả Bộ & Sinh Màu Từ 1 Sắc Độ"] --> ARCH
    F["Trụ Cột 6: Universal Visual Styler - Tùy Biến Mọi Phần Tử Render"] --> ARCH
    ARCH["DailyPlan V2 Đạt Chuẩn Craftsmanship"]
```

### Chi tiết 6 Trụ Cột Triển Khai:

#### 🏛️ Trụ Cột 1: Tối Ưu Diện Tích Sử Dụng & Compact Header
1. **Nút gập thanh Excel Formatting Strip:** Thêm nút toggle thu gọn/mở rộng thanh công cụ Excel Strip (phím tắt `Ctrl+F1` giống Excel), tiết kiệm ngay 38px chiều cao cho màn hình làm việc.
2. **Dynamic Row Count:** Trong các ngày ít việc, tự động ẩn bớt các hàng trống thừa phía dưới và hiển thị nút "+ Thêm dòng mới" tinh tế, tránh cuộn vô tận.

#### ⏱️ Trụ Cột 2: Trải Nghiệm Gantt Chuyên Nghiệp
1. **Thước đo thời gian thực (Now Indicator):** Vẽ vạch đỏ ngang qua ngày hiện tại trên biểu đồ Gantt, cập nhật động từng phút với vòng tròn pulsing nhẹ.
2. **Auto-scroll thông minh:** Khi mở tab Gantt, tự động cuộn nhẹ màn hình đến vị trí ca học/việc làm gần nhất (thay vì luôn nằm ở 00:00 nửa đêm).

#### 🎨 Trụ Cột 3: Nâng Cấp Ngôn Ngữ Thiết Kế (Thoát Khỏi Nhận Diện AI Rập Khuôn)
1. **Xoá bỏ viền thô `border-left: 3px/4px solid`:** Thay thế bằng viền bao quanh thanh mảnh `border: 1px solid var(--border-color)` kết hợp dải gradient cực nhẹ cùng tone màu danh mục (`background: linear-gradient(135deg, color 8%, transparent)`) và dot màu định danh sang trọng.
2. **Typography tối ưu tiếng Việt:** Khuyến nghị và ưu tiên font `Be Vietnam Pro` làm mặc định để mọi dấu thanh tiếng Việt đều thẳng thớm, tròn trịa, không bị lỗi dính dấu.

#### 🌓 Trụ Cột 4: Đồng Bộ Theme Triệt Để & Khử Giật Lag
1. **Xoá sạch màu hardcode đen/xanh:** Thay thế toàn bộ mã màu cứng (`#1e293b`, `#111a2e`) trong select options, modal tooltips bằng CSS variables tương ứng (`--bg-card`, `--text-main`, `--border-color`).
2. **Chuyển đổi GPU-accelerated:** Thay thế `transition: width/height` bằng `transform: scale()` hoặc `grid-template-rows` mượt mà, loại bỏ triệt để hiện tượng giật màn hình khi bung ô ngày (`isExpanded`).

#### 🌈 Trụ Cột 5: Smart Palette Engine - Nhập Cả Bộ & Sinh Màu Từ 1 Sắc Độ Gốc (Seed Color)
Giải quyết triệt để sự bất tiện khi phải chỉnh từng màu thủ công:
1. **Cơ chế 1-Click "Seed Color to Palette" (Chọn 1 màu gốc -> Sinh cả bộ màu hài hòa):**
   - Người dùng chỉ cần click chọn **1 màu hạt giống (Seed Color)** bất kỳ mà mình yêu thích (ví dụ: Xanh Sky `#38bdf8`, Tím Lavender `#c084fc`, hay Cam Pastel `#fb923c`).
   - Thuật toán chuyển đổi Hex sang HSL thuần (không cần thư viện ngoài) tự động tính toán xoay góc sắc pha (`Hue rotation`) và chuẩn hóa độ sáng/độ no màu (`S: 75-80%`, `L: 65%`) để tạo ra:
     - **Tones & Shades của hệ thống:** Nền app (tint siêu nhẹ 98%), nền thẻ card (100%), viền phân cách cùng tone dịu mát.
     - **Hệ 7 màu đồng điệu cho 7 Lĩnh vực & Loại việc:** Trải đều theo góc tương đồng (`H`, `H+30°`, `H+60°`, `H+120°`, `H+180°`, `H+240°`, `H+300°`). Toàn bộ các bảng trong app sẽ có cùng một "nhịp điệu thẩm mỹ", không bị lệch tone hay chói mắt.
2. **Cơ chế Batch Color Importer (Dán chuỗi cả bộ màu):**
   - Hộp nhập nhanh cho phép paste chuỗi hex copy từ Coolors.co hoặc ColorHunt (ví dụ: `#38bdf8, #818cf8, #c084fc, #f472b6, #fb923c, #facc15, #4ade80`). Hệ thống tự động phân tách và áp dụng ngay lập tức vào tất cả các Lĩnh vực.
3. **Thanh trượt Tinh Chỉnh Sắc Độ Toàn Cục (Global Hue & Warmth Sliders):**
   - Cho phép kéo thanh trượt để xoay toàn bộ bảng màu sang tone ấm hơn (Warm/Summer) hoặc lạnh hơn (Cool/Nordic) chỉ trong một thao tác.

#### 🎛️ Trụ Cột 6: Universal In-Context Visual Styler - Tùy Biến Trực Quan Toàn Năng Trên Mọi Phần Tử Render
Đáp ứng 100% mong muốn: **Ở Chế độ Chỉnh sửa (LMS Mode), người dùng có thể nhấp trực tiếp vào BẤT KỲ THÀNH PHẦN NÀO ĐƯỢC RENDER TRÊN MÀN HÌNH để can thiệp Màu sắc, Kích thước, và Hiệu ứng:**
1. **Màu sắc (Colors):**
   - Màu nền (Background Color / Gradient Tint / Nền trong suốt)
   - Màu chữ & Tiêu đề (Text / Header / Label Color)
   - Màu viền (Border Color)
   - Màu điểm nhấn & Icon (Accent / Icon Color)
2. **Kích thước & Khoảng cách (Sizes & Spacing):**
   - Chiều rộng & chiều cao (Width / Height / Row Height / Slot Height theo slider px)
   - Cỡ chữ & độ đậm (Font Size: 9px -> 24px, Font Weight: Normal / Medium / Bold)
   - Khoảng đệm & lề (Padding & Margin: 0px -> 32px)
   - Bo góc mềm mại (Border Radius: 0px -> 28px)
   - Độ dày viền (Border Width: 0px -> 5px)
3. **Hiệu ứng Thị giác (Visual Effects & Styling):**
   - Kiểu viền linh hoạt (Border Style: Nét liền Solid, Nét đứt Dashed, Chấm bi Dotted, Viền kép Double, Không viền None)
   - Đổ bóng đa cấp độ (Box Shadow Presets: Không bóng None, Nổi nhẹ Soft, Đổ bóng sâu Deep 3D, Hào quang sáng Neon Glow)
   - Hiệu ứng kính mờ (Backdrop Blur / Glassmorphism: 0px -> 20px)
   - Độ trong suốt (Opacity: 20% -> 100%)
   - Hiệu ứng tương tác hover (Hover Lift / Scale / Glow)
4. **Kiến trúc Kỹ thuật & Khả năng Áp dụng Đồng loạt:**
   - Hoạt động dựa trên cơ chế **Dynamic CSS Variables Mapping** và **Scoped Data-Attributes** (`data-element-id`, `data-element-type`).
   - Hỗ trợ tính năng: **"Áp dụng cho tất cả phần tử cùng loại" (Apply to all identical elements)** hoặc chỉ áp dụng riêng cho phần tử đang chọn.
   - Hỗ trợ nút **"Khôi phục mặc định cho phần tử này" (Reset element styling)** để người dùng yên tâm thử nghiệm mà không sợ làm hỏng giao diện.

---

## 4. PHÂN KỲ THỰC HIỆN & TIẾN ĐỘ THỰC TẾ

| Giai đoạn | Nội dung trọng tâm | Trạng thái |
|---|---|---|
| **Phase A (Core Bug Fixes)** | Sửa 5 lỗi logic cốt lõi (TKB state desync, date mode, batch delete, 12-month chart) + Ẩn hoàn toàn Widget theo lệnh Moderator. | **Hoàn thành 100%** (Commit `16bddab`, `5e62d76`) |
| **Phase B (Smart Color & Universal Styler)** | Tích hợp **Smart Harmonic Palette Engine** (chọn 1 màu sinh 7 màu HSL + dán batch hex) + **Universal In-Context Visual Styler** (chỉnh Màu sắc, Kích thước, Hiệu ứng mọi phần tử) + **Compact Header (`Ctrl+F1`)**. | **Hoàn thành 100%** (Commit `f2835db`) |
| **Phase C (AI Assistant & Craftsmanship)** | **Trợ lý AI Thống Kê & Cố vấn Lịch trình** (Productivity Focus Score 0-100, Life Balance Diagnostics, Peak Flow Hours, Lời khuyên hành động) + **Bộ In PDF Vector Chuẩn A4** (`@media print`) + **Cơ chế Dấu Chấm MiniCalendar Độc Lập**. | **Hoàn thành 100%** (Commit `69ca72b`) |
| **Phase D (Analytics In-Place, PDF Fix & Gantt 15m)** | **Khôi phục cột Giờ KT (`timeEnd`)** 2 chiều + **Chuyển Thống kê thành Màn hình chuyên dụng** (Tab 5, `Alt+5`) + **Xóa nút Gọn fx** + **Sửa triệt để in PDF vector** + **Chia mốc Gantt 15 phút (96 slot)** khớp Lưới 8 Ô. | **Hoàn thành 100%** (Commit `735c543`, `498bae3`, `e8d823c`) |
| **Phase E (Gantt Drag & Drop, Formula Dropdowns & Clean Microcopy)** | **Theo chỉ đạo Moderator (seq 97):** <br/>1. Sửa dropdown logo (bỏ nút báo cáo thừa). <br/>2. Chuẩn hóa Microcopy ngắn gọn, dễ hiểu trên toàn bộ các nút & đề mục. <br/>3. Gantt click-to-start đồng bộ, click task hiện full thông tin lên thanh công thức, hỗ trợ Drag & Drop đổi lịch Gantt. <br/>4. Đổi ô giờ trên thanh công thức thành dropdown 15p chuẩn. <br/>5. Thiết kế lại chức năng xóa nhiều an toàn, tiện lợi. <br/>6. Bỏ mũi tên trỏ xuống rườm rà trên các ô Lưới 8 Ô. | **Kế hoạch phiên tiếp theo** |

---

## 5. KẾ HOẠCH HÀNH ĐỘNG CHI TIẾT PHIÊN TIẾP THEO (THEO CHỈ ĐẠO MODERATOR SEQ 97)

### 5.1. Tối ưu HeaderBar, Dropdown Logo & Chuẩn hóa Microcopy
1. **Dropdown Logo tròn:**
   - Xóa bỏ mục "Báo cáo tuần" vì phân hệ Báo Cáo & Phân Tích đã là Tab thứ 5 cố định trên thanh Header.
   - Giữ lại các mục hệ thống: Tùy biến giao diện LMS (`F2`), Xuất bản in PDF (`Ctrl+P`), Đổi giao diện Tối/Sáng (`Ctrl+T`), Thoát ứng dụng.
2. **Chuẩn hóa nhãn nút & tiêu đề đề mục (UX Writing):**
   - Đảm bảo ngắn gọn, chuẩn chỉnh, tường minh, không dùng từ ngữ rườm rà hay AI slop:
     - `Kế hoạch tuần` -> `Lịch tuần` hoặc giữ chuẩn `Kế hoạch tuần`
     - `Tiến độ` -> `Tiến độ giờ (Gantt)`
     - `Báo cáo & Phân tích` -> `Thống kê & Phân tích`
3. **Loại bỏ mũi tên trỏ xuống (`select arrow`) mặc định trên các ô của Lưới 8 Ô:**
   - Đặt `appearance: none; -webkit-appearance: none;` cho `.cell-select-cat`, `.cell-select-time`.
   - Giúp các ô bảng tính phẳng, gọn gàng, mang phong cách Excel đích thực, không bị chi chít mũi tên gây rối mắt.
4. **Sửa dứt điểm lỗi Drag & Drop nhân đôi công việc (Duplicate Task on Drag & Drop) bên Lưới 8 Ô:**
   - Hiện tượng: Khi kéo thả task từ ngày/ô này sang ngày/ô khác, task vừa xuất hiện ở vị trí đích nhưng vị trí nguồn vẫn còn nguyên nội dung cũ (bị lặp).
   - Nguyên nhân gốc rễ: Thao tác kéo thả của trình duyệt kích hoạt sự kiện `blur` trên ô input nguồn. Hàm `handleBlur` gọi `commitTitle(localTitle)` trong lúc `task` đã được di chuyển sang slot mới, dẫn đến việc hệ thống hiểu nhầm người dùng vừa nhập một task mới tại slot nguồn và gọi `onSaveTask(newTask)`.
   - Giải pháp: Gắn cờ kiểm soát `isDraggingRef`, tạm dừng `commitTitle` khi drag event diễn ra, và reset trắng `localTitle` tại slot nguồn ngay khi task dời đi thành công.

### 5.2. Hoàn thiện Toàn diện Trải nghiệm Biểu đồ Gantt (Advanced Gantt Matrix)
1. **Click-to-Start đồng bộ tuyệt đối:**
   - Khi người dùng bấm vào hàng/mốc giờ nào trên Gantt, hệ thống lập tức gán mốc đó làm `startTime`, tự động tính `endTime = startTime + 1h` (hoặc +30m), và mở khối nhập liệu ngay tại tọa độ đó.
2. **Đồng bộ 2 chiều Task Gantt <-> Thanh Công Thức (Formula Bar):**
   - Khi click chọn bất kỳ task nào trên Gantt:
     - Tên công việc hiển thị trên ô `fx`.
     - Dropdown giờ bắt đầu và giờ kết thúc tự động nhảy về đúng giờ của task.
     - Dropdown phân loại tự động nhảy về đúng môn/nhãn của task.
     - Người dùng có thể chỉnh sửa bất kỳ trường nào trên thanh công thức và nhấn `Enter` để lưu ngay.
3. **Hỗ trợ Kéo Thả (Drag and Drop Event Rescheduling / Resizing) trên Gantt:**
   - Cho phép người dùng kéo thả trực tiếp các khối công việc trên canvas Gantt để dời giờ bắt đầu hoặc chuyển ngày làm việc nhanh chóng mà không cần mở form sửa.

### 5.3. Dropdown Giờ Chuẩn 15 Phút trên Thanh Công Thức
- Thay thế 2 ô nhập text `startTime` / `endTime` trên `ExcelFormattingStrip` bằng 2 dropdown đồng bộ 100% với `START_TIME_OPTIONS` và `END_TIME_OPTIONS` (bước nhảy 15 phút, có guardrail chống giờ kết thúc nhỏ hơn giờ bắt đầu).

### 5.4. Tối ưu Trải nghiệm Xóa Hàng Loạt (Redesign Batch Delete)
- Tinh chỉnh `FloatingBatchActionBar`:
  - Thiết kế thanh nổi tối giản, hiển thị rõ số lượng task đang chọn: `Đã chọn N việc`.
  - Nút bấm `Xóa việc đã chọn (Delete)` và `Hủy chọn (Esc)`.
  - Hộp thoại / thông báo xác nhận nhanh chống xóa nhầm.

