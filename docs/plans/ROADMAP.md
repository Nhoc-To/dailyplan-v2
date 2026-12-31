# KẾ HOẠCH PHÁT TRIỂN & TỐI ƯU HÓA UI/UX (DAILYPLAN V2)
*Tài liệu ghi nhận định hướng phát triển và danh mục công việc cần hoàn thiện theo chỉ đạo trực tiếp từ Moderator.*
*Chi tiết bản ghi chép thực hiện và hướng dẫn kiểm thử: xem tại [CHANGELOG_DEV.md](../sessions/CHANGELOG_DEV.md).*

---

## 1. Kiểm Tra & Chuẩn Hóa UI/UX Toàn Diện `[ĐÃ HOÀN THÀNH]`
- **Chuẩn hóa nhãn và từ ngữ giao diện:**
  - Rà soát toàn bộ các nút tính năng chuyển màn hình (Tabs: *Kế hoạch tuần, Tiến độ giờ, Thời khóa biểu, Kế hoạch năm, Thống kê & Phân tích*).
  - Tối ưu hóa các tiêu đề, đề mục, tooltip, placeholder theo tiêu chí: **chuẩn chỉnh, ngắn gọn, đúng bản chất, tường minh**, giúp người dùng nhìn vào là hiểu ngay lập tức mà không cần suy đoán.
- **Dropdown Logo ứng dụng:**
  - Đã loại bỏ nút "Thống kê / Báo cáo tuần" trong menu dropdown của logo tròn trên Header (do chức năng Thống kê đã được nâng cấp thành Tab chuyên dụng trên thanh điều hướng chính).
- **Lưới Lịch 8 Ô (8-Grid Matrix):**
  - Loại bỏ các mũi tên chỉ xuống mặc định (`appearance: none` trên `select`) ở các ô chọn danh mục và thời gian để tránh rối mắt, giữ trọn vẹn phong cách bảng tính Excel / sổ tay tối giản và thanh lịch.

---

## 2. Nâng Cấp Biểu Đồ Gantt (Toàn Diện & Chuyên Nghiệp) `[ĐÃ HOÀN THÀNH]`
- **Tự động bắt Giờ Bắt Đầu theo tọa độ click chuột:**
  - Người dùng bấm vào bất kỳ hàng/vạch 15 phút nào thì hệ thống lập tức lấy mốc thời gian đó làm **Giờ bắt đầu** (`startTime`) và hiển thị khung tạo việc ngay tại tọa độ dòng đó.
- **Đồng bộ thời gian đa chiều:**
  - Đảm bảo thời gian ở mọi màn hình (Lịch 8 ô, Biểu đồ Gantt, Thời khóa biểu, Thanh công thức) luôn đồng bộ 100% thời gian thực không có độ trễ.
- **Tương tác 2 chiều với Thanh Công Thức (Formula Bar):**
  - Khi click chọn bất kỳ task/hộp công việc nào trên biểu đồ Gantt: Thanh công thức phía trên tự động điền đầy đủ toàn bộ thông tin: *Nội dung công việc, Giờ bắt đầu, Giờ kết thúc, Phân loại/Môn học*.
  - Cho phép người dùng chỉnh sửa thông tin task trực tiếp từ thanh công thức và đồng bộ ngược lại Gantt.
- **Kéo & Thả (Drag and Drop) trên Gantt:**
  - Hỗ trợ thao tác kéo thả các hộp công việc trên dòng thời gian để thay đổi khung giờ (kéo lên/xuống) hoặc chuyển đổi sang các ngày khác trong tuần (kéo sang trái/phải), tự động bảo toàn duration ban đầu.
  - Hỗ trợ kéo thả việc vào hàng NONE (để hủy gắn giờ) và kéo từ NONE vào vạch giờ bất kỳ.

---

## 3. Nâng Cấp Thanh Công Thức (Excel Formula Strip) `[ĐÃ HOÀN THÀNH]`
- **Dropdown chọn giờ chuyên dụng:**
  - Thay thế các ô nhập giờ text thô bằng **Dropdown chọn giờ** có sẵn các mốc bước nhảy 15 phút (`START_TIME_OPTIONS` và `END_TIME_OPTIONS`: `00:00`, `00:15`, `00:30`, `00:45`...).
  - Đảm bảo tính nhất quán trong trải nghiệm người dùng giữa thanh công thức và bảng lưới.

---

## 4. Tái Thiết Kế & Chuẩn Hóa Kéo & Thả (Drag & Drop) Lịch 8 Ô `[ĐÃ HOÀN THÀNH]`
- **Hiện tượng lỗi trước đây:**
  - Khi kéo và thả một công việc từ hàng/ô này sang hàng/ô khác: nội dung công việc vẫn còn lưu lại ở ô gốc ban đầu, dẫn đến tình trạng công việc bị nhân bản (lặp lại 2 lần) thay vì di chuyển (Move).
- **Nguyên nhân kỹ thuật đã xử lý triệt để:**
  - Loại bỏ `draggable` của `<tr>`, dẹp bỏ hoàn toàn xung đột với tính năng bôi đen/kéo text mặc định của thẻ HTML `<input>`.
  - Tách riêng **tay cầm kéo thả chuyên dụng (Drag Handle)** với icon grip 6 chấm `GripVertical` tại cột checkbox.
  - Sử dụng cờ `isDraggingRowRef`, dọn timer debounce và lập tức reset `localTitle` rỗng ngay khi task di chuyển.
  - **Cơ chế hoán đổi va chạm ô đích (Atomic Swap):** Nếu ô đích đã có công việc, hệ thống tự động hoán đổi vị trí (Swap) trực quan giữa 2 công việc ở cả LocalStorage và Electron DB, không đè và không mất việc.

---

## 5. Tái Thiết Kế Chức Năng Xóa Hàng Loạt (Batch Delete) `[ĐÃ HOÀN THÀNH]`
- **Trải nghiệm chọn & xóa tinh gọn:**
  - Tinh chỉnh thanh công cụ thao tác hàng loạt (`FloatingBatchActionBar`) khi người dùng chọn nhiều đầu việc bằng chuột (Ctrl/Shift + Click).
  - Tích hợp hộp thoại xác nhận nội dòng an toàn: bấm nút xóa hoặc ấn `Delete` sẽ hiện xác nhận *"Xác nhận xóa N việc? [Enter / Esc]"*, có phím tắt xác nhận (`Enter`) và hủy (`Esc`), thao tác siêu nhanh mà không bị che khuất màn hình.

---

## 6. Danh Mục Công Việc Phiên Làm Việc Kế Tiếp `[KẾ HOẠCH TOÀN DIỆN V4]`
*(Tham khảo kế hoạch tổng thể toàn diện tại: [MASTER_ROADMAP_V3_COMPREHENSIVE_PLAN.md](../MASTER_ROADMAP_V3_COMPREHENSIVE_PLAN.md))*
*(Ghi nhận theo chỉ đạo trực tiếp từ Moderator)*

### 6.1. Thanh Công Cụ Nhanh (Quick-Access Toolbar) & Tự Động Lưu (Auto-Save)
- **Nút bật/tắt Tự động lưu:** Thiết kế công tắc bật/tắt chức năng tự động lưu ngầm (có debounce an toàn, lưu tự động khi chỉnh sửa).
- **Cụm icon Quick-Access phong cách Office / Excel:**
  - Nút Lưu (`Ctrl + S`): Icon đĩa mềm.
  - Nút Hoàn tác (`Ctrl + Z`): Icon Undo kèm mũi tên xổ xuống xem lịch sử các bước đã làm.
  - Nút Lặp lại thao tác (`Ctrl + Y`): Icon Redo (hoạt động thực sự qua Redo Stack) kèm mũi tên xổ xuống xem danh sách bước làm lại.
- **Tùy chọn Vị trí lưu (Save Location) & Xuất File chuẩn Excel:**
  - Cho phép người dùng chọn thư mục/đường dẫn máy tính để lưu kế hoạch hoặc tự động backup định kỳ.
  - Hỗ trợ Lưu dạng File (Save As `.json`, `.csv`, `.xlsx`) qua Native File Dialog thay vì chỉ lưu ngầm trong database app.

### 6.2. Chuẩn Hóa Câu Từ, Icon & Loại Bỏ Triệt Để "AI Slop"
- Rà soát toàn bộ câu từ, tiêu đề, nhãn nút trên Header, Logo Dropdown, Tooltips, Modals.
- Chuyển thành câu từ ngắn gọn, thanh lịch, súc tích, chuyên nghiệp; loại bỏ hoàn toàn các từ ngữ sáo rỗng (AI slop).
- Tạm thời giữ nguyên phân tích và dashboard, chỉ chỉnh lại câu từ chức năng và icon cho tinh tế.

### 6.3. Màn Hình Lưới 8 Ô (8-Grid Matrix)
- **Sửa lỗi lặp tiêu đề ngày trong tuần:** Tiêu đề đang bị lặp `"thứ hai thứ hai(30/11)"`, sửa lại chỉ để `"Thứ Hai (30/11)"`.
- **Biểu đồ Donut tiến độ ô Việc gấp:** Thêm biểu đồ donut tỉ lệ hoàn thành tuần ngay phía trên thanh tiến độ tuần (khu vực hiện đang trống).

### 6.4. Thanh Công Thức (Excel Formatting Strip)
- **Bảng chọn màu chữ & màu nền ô chuẩn Office:** Thiết kế bảng chọn màu chuyên nghiệp học hỏi Word/Excel (Theme Colors lưới 10x5, Standard Colors, Không màu, Màu tùy chỉnh) thay thế input color đơn sơ.
- **Tính năng nhập thêm font từ ngoài app (Custom Font Import):** Cho phép người dùng nhập/tải thêm font chữ từ bên ngoài vào app (hỗ trợ import file font `.ttf` / `.otf` / `.woff2` hoặc qua link Google Fonts / font cục bộ), tự động khai báo `@font-face` và thêm vào danh mục font tùy chỉnh của app.

### 6.5. Hoàn Thiện Tính Năng Xuất & In PDF (PDF Engine)
- Sửa triệt để tính năng in PDF đang bị lỗi hoạt động sai; thiết kế bản in A4 sắc nét, đúng khổ, ẩn thanh công cụ điều hướng.

### 6.6. Màn Hình Thời Khóa Biểu (Schedule Dashboard)
- **Form "Thêm môn học mới":** Hiển thị dạng popup modal hoặc panel mở rộng tại chỗ tinh gọn, thay vì bắt người dùng kéo xuống cuối bảng để điền từng ô.
- **Bỏ nút thu nhỏ bị lặp:** Xóa nút thu nhỏ thừa, chỉ giữ 1 nút duy nhất.
- **Tùy biến khung giờ tiết học:** Cho phép cấu hình "Tiết 1 bắt đầu từ mấy giờ" và "1 tiết bao nhiêu phút" để linh hoạt theo thời gian quy định của từng trường.
- **Phân loại cố định cho đầu việc TKB:** Toàn bộ công việc được đồng bộ/tạo ra từ Thời khóa biểu được ấn định cố định là phân loại TKB (`Thời khoá biểu`), hiển thị nhất quán, không bị lẫn hoặc đổi sang phân loại khác.

### 6.7. Màn Hình Tiến Độ Gantt (Weekly Gantt)
- Sửa lỗi hiển thị chữ trong ô thời khóa biểu (schedule event boxes) trên Gantt đang bị hiện tượng mất chữ / cắt chữ.

### 6.8. Màn Hình Kế Hoạch Năm (Yearly Plan View)
- Bảng màu khi bấm "Thêm lĩnh vực mới": Nâng cấp bảng màu chọn lựa thân thiện, đa dạng hơn tương tự bảng màu Office.

### 6.9. Hệ Thống Thao Tác Bàn Phím Toàn Diện (8 Ô Ma Trận & Gantt)
*(Chỉ đạo trực tiếp từ Moderator)*
- **Tại 8 Ô Ma Trận:**
  - **Phạm vi:** Phím mũi tên chỉ hoạt động trong từng ô (chuyển giữa các ô sử dụng phím `Tab` / `Shift+Tab`).
  - **Mũi tên Trái / Phải (`ArrowLeft` / `ArrowRight`):** Di chuyển con trỏ giữa các cột: `[Checkbox]` ⟷ `[Nội dung/Tiêu đề]` ⟷ `[Giờ bắt đầu]` ⟷ `[Giờ kết thúc]`.
  - **Mũi tên Lên / Xuống (`ArrowUp` / `ArrowDown`):** Di chuyển giữa các dòng task (slot) trong ô.
  - **Phím Space:** Chỉ toggle hoàn thành khi con trỏ ở vị trí `[Checkbox]`; ở ô nội dung gõ khoảng trắng bình thường.
  - **Phím Enter:** Lưu commit dòng hiện tại và nhảy xuống dòng kế tiếp để nhập việc liên tục (chuẩn Excel).
- **Tại Biểu Đồ Gantt:**
  - Viền highlight cyan trực quan cho task / slot mốc giờ đang active.
  - Mũi tên di chuyển giữa các cột ngày và các task / bước nhảy 30 phút.
  - Enter: Sửa task đang chọn hoặc mở ô gõ `inlineDraft` tại slot trống tạo task mới tức thì.
  - Space: Toggle hoàn thành task đang chọn trên Gantt. Delete: Xóa task (trừ task TKB).

---

## 7. Quy Chuẩn Kỹ Thuật Khi Triển Khai
1. **Tuân thủ triết lý Ponytail:** Code tối giản, sửa tận gốc rễ, không đẻ thêm boilerplate thừa thãi.
2. **Quy tắc Git Local Only:** Toàn bộ công việc chỉ commit trên local repository, tuyệt đối không chạy `git push`.
3. **Quy trình kiểm thử trước khi bàn giao:** Chạy `npm test` (37/37 test cases pass 100%) và `npm run build` (0 lỗi TypeScript/Vite).
