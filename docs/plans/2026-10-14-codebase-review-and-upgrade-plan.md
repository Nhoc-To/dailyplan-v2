# Kế Hoạch Đánh Giá Toàn Diện & Đề Xuất Phát Triển Codebase DailyPlan V2

## Mục Tiêu & Bối Cảnh
Sau khi kiểm tra và phân tích 100% mã nguồn dự án **DailyPlan V2** (Electron + React 19 + TypeScript + Vite + Recharts), chúng tôi đã đánh giá toàn diện hệ thống từ cấu trúc dữ liệu, luồng đồng bộ, giao diện người dùng, màu sắc đến các ca biên (edge-cases).

Mục tiêu của kế hoạch này là chuyển giao một lộ trình nâng cấp bài bản, giải quyết triệt để các lỗi logic tiềm ẩn, mở rộng tính năng thiết thực cho người dùng (học tập, làm việc, quản lý kế hoạch năm), tinh chỉnh thẩm mỹ giao diện số theo tiêu chuẩn hiện đại, và tái cấu trúc hiệu năng mã nguồn.

---

## 1. Phân Tích Hiện Trạng & Đánh Giá Codebase

```mermaid
graph TD
    A[Electron Main / db.ts] <-->|IPC Channels| B[Preload API]
    B <-->|window.api| C[TaskService]
    C <-->|Sync State| D[App.tsx Orchestrator]
    D --> E[Kế Hoạch Tuần: 8-Grid Table]
    D --> F[Tiến Độ: 7-Day Gantt Timeline]
    D --> G[Thời Khoá Biểu: 8x4 Matrix & 3-Cards]
    D --> H[Kế Hoạch Năm: Areas & 12-Month Workload]
    D --> I[Weekly Analytics Modal]
```

### 1.1. Điểm mạnh nổi bật của codebase
1. **Kiến trúc phân tầng sạch sẽ**: Tách biệt rõ ràng giữa Electron backend (`electron/db.ts`), IPC Bridge (`electron/preload.ts`), Business Service (`src/services/taskService.ts`), và giao diện UI React.
2. **Cơ chế sao lưu linh hoạt**: Hỗ trợ đồng thời Electron JSON file persistence (`dailyplan_v2_grid_data.json`) và fallback tự động sang Browser `localStorage`.
3. **Bộ test runner tự động**: File `src/tests/runAllTests.ts` đã bao phủ 8 bài kiểm thử quan trọng về tính toán tuần ISO, thuật toán xếp nhánh Gantt chống chồng chéo (Google Calendar algorithm), tác vụ lặp lại hàng ngày (Recurring Tasks), và tính năng miễn nhiễm Clear All.
4. **Hệ thống Design Pastel hiện đại**: Đã tích hợp bảng màu Pastel đa dạng cùng chế độ Dark Mode và Light Mode chuyển đổi mượt mà.

---

## 2. Các Lỗ Hổng & Điểm Cần Cải Thiện (Phát Hiện Chi Tiết)

### 2.1. Lỗ hổng Logic & Đồng bộ (Critical Logic Bugs)
> [!WARNING]
> **1. Bất nhất ở tính năng Clear All (Xóa việc tuần):**
> Trong file `electron/db.ts`, hàm `clearWeekTasks` bảo vệ các môn học từ TKB bằng điều kiện `!t.isFromSchedule`. Tuy nhiên, trong `src/services/taskService.ts` (dòng 297-310), nhánh fallback `localStorage` **không hề kiểm tra `!t.isFromSchedule`**, dẫn đến việc nếu chạy trên nền web/dev fallback, toàn bộ môn học TKB sẽ bị xóa sạch khi nhấn Clear All!

> [!WARNING]
> **2. Xung đột vị trí dòng (`rowIndex`) giữa TKB và Việc thường:**
> Khi môn TKB được sync vào `GridTask`, thuộc tính `rowIndex` được gán bằng chỉ mục môn (`idx: 0, 1, 2...`). Trong `GridSheetTable.tsx`, bảng 8 ô dùng `Map<number, GridTask>` dựa trên `rowIndex`. Nếu người dùng gõ việc thường ở dòng 0 và TKB cũng có môn ở dòng 0 của cùng thứ, một trong hai tác vụ sẽ bị ghi đè và biến mất khỏi bảng!

> [!WARNING]
> **3. Thiếu xử lý `applyMode: 'date'` trong `syncSchedulesToWeek`:**
> `Schedule` có hỗ trợ `startDate` và `endDate` trong giao diện modal và card, nhưng hàm `syncSchedulesToWeek` hiện tại chỉ kiểm tra `startWeek` và `endWeek`. Nếu người dùng cài đặt TKB theo khoảng ngày cụ thể, hệ thống chưa tính toán chính xác để áp dụng theo ngày.

> [!WARNING]
> **4. Tính năng Kéo Thả (Drag & Drop) chưa được kích hoạt đầy đủ:**
> Trong `GridSheetRow`, `draggable={isFilled}` và `onDragStart` đã được định nghĩa, nhưng các sự kiện tiếp nhận `onDragOver` và `onDrop` chỉ mới khai báo ở `GridSheetTable` mà chưa được gắn vào các thẻ `<tr>` hoặc `<td>` mục tiêu, khiến thao tác kéo thả dời việc giữa các ô chưa hoạt động trơn tru.

> [!WARNING]
> **5. Sai lệch số liệu thống kê ở `WeeklyAnalyticsModal`:**
> Modal thống kê nhận toàn bộ danh sách `tasks` (bao gồm cả việc gấp `urgent`). Tuy nhiên, biểu đồ cột chỉ tính 7 ngày (T2 -> CN). Các thẻ tóm tắt tổng số việc lại tính cả `urgent`, gây ra sự không khớp giữa tổng số việc và số liệu trên biểu đồ.

### 2.2. Hạn chế về Trải Nghiệm & Tính Năng (Feature Limitations)
1. **Dùng lệnh `prompt()` thô sơ trên biểu đồ Gantt**: Khi nhấn vào hàng `NONE` hoặc slot giờ trên Gantt, ứng dụng gọi `window.prompt()`. Trên Electron desktop, hộp thoại này làm đơ renderer thread và không cho phép chọn danh mục hay màu sắc.
2. **Chưa có tính năng Sao lưu / Khôi phục toàn diện (Full Backup & Restore)**: Người dùng chỉ có thể xuất JSON của tuần hiện tại. Nếu chuyển sang máy tính khác hoặc cài lại máy, không có cách nào xuất toàn bộ dữ liệu (Kế hoạch năm, Thời khoá biểu, 52 tuần làm việc).
3. **Chưa có Lịch sử Hoàn tác (Undo / Redo - `Ctrl+Z`)**: Khi lỡ tay bấm xóa nhầm hoặc "Clear All", người dùng không thể khôi phục nhanh.
4. **Chưa có Thanh tìm kiếm & Lệnh nhanh (Command Palette - `Ctrl+K`)**: Khó tìm lại một đầu việc hay môn học cũ khi dữ liệu qua nhiều tuần tăng lên.
5. **Chưa có thông báo nhắc việc (Desktop Notifications)**: Ứng dụng Electron chạy nền nhưng chưa gửi thông báo OS khi sắp đến giờ học hoặc giờ công việc quan trọng.

### 2.3. Hạn chế về Giao Diện & Màu Sắc (UI/UX Aesthetics)
1. **Tập tin `src/index.css` quá lớn (hơn 3,600 dòng CSS)**: Tập trung toàn bộ mã CSS vào một file duy nhất gây khó khăn cho việc bảo trì, có nhiều quy tắc trùng lặp qua các phiên bản trước.
2. **Độ tương phản và phân cấp thị giác (Visual Hierarchy)**: Ở chế độ Light Mode, một số chữ màu phụ trên nền pastel cần độ tương phản cao hơn theo chuẩn WCAG AA. Chế độ Dark Mode cần phân tầng độ sâu (elevation) rõ nét hơn giữa card bề mặt và nền app.
3. **Thiếu hiệu ứng khích lệ (Celebration Micro-interactions)**: Khi hoàn thành 100% nhiệm vụ trong ngày hoặc tuần, nên có hiệu ứng confetti tinh tế hoặc animation tick xanh tạo động lực học tập/làm việc.

---

## 3. Đề Xuất Kế Hoạch Cải Tiến Toàn Diện (4 Giai Đoạn)

```mermaid
flowchart LR
    Phase1[Giai Đoạn 1: Sửa Lỗi Logic & Core Integrity] --> Phase2[Giai Đoạn 2: Nâng Cấp UI/UX & Tách CSS]
    Phase2 --> Phase3[Giai Đoạn 3: Tính Năng Mới & Sao Lưu/Khôi Phục]
    Phase3 --> Phase4[Giai Đoạn 4: Trải Nghiệm Desktop & Kiểm Thử Toàn Diện]
```

### Giai Đoạn 1: Chuẩn Hóa Logic & Khắc Phục Lỗi Cốt Lõi
- **1.1. Đồng bộ cơ chế Clear All**:
  - Chỉnh sửa `taskService.ts` để bảo vệ `!t.isFromSchedule` tương đương `electron/db.ts`.
- **1.2. Giải quyết xung đột `rowIndex` giữa TKB và GridTask**:
  - Phân tách slot hiển thị môn TKB thành khu vực cố định (Pinned Subjects Header) hoặc thuật toán gán `rowIndex` thông minh, đảm bảo việc tự nhập và môn TKB cùng tồn tại mà không ghi đè nhau.
- **1.3. Hỗ trợ đầy đủ `applyMode: 'date'` cho TKB**:
  - Bổ sung logic kiểm tra nếu `schedule.applyMode === 'date'`, đối chiếu ngày của tuần (`startDate` -> `endDate`) với khoảng ngày của TKB.
- **1.4. Hoàn thiện Kéo Thả (Drag & Drop)**:
  - Gắn sự kiện `onDragOver` và `onDrop` trực tiếp lên từng dòng `GridSheetRow` kèm hiệu ứng highlight vị trí thả (drop target styling).
- **1.5. Đồng bộ số liệu thống kê ở `WeeklyAnalyticsModal`**:
  - Bổ sung cột "Việc gấp" trong biểu đồ hoặc tách biệt rõ số liệu việc tuần và việc ưu tiên.

### Giai Đoạn 2: Tái Cấu Trúc CSS & Nâng Cấp Thẩm Mỹ Giao Diện (UI/UX)
- **2.1. Module hóa hệ thống CSS**:
  - Chia nhỏ `src/index.css` thành các module gọn gàng:
    - `src/styles/variables.css` (Bảng biến màu sắc, theme Dark/Light)
    - `src/styles/header.css` (Thanh điều hướng chung)
    - `src/styles/grid-matrix.css` (Giao diện 8 ô tuần)
    - `src/styles/gantt.css` (Giao diện Gantt 7 ngày)
    - `src/styles/schedule.css` (Giao diện TKB 8x4)
    - `src/styles/yearly.css` (Giao diện kế hoạch năm)
    - `src/styles/modals.css` (Các cửa sổ popover và modal)
- **2.2. Tinh chỉnh màu sắc Pastel & Dark/Light Mode**:
  - Tối ưu màu sắc hiển thị chữ theo WCAG AA: Đảm bảo độ sắc nét trên nền sáng (`#fbf9f5`) và nền tối (`#080c14`).
  - Thêm hiệu ứng viền mờ (glassmorphism nhẹ) và bóng đổ mềm mại (`soft ambient shadow`).
- **2.3. Mini Calendar Heatmap**:
  - Hiển thị chấm nhỏ (dot status) dưới các ngày có nhiệm vụ trên Mini Calendar của ô Việc Gấp.

### Giai Đoạn 3: Bổ Sung Các Tính Năng Giá Trị Cao
- **3.1. Hộp thoại Quick Entry trên biểu đồ Gantt**:
  - Thay thế `prompt()` bằng Floating Popover trực quan: cho phép gõ tiêu đề, chọn danh mục (Category), chọn giờ bắt đầu/kết thúc ngay trên lưới.
- **3.2. Trung Tâm Sao Lưu & Phục Hồi Dữ Liệu (Backup & Restore)**:
  - Tính năng "Xuất toàn bộ dữ liệu sao lưu (.json)": Gồm tất cả năm, lĩnh vực, danh mục, thời khóa biểu và mọi nhiệm vụ.
  - Tính năng "Khôi phục dữ liệu": Nhập file JSON, kiểm tra tính hợp lệ và cập nhật lại cơ sở dữ liệu.
- **3.3. Hệ thống Lịch sử Hoàn tác (Undo / Redo - `Ctrl+Z` / `Ctrl+Y`)**:
  - Ghi nhận lịch sử thao tác thêm/xóa/sửa nhiệm vụ trong phiên làm việc để có thể hoàn tác tức thì.
- **3.4. Tùy biến phân loại môn học TKB linh hoạt hơn**:
  - Cho phép người dùng tùy chọn thêm các loại hình môn học mới ngoài 4 loại có sẵn (như Lớp Đồ án, Thi cử, Tự học) kèm mã màu yêu thích.

### Giai Đoạn 4: Trải Nghiệm Desktop & Kiểm Thử Hệ Thống
- **4.1. Thông báo nhắc lịch học / việc gấp trên Desktop (Electron Notification)**:
  - Tích hợp `Notification` API của Electron để cảnh báo trước 10-15 phút khi đến giờ học hoặc đầu việc quan trọng.
- **4.2. Hiệu ứng ăn mừng (Milestone Confetti)**:
  - Bắn confetti nhẹ khi đạt tỷ lệ 100% hoàn thành công việc tuần.
- **4.3. Bổ sung Unit Tests & Kiểm thử mở rộng**:
  - Thêm kịch bản test cho sao lưu/phục hồi, kéo thả vị trí, và đồng bộ TKB theo ngày.

---

## 4. Kế Hoạch Xác Minh & Kiểm Thử (Verification Plan)

### 4.1. Kiểm thử Tự Động (Automated Tests)
Chạy bộ test suite mở rộng với `npx tsx src/tests/runAllTests.ts`:
1. Kiểm tra tính năng `clearWeekTasks` bảo vệ môn TKB trên cả 2 môi trường (Electron DB và LocalStorage fallback).
2. Kiểm tra hàm `syncSchedulesToWeek` với cả 2 chế độ `applyMode: 'week'` và `applyMode: 'date'`.
3. Kiểm tra tính toàn vẹn của logic Backup & Restore JSON schema.
4. Kiểm tra thuật toán gán slot không bị đè dòng khi có cả việc thường lẫn TKB.

### 4.2. Kiểm thử Thủ Công (Manual Verification)
1. **Tab Kế Hoạch Tuần**:
   - Nhập nhiệm vụ ở dòng 0 của Thứ 2 khi Thứ 2 đã có môn TKB. Xác nhận cả 2 đều hiển thị rõ ràng, không bị che khuất.
   - Kéo một nhiệm vụ từ Thứ 2 thả sang Thứ 4 hoặc ô Việc gấp, xác nhận việc di chuyển chính xác.
   - Bấm nút "Clear all", xác nhận các việc thường bị xóa nhưng các môn học có nhãn `[TKB]` được giữ lại nguyên vẹn.
2. **Tab Biểu Đồ Tiến Độ (Gantt)**:
   - Nhấp vào một slot giờ trên biểu đồ Gantt. Xác nhận xuất hiện popup nhập việc đẹp mắt thay vì `prompt()` mặc định của trình duyệt.
3. **Tab Thời Khoá Biểu (TKB)**:
   - Thử nghiệm copy (Ctrl+C), cắt (Ctrl+X) và dán (Ctrl+V) môn học vào các ca khác nhau.
   - Bật/tắt trạng thái kích hoạt, kiểm tra việc tự động đồng bộ sang tuần tương ứng.
4. **Tab Kế Hoạch Năm**:
   - Chuyển đổi giữa các năm (2025, 2026, 2027), kiểm tra số liệu lọc chính xác theo từng năm.
5. **Giao diện & Theme**:
   - Chuyển đổi Dark Mode và Light Mode ở cả 4 tab, xác nhận độ tương phản rõ nét, không bị chói hoặc chìm chữ.
