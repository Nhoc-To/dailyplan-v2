# DAILYPLAN V2 - MASTER BACKLOG & KẾ HOẠCH PHÁT TRIỂN PHIÊN KẾ TIẾP

> **Ngày lập:** 05/11/2026  
> **Người chỉ đạo:** Moderator  
> **Trạng thái:** Sẵn sàng thực thi (Ready for Execution)  
> **Định hướng chủ đạo:** Không AI slop, câu từ ngắn gọn tinh tế, trải nghiệm mượt mà chuẩn Microsoft Office / Excel Desktop.

---

## 1. BẢNG TỔNG KẾT TRẠNG THÁI (ĐÃ LÀM & CHƯA LÀM)

| STT | Hạng mục công việc | Màn hình / Phân hệ | Mức độ ưu tiên | Trạng thái thực tế |
|:---:|:---|:---|:---:|:---:|
| **1** | **Chức năng Lưu Tự Động (Auto-Save):** Nút Bật/Tắt lưu tự động dạng pill Office 365, trạng thái trực quan | Toàn app / Header | P0 - Cốt lõi | **ĐÃ HOÀN THÀNH** (Commit `69239f6`) |
| **2** | **Bộ 3 Nút Thao Tác Chuẩn Office:** Nút Lưu (`Ctrl+S`), Hoàn tác (`Ctrl+Z`), Lặp lại gõ (`Ctrl+Y`) | Header Bar | P0 - Cốt lõi | **ĐÃ HOÀN THÀNH** (Commit `69239f6`) |
| **3** | **Khử AI Slop & Chuẩn Hóa Copywriting / Icon:** Rà soát modal analytics, cố vấn hiệu suất, không hoa mỹ | Toàn app | P0 - Thẩm mỹ | **ĐÃ HOÀN THÀNH** (Commit `69239f6`) |
| **4** | **Sửa lặp thứ & ngày ở Ma Trận 8 Ô:** Hiện chỉ còn `Thứ Hai (30/11)`, không bị lặp "Thứ hai Thứ hai" | 8 Ô Ma Trận | P0 - Sửa lỗi | **ĐÃ HOÀN THÀNH** (`dateUtils.ts`) |
| **5** | **Sửa Triệt Để Tính Năng In & Xuất PDF:** Dynamic `@page` A4 Dọc/Ngang, không bị ép cứng landscape | Modal Xuất PDF / In ấn | P0 - Sửa lỗi | **ĐÃ HOÀN THÀNH** (Commit `69239f6`) |
| **6** | **Khắc Phục Mất Chữ Ô TKB Trên Gantt:** Lớp `.is-compact` co giãn thông minh cho task < 45 phút | Gantt 7 Ngày | P1 - Sửa lỗi | **ĐÃ HOÀN THÀNH** (Commit `69239f6`) |
| **7** | **Điều Hướng & Thao Tác Bàn Phím Toàn Diện (8 Ô & Gantt):** Mũi tên 4 hướng, Enter, Space, Delete | 8 Ô Ma Trận & Gantt | P0 - Trải nghiệm cốt lõi | **ĐÃ HOÀN THÀNH** (Commit `72a7d5f`) |
| **8** | **Cố Định Phân Loại TKB & Bỏ Nút Thu Nhỏ Lặp:** Khóa cứng `cat-schedule` trên Grid & Formula Bar | Phân Hệ Thời Khoá Biểu | P0 - Trải nghiệm | **ĐÃ HOÀN THÀNH** (Commit `4e4b413` & `69239f6`) |
| **9** | **Fix Schema cat-schedule Backend Electron:** Khắc phục thiếu hụt DB schema và đồng bộ danh mục TKB | Backend Electron | P0 - Cốt lõi | **ĐÃ HOÀN THÀNH** (Commit `69239f6`) |
| **10** | **Biểu đồ Donut Chart mini ô Việc Gấp:** Donut chart SVG mini (~44px) hiển thị % và tỷ lệ việc gấp | Ô Việc Gấp | P1 - Trực quan | **ĐÃ HOÀN THÀNH** (Commit `7455312`) |
| **11** | **Bảng Màu Chuẩn Word/Office:** Popover Theme Colors 10x5 + Standard Colors 10 màu cho Formula Bar | Thanh Công Thức Excel | P1 - Trải nghiệm | **CHƯA LÀM** (Giai đoạn 2) |
| **12** | **Bộ Nạp Font Ngoài App (Custom Font Importer):** Nhập file .ttf/.otf/.woff2 hoặc Google Fonts | Thanh Công Thức Excel | P1 - Trải nghiệm | **CHƯA LÀM** (Giai đoạn 2) |
| **13** | **Cải Tiến Thêm Môn TKB & Tùy Biến Tiết Học:** Form popup/modal tại chỗ; Cấu hình giờ Tiết 1 & phút/tiết | Phân Hệ Thời Khoá Biểu | P0 - Trải nghiệm | **CHƯA LÀM** (Giai đoạn 3) |
| **14** | **Bảng Màu Lĩnh Vực Kế Hoạch Năm:** Bảng chọn màu Office Palette / Harmonic thay thế 10 chấm pastel | Kế Hoạch Năm (Yearly) | P1 - Trực quan | **CHƯA LÀM** (Giai đoạn 3) |
| **15** | **Hoàn Thiện Redo (`Ctrl+Y`) & Dropdown Lịch Sử Thao Tác (Undo/Redo History):** Mũi tên xổ xuống cạnh Undo/Redo hiển thị danh sách các bước đã làm để hoàn tác/làm lại linh hoạt | Header Bar | P0 - Cốt lõi | **CHƯA LÀM** (Theo chỉ đạo Moderator) |
| **16** | **Tùy Chọn Vị Trí Lưu & Cơ Chế Lưu / Xuất File Chuẩn Excel:** Cho phép người dùng chọn thư mục/vị trí lưu file trên máy tính (Save As / Custom AutoSave Location) | Hệ Thống Lưu Trữ | P0 - Cốt lõi | **CHƯA LÀM** (Theo chỉ đạo Moderator) |

---

## 2. ĐẶC TẢ CHI TIẾT KỸ THUẬT & GIẢI PHÁP THỰC THI

### Module 1: Cơ Chế Lưu Tự Động (Auto-Save Engine) & Tùy Chọn Vị Trí Lưu File Thực Tế (File Storage Location)
*(Nâng cấp theo chỉ đạo trực tiếp từ Moderator)*
- **Mục tiêu:** Cho phép người dùng chủ động chọn Lưu tự động (Auto-Save ON) hoặc Lưu thủ công (Manual Save qua `Ctrl+S`), đồng thời **chủ động chọn vị trí/thư mục lưu file trên máy tính** thay vì chỉ lưu ngầm trong ứng dụng.
- **Kiến trúc kỹ thuật & Trải nghiệm:**
  - Tạo trạng thái `isAutoSaveEnabled: boolean` lưu trong `localStorage('dailyplan_autosave_enabled')`.
  - **Tùy chọn Vị Trí Lưu File (Folder / File Picker):**
    - Bổ sung nút / menu chọn vị trí lưu kế hoạch: Người dùng có thể chọn một thư mục trên máy tính (qua Electron Dialog `showOpenDialog` hoặc Web File System Access API).
    - Lưu đường dẫn thư mục làm việc vào cấu hình `customStoragePath`.
    - Khi Auto-Save kích hoạt, hệ thống tự động ghi (sync) toàn bộ kế hoạch ra file kế hoạch thực tế (`dailyplan_workspace.json` và bản backup định kỳ) tại thư mục đã chọn.
  - **Học hỏi cơ chế xuất file Excel & PDF chuẩn:**
    - Tích hợp pipeline xuất file Excel `.xlsx` chuẩn xác (đầy đủ các sheet Ma trận, Gantt, TKB) và xuất bản in PDF A4 sắc nét để người dùng có thể lưu trữ và mở xem bằng các phần mềm văn phòng bên ngoài.
  - **Trạng thái trực quan:**
    - Khi **Bật (ON):** Mọi thao tác chỉnh sửa task được tự động debounce ghi xuống SQLite / LocalStorage và sync ra file lưu trữ. Hiển thị badge: `Đã lưu tự động (Auto-saved)`.
    - Khi **Tắt (OFF):** Dữ liệu tạm thời lưu trên bộ nhớ (dirty state), hiển thị chấm tròn báo chưa lưu `Chưa lưu (Nhấn Ctrl+S)`.

### Module 2: Bộ Nút Quick-Access Chuẩn Office (Hoàn Thiện `Ctrl+Y` & Dropdown Lịch Sử Các Bước Đã Làm)
*(Nâng cấp theo chỉ đạo trực tiếp từ Moderator)*
- **Vị trí:** Góc trái trên thanh `HeaderBar` (ngay cạnh Logo) hoặc thanh công cụ Quick Access Toolbar:
  1. **Nút Lưu (`Ctrl + S`):** Icon đĩa mềm `<Save size={14} />`, tooltip `Lưu kế hoạch (Ctrl+S)`.
  2. **Nút Hoàn tác (`Ctrl + Z`):** Icon quay lại `<Undo2 size={14} />`, tooltip `Hoàn tác (Ctrl+Z)`.
  3. **Nút Làm lại (`Ctrl + Y`):** Icon làm lại `<Redo2 size={14} />`, tooltip `Làm lại thao tác (Ctrl+Y)`.
- **Khắc phục lỗi `Ctrl + Y` & Nút Redo:**
  - Xây dựng stack lịch sử hai chiều (`actionHistory` và `redoHistory`). Khi người dùng Undo một thao tác, đẩy snapshot thao tác đó vào `redoHistory`.
  - Bấm `Ctrl + Y` hoặc bấm nút Redo sẽ khôi phục lại thao tác vừa undo và đẩy ngược lại vào `actionHistory`.
  - Kích hoạt trạng thái `canRedo` chính xác (chỉ disable khi `redoHistory` trống).
- **Mũi tên sổ xuống hiển thị các bước đã làm (`Action History Dropdown`):**
  - Đặt nút mũi tên nhỏ `<ChevronDown size={10} />` ngay bên cạnh cụm nút Undo / Redo (chuẩn phong cách Microsoft Word / Excel).
  - Khi click vào mũi tên: Mở popup dropdown danh sách các thao tác gần nhất (ví dụ: `[14:20] Thêm việc: Học React`, `[14:25] Đổi giờ: 08:00 - 09:30`, `[14:30] Hoàn thành việc`).
  - Cho phép người dùng rê chuột và bấm chọn một bước bất kỳ trong danh sách để **hoàn tác hoặc làm lại hàng loạt bước** tới mốc thời gian đó một cách trực quan.

### Module 3: Khử AI Slop & Chuẩn Hóa Văn Bản Tinh Tế (Clean Copywriting)
- **Nguyên tắc vàng:** Ngắn gọn - Chuẩn mực - Không quảng cáo - Không AI hoa mỹ.
- **Rà soát danh mục từ ngữ cần thay đổi:**
  - ❌ `"Trợ Lý Trí Tuệ Nhân Tạo Siêu Cấp"` ➔ ✅ `"Cố Vấn Hiệu Suất"` hoặc `"Chỉ Số Hiệu Suất"`.
  - ❌ `"Phân tích ma thuật chuyên sâu"` ➔ ✅ `"Phân tích so sánh"`.
  - ❌ `"Tối ưu hóa siêu việt"` ➔ ✅ `"Khuyến nghị tối ưu"`.
  - ❌ `"Đồng bộ siêu tốc tự động hóa"` ➔ ✅ `"Đồng bộ TKB"`.
  - Rà soát toàn bộ các nhãn trong `ApplicationMenuBar`, `HeaderBar`, dropdown logo, modal footer.

### Module 4: Biểu Đồ Donut Chart Mini Tại Ô Việc Gấp
- **Hiện trạng:** Ô `SpecialUrgentHeader` bên phải thông tin tuần có thanh progress bar nhưng bên cạnh còn trống trải.
- **Giải pháp:**
  - Nhúng một mini Donut Chart SVG hoặc Recharts Pie/Donut (đường kính ~56px) vào giữa khu vực thông tin tuần và nút thao tác.
  - Hiển thị tỷ lệ hoàn thành việc gấp:
    - Vòng ngoài: % đã xử lý (xanh ngọc/emerald).
    - Vòng khuyết: % việc gấp còn tồn đọng (đỏ nhạt/rose).
    - Giữa tâm donut: Số việc gấp đã xong / Tổng số (ví dụ: `3/5`).

### Module 5: Bảng Chọn Màu Word/Office & Tính Năng Nhập Thêm Font Ngoài App
- **Bảng chọn màu:**
  - Thay thế bảng màu native picker bằng popover lưới màu chuẩn Microsoft Office:
    - **Màu Chủ Đề (Theme Colors):** 10 cột màu với 5 sắc thái độ sáng (từ đậm đến nhạt).
    - **Màu Chuẩn (Standard Colors):** 10 màu cơ bản rực rỡ (Đỏ, Cam, Vàng, Xanh lá, Xanh dương, Tím,...).
    - **Tùy chọn đặc biệt:** `Không màu (No Fill)` / `Màu tự động (Automatic)`.
- **Nhập Thêm Font Từ Ngoài Ứng Dụng (Custom Font Importer):**
  - **Mục tiêu:** Cho phép người dùng bổ sung các font chữ độc đáo từ bên ngoài vào ứng dụng:
    1. **Tải file font từ máy tính (.ttf, .otf, .woff, .woff2):** Đọc file qua File API / Electron Dialog, nạp động vào hệ thống bằng CSS `FontFace` API (`document.fonts.add()`) và lưu cache vào IndexedDB/LocalStorage.
    2. **Nhập font từ Google Fonts / Web Fonts:** Nhập tên font hoặc link font để app tự động nạp stylesheet và cập nhật danh sách font.
    3. Font mới nhập sẽ xuất hiện ngay trong danh sách lựa chọn Font của Thanh công thức.

### Module 6: Hoàn Thiện Triệt Để Tính Năng In & Xuất PDF
- **Vấn đề cần giải quyết:** Hiện bản in đang bị sai bố cục, tràn khung, chữ bị cắt và không khớp trang in A4.
- **Giải pháp:**
  - Tách riêng component in ấn `PrintDocumentView.tsx`:
    - Áp dụng chuẩn `@page { size: A4 landscape; margin: 10mm; }` hoặc `portrait`.
    - Sử dụng đơn vị `pt` / `mm` chuẩn typographic thay vì `px` màn hình.
    - Ép buộc màu nền in `print-color-adjust: exact; -webkit-print-color-adjust: exact;`.
    - Khử toàn bộ thanh cuộn, hiệu ứng đổ bóng, và phần tử điều khiển UI khi vào lệnh in.
    - Cung cấp preview trước khi gọi `window.print()`.

### Module 7: Nâng Cấp Phân Hệ Thời Khóa Biểu (Schedule)
- **1. Phân Loại Cố Định Cho Việc Từ TKB (Đã triển khai):**
  - Mọi đầu việc đồng bộ từ Thời khoá biểu được gắn cố định danh mục `cat-schedule` ("Thời khoá biểu" - TKB).
  - Cả trên 8 Ô Ma Trận và Formula Bar đều hiển thị badge `TKB` màu cyan cố định, không cho phép thay đổi sang loại việc khác.
- **2. Form Thêm Môn Học Mới:**
  - Thay vì để form ở dưới đáy bảng matrix khiến người dùng phải cuộn: Hiển thị form thêm môn dạng popup / drawer mở rộng tại chỗ với đầy đủ các trường (Tên môn, Mã lớp, Tiết học, Phòng học, Giảng viên, Phân loại lớp, Ca học).
- **3. Tùy biến Giờ Bắt Đầu Tiết 1 & Độ Dài Tiết Học:**
  - Thêm cấu hình trong TKB:
    - `periodStartHour`: Giờ bắt đầu Tiết 1 (mặc định: `07:00`, có thể chỉnh sang `06:45`, `07:15`, `07:30`,...).
    - `periodDurationMins`: Thời lượng mỗi tiết học (mặc định: `45` phút hoặc `50` phút).
    - `breakDurationMins`: Thời gian nghỉ giữa các tiết (mặc định: `5` phút hoặc `10` phút).
  - Tự động tính toán lại bảng giờ các Tiết 1..16 dựa trên cấu hình của trường.

### Module 8: Sửa Lỗi Hiển Thị Mất Chữ Của Ô TKB Trên Gantt
- **Vấn đề:** Các task sinh ra từ thời khoá biểu (`isFromSchedule`) khi nằm trên timeline Gantt có thể bị overflow, clipping hoặc che khuất thông tin tên môn/phòng học.
- **Khắc phục:**
  - Bổ sung `min-height: 28px`, `overflow: hidden`, `text-overflow: ellipsis`, `display: -webkit-box`, `-webkit-line-clamp: 2`.
  - Tooltip hiển thị trọn vẹn: `Môn: [Tên] | Tiết: [Tiết] | Phòng: [Phòng] | Giảng viên: [Tên GV]`.

### Module 9: Bảng Màu Chọn Lĩnh Vực Mới (Yearly Plan)
- Thay đổi modal thêm lĩnh vực mới trong `AreaTableCard.tsx`: Sử dụng bảng màu Office Palette hài hòa tương đồng với Formula Bar, giúp các lĩnh vực cuộc sống có màu sắc dịu mắt, sang trọng và chuẩn thiết kế.

### Module 10: Hệ Thống Điều Hướng & Thao Tác Bàn Phím Toàn Diện (8 Ô Ma Trận & Gantt)
*(Cập nhật chính xác theo chỉ đạo từ Moderator)*

#### A. Phân Hệ 8 Ô Ma Trận (GridSheetTable):
1. **Phạm vi hoạt động của Mũi Tên:**
   - **Chỉ hoạt động trong phạm vi TỪNG Ô NGÀY** (không nhảy sang ô ngày khác).
   - Di chuyển giữa các ô ngày sử dụng phím **`Tab`** (sang ô ngày tiếp theo) và **`Shift + Tab`** (lùi về ô ngày trước).
2. **Mũi Tên Trái / Phải (`ArrowLeft` / `ArrowRight`):**
   - Dùng để di chuyển con trỏ qua lại giữa các thành phần trên cùng một dòng:  
     `[Checkbox]` ⟷ `[Nội dung/Tiêu đề]` ⟷ `[Giờ bắt đầu]` ⟷ `[Giờ kết thúc]` ⟷ `[Phân loại]`
3. **Mũi Tên Lên / Xuống (`ArrowUp` / `ArrowDown`):**
   - Di chuyển tiêu điểm giữa các dòng (`slotIndex - 1` / `slotIndex + 1`) trong cùng một ô ngày tại cột hiện tại.
4. **Phím `Space`:**
   - **Chỉ hoạt động khi con trỏ/tiêu điểm đang ở vị trí `[Checkbox]`**: Bấm phím Space để bật/tắt (toggle) trạng thái Hoàn thành (`isCompleted`).
   - Khi đang ở ô `[Nội dung/Tiêu đề]`, phím Space hoạt động bình thường như gõ ký tự khoảng trắng.
5. **Phím `Enter` & `Shift + Enter`:**
   - `Enter`: Lưu (commit) nội dung và nhảy xuống dòng kế tiếp (`slotIndex + 1`) ở cột Nội dung để nhập việc tiếp theo liên tục chuẩn Excel.
   - `Shift + Enter`: Lưu nội dung và nhảy lên dòng trên (`slotIndex - 1`).
6. **Phím `Delete` / `Backspace`:**
   - Xóa nhanh task hiện tại khi ô trống hoặc đang chọn dòng.

#### B. Phân Hệ Gantt 7 Ngày (`WeeklyGanttTimelineView`):
1. **Quản Lý Trọng Tâm Bàn Phím (Active Focus Indicator):**
   - Trọng tâm phím bao gồm: Task đang active hoặc Slot thời gian đang focus.
   - Hiển thị viền highlight rõ ràng (outline cyan chuẩn Office Desktop) bao quanh task hoặc mốc giờ đang active.
2. **Phím Mũi Tên 4 Hướng:**
   - `ArrowLeft` / `ArrowRight`: Di chuyển tiêu điểm giữa 7 cột ngày (Thứ Hai ⟷ Thứ Ba ⟷ ... ⟷ Chủ Nhật).
   - `ArrowUp` / `ArrowDown`: Di chuyển tiêu điểm giữa các task theo thứ tự giờ trong ngày (hoặc bước nhảy 30 phút theo dòng thời gian).
3. **Phím `Enter`:**
   - Nếu đang focus vào một task: Kích hoạt chỉnh sửa task (focus vào Formula Bar).
   - Nếu đang focus vào một khoảng trống (empty slot): Mở ngay khung `inlineDraft` tại mốc giờ đó để người dùng gõ tên task và nhấn Enter tạo việc mới (zero popup, zero mouse).
4. **Phím `Space`:**
   - Khi đang chọn một task trên Gantt: Bấm Space để đánh dấu hoàn thành / chưa hoàn thành.
5. **Phím `Delete` / `Backspace`:**
   - Xóa task đang được chọn trên timeline (kèm xác nhận an toàn).
6. **Phím `Escape`:**
   - Hủy bỏ chọn hoặc đóng chế độ inline draft.

---

## 3. BẢNG PHÂN CHIA TẬP TIN & IMPACT MAPPING

```
src/
├── App.tsx                                   --> Quản lý Auto-Save state, phím tắt Ctrl+S/Z/Y
├── components/
│   ├── HeaderBar.tsx                         --> Bổ sung Auto-Save switch, Save, Undo, Redo buttons
│   ├── SpecialUrgentHeader.tsx               --> Tích hợp Donut Chart mini cho tiến độ việc gấp
│   ├── DayHeaderStats.tsx                    --> Chuẩn hóa hiển thị Thứ & Ngày (đã sửa)
│   ├── excel/
│   │   ├── ExcelFormattingStrip.tsx          --> Bảng màu Office & Editable Combobox Font chữ
│   │   ├── ApplicationMenuBar.tsx            --> Khử AI slop, làm sạch icon và nhãn menu
│   │   └── PrintDocumentView.tsx             --> Sửa lỗi ngắt trang & layout in ấn A4
│   ├── schedule/
│   │   ├── ScheduleDetailModal.tsx           --> Form Thêm Môn tại chỗ, Custom Tiết 1 & phút/tiết
│   │   └── SubjectEditModal.tsx              --> Giao diện popup/drawer thêm/sửa môn học
│   ├── yearly/
│   │   └── AreaTableCard.tsx                 --> Bảng màu Office Theme cho Lĩnh vực mới
│   ├── GridSheetTable.tsx                    --> Thao tác bàn phím 4 hướng, Enter, Space, Backspace cho 8 ô
│   └── WeeklyGanttTimelineView.tsx           --> Fix mất chữ TKB & Điều hướng bàn phím Gantt (mũi tên, Enter, Space)
├── utils/
│   ├── dateUtils.ts                          --> Đồng bộ công thức ngày và giờ tiết học
│   └── productivityAdvisor.ts                --> Chuẩn hóa câu từ phân tích (Anti-slop)
└── styles/
    ├── excel-workspace.css                   --> Bảng màu lưới Word/Office
    ├── schedule.css                          --> Form Thêm Môn mở rộng & tùy biến tiết học
    ├── grid-matrix.css                       --> Donut chart mini ô việc gấp & cell active focus ring
    ├── gantt.css                             --> Focus indicator cho task và time slot trên Gantt
    └── print-document.css                    --> Định dạng khổ in chuẩn A4
```

---

## 4. KẾ HOẠCH TRIỂN KHAI TOÀN BỘ CÁC MỤC CÒN LẠI (EXECUTION PHASES)

```mermaid
flowchart TD
    Phase1["Giai đoạn 1: Biểu đồ Donut Chart Mini Tại Ô Việc Gấp (SpecialUrgentHeader.tsx)"] --> Phase2["Giai đoạn 2: Bảng Màu Chuẩn Office & Bộ Nạp Font Ngoài App (ExcelFormattingStrip.tsx)"]
    Phase2 --> Phase3["Giai đoạn 3: Form Thêm Môn TKB Tại Chỗ, Tùy Biến Tiết Học & Bảng Màu Yearly"]
    Phase3 --> Phase4["Giai đoạn 4: Nghiệm Thu Toàn Diện (npm test 100% pass + npm run build 0 error) & Git Local Commit"]
```

### Chi tiết các gói công việc thực hiện ngay:
1. **Giai đoạn 1 - Donut Chart mini ô Việc Gấp:**
   - Tạo component SVG Donut Chart mini đường kính ~52px hiển thị tỉ lệ việc gấp tuần đã xong / tổng số việc gấp.
   - Tích hợp trực tiếp vào khoảng trống bên cạnh thanh tiến độ tuần trong `SpecialUrgentHeader.tsx`.
2. **Giai đoạn 2 - Bảng màu Office & Bộ nạp font ngoài:**
   - Thay thế native color picker bằng Popover lưới màu Office: Theme Colors (10 cột x 5 sắc thái) + Standard Colors (10 màu cơ bản) + Không màu (`No Fill`).
   - Thiết lập module nạp font động hỗ trợ import file `.ttf`/`.otf`/`.woff2` qua File Dialog / Input và link Google Fonts nạp qua `@font-face` / `<link>` runtime.
3. **Giai đoạn 3 - Nâng cấp TKB & Bảng màu Kế hoạch năm:**
   - Chuyển form Thêm môn học từ cuối bảng thành Modal popup / Drawer mở rộng tại chỗ với đầy đủ trường.
   - Thêm cấu hình tiết học: Giờ bắt đầu Tiết 1, thời lượng mỗi tiết, giờ giải lao và tự động tính toán lại mốc thời gian tiết 1..16.
   - Nâng cấp modal Thêm lĩnh vực mới của Kế hoạch năm sử dụng bảng màu Office Palette.
4. **Giai đoạn 4 - Verification & Lưu dự án:**
   - Kiểm thử tự động 100% pass và build không lỗi TypeScript, thực hiện commit Git Local sạch sẽ.

---
*Tài liệu này được cập nhật phục vụ trực tiếp cho việc triển khai toàn bộ các hạng mục còn lại theo đúng chỉ đạo của Moderator.*
