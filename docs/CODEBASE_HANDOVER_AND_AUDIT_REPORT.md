# BÁO CÁO TOÀN DIỆN CODEBASE & TÀI LIỆU BÀN GIAO PHIÊN LÀM VIỆC
## DỰ ÁN: DAILYPLAN V2 - HỆ THỐNG QUẢN LÝ THỜI GIAN & HIỆU SUẤT ĐA PHÂN HỆ

> **Chỉ đạo thực hiện:** Moderator (Tin nhắn Seq 16)  
> **Đơn vị thực hiện:** Nhóm kỹ thuật Antigravity (`maneger` - @antigravity-1 & `dev` - @antigravity-2)  
> **Thời điểm lập báo cáo:** 08/11/2026  
> **Mục đích tài liệu:** Đánh giá toàn diện kiến trúc mã nguồn hiện tại, tổng kết thành quả, lưu ý các nguyên tắc bất biến, phân tích các điểm tồn đọng/nợ kỹ thuật, và thiết lập lộ trình thực thi rõ ràng cho phiên làm việc tiếp theo.

---

## 1. TỔNG QUAN TÌNH TRẠNG KỸ THUẬT HIỆN TẠI (EXECUTIVE SUMMARY)

| Chỉ số / Hạng mục | Trạng thái hiện tại | Đánh giá |
|---|---|---|
| **Git Working Tree** | Sạch sẽ (`working tree clean`), nhánh `feature/system-roadmap-and-bi-analytics` | ✅ Đạt chuẩn |
| **Quy chuẩn Git** | 100% Local Git (Không bao giờ chạy `git push` hay liên kết remote ngoài) | ✅ Tuân thủ tuyệt đối |
| **Kiểm thử tự động (Unit Tests)** | **42/42 tests pass 100%** (`npm test` thông qua `src/tests/runAllTests.ts`) | ✅ Vượt chỉ tiêu |
| **Biên dịch & Đóng gói (Build)** | `npm run build` (TypeScript check `tsc` & Vite bundler) 0 lỗi, 0 cảnh báo gãy | ✅ Hoàn hảo |
| **Đồng bộ Cross-Platform** | Tự động phát hiện OS (`scripts/ensure-platform.cjs`) giữa Windows và Ubuntu Linux | ✅ Hoạt động ổn định |
| **Triết lý phát triển** | Ponytail (Minimal Clean Code, giải quyết gốc rễ, loại bỏ hoàn toàn AI Slop) | ✅ Nhất quán |

---

## 2. NHỮNG ĐIỀU ĐÃ LÀM ĐƯỢC (PROVEN CAPABILITIES & ACCOMPLISHMENTS)

### 2.1. Phân Hệ App Core & Giao Diện Chung
1. **Loại bỏ nút Tự động lưu thừa:**
   - Ứng dụng đã chuyển đổi sang cơ chế lưu ngầm tự động 100% với debounce an toàn.
   - Toàn bộ thay đổi khi gõ hoặc sửa được lưu tức thì vào `localStorage` và tệp cơ sở dữ liệu Electron IPC `DailyPlan_V2_App/tasks.json`. Gỡ bỏ thành công công tắc toggle gây rối trên Header.
2. **Cố định nút Đổi Theme (Responsive Header):**
   - Nút chuyển đổi Dark/Light mode (`ThemeToggle`) đã được tách khỏi nhóm nút phụ co giãn, luôn hiển thị cố định ở góc trên bên phải cạnh nút Cài đặt ở mọi độ phân giải màn hình.
3. **Bộ Nạp Font Chữ Tùy Biến (Custom Font Importer):**
   - Hỗ trợ thêm font từ Google Fonts, nạp file font cục bộ (`.woff2`, `.ttf`, `.otf`), hoặc chọn các font hệ thống thông dụng (*Inter, Roboto, Lexend, JetBrains Mono, Be Vietnam Pro*).
   - Tự động inject `@font-face` và cập nhật biến CSS `--app-font-family`.
4. **Hệ Thống Xuất In PDF Vector Chuyên Nghiệp (Excel/Word Print Engine):**
   - Thiết kế layout in A4 vector sắc nét, hỗ trợ phân trang thông minh.
   - Căn lề chuẩn in: Normal (20mm), Narrow (12mm), Wide (25mm).
   - Đường kẻ bảng (Gridlines) 1px thanh lịch, đánh số trang tự động `Trang X / Y` kèm tiêu đề tuần/ngày.

### 2.2. Lịch Tuần 8 Ô (8-Grid Matrix)
1. **Tái cấu trúc Header Ô Việc Gấp (Urgent Box):**
   - Loại bỏ nút "Loại" cạnh nút "Bỏ check" để tránh thao tác nhầm.
   - Gỡ bỏ thanh tiến độ ngang bị trùng lặp với thanh tiến độ tổng thể trên Header.
   - Biểu đồ Donut SVG tiến độ hoàn thành được đặt ở vị trí trung tâm trang trọng:
     - Phía trên: Nhãn tuần & ngày (`Tuần W... - Ngày DD/MM`).
     - Ở giữa: Vòng tròn Donut hiển thị tỉ lệ hoàn thành `%` và số việc `X/Y`.
     - Phía dưới: 2 nút chức năng chính `Bỏ check` (reset trạng thái) và `Clear all` (dọn sạch danh sách việc gấp).
2. **Kéo & Thả An Toàn & Hoán Đổi Va Chạm (Atomic Swap):**
   - Tách riêng tay cầm kéo thả chuyên dụng (Grip handle 6 chấm) tại cột checkbox.
   - Khi kéo thả sang ô đã có việc, hệ thống tự động hoán đổi vị trí (Swap) hai chiều trực quan, không làm đè hay mất dữ liệu.
3. **Hệ Thống Phím Tắt Điều Hướng (Keyboard Navigation Engine):**
   - Phím mũi tên (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`) di chuyển mượt mà giữa các cột và hàng trong ô.
   - Phím `Enter` tự động lưu dòng hiện tại và nhảy xuống dòng mới (chuẩn bảng tính Excel).
   - Phím `Space` toggle nhanh trạng thái hoàn thành khi con trỏ ở ô checkbox.

### 2.3. Màn Hình Gantt Timeline (Weekly Gantt)
1. **Kéo Thả Nhóm Nhiều Công Việc (Multi-Drag Relative Day Offset):**
   - Thuật toán `calculateClusterDragOffsets` ghi nhận `pivotTask` và tính toán `deltaDays = targetDay - baseDay`.
   - Khi dời nhóm task, khoảng cách lịch trình tương đối giữa các công việc được bảo toàn nguyên vẹn 100%.
2. **Thuật Toán Phân Làn & Xử Lý Trùng Lặp Giờ (Overlap Clustering):**
   - Thuật toán `layoutEventsForDay` tự động chia đôi độ rộng (50% - 50%) hoặc chia đều theo cụm khi các công việc trùng giờ, không để các thẻ đè khuất nhau.
3. **Hiển Thị Tinh Gọn Thẻ Môn Học Thời Khóa Biểu:**
   - Dòng 1: Badge `TKB` + Chip phân loại lớp (Lý thuyết / Thực hành / Trực tuyến) + Tên môn in đậm.
   - Dòng 2: Biểu tượng đồng hồ + Khung giờ học (`07:00 - 09:30`) + Phòng học / Giảng viên + Link lớp học trực tuyến.
4. **Vạch Thời Gian Thực (Realtime Now-Line):**
   - Hiển thị đường kẻ ngang màu đỏ/cyan báo mốc giờ hiện tại trong ngày, tự động tick cập nhật mỗi 60 giây và hỗ trợ cuộn thông minh (Auto-scroll).

### 2.4. Phân Hệ Thời Khóa Biểu (Schedule Dashboard & Matrix 8x4)
1. **Form Thêm / Sửa Môn Inline Trực Tiếp Tại Ô (In-Place Slot Expand):**
   - Khi bấm thêm/sửa môn, ô ma trận được chọn tự nở rộng tự nhiên trong lưới, không tạo popup trôi nổi che khuất ma trận học tập.
2. **Tính Toán Giờ Kết Thúc Tự Động:**
   - Người dùng chỉ cần nhập giờ bắt đầu (VD: `07:00`) và số tiết (VD: `1 - 3`), hệ thống tự động áp dụng công thức:
     $$\text{Giờ kết thúc} = \text{Giờ bắt đầu} + (\text{Số tiết} \times \text{Thời lượng}) + \text{Thời gian giải lao}$$
     Tự điền chính xác giờ kết thúc (VD: `09:30`).
3. **Rút Gọn & Chuẩn Hóa 3 Loại Hình Lớp Học:**
   - Loại bỏ lựa chọn "Nghỉ / Tạm dừng" khỏi form tạo môn.
   - Tinh gọn thành 3 loại cơ bản: **Lý thuyết** (Xanh dương đậm / Trắng), **Thực hành** (Xanh lá), **Trực tuyến** (Xanh cyan) xếp thẳng hàng.
4. **Bố Cục Thanh Điều Hướng Gọn Gàng:**
   - Đưa nút "Lưu TKB" lên thanh điều khiển trên cùng cạnh nút Thu nhỏ.
   - Chuyển 2 nút "Hoàn tác (Ctrl+Z)" và "Làm lại (Ctrl+Y)" xuống thanh trạng thái bên dưới.
   - Thẻ môn học hiển thị đầy đủ thông tin kèm thanh thao tác nhanh: `[Copy] [Sửa] [Cut] [Xóa]`.

### 2.5. Bảo Vệ Tính Bất Khả Xâm Phạm Dữ Liệu TKB (Schedule Immobility Invariant)
- **Nguyên tắc bảo vệ dữ liệu:** Môn học sinh ra từ Thời khóa biểu (`isFromSchedule: true`) là bất khả xâm phạm tại Lưới 8 Ô và Gantt:
  - Không thể bị kéo thả di dời sang ngày hoặc giờ khác.
  - Không thể bị sửa đè tiêu đề hay xóa khỏi ô từ màn hình lịch tuần.
  - Miễn nhiễm hoàn toàn với chức năng "Xóa tất cả (Clear All)" và "Xóa hàng loạt (Batch Delete)".
  - Người dùng chỉ được phép tích checkbox hoàn thành buổi học trong tuần cụ thể.

---

## 3. NHỮNG ĐIỀU CẦN LƯU Ý SÂU VỀ KIẾN TRÚC & QUY TẮC PHÁT TRIỂN

```mermaid
flowchart TD
    subgraph INVARIANTS ["CÁC NGUYÊN TẮC BẤT BIẾN (INVARIANTS)"]
        I1["100% Local Git (Không bao giờ git push)"]
        I2["Kiểm tra Cross-Platform (ensure-platform.cjs)"]
        I3["Schedule Immobility (Bảo vệ dữ liệu TKB)"]
        I4["Dual Persistence Layer (Electron IPC + LocalStorage Fallback)"]
        I5["Redo Stack Invalidation khi có thao tác mới"]
        I6["Verification Gateway: npm test & npm run build"]
    end
```

1. **Quy tắc Git Local 100%:**
   - Mọi commit chỉ thực hiện trên Git Local của máy tính người dùng. Tuyệt đối không chạy lệnh `git push` hay kết nối remote server bên ngoài.
2. **Cơ chế Tương Thích Hai Nền Tảng (Windows & Ubuntu Linux):**
   - Hệ thống chạy dual-boot hoặc chia sẻ ổ đĩa giữa Windows và Ubuntu.
   - Tập lệnh `scripts/ensure-platform.cjs` chạy tự động tại các lifecycle hook của npm (`predev`, `pretest`, `prebuild`) để trỏ binary `electron` sang `.exe` (Windows) hoặc file thực thi ELF (Linux).
   - Tuyệt đối không đưa các thư mục sinh tự động (`node_modules/`, `dist/`, `dist-electron/`, `release/`) vào Git staging.
3. **Cơ chế Lưu Trữ Kép (Dual Persistence Layer):**
   - Khi chạy trong Electron: `TaskService` gọi qua `window.api` tương tác trực tiếp với file JSON database tại thư mục người dùng (`DailyPlan_V2_App/tasks.json`).
   - Khi chạy ở môi trường Web / Browser kiểm thử: `TaskService` tự động fallback sang `localStorage` để đảm bảo hệ thống không bao giờ bị crash hay mất dữ liệu.
4. **Quy Tắc Quản Lý Ngăn Xếp Lịch Sử (Undo/Redo Invariant):**
   - Khi người dùng thực hiện một thao tác chỉnh sửa mới (nhập text, di chuyển task, đổi màu), ngăn xếp Redo (`redoStack`) bắt buộc phải được dọn sạch (`clearRedo`) để tránh phân nhánh lịch sử sai lệch.

---

## 4. NHỮNG ĐIỀU CẦN CHỈNH SỬA, TỒN ĐỌNG & NỢ KỸ THUẬT (AUDIT FINDINGS & TECHNICAL DEBT)

Qua quá trình kiểm tra chuyên sâu từng tệp nguồn, chúng tôi ghi nhận các điểm cần tối ưu hóa và tái cấu trúc như sau:

### 4.1. Cấu Trúc File Monolithic (Cần Tách Nhỏ Component)
- **Hiện trạng:**
  - `src/App.tsx` có dung lượng lên đến **1,698 dòng code**. Component này đang ôm đồm quá nhiều trách nhiệm: quản lý clipboard, undo/redo, hotkeys, sync schedule, formula bar, drawer modal, batch actions...
  - `src/components/WeeklyGanttTimelineView.tsx` có dung lượng **1,610 dòng code**: xử lý cả render cột giờ, layout overlap, drag-and-drop, popover inline editor, realtime clock...
- **Giải pháp cho phiên tới:**
  - Tách các logic độc lập ra custom hooks chuyên trách (VD: `useAppHotkeys`, `useTaskClipboard`, `useFormulaBarSync`).
  - Tách các sub-components hiển thị (VD: `GanttTimeColumn`, `GanttDayColumn`, `GanttClusterRenderer`).

### 4.2. Bất Đồng Bộ Interface Giữa Electron Backend và Renderer Frontend
- **Hiện trạng:**
  - Trong `electron/db.ts`, interface `GridTask` (dòng 58-78) thiếu một số trường mới được bổ sung tại `src/types/domain.ts` (như `subjectName`, `subjectCode`, `subjectOnlineUrl`, `isBold`, `isItalic`, `fontFamily`, `bgColor`, `textColor`...).
  - Mặc dù dữ liệu JSON vẫn lưu được các trường này do JavaScript object serialization, nhưng sự sai lệch type definition giữa Main Process và Renderer có thể tiềm ẩn rủi ro khi kiểm tra TypeScript chặt chẽ (`strictNullChecks`).
- **Khắc phục:** Đồng bộ định nghĩa `GridTask` trong `electron/db.ts` trùng khớp hoàn toàn với `src/types/domain.ts`.

### 4.3. Bảng Chọn Màu Trên Thanh Công Thức (Office Matrix Color Picker)
- **Hiện trạng:** Nút chọn màu chữ và màu nền trên `ExcelFormattingStrip.tsx` đang dùng thẻ `<input type="color">` mặc định của trình duyệt, trải nghiệm chưa đạt độ chuyên nghiệp và thanh lịch của phần mềm Office.
- **Yêu cầu nâng cấp:** Xây dựng popup bảng màu ma trận chuẩn Microsoft Office / Excel gồm:
  - Bảng 10 cột Theme Colors với 5 dải sắc độ (Tints / Shades).
  - Hàng 10 màu Standard Colors cơ bản.
  - Nút "Không màu (No Fill)" và ô nhập mã Hex trực tiếp.

### 4.4. Xuất Dữ Liệu Bảng Tính Excel Thực Thụ (.xlsx / .csv)
- **Hiện trạng:** Hệ thống hiện mới có chức năng Sao lưu JSON và Xuất PDF vector. Chưa có tính năng xuất lịch làm việc ra tệp bảng tính Excel (`.xlsx` hoặc `.csv`) để người dùng mở bằng Excel, Google Sheets hoặc Numbers.
- **Yêu cầu bổ sung:** Tích hợp bộ chuyển đổi dữ liệu sang định dạng Excel với header bôi đậm, cột thời gian chuẩn, và hộp thoại Native File Dialog để lưu tệp trực tiếp vào máy tính.

### 4.5. Phân Hệ Kế Hoạch Năm & Thống Kê Phân Tích Chuyên Sâu (Executive BI Dashboard)
- **Hiện trạng:** Màn hình Phân tích và Kế hoạch năm hiện tại đang hiển thị ở mức cơ bản, chưa khai thác hết báo cáo chuyên sâu đã được nghiên cứu tại tài liệu `docs/EXECUTIVE_ANALYTICS_OVERVIEW_DESIGN_REPORT.md`.
- **Yêu cầu triển khai:** Hiện thực hóa các thẻ chỉ số điều hành (KPI cards), biểu đồ phân bổ thời gian (Workload Heatmap), và liên kết các môn học của Học kỳ vào mục tiêu năm.

---

## 5. LỘ TRÌNH ĐỀ XUẤT CHO PHIÊN LÀM VIỆC TỚI (ACTIONABLE WORK PLAN)

Để phiên làm việc tới có thể triển khai ngay lập tức mà không mất thời gian nghiên cứu lại, các công việc được chia thành 4 giai đoạn ưu tiên rõ ràng:

```mermaid
flowchart TD
    P1["Ưu tiên 1: Bảng màu ma trận chuẩn Office 10x5\n(Thanh công thức & Kế hoạch năm)"] --> P2["Ưu tiên 2: Xuất file Excel (.xlsx / .csv) & Auto-backup path\n(Native Dialog lưu máy)"]
    P2 --> P3["Ưu tiên 3: Đồng bộ Type electron/db.ts & Refactor App.tsx\n(Dọn dẹp monolithic code)"]
    P3 --> P4["Ưu tiên 4: Triển khai Executive BI Analytics Dashboard\n(Theo bản thiết kế a4c0ddd)"]
```

### GIAI ĐOẠN 1: BẢNG MÀU MA TRẬN CHUẨN OFFICE (10x5 PALETTE) `[ƯU TIÊN 1]`
- **Mục tiêu:** Tạo component `OfficeColorPickerDropdown.tsx` thay thế `<input type="color">` trên `ExcelFormattingStrip.tsx` và `YearlyPlanView.tsx`.
- **Đặc tả:**
  - 10 cột màu chủ đề, mỗi cột 5 cấp độ sáng/tối.
  - 10 ô màu tiêu chuẩn Office.
  - Nút "Không màu" và ô gõ mã Hex có preview trực tiếp.
  - Click ra ngoài tự đóng; phím `Esc` đóng popup.
- **Kiểm thử:** Viết unit test cho color palette generator và kiểm tra lưu màu trên task.

### GIAI ĐOẠN 2: XUẤT FILE NATIVE EXCEL & TÙY CHỌN AUTO-BACKUP `[ƯU TIÊN 2]`
- **Mục tiêu:** Cho phép xuất kế hoạch tuần / tháng ra file Excel (`.xlsx`) và `.csv` mở được trực tiếp bằng Excel tiếng Việt (UTF-8 BOM).
- **Đặc tả:**
  - Menu `Tệp > Xuất bảng tính Excel (.xlsx)...`
  - Tích hợp IPC Electron `dialog.showSaveDialog`.
  - Bổ sung cấu hình "Thư mục tự động sao lưu" trong Cài đặt giao diện.

### GIAI ĐOẠN 3: ĐỒNG BỘ TYPE DEFINITION & REFACTOR MONOLITHIC CODE `[ƯU TIÊN 3]`
- **Mục tiêu:** Giảm kích thước `App.tsx` và `WeeklyGanttTimelineView.tsx` xuống dưới 800 dòng mỗi file.
- **Đặc tả:**
  - Cập nhật interface `GridTask` và `ScheduleSubject` trong `electron/db.ts` đầy đủ các trường phong phú.
  - Tách `useAppHotkeys.ts`, `useTaskClipboard.ts` từ `App.tsx`.
  - Tách `GanttClusterRenderer.tsx` từ `WeeklyGanttTimelineView.tsx`.

### GIAI ĐOẠN 4: HIỆN THỰC HÓA EXECUTIVE BI DASHBOARD `[ƯU TIÊN 4]`
- **Mục tiêu:** Hoàn thiện giao diện Tab Thống Kê & Phân Tích theo báo cáo thiết kế `docs/EXECUTIVE_ANALYTICS_OVERVIEW_DESIGN_REPORT.md`.
- **Đặc tả:**
  - KPI Cards: Completion Rate, Focus Score, WoW Trend %.
  - Heatmap phân bổ năng lượng và giờ học/làm việc.
  - Category breakdown chart và khuyến nghị năng suất thực tế.

---

## 6. QUY TRÌNH BÀN GIAO & CAM KẾT CHẤT LƯỢNG

1. **Cam kết 100% Test Pass:** Mọi phiên làm việc đều phải bắt đầu và kết thúc bằng việc chạy `npm test` (đảm bảo không bao giờ tụt dưới 42 tests) và `npm run build` đạt 0 lỗi.
2. **Quy tắc bảo mật Local:** Không đưa bất kỳ mã nguồn, token hay dữ liệu người dùng nào ra khỏi máy tính cục bộ.
3. **Tính sẵn sàng:** Khi mở phiên làm việc mới, Agent chỉ cần đọc văn bản báo cáo này (`docs/CODEBASE_HANDOVER_AND_AUDIT_REPORT.md`) là có thể nắm bắt 100% bối cảnh kỹ thuật và bắt tay ngay vào Giai đoạn 1.
