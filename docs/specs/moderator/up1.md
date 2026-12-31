Dưới đây là bản đặc tả thiết kế UI/UX hoàn chỉnh được tổng hợp và tối ưu hóa từ kiến trúc dự án **DailyPlan V2**. Tài liệu này được cấu trúc theo định dạng **Prompt/Spec kỹ thuật** để bạn có thể **copy và dán trực tiếp cho AI Agent (Dev)**, giúp Agent phát huy tối đa thế mạnh dựng layout Bento Grid, xử lý CSS Variables và thiết kế hướng dữ liệu dễ hiểu (Human-Centric Analytics).

---

# 📋 BẢN ĐẶC TẢ THIẾT KẾ UI/UX GIAO CHO AGENT (DEV PROMPT)

**Vai trò của Agent:** Senior UI/UX Engineer & React/TypeScript Frontend Specialist.

**Dự án:** DailyPlan V2 (Electron + React + TypeScript + Vite).

**Quy chuẩn bắt buộc:** Triết lý Ponytail (Clean minimal code, YAGNI, Zero AI-slop), 100% Local Git (không `git push`), đảm bảo 100% `npm test` và `npm run build` pass.

## MỤC TIÊU THIẾT KẾ CỐT LÕI

Thiết kế và nâng cấp 2 phân hệ trọng tâm: **(1) Trang Phân Tích Số Liệu (Analytics Dashboard)** và **(2) Bảng Cài Đặt & Tùy Biến Giao Diện (Settings & LMS Appearance Dashboard)**.

* **Nguyên tắc "Quy tắc 3 Giây" (3-Second Rule):** Một người dùng phổ thông (không chuyên phân tích dữ liệu) khi mở trang phải hiểu ngay tình trạng của mình trong 3 giây mà không cần đọc biểu đồ phức tạp hay cuộn trang.


* **Ngôn ngữ thiết kế:** Bento Box Grid hiện đại (chuẩn Apple / Linear / Sunsama), phân cấp thị giác rõ ràng, loại bỏ hoàn toàn các viền thô (`border-left: 4px solid`), thay bằng viền mảnh `1px solid var(--border-color)` và nền tint chuyển sắc tinh tế.



---

## PHẦN 1: THIẾT KẾ TRANG PHÂN TÍCH SỐ LIỆU CHO NGƯỜI KHÔNG CHUYÊN (ZERO-SCROLL BENTO ANALYTICS)

Thay vì đổ ra hàng loạt biểu đồ khô khan gây "ngợp số liệu" (Analysis Paralysis), hãy chuyển đổi toàn bộ số liệu thành **"Câu chuyện & Hành động" (Storytelling & Actionable Insights)** gói gọn trong **1 màn hình duy nhất (Zero-scroll viewport)** gồm 3 hàng Bento Grid:

### 1. Cấu trúc Layout 3 Hàng (Bento Grid Architecture)

* **HÀNG 1: TỔNG QUAN SỨC KHỎE NĂNG SUẤT (THE COMMAND HERO & 4 KPI)**


* **Khối Trái - Hero Card (40% chiều ngang):** Trả lời ngay câu hỏi *"Tuần này tôi làm việc thế nào?"*.


* Vòng tròn Donut SVG lớn ở trung tâm hiển thị **Điểm Tập Trung (Focus Score: 0 - 100)** với dải màu gradient từ Cyan (`#06b6d4`) sang Emerald (`#10b981`).


* Bên cạnh điểm số phải có **Nhãn Phiên Dịch Ngôn Ngữ Tự Nhiên** (Badge trạng thái): `Xuất sắc (85-100)`, `Đang đúng lộ trình (65-84)`, hoặc `Cần giảm tải (<65)` kèm so sánh ngắn gọn: `↑ Tốt hơn 8% so với tuần trước`.




* **Khối Phải - Lưới 2x2 Bento Mini Cards (60% chiều ngang):** Mỗi thẻ chỉ hiển thị **1 con số lớn + 1 dòng giải thích bình dân**:


1. **Cam kết hoàn thành:** `82%` — *"Đã xong 18 / 22 việc đề ra"* (Màu xanh lá `#10b981`).


2. **Tập trung sâu (Deep Work):** `64%` — *"14.5 giờ làm việc liền mạch ≥ 45 phút"* (Màu xanh dương `#38bdf8`).


3. **Độ phủ lịch trình (Time-Blocking):** `78%` — *"17 việc đã gắn khung giờ cụ thể"* (Màu tím `#c084fc`).


4. **Tổng quỹ thời gian:** `26.5 giờ` — *"Trung bình 3.8 giờ/ngày"* (Màu cam ấm `#f59e0b`).






* **HÀNG 2: NHỊP ĐIỆU TUẦN & ĐỘ CÂN BẰNG (VISUAL RHYTHM & BALANCE - CHIA 50/50)**


* **Cột Trái - Nhịp Điệu 7 Ngày (Weekly Velocity Bars):**


* Biểu đồ 7 cột đứng (`T2` -> `CN`), mỗi cột gồm thanh nền xám mờ (tổng việc) và thanh màu xanh (việc đã xong).


* **Tự động gắn nhãn thông minh trên đầu cột (Auto-Tagging):** Người dùng không cần tự so sánh cột cao cột thấp; hệ thống tự gắn huy hiệu `★ Ngày hiệu quả nhất (T3)` và `⚠ Ngày quá tải (T5 - 9.5h)`.




* **Cột Phải - Bánh Xe Cân Bằng Cuộc Sống (Life-Domain Donut):**


* Vòng tròn phân bổ % thời gian giữa các Lĩnh vực (*Học tập, Công việc, Sức khỏe, Cá nhân*) kế thừa màu từ Harmonic Palette.


* Bên dưới biểu đồ có **1 câu nhận xét tự động:** Ví dụ: *"Bạn đang dành 85% thời gian cho Học tập & Công việc, hãy dành thêm thời gian cho Thể chất."*






* **HÀNG 3: TRỢ LÝ ĐỌC SỐ LIỆU & NÚT HÀNH ĐỘNG 1-CLICK (EXECUTIVE AI BRIEF)**


* **Khung Tóm Tắt Ngôn Ngữ Tự Nhiên (Narrative Box):** Nền kính mờ, có icon Sparkles, đóng vai trò "người phiên dịch số liệu" thành 2-3 câu văn ngắn gọn, ấm áp:


> *"Tuần này bạn duy trì nhịp độ rất tốt (85/100 điểm). Tuy nhiên, Thứ Năm đang bị dồn tới 8.5 giờ làm việc và có 3 đầu việc chưa được gắn giờ cụ thể."*
> 
> 


* **Các Chip Hành Động 1-Click (Actionable Chips):** Đặt ngay dưới câu tóm tắt để người dùng bấm vào là giải quyết được vấn đề ngay:


* `[ ⚠ Trùng lịch Thứ 4 lúc 14:00 -> Xem ngay ]` (Click nhảy thẳng tới lịch ngày Thứ 4).


* `[ 📌 Có 3 việc thả nổi chưa gắn giờ -> Gắn giờ ]`.


* `[ 🔥 Làm đêm chiếm 15% -> Xem cảnh báo sức khỏe ]`.







---

## PHẦN 2: THIẾT KẾ TRANG/BẢNG CÀI ĐẶT & TÙY BIẾN (SETTINGS & LMS APPEARANCE DASHBOARD)

Thiết kế giao diện Cài đặt theo mô hình **Visual Controls (Chọn bằng mắt, hạn chế gõ chữ/số)** và **Phản hồi trực tiếp 60fps (Live Preview qua CSS Variables)**. Chia làm 4 nhóm thẻ trực quan:

### 1. Nhóm "Bảng Màu & Chủ Đề Thông Minh" (Themes & Smart Palette)

* **Chuyển đổi Nền tảng (Base Theme Cards):** 2 thẻ hình ảnh minh họa trực quan cho `Light Mode` và `Dark Mode` + dải 6 Preset quốc tế (*Nordic Snow, Morandi Pastel, Cyberpunk Midnight, Forest Zen, Warm Sepia, Catppuccin*).


* **Công cụ "Chọn 1 Màu - Sinh Cả Bộ" (1-Click Seed Color to Harmonic Palette):**


* Người dùng không cần tự phối từng màu. Chỉ cần chọn **1 màu chủ đạo yêu thích (Seed Color)** hoặc chọn từ **Bảng màu ma trận Office 10x5**.


* Hệ thống tự động dùng thuật toán xoay góc HSL sinh ra 7 màu hài hòa tuyệt đối cho 7 Lĩnh vực/Danh mục, kèm thanh trượt `Ấm áp (Warm)` ⟷ `Mát mẻ (Cool)`.





### 2. Nhóm "Hình Khối, Mật Độ & Bố Cục" (Geometry & Display Density)

* **Preset Bo Góc 1-Click (Border Radius Visual Picker):**


* Thay vì bắt người dùng kéo thanh trượt mù mờ, hiển thị 5 ô vuông minh họa trực tiếp độ cong: `0px (Vuông Excel)`, `4px (Linear Pro)`, `8px (Tiêu chuẩn)`, `12px (Bo mềm macOS)`, `20px (Viên thuốc)`.




* **Chế Độ Mật Độ Hiển Thị (3-Card Density Selector):**


* `Gọn gàng (Compact - 24px)`: Dành cho màn hình nhỏ hoặc nhiều việc.


* `Tiêu chuẩn (Normal - 28px)`: Cân bằng mặc định.


* `Thoáng đãng (Spacious - 34px)`: Thư giãn thị giác.




* **Công tắc Ẩn/Hiện Tinh Gọn (Clean UI Toggles):**


* Ẩn mũi tên dropdown trong bảng 8 ô (giúp bảng phẳng đẹp như sổ tay).


* Tự động thu gọn các hàng trống chưa có công việc.


* Bật/tắt thanh công cụ định dạng Excel (`Ctrl + F1`).





### 3. Nhóm "Phông Chữ & Trải Nghiệm Đọc" (Typography Studio)

* Hiển thị các thẻ chọn nhanh font chữ tối ưu tiếng Việt (*Be Vietnam Pro, Inter, Lexend, JetBrains Mono*) với câu mẫu hiển thị trực tiếp trên thẻ + Nút nạp font cá nhân (`.ttf`, `.woff2`).



### 4. Nhóm "Dữ Liệu, Sao Lưu & Xuất File" (Data & Native Backup Engine)

* **Trạng thái Auto-Save:** Hiển thị huy hiệu xanh lá *"✓ Đang tự động lưu ngầm 100% vào máy tính"* để người dùng hoàn toàn yên tâm.


* **Cấu hình Thư mục Sao lưu Tự động (Auto-Backup Path):** Ô hiển thị đường dẫn thư mục kèm nút `[ Đổi thư mục... ]` gọi Electron Native Dialog (`openDirectory`), tự động lưu snapshot hàng ngày.


* **Hành động Xuất/Nhập 1-Click:** Cụm 3 nút rõ ràng: `[ Xuất bảng tính Excel (.xlsx/.csv) ]`, `[ Xuất bản in PDF Vector A4 ]`, `[ Sao lưu / Khôi phục file (.json) ]`.


* **Thanh Footer Cố Định Ở Đáy Cài Đặt:** Luôn có nút `[ ↺ Khôi phục mặc định (Reset to Default) ]` và `[ Hoàn tác (Undo) ]` để người dùng thoải mái thử nghiệm mà không sợ làm hỏng giao diện.



---

## PHẦN 3: QUY TẮC KỸ THUẬT BẮT BUỘC KHI AGENT CODE GIAO DIỆN

1. **Ngữ nghĩa Màu sắc Chuẩn (Semantic Color Tokens):**


* Hoàn thành / Tích cực: Emerald Green (`#10b981`).


* Tập trung sâu (Deep Work): Sky Blue (`#38bdf8`).


* Cảnh báo nhẹ / Cần chú ý: Amber Orange (`#f59e0b`).


* Quá tải / Trùng lịch / Nguy cơ kiệt sức: Rose Red (`#f43f5e`).




2. **Triệt tiêu hoàn toàn lỗi "Theme Leak":**


* Tuyệt đối KHÔNG hardcode các mã màu tối (như `#1e293b`, `#111a2e`) vào thẻ `<option>`, Tooltip của biểu đồ Recharts hay Modal. Bắt buộc dùng 100% biến CSS (`var(--bg-card)`, `var(--text-main)`, `var(--border-color)`) để khi chuyển đổi giữa Light Mode và Dark Mode không bị lỗi mảng đen lệch tông.




3. **Hiệu năng 60fps:**


* Mọi thay đổi trong bảng Cài đặt phải cập nhật trực tiếp vào CSS Custom Properties trên `:root`.


* Không dùng `transition: width/height` gây giật layout; chỉ dùng `transform` và `opacity`.




4. **Kiểm thử nghiệm thu:**


* Sau khi hoàn tất cập nhật UI/UX, chạy `npm test` và `npm run build` để đảm bảo 0 lỗi TypeScript và pass 100% test suite trước khi commit vào Local Git.





---

Bạn có muốn mình viết tách riêng phần prompt **triển khai trước Trang Phân Tích Số Liệu** hay **gộp làm cả hai cùng lúc** để phù hợp nhất với luồng làm việc hiện tại của Agent bên bạn?