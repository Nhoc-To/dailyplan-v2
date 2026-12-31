# KẾ HOẠCH CHI TIẾT CẢI TIẾN DAILYPLAN V2 (PHIÊN TIẾP THEO)

> [!IMPORTANT]
> Tài liệu này được lập theo yêu cầu xác nhận và định hướng từ **Moderator (Seq 258, 260)**. Toàn bộ các công việc sẽ được bắt đầu triển khai theo đúng trình tự và kiến trúc bên dưới.
> Quy tắc bất biến: **100% Local Git (Không bao giờ `git push`)**, tuân thủ triết lý **Ponytail (Minimal Clean Diff, Zero AI Slop)**, và **100% Pass 40+ Tests & 0 Error Build** trước mỗi commit.

---

## 1. TỔNG QUAN CÁC HẠNG MỤC CẢI TIẾN

```mermaid
flowchart TD
    subgraph APP_CORE ["1. APP CORE & GIAO DIỆN CHUNG"]
        A1["Bỏ nút Lưu tự động (Auto-save ngầm định 100%)"]
        A2["Nâng cấp In PDF chuẩn Excel/Word chuyên nghiệp"]
        A3["Sửa Responsive Header: Luôn giữ nút Theme Sáng/Tối"]
        A4["Tính năng Nhập Font chữ từ bên ngoài (Custom Font)"]
    end

    subgraph GRID_8 ["2. LỊCH TUẦN 8 Ô"]
        B1["Ô Việc Gấp: Bỏ nút 'Loại' cạnh 'Bỏ check'"]
        B2["Ô Việc Gấp: Donut Chart ở giữa + Báo tuần ngày"]
        B3["Ô Việc Gấp: 2 Nút 'Bỏ check' & 'Clear all' ở dưới"]
        B4["Ô Việc Gấp: Bỏ thanh tiến độ thừa (đã có trên Header)"]
    end

    subgraph GANTT ["3. MÀN HÌNH GANTT"]
        C1["Kéo thả nhiều task (Multi-drag): Dời giữ nguyên delta ngày"]
        C2["Thiết kế lại ô TKB trên Gantt: Gọn gàng, tinh tế, đúng layout"]
    end

    subgraph TKB ["4. THỜI KHÓA BIỂU (TKB)"]
        D1["Đồng điệu nút Thêm TKB theo phong cách giao diện chung"]
        D2["Form thêm môn hiển thị inline trực tiếp tại ô (In-place expand)"]
        D3["Chuyển nút Lưu TKB lên trên cạnh nút Thu nhỏ; dọn dẹp nút thừa"]
        D4["Tự động tính giờ kết thúc = Giờ bắt đầu + (Số tiết × Thời lượng)"]
        D5["Gọn 3 loại lớp: Lý thuyết, Thực hành, Online trên 1 hàng"]
        D6["Đồng bộ Học kỳ vào Phân loại & Lĩnh vực"]
        D7["Làm mỏng/tinh giản thanh trên TKB để tối ưu không gian"]
        D8["Ô Môn học: Hiển thị đủ thông tin & đưa nút Copy/Sửa/Cut/Xóa lên trên"]
    end

    APP_CORE --> GRID_8
    GRID_8 --> GANTT
    GANTT --> TKB
```

---

## 2. KẾ HOẠCH TRIỂN KHAI CHI TIẾT THEO TỪNG MODULE

### MODULE 1: APP CORE & GIAO DIỆN CHUNG
1. **Lược bỏ nút "Lưu tự động":**
   - *Hiện trạng:* Ứng dụng đã có cơ chế lưu tức thì vào `localStorage` và IPC file Electron `tasks.json`.
   - *Hành động:* Gỡ bỏ nút bấm / toggle "Tự động lưu" trên thanh `HeaderBar` và `ApplicationMenuBar`. Thay bằng một biểu tượng trạng thái ngầm siêu nhỏ "Đã lưu" (hoặc ẩn hoàn toàn) để giải phóng diện tích header.
2. **Hệ thống In PDF Chuyên Nghiệp (Excel/Word Document Engine):**
   - *Hiện trạng:* Modal xuất PDF đang dùng canvas/html2pdf chụp lại giao diện thô, dễ vỡ nét và bố cục chưa chuẩn văn bản in.
   - *Nâng cấp toàn diện:*
     - Xây dựng layout in văn bản vector phân trang A4 (Portrait / Landscape).
     - Hỗ trợ căn lề chuẩn in: Normal (20mm), Narrow (12mm), Wide (25mm).
     - Thiết lập Header & Footer trang in: Tiêu đề kế hoạch, Thông tin tuần/ngày, Đánh số trang tự động `Trang X / Y`.
     - Đường kẻ bảng (Gridlines) 1px mảnh, sắc nét, hỗ trợ ẩn/hiện đường kẻ theo phong cách Excel.
     - Chế độ Fit-to-Page: Tự động co tỉ lệ (Scale 100%, 90%, 80%) vừa khít 1 trang A4 ngang cho lưới 8 ô và TKB.
3. **Sửa Lỗi Responsive Header (Nút Theme Sáng/Tối):**
   - *Nguyên nhân:* Tại các breakpoint `<= 1240px` và `<= 1080px`, media query đang vô tình ẩn cả cụm nút tiện ích bao gồm nút đổi giao diện sáng/tối.
   - *Khắc phục:* Tách riêng nút Đổi Theme (`ThemeToggle`) ra khỏi nhóm nút phụ, đảm bảo luôn hiển thị cạnh nút Cài đặt ở mọi kích thước màn hình.
4. **Bộ Chọn & Tải Font Chữ Bên Ngoài (Custom Font Importer):**
   - *Tính năng:* Cho phép người dùng thêm font chữ tùy biến (Google Fonts URL, tải tệp `.woff2`/`.ttf`, hoặc nhập tên Font chữ hệ thống như *Inter*, *Roboto*, *Lexend*, *JetBrains Mono*, *Be Vietnam Pro*).
   - *Lưu trữ:* Tích hợp vào `AppearanceSettings` (`customFontUrl`, `customFontFamily`) và áp dụng qua CSS variable `--app-font-family`.

---

### MODULE 2: LỊCH TUẦN 8 Ô (WEEKLY GRID)
1. **Ô Việc Gấp (Urgent Box) - Tái cấu trúc Header Card:**
   - **Bỏ nút "Loại"** cạnh nút "Bỏ check" (không cần thiết).
   - **Bỏ thanh tiến độ ngang** ở ô việc gấp (vì thanh tiến độ tổng thể trên Header đã dài và đáp ứng rất tốt).
   - **Biểu đồ Donut đặt ở vị trí trung tâm:**
     - Phía trên: Nhãn tuần & ngày (`Tuần W... - Ngày DD/MM`).
     - Ở giữa: Vòng tròn Donut SVG sắc nét hiển thị tỉ lệ hoàn thành `%` và số việc `X/Y`.
     - Phía dưới: 2 nút chức năng chính gồm:
       1. `Bỏ check`: Reset toàn bộ checkbox về chưa xong.
       2. `Clear all`: Dọn sạch danh sách việc gấp.

---

### MODULE 3: MÀN HÌNH GANTT TIMELINE
1. **Kéo Thả Nhóm Nhiều Công Việc (Preserve Multi-Drag Relative Offset):**
   - *Hiện trạng:* Khi chọn nhiều task rồi kéo thả sang ngày mới, tất cả task bị gom dồn vào cùng 1 ngày đích.
   - *Giải pháp:*
     - Ghi nhận `baseDay` của task được trỏ kéo (`pivot task`).
     - Tính toán độ lệch ngày `deltaDays = targetDay - baseDay`.
     - Khi thả chuột, áp dụng `newDay = currentTaskDay + deltaDays` cho từng task trong danh sách được chọn, giữ nguyên khoảng cách lịch trình tương đối giữa các công việc!
2. **Hiển thị Ô Môn học TKB trên Gantt:**
   - Bố cục thông tin tinh gọn, không nhồi nhét:
     - Dòng 1: Checkbox + Badge `TKB` + Chip loại lớp (Lý thuyết / Thực hành / Trực tuyến) + Tên môn in đậm.
     - Dòng 2: Biểu tượng đồng hồ + Khung giờ học (`07:00 - 09:30`) + Phòng học / Giảng viên.

---

### MODULE 4: MÀN HÌNH THỜI KHÓA BIỂU (TKB)
1. **Đồng điệu giao diện các nút Thêm TKB:**
   - Thiết kế nút bấm với hiệu ứng squircle bo góc, viền cyan mờ tinh tế, nền đồng điệu dark theme với các nút chức năng của app.
2. **Form Thêm Môn trực tiếp tại Ô (In-Place Slot Expansion):**
   - Khi bấm "Thêm môn", ô slot được chọn nở rộng tự nhiên trong lưới (tương tự như chế độ mở rộng ô của lưới 8 ô), không tạo popup trôi nổi làm che khuất các ô xung quanh.
3. **Dọn dẹp & Tối ưu bố cục thanh điều hướng TKB:**
   - Xóa bỏ nút "Thu nhỏ" thừa ở chân bảng (chỉ giữ 1 nút Thu nhỏ ở góc trên).
   - Đưa nút "Lưu TKB" lên thanh điều khiển phía trên, đặt cạnh nút Thu nhỏ.
   - Chuyển 2 nút "Hoàn tác (Ctrl+Z)" và "Làm lại (Ctrl+Y)" xuống thanh trạng thái phía dưới, giữ cho thanh trên gọn gàng.
   - Làm mỏng thanh thông tin phía trên bảng ma trận để tập trung không gian vào lưới học tập.
4. **Tính toán Thời Gian Kết Thúc Tự Động:**
   - Thêm trường cài đặt: **Thời lượng 1 tiết học** (Mặc định: 45 phút; tùy chọn 45, 50, 60 phút).
   - Người dùng nhập **Thời gian bắt đầu** (VD: `07:00`) và **Số tiết** (VD: `1 - 3` => 3 tiết).
   - Tự động suy luận công thức:
     $$\text{Giờ kết thúc} = \text{Giờ bắt đầu} + (\text{Số tiết} \times \text{Thời lượng}) + \text{Thời gian giải lao}$$
     Tự động điền chính xác vào ô Giờ kết thúc (VD: `09:30`).
5. **Gọn gàng 3 loại hình lớp học:**
   - Loại bỏ lựa chọn "Nghỉ / Tạm dừng" khỏi form tạo môn.
   - Chỉ giữ 3 loại: **Lý thuyết** (Xanh dương), **Thực hành** (Xanh lá), **Trực tuyến** (Xanh cyan), xếp trên 1 hàng ngang.
6. **Đồng bộ Học Kỳ vào Lĩnh Vực / Phân Loại:**
   - Trường "Học kỳ" được liên kết thành Category và tự động đồng bộ vào mục tiêu năm (Yearly Plan Areas & Categories).
7. **Hiển thị đầy đủ thông tin Môn học:**
   - Thẻ môn học trong ô TKB hiển thị đầy đủ: Tên môn, Mã lớp, Tiết – Thời gian, Phòng học, Giảng viên, Mã lớp / Link Teams.
   - Đưa thanh công cụ thao tác nhanh: **[Copy] [Sửa] [Cut] [Xóa]** lên hàng trên cùng của thẻ môn.

---

## 3. CHECKLIST KIỂM THỬ & TIÊU CHÍ HOÀN THÀNH

| Hạng mục | Tiêu chí kiểm thử | Trạng thái |
|---|---|---|
| **Auto-save** | Không còn nút lưu tự động; tắt/bật app dữ liệu nguyên vẹn 100% | Sẵn sàng triển khai |
| **PDF Engine** | Xuất A4 chuẩn vector, có margin, header/footer, fit-to-page | Sẵn sàng triển khai |
| **Header Responsive** | Nút Dark/Light luôn hiện hữu ở mọi kích thước màn hình | Sẵn sàng triển khai |
| **Font Importer** | Nhập font URL/tên font và áp dụng toàn hệ thống | Sẵn sàng triển khai |
| **Urgent Donut** | Biểu đồ Donut ở giữa, báo ngày ở trên, 2 nút chức năng ở dưới | Sẵn sàng triển khai |
| **Gantt Multi-Drag** | Kéo nhiều task dời đồng bộ theo delta ngày | Sẵn sàng triển khai |
| **TKB In-Place** | Form thêm môn mở rộng trực tiếp tại ô, tính giờ tự động | Sẵn sàng triển khai |
| **Verification** | `npm test` 40/40 tests pass, `npm run build` 0 lỗi | Tiêu chuẩn bắt buộc |
| **Git Local** | Commit Conventional trên local branch, không push remote | Bắt buộc 100% |
