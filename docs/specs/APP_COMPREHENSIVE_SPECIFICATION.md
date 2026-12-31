# HỒ SƠ ĐẶC TẢ KỸ THUẬT & THIẾT KẾ HỆ THỐNG DAILYPLAN V2 (BẢN ĐẦY ĐỦ)

* **Mã tài liệu:** DP-V2-SRS-2026
* **Phiên bản:** 2.0 (Canonical Standardized Release)
* **Nền tảng mục tiêu:** Desktop (Electron 43.4 / Windows & Linux) & Web Fallback (React 19 + TypeScript 5.7 + Vite 6)
* **Trạng thái đồng bộ:** Đã khử 100% xung đột thiết kế cũ, loại bỏ hoàn toàn văn phong chung chung (Zero AI-Slop).

---

## MỤC LỤC HỒ SƠ
1. **PHẦN I:** Bảng Chuẩn Hóa & Khử Xung Đột Kỹ Thuật Toàn Hệ Thống
2. **PHẦN II:** Đặc Tả Chức Năng Chính (Core Functional Requirements: FR-01 đến FR-05)
3. **PHẦN III:** Đặc Tả Chức Năng Phụ Trợ Chuyên Sâu (FR-06 đến FR-11: In PDF, Lịch sử Undo/Redo, LMS Settings, Batch Actions, Command Palette, Alerts)
4. **PHẦN IV:** Bảng Tổng Hợp Toàn Bộ Phím Tắt & Thao Tác Nhanh (Master Shortcut & Quick-Action Matrix)
5. **PHẦN V:** Đặc Tả Yêu Cầu Phi Chức Năng & Kiến Trúc Lưu Trữ (NFR-01 đến NFR-06)

---

## PHẦN I: BẢNG CHUẨN HÓA & KHỬ XUNG ĐỘT KỸ THUẬT TOÀN HỆ THỐNG

Để đảm bảo không xảy ra bất kỳ mâu thuẫn nào giữa các phân hệ, toàn bộ hệ thống áp dụng duy nhất các quy chuẩn thiết kế dưới đây:

| STT | Hạng mục thiết kế | Trạng thái cũ (Đã loại bỏ) | Quy chuẩn thiết kế thống nhất (Áp dụng xuyên suốt) |
| :--- | :--- | :--- | :--- |
| **01** | **Bố cục Ma trận 8 Ô (`weekly`)** | 8 cột dọc dàn ngang hẹp (~180px/cột), có cột STT đầu dòng. | **Lưới 4x2 (2 tầng $\times$ 4 cột, ~420px/ô)** trên màn hình Full HD; mỗi ô chứa **24 dòng phẳng (`rowIndex: 0..23`)**, xóa bỏ hoàn toàn cột STT. |
| **02** | **Hệ thống Thanh điều khiển đỉnh** | Trộn lẫn menu `File, Edit, View` vào trong HeaderBar nội bộ. | Tách độc lập **ApplicationMenuBar** (Native Desktop ở sát mép cửa sổ) và **Unified Topbar 70px** (Tầng 1: HeaderBar 36px + Tầng 2: Formatting & Formula Bar `fx` 34px). |
| **03** | **Vùng công việc chưa gắn giờ trên Gantt (`gantt`)** | Hàng `NONE` nằm trên đỉnh mỗi cột ngày làm xô lệch trục giờ Y giữa các ngày. | **Xóa bỏ hoàn toàn hàng `NONE`**. Toàn bộ việc có `startTime === ""` được đưa vào **Khay Chờ Ghim Cố Định bên phải (Docked Unscheduled Tray - 190px)**, bật/tắt bằng phím `B`. |
| **04** | **Vạch thời gian thực (`Now Line`)** | Kẻ vạch đỏ cắt ngang toàn bộ 7 cột ngày trong tuần. | **Single-Column Now Line:** Chỉ vẽ vạch đỏ dạ quang và chấm tròn nhịp đập tại duy nhất cột **Hôm Nay (`isToday`)**; các ngày và việc đã qua làm mờ `opacity: 0.6`. |
| **05** | **Quy tắc Bất biến Thời khóa biểu (`isFromSchedule`)** | Khóa cứng 100% khiến người dùng không thể báo nghỉ từng tuần. | **Bất biến có kiểm soát:** Khóa kéo thả (`draggable=false`), khóa sửa tên/giờ (`readOnly=true`), miễn nhiễm xóa hàng loạt; nhưng **cho phép tích hoàn thành (`isCompleted`)** và **bấm phím `S` để ghi đè ngoại lệ riêng tuần hiện tại (`weekScheduleOverrides`)**. |
| **06** | **Tiện ích trang trí Lo-Fi Widget** | Tồn tại cấu hình Lo-Fi Study Canvas trong bảng cài đặt. | **Xóa 100% Lo-Fi Study Canvas Widget** khỏi mã nguồn và bảng cài đặt để giải phóng diện tích hiển thị cho ô Khẩn Cấp. |
| **07** | **Cơ chế Màu sắc & Chủ đề** | Gán cứng mã màu tối (`#0f172a`, `#1e293b`) trong Component/CSS gây lỗi Theme Leak. | Sử dụng **100% biến CSS (`CSS Custom Properties`)** khai báo trên `:root`, đảm bảo chuyển đổi tức thì giữa Light Mode, Dark Mode và 7 Theme Presets ở tốc độ 60fps. |

---

## PHẦN II: ĐẶC TẢ CHỨC NĂNG CHÍNH (CORE FUNCTIONAL REQUIREMENTS)

### FR-01: Phân Hệ Ma Trận Tuần 8 Ô (`activeTab = 'weekly'`)

#### 1. Thiết kế Bố cục & Kích thước (Layout & Ergonomics)
* **Khung chứa chính (`.matrix-container`):** Chiều rộng `100vw`, chiều cao `calc(100vh - 70px)` (trừ 70px của Unified Topbar), `padding: 12px`, khoảng cách giữa các ô `gap: 12px`.
* **Cấu trúc Lưới 4x2:**
  * `grid-template-columns: repeat(4, minmax(360px, 1fr))`
  * `grid-template-rows: repeat(2, calc(50vh - 47px))`
  * **Tầng 1 (Hàng trên):** Cột 1: `urgent` (🚨 KHẨN CẤP / TUẦN) | Cột 2: `mon` (THỨ 2) | Cột 3: `tue` (THỨ 3) | Cột 4: `wed` (THỨ 4).
  * **Tầng 2 (Hàng dưới):** Cột 1: `thu` (THỨ 5) | Cột 2: `fri` (THỨ 6) | Cột 3: `sat` (THỨ 7) | Cột 4: `sun` (CHỦ NHẬT).

```text
+---------------------------------------------------------------------------------------------------+
| APPLICATION MENU BAR (28px): [File]  [Edit]  [View]  [Format]  [Tools]  [Help]                    |
+---------------------------------------------------------------------------------------------------+
| UNIFIED TOPBAR - TẦNG 1 (36px):                                                                   |
| [⚡ DailyPlan V2 • ✓ Đã lưu] | [Hôm nay] < Tuần 46 • 09/11 - 15/11/2026 > | [8-Grid][Gantt][TKB]... |
+---------------------------------------------------------------------------------------------------+
| UNIFIED TOPBAR - TẦNG 2 (34px):                                                                   |
| [Be Vietnam Pro v] [13px v] | [B][I][U][S] | [A màu chữ][🪣 Màu nền][⊞ Viền] | fx [THU_5:04] [Input]|
+---------------------------------------------------------------------------------------------------+
| TẦNG 1 (4 Ô NGANG - MỖI Ô ~420px):                                                                |
| +---------------------+ +---------------------+ +---------------------+ +-----------------------+ |
| | 🚨 KHẨN CẤP / TUẦN  | | THỨ 2 • 09/11       | | THỨ 3 • 10/11       | | THỨ 4 • 11/11         | |
| | [████░░ 65%] [Lọc]  | | [██████ 90%] [Sort] | | [███░░░ 50%] [Sort] | | [████░░ 70%] [Sort]   | |
| +---------------------+ +---------------------+ +---------------------+ +-----------------------+ |
| | [x] Nộp hồ sơ thầu  | | [x] 07:00-09:30 🔒  | | [ ] 08:30-10:30 Họp | | [x] 07:00-11:30 🔒    | |
| | [ ] Duyệt thiết kế  | | [ ] 14:00-16:00 Code| | [ ] 15:00-17:00 Gym | | [ ] 14:00-15:30 Review| |
| | ... (Dòng 00 -> 23) | | ... (Dòng 00 -> 23) | | ... (Dòng 00 -> 23) | | ... (Dòng 00 -> 23)   | |
| +---------------------+ +---------------------+ +---------------------+ +-----------------------+ |
| TẦNG 2 (4 Ô NGANG - MỖI Ô ~420px):                                                                |
| +---------------------+ +---------------------+ +---------------------+ +-----------------------+ |
| | THỨ 5 • 12/11 (NAY) | | THỨ 6 • 13/11       | | THỨ 7 • 14/11       | | CHỦ NHẬT • 15/11      | |
| | (Viền Cyan #38bdf8) | | [░░░░░░ 0%]  [Sort] | | [░░░░░░ 0%]  [Sort] | | [░░░░░░ 0%]  [Sort]   | |
| +---------------------+ +---------------------+ +---------------------+ +-----------------------+ |
| | [ ] 09:00-11:00 Spec| |                     | |                     | |                       | |
| | ... (Dòng 00 -> 23) | | ... (Dòng 00 -> 23) | | ... (Dòng 00 -> 23) | | ... (Dòng 00 -> 23)   | |
| +---------------------+ +---------------------+ +---------------------+ +-----------------------+ |
+---------------------------------------------------------------------------------------------------+
```

#### 2. Cấu trúc Chi tiết Bên trong Từng Ô Ngày (`.day-card`)
* **Pinned Header (`34px`):** Ghim cố định ở đỉnh ô, gồm:
  * Bên trái: Tên Thứ in hoa + Ngày/Tháng (VD: `THỨ 5 • 12/11`). Nếu là ngày hiện tại, hiển thị thêm nhãn `[HÔM NAY]`.
  * Ở giữa: Thanh tiến độ mini (`width: 60px, height: 6px`) và tỷ lệ hoàn thành `Đã xong / Tổng số việc` (VD: `4/6`).
  * Bên phải: Nút `[⇅ Giờ]` (tự động sắp xếp các dòng có gắn giờ lên đầu theo thứ tự tăng dần `startTime`) và nút `[+]` (nhảy con trỏ vào dòng trống đầu tiên).
* **Vùng Lưới 24 Dòng Phẳng (`.day-card-body`):**
  * Luôn khởi tạo cố định mảng 24 dòng (`rowIndex` từ `0` đến `23`), chiều cao mỗi dòng tuân theo biến `var(--row-height)` (mặc định `28px`), viền dưới `1px solid var(--border-color)`.
  * **Cấu trúc Dòng Công Việc Thường (`isFromSchedule: false`):**
    1. `Checkbox` (`16x16px`): Tích chọn sẽ gạch ngang chữ (`text-decoration: line-through`) và giảm độ mờ dòng xuống `0.55`.
    2. `Time Pill` (Tùy chọn): Hiển thị khung giờ `08:00 - 10:00` bằng phông `JetBrains Mono` cỡ `11px`. Nhấp vào mở Popover chọn giờ bước nhảy 15 phút.
    3. `Inline Text Input`: Ô nhập tiêu đề phẳng, hỗ trợ áp dụng trực tiếp định dạng từ thanh Ribbon (`isBold`, `isItalic`, `isUnderline`, `isStrikethrough`, `textColor`, `bgColor`, `textAlign`).
    4. `Category/Area Badge`: Nhãn màu thu nhỏ ở cuối dòng liên kết với Mục tiêu năm.
  * **Cấu trúc Dòng Môn Thời Khóa Biểu (`isFromSchedule: true`):**
    1. `Checkbox` (`16x16px`): Cho phép sinh viên tích xác nhận đã hoàn thành buổi học.
    2. `Time Pill`: Khung giờ cố định của ca học (VD: `07:00-09:30`).
    3. `Lock Icon`: Biểu tượng `🔒` báo hiệu dòng bất biến từ Thời khóa biểu.
    4. `Subject Info String`: Hiển thị đầy đủ theo mẫu: `[Mã HP] Tên môn học • Tiết X-Y • Phòng Z • GV: Tên GV`.
    5. `Class Type Badge`: Nhãn phân loại (`Lý thuyết` / `Thực hành` / `Online` / `Nghỉ tuần này`). Nếu là lớp `Online`, hiển thị nút `[🔗 Vào lớp]` mở trực tiếp URL học trực tuyến qua trình duyệt mặc định.

#### 3. Logic Nghiệp vụ Bắt buộc trên Ma trận 8 Ô
* **Đồng bộ 2 chiều với Thanh công thức `fx`:** Khi người dùng nhấp chọn một dòng bất kỳ tại ô `dayType` và vị trí `rowIndex`, hộp tọa độ hiển thị `[THU_5 : DONG_04]`. Gõ chữ trên thanh `fx` sẽ cập nhật tức thì xuống dòng đang chọn và ngược lại. Nếu dòng đang chọn có `isFromSchedule === true`, ô nhập trên thanh `fx` chuyển sang trạng thái `disabled` kèm thông báo `"Môn học cố định từ Thời khóa biểu (Nhấn phím S nếu muốn báo nghỉ tuần này)"`.
* **Tự động dọn dẹp dòng rỗng (`Auto-Purge Empty Cell`):** Khi sự kiện `onBlur` kích hoạt hoặc người dùng nhấn `Enter`/`Escape`, nếu `title.trim() === ""` và bản ghi đã tồn tại trong CSDL (trừ môn TKB), hệ thống tự động gọi `deleteGridTask(task.id)` để xóa bản ghi rỗng, giải phóng dòng trống hoàn toàn.

---

### FR-02: Phân Hệ Lịch Gantt 7 Ngày 24 Giờ (`activeTab = 'gantt'`)

#### 1. Kiến trúc Khung nhìn Đồng phẳng & Khay Chờ Bên Phải
* **Trục thời gian dọc (Time Axis Column - `60px`):** Nằm bên trái cùng, hiển thị các mốc giờ từ `00:00` đến `23:00` (hoặc `06:00` đến `23:00` khi bật chế độ Giờ hoạt động). Mỗi giờ chia thành 4 vạch lưới ngang nét đứt tương ứng với bước nhảy `15 phút` (`:00`, `:15`, `:30`, `:45`).
* **7 Cột Ngày Đồng Phẳng (`mon` $\rightarrow$ `sun`):** Chia đều phần diện tích trung tâm. Do đã loại bỏ hoàn toàn hàng `NONE` trên đỉnh cột, mốc `00:00` (hoặc `06:00`) của cả 7 ngày nằm trên cùng một đường thẳng ngang tuyệt đối.
* **Khay Chờ Ghim Cố Định Bên Phải (`Docked Unscheduled Tray` - `190px`):**
  * Chứa toàn bộ công việc trong tuần có `startTime === ""` hoặc `endTime === ""` (bao gồm cả việc ở ô `urgent` chưa gán giờ).
  * Đóng/mở tức thì bằng phím tắt `B` hoặc nút `[📋 Khay chờ (N)]` trên thanh công cụ.
  * Hỗ trợ kéo thả (`Drag-and-Drop`) một thẻ việc từ Khay Chờ thả vào bất kỳ cột ngày và mốc giờ nào trên lưới Gantt: hệ thống tự động tính `startTime` làm tròn theo mốc 15 phút gần nhất và gán `endTime = startTime + 60 phút`.

#### 2. Công thức Toán học Định vị & Thuật toán Phân cụm Trùng giờ (`ganttLayout.ts`)
* **Định vị Tọa độ Y (`top`) và Chiều cao (`height`):**
  $$\text{startMinutes} = \text{parseHour}(startTime) \times 60 + \text{parseMinute}(startTime)$$
  $$\text{endMinutes} = \text{parseHour}(endTime) \times 60 + \text{parseMinute}(endTime)$$
  $$\text{top (px)} = \frac{\text{startMinutes} - (\text{startDayHour} \times 60)}{60} \times \text{hourHeight}$$
  $$\text{height (px)} = \max\left(\frac{\text{endMinutes} - \text{startMinutes}}{60} \times \text{hourHeight}, 22\right)$$
* **3 Mức Thu phóng Tỷ lệ Dọc (`hourHeight`):**
  * `Compact`: $\text{hourHeight} = 40\text{px}$ (Hiển thị trọn vẹn 17 tiếng hoạt động từ 06:00 đến 23:00 trong `680px`, không cần cuộn dọc trên màn hình 1080p).
  * `Normal`: $\text{hourHeight} = 60\text{px}$ (Mặc định, mỗi 15 phút cao `15px`).
  * `Detailed`: $\text{hourHeight} = 85\text{px}$ (Dành cho lịch trình dày đặc các phiên 15 phút).
* **Thuật toán Phân cụm Xung đột Giờ (`layoutEventsForDay`):**
  1. Sắp xếp toàn bộ sự kiện trong ngày theo `startMinutes` tăng dần; nếu bằng nhau thì ưu tiên sự kiện dài hơn đứng trước.
  2. Gom các sự kiện có khoảng thời gian giao nhau ($\text{Event}_A.\text{endMinutes} > \text{Event}_B.\text{startMinutes}$) vào cùng một cụm (`Collision Cluster`).
  3. Gán chỉ số cột phụ `colIndex` ($0, 1, \dots, k-1$) cho từng sự kiện trong cụm sao cho không đè lên nhau.
  4. Tính chiều rộng và vị trí ngang:
     $$\text{width (\%)} = \frac{100\%}{\text{totalColsInCluster}}, \quad \text{left (\%)} = \text{colIndex} \times \text{width (\%)}$$
  5. Nếu $\text{totalColsInCluster} \ge 3$: Khi người dùng di chuột (`:hover`) vào một thẻ bị hẹp, thẻ đó tự động nâng `z-index: 50` và mở rộng chiều ngang tối thiểu `180px` để đọc trọn vẹn thông tin.

#### 3. Vạch Thời Gian Thực Đơn Cột (`Single-Column Now Line`) & `Past-Dimming`
* Hệ thống cập nhật vị trí vạch thời gian thực mỗi `60 giây`.
* Vạch ngang màu đỏ Neon (`#f43f5e`, dày `2px`) kèm chấm tròn phát sáng đường kính `8px` ở mép trái **chỉ được phép hiển thị bên trong cột của ngày hôm nay (`day.isToday === true`)**.
* Toàn bộ cột ngày trước ngày hôm nay và các khối sự kiện có `endMinutes < currentMinutes` trong ngày hôm nay tự động áp dụng thuộc tính `.is-past-event { opacity: 0.6; filter: saturate(0.75); }`.

---

### FR-03: Phân Hệ Thời Khóa Biểu Học Kỳ (`activeTab = 'schedule'`)

#### 1. Cấu trúc Ma trận 3 Ca $\times$ 7 Ngày & Thẻ Môn Học Xếp Chồng
* Bảng Thời khóa biểu chia cố định thành 7 cột ngày (`Thứ 2` $\rightarrow$ `Chủ Nhật`) và 3 hàng Ca học chuẩn:
  * **Ca Sáng (`morning`):** `07:00 - 11:45` (Bao gồm Tiết 1 đến Tiết 6).
  * **Ca Chiều (`afternoon`):** `13:00 - 17:30` (Bao gồm Tiết 7 đến Tiết 12).
  * **Ca Tối (`evening`):** `18:00 - 21:15` (Bao gồm Tiết 13 đến Tiết 16).
* Trong mỗi ô `[Ca, Thứ]`, các môn học được hiển thị dưới dạng danh sách thẻ xếp chồng (`Stacked Subject Cards`) sắp xếp theo `startTime`, cho phép chứa đồng thời môn Ca 1 (Tiết 1-3) và Ca 2 (Tiết 4-6) hoặc môn học bù mà không làm biến dạng chiều cao hàng.

#### 2. Bảng Mã Màu Chuẩn Cho 4 Loại Lớp Học (`SubjectClassType`)
* **Lý thuyết (`theory`):** Viền trái `3px solid #64748b`, nền `rgba(100, 116, 139, 0.12)`.
* **Thực hành / Thí nghiệm (`practice`):** Viền trái `3px solid #22c55e`, nền `rgba(34, 197, 94, 0.14)`, kèm nhãn `[Thực hành]`.
* **Trực tuyến (`online`):** Viền trái `3px solid #06b6d4`, nền `rgba(6, 182, 212, 0.14)`, kèm nút `[🌐 Mở lớp Online]` kích hoạt `onlineUrl`.
* **Báo nghỉ / Tạm ngưng (`suspended`):** Viền đứt nét `2px dashed #ef4444`, nền `rgba(239, 68, 68, 0.10)`, gạch ngang tên môn học.

#### 3. Động cơ Phân giải Tuần (`resolveSubjectForWeek`) & Chu kỳ B-Learning
Khi đồng bộ từ Thời khóa biểu sang Ma trận 8 Ô và Lịch Gantt tại tuần `W` của năm `Y`, hàm `resolveSubjectForWeek(schedule, subject, W, Y)` thực hiện kiểm tra tuần tự:
1. **Kiểm tra phạm vi hiệu lực của TKB:**
   * Nếu `schedule.applyMode === 'date'` (khi có `startDate` và `endDate`): Kiểm tra ngày cụ thể của thứ đó trong tuần `W` có nằm trong đoạn `[startDate, endDate]` hay không.
   * Nếu `schedule.applyMode === 'week'`: Kiểm tra $W \in [\text{schedule.startWeek}, \text{schedule.endWeek}]$.
2. **Kiểm tra tần suất môn học (`subject.frequency`):**
   * `'weekly'`: Luôn hiệu lực.
   * `'even'`: Chỉ hiệu lực khi $W \pmod 2 === 0$.
   * `'odd'`: Chỉ hiệu lực khi $W \pmod 2 !== 0$.
   * `'custom'`: Chỉ hiệu lực khi mảng `subject.customWeeks` chứa `W` (Hỗ trợ bộ phân tích chuỗi nhập nhanh như `"6, 8-12, 15"` thành `[6, 8, 9, 10, 11, 12, 15]`).
   * *Nếu tuần `W` không thuộc chu kỳ học:* Không sinh task TKB cho tuần đó, giải phóng hoàn toàn dòng trống trên Ma trận 8 Ô và khoảng trống trên Lịch Gantt.
3. **Kiểm tra chuyển đổi B-Learning (`subject.onlineWeeks`):**
   * Nếu `subject.onlineWeeks?.includes(W)` là `true`: Tự động chuyển `classType` của tuần `W` sang `'online'` và hiển thị đường dẫn học trực tuyến.
4. **Kiểm tra Ngoại lệ Tuần (`weekScheduleOverrides[W]`):**
   * Nếu có bản ghi ngoại lệ cho `subject.id` tại tuần `W`:
     * Trạng thái `'suspended_by_school'` hoặc `'absent_personal'`: Đánh dấu `isSuspendedInstance = true`, hiển thị viền đỏ đứt nét. Nếu là `'absent_personal'`, tăng bộ đếm `absentCount` thêm 1 và hiển thị cảnh báo đỏ nếu tỷ lệ vắng $\ge 20\%$ tổng số buổi của học phần.
     * Trạng thái `'makeup'`: Sinh thêm một bản ghi buổi học bù (`isMakeUpClass = true`) vào đúng `makeUpDay`, `makeUpStartTime`, `makeUpEndTime`.

---

### FR-04: Phân Hệ Kế Hoạch Năm & Bản Đồ Nhiệt 52 Tuần (`activeTab = 'yearly'`)

#### 1. Thanh Đo Nhịp Độ Kép (`Pacing Velocity Index`)
* Đặt ở đầu trang Kế hoạch năm, tính toán và đối chiếu 2 tỷ lệ phần trăm:
  * **Tỷ lệ Thời gian Năm đã trôi qua ($P_{\text{time}}$):**
    $$P_{\text{time}} = \frac{\text{Số ngày đã qua tính từ 01/01}}{\text{Tổng số ngày trong năm (365 hoặc 366)}} \times 100\%$$
  * **Tỷ lệ Hoàn thành Mục tiêu Năm ($P_{\text{goal}}$):** Trung bình cộng trọng số tiến độ của toàn bộ các mục tiêu trong 7 Lĩnh vực (với mục tiêu Cột mốc tính $100\%$ khi `isCompleted = true`; với mục tiêu Định lượng tính $\min\left(\frac{\text{currentValue}}{\text{targetValue}} \times 100\%, 100\%\right)$).
* **Phân loại Trạng thái Nhịp độ:**
  * Nếu $P_{\text{goal}} \ge P_{\text{time}} - 5\%$: Huy hiệu xanh lá `[Đúng lộ trình • On Track]`.
  * Nếu $P_{\text{time}} - 15\% \le P_{\text{goal}} < P_{\text{time}} - 5\%$: Huy hiệu vàng cam `[Chậm nhịp nhẹ • Slight Delay]`.
  * Nếu $P_{\text{goal}} < P_{\text{time}} - 15\%$: Huy hiệu đỏ `[Báo động trễ hạn • Behind Schedule]`.

#### 2. Bản Đồ Nhiệt Mật Độ 52 Tuần (`WorkloadProgressPanel.tsx`)
* Hiển thị lưới 52 ô tuần chia theo 12 tháng.
* **Quy tắc tính toán chuẩn xác (Đã sửa lỗi `createdAt`):** Mật độ công việc hoàn thành của mỗi tuần/tháng bắt buộc tính dựa trên trường `task.dateStr` hoặc cặp `(task.year, task.weekNumber)`, tuyệt đối không dùng `task.createdAt`.
* **5 Mức Mật Độ Màu:**
  * Mức 0 (`0 việc`): `var(--heatmap-0)` (Xám mờ nền thẻ).
  * Mức 1 (`1 - 4 việc`): `25%` độ đậm của màu nhấn chủ đạo.
  * Mức 2 (`5 - 9 việc`): `50%` độ đậm của màu nhấn chủ đạo.
  * Mức 3 (`10 - 14 việc`): `75%` độ đậm của màu nhấn chủ đạo.
  * Mức 4 ($\ge 15\text{ việc}$): `100%` màu nhấn rực sáng kèm viền mảnh.
* **Tính năng Du hành Thời gian 1-Click (`1-Click Time Travel`):** Nhấp chuột vào bất kỳ ô Tuần `W` nào trên bản đồ nhiệt sẽ lập tức cập nhật `selectedWeek = W` và chuyển người dùng sang Ma trận 8 Ô của đúng tuần đó.

#### 3. Lưới 7 Thẻ Lĩnh Vực Cuộc Sống & Cầu Nối 2 Chiều (`AreaTableCard.tsx`)
* Mặc định khởi tạo 7 lĩnh vực chuẩn: (1) Học tập & Học kỳ (`#38bdf8`), (2) Công việc & Dự án (`#c084fc`), (3) Học thuật & NCKH (`#34d399`), (4) Thể thao & Sức khỏe (`#4ade80`), (5) Sự kiện & CLB (`#fb923c`), (6) Giải trí & Đời sống (`#f472b6`), (7) Bổ trợ & Kỹ năng (`#facc15`).
* Hỗ trợ 2 kiểu mục tiêu trên từng thẻ:
  * **Mục tiêu Cột mốc (`goalType: 'milestone'`):** Checkbox hoàn thành + Dropdown tự đánh giá (`Xuất sắc`, `Tốt`, `Đạt chuẩn`, `Cần cố gắng`).
  * **Mục tiêu Tích lũy Định lượng (`goalType: 'numeric'`):** Hiển thị thanh tiến độ `currentValue / targetValue unit` (VD: `340 / 500 km`) kèm 2 nút `[-]` và `[+]` để tăng/giảm nhanh giá trị.
* **Nút `[⚡ Đẩy vào tuần này]`:** Khi bấm vào một mục tiêu năm, cho phép chọn Thứ trong tuần hiện tại để sinh ngay một `GridTask` mang `categoryId = goal.id` và `areaId = goal.areaId`. Khi `GridTask` này được tích hoàn thành ở Ma trận 8 Ô hoặc Lịch Gantt, nếu mục tiêu liên kết là kiểu `numeric`, hệ thống tự động cộng thêm `+1` (hoặc lượng định mức) vào `currentValue` của mục tiêu năm.

---

### FR-05: Phân Hệ Trung Tâm Phân Tích Bento BI (`activeTab = 'analytics'`)

Thiết kế theo kiến trúc **Lưới Bento 3 Hàng Không Cuộn Trang (`Zero-Scroll 3-Row Bento Grid`)** kết hợp **Quy tắc 3 Giây** giúp người dùng không chuyên đọc hiểu ngay lập tức:

#### 1. Hàng 1: Tổng quan Sức khỏe Năng suất (Cao `30%` khung nhìn)
* **Khối Trái — Hero Focus Score Card (`40%` chiều ngang):**
  * Vòng tròn Donut SVG hiển thị điểm tổng hợp **Focus Score ($0 \rightarrow 100$)** tính theo công thức:
    $$\text{Focus Score} = \text{ clamp}\left(0, 100, \text{round}(0.40 \times C + 0.25 \times T + 0.25 \times D - P)\right)$$
    Trong đó:
    * $C$: Tỷ lệ hoàn thành công việc trong tuần ($\frac{\text{completedTasks}}{\text{totalTasks}} \times 100$).
    * $T$: Tỷ lệ công việc được gắn khung giờ cụ thể Time-blocking ($\frac{\text{scheduledTasks}}{\text{totalTasks}} \times 100$).
    * $D$: Tỷ lệ thời lượng làm việc tập trung sâu liên tục $\ge 45\text{ phút}$ theo tiêu chuẩn Cal Newport ($\frac{\text{deepWorkMinutes}}{\text{totalScheduledMinutes}} \times 100$).
    * $P$: Điểm trừ phạt sức khỏe & xung đột: $P = (\text{conflictCount} \times 5) + (\text{lateNightTasksAfter22h} \times 3)$, tối đa $P \le 25$.
  * Bên cạnh vòng điểm là **Nhãn Ngôn Ngữ Tự Nhiên**: `85 - 100`: `[Xuất sắc • Phong độ đỉnh cao]`; `65 - 84`: `[Đúng lộ trình • Duy trì tốt]`; `< 65`: `[Cần giảm tải • Quá nhiều việc tồn]`, đi kèm chỉ số tăng trưởng so với tuần trước (`WoW Delta %`).
* **Khối Phải — Lưới 2x2 KPI Mini Cards (`60%` chiều ngang):**
  1. **Cam kết hoàn thành (`#10b981`):** Hiển thị `$C\%$` + dòng giải thích `"Đã hoàn thành X / Y đầu việc đề ra"`.
  2. **Tập trung sâu Deep Work (`#38bdf8`):** Hiển thị `$D\%$` + dòng giải thích `"Z giờ làm việc liền mạch >= 45 phút"`.
  3. **Độ phủ Time-Blocking (`#c084fc`):** Hiển thị `$T\%$` + dòng giải thích `"K việc đã được gán khung giờ cụ thể"`.
  4. **Tổng quỹ thời gian (`#f59e0b`):** Hiển thị tổng số giờ đã lên lịch trong tuần + dòng giải thích `"Trung bình M giờ / ngày"`.

#### 2. Hàng 2: Nhịp điệu 7 Ngày, Chronotype & Bánh xe Cân bằng (Cao `46%` khung nhìn - Chia `50% / 50%`)
* **Khối Trái — Biểu đồ Nhịp điệu 7 Ngày & Thanh Nhiệt Chronotype 4 Ca:**
  * Biểu đồ cột đôi từ Thứ 2 đến Chủ Nhật (cột nền mờ là tổng việc, cột màu nổi là việc đã xong). Hệ thống tự động gắn huy hiệu `[★ Hiệu quả nhất]` trên đỉnh cột có số việc hoàn thành cao nhất và `[⚠ Quá tải (> 9h)]` trên cột có tổng thời lượng vượt ngưỡng an toàn.
  * Phía dưới chân biểu đồ là thanh ngang chia tỷ lệ % thời gian làm việc theo 4 khung giờ sinh học: **Ca Sáng (`06:00-12:00`)**, **Ca Chiều (`12:00-18:00`)**, **Ca Tối (`18:00-22:00`)**, **Đêm Muộn (`22:00-06:00`)**.
* **Khối Phải — Bánh xe Cân bằng 7 Lĩnh vực & Căn chỉnh Mục tiêu Năm:**
  * Biểu đồ Donut phân bổ % thời gian thực tế trong tuần cho 7 Lĩnh vực cuộc sống, kèm câu nhận xét tự động phát hiện lệch pha (VD: *"Tuần này Học tập & Công việc chiếm 84% quỹ giờ, chưa có hoạt động Thể thao & Sức khỏe"*).

#### 3. Hàng 3: Trợ lý Đọc số liệu AI (`Executive Brief`) & Chip Hành động 1-Click (Cao `24%` khung nhìn)
* Hộp văn bản tự động tổng hợp 2-3 câu nhận xét bằng tiếng Việt rõ ràng về điểm mạnh, điểm nghẽn trong tuần.
* Đặt ngay bên dưới là dải **Nút Hành Động Trực Tiếp (`1-Click Actionable Chips`)** tác động thẳng vào CSDL khi nhấp:
  * `[📅 Dời N việc sau 22:00 sang 08:00 sáng hôm sau]`
  * `[📌 Mở Khay Chờ để gán giờ cho M việc thả nổi]`
  * `[🔄 Đẩy K việc chưa xong của ngày đã qua sang ngày mai]`

---

## PHẦN III: ĐẶC TẢ CHỨC NĂNG PHỤ TRỢ CHUYÊN SÂU (AUXILIARY MODULES)

### FR-06: Xuất Bản Báo Cáo In Ấn & Kết Xuất PDF Vector Đa Phân Hệ (`MultiScreenPdfModal.tsx` & `PrintDocumentView.tsx`)

#### 1. Kiến trúc Giao diện Backstage Split-Screen (2 Cột)
Khi người dùng nhấn `Ctrl + P` hoặc nút `[🖨️ Xuất PDF]` trên thanh HeaderBar, hệ thống mở Modal toàn màn hình chia làm 2 cột chuẩn Microsoft Excel Backstage:
* **Cột Trái — Bảng Điều Khiển Cấu Hình Bản In (`width: 340px`):**
  1. **Chọn Phân hệ Kết xuất (Multi-Screen Checkboxes):** Cho phép tích chọn in 1 hoặc gộp nhiều phân hệ vào chung 1 tệp PDF theo thứ tự trang:
     * `[x] Trang 1: Ma trận công việc tuần 8 Ô (4x2 Grid)`
     * `[x] Trang 2: Lịch trình Time-blocking Gantt 24h`
     * `[ ] Trang 3: Thời khóa biểu học kỳ (3 Ca x 7 Ngày)`
     * `[ ] Trang 4: Báo cáo tổng kết Kế hoạch năm & Bento BI`
  2. **Khổ giấy & Hướng giấy:** `A4 (210 x 297 mm)` hoặc `A3 (297 x 420 mm)`; Hướng giấy `Ngang (Landscape - Mặc định cho Ma trận 4x2 & Gantt)` hoặc `Dọc (Portrait)`.
  3. **Chế độ Co giãn Thông minh (`Smart Scaling Mode`):**
     * `Fit All Columns on One Page` (Mặc định): Tự động tính toán tỷ lệ `zoom/scale` để ép vừa khít 4 cột của Ma trận 8 Ô hoặc 7 cột ngày của Gantt vào bề ngang trang A4 mà không bị rách cột sang trang kế tiếp.
     * `Fit Sheet on One Page`: Ép toàn bộ cả chiều ngang lẫn chiều dọc của 1 phân hệ nằm gọn trong đúng 1 mặt giấy A4.
     * `Actual Size (100%)`: Giữ nguyên kích thước pixel thực tế và tự động ngắt trang.
  4. **Chế độ Màu sắc & Tiết kiệm Mực (`Ink-Saver / B&W Engine`):**
     * `Chế độ Tiết kiệm mực (Ink-Saver Mode - Mặc định BẬT)`: Tự động ghi đè biến CSS trong vùng in sang nền trắng tinh khiết (`#FFFFFF`), chữ đen sắc nét (`#0F172A`), đường viền mảnh `0.5pt solid #CBD5E1`, tắt toàn bộ hiệu ứng đổ bóng `box-shadow` và viền dạ quang Neon để bản in ra giấy rõ chữ và không tốn mực đen.
     * `Chế độ Nguyên bản (Full Theme Color)`: Giữ nguyên nền tối hoặc màu chủ đề hiện tại.
  5. **Tùy chọn Đầu trang & Chân trang (`Header & Footer Options`):**
     * Bật/tắt tiêu đề tuần, tên người dùng, ngày giờ xuất bản, con dấu trạng thái KPI (`Focus Score: 88/100`) và đánh số trang tự động `Trang X / Y`.
* **Cột Phải — Vùng Xem Trước Trực Tiếp (`Live Print Preview Canvas` - Phần diện tích còn lại):**
  * Hiển thị các tờ giấy A4 ảo có tỷ lệ khung hình chuẩn $1 : \sqrt{2}$ (`aspect-ratio: 297 / 210` với khổ ngang), phản hồi tức thì ở tốc độ 0ms mỗi khi người dùng thay đổi cấu hình bên cột trái.

#### 2. Quy trình Kết xuất PDF Vector 300 DPI qua Electron IPC
* Khi nhấn nút `[📥 Xuất tệp PDF Vector]`, Renderer Process cô lập vùng DOM `#print-document-root` và gọi kênh IPC `window.api.exportToPDF(options)` xuống `electron/main.ts`.
* Tại `electron/main.ts`, hàm `win.webContents.printToPDF()` được thực thi với cấu hình chuẩn:
  ```typescript
  const pdfBuffer = await mainWindow.webContents.printToPDF({
    landscape: options.orientation === 'landscape',
    pageSize: options.pageSize, // 'A4' | 'A3'
    printBackground: !options.inkSaverMode,
    margins: { marginType: 'custom', top: 0.4, bottom: 0.4, left: 0.4, right: 0.4 } // đơn vị inch (~10mm)
  });
  ```
* Tệp PDF sinh ra là **Vector PDF 100%** (có thể bôi đen copy văn bản, phóng to 400% không vỡ hạt, giữ nguyên liên kết nhấp được cho các nút `[🔗 Vào lớp]` của môn học Online).

---

### FR-07: Lịch Sử Thao Tác & Ngăn Xếp Hoàn Tác Đa Bước (`ActionHistoryDrawer.tsx`)

#### 1. Kiến trúc Ngăn xếp Lịch sử (`Command Pattern Audit Stack`)
* Hệ thống duy trì 2 ngăn xếp trong bộ nhớ (`undoStack` và `redoStack`) với độ sâu tối đa **50 bước thao tác gần nhất (`MAX_HISTORY_DEPTH = 50`)**, đồng thời lưu bản ghi tóm tắt vào `localStorage` để tra cứu trong phiên làm việc.
* **Cấu trúc một Bản ghi Lịch sử (`ActionHistoryEntry`):**
  ```typescript
  export type ActionType =
    | 'CREATE_TASK' | 'UPDATE_TASK' | 'DELETE_TASK' | 'BATCH_DELETE'
    | 'MOVE_TASK' | 'TOGGLE_COMPLETE' | 'FORMAT_CELL' | 'SCHEDULE_OVERRIDE'
    | 'PUSH_YEARLY_GOAL' | 'CHANGE_THEME';

  export interface ActionHistoryEntry {
    id: string;
    timestamp: string;            // ISO 8601 ("2026-11-12T18:05:12.000Z")
    actionType: ActionType;
    summary: string;              // Mô tả tiếng Việt: "Đổi giờ 'Họp Sprint' sang 09:00-10:30"
    module: 'weekly' | 'gantt' | 'schedule' | 'yearly' | 'appearance';
    beforeSnapshot: unknown;      // Trạng thái dữ liệu trước khi thay đổi
    afterSnapshot: unknown;       // Trạng thái dữ liệu sau khi thay đổi
  }
  ```

#### 2. Cơ chế Hoàn tác (`Undo` - `Ctrl+Z`), Làm lại (`Redo` - `Ctrl+Y`) & Nhảy Mốc Thời Gian
* **Hoàn tác 1 bước (`Ctrl + Z`):** Lấy phần tử đỉnh của `undoStack`, khôi phục dữ liệu về `beforeSnapshot`, đẩy phần tử đó sang `redoStack` và hiển thị thông báo Toast nhỏ ở góc dưới: `"↺ Đã hoàn tác: [summary]"`.
* **Làm lại 1 bước (`Ctrl + Y` hoặc `Ctrl + Shift + Z`):** Lấy phần tử đỉnh của `redoStack`, áp dụng lại `afterSnapshot` và đưa về `undoStack`.
* **Hoàn tác nhảy cóc trong Ngăn kéo (`Revert to Point in Drawer`):** Trong giao diện `ActionHistoryDrawer.tsx` (mở từ biểu tượng `[🕒 Lịch sử]` trên HeaderBar), mỗi dòng thao tác hiển thị Thời gian (VD: `18:04:22`), Nhãn phân hệ, Mô tả chi tiết và nút `[↺ Khôi phục về trước bước này]`.
* **Quy tắc Bảo vệ Bất biến Thời khóa biểu khi Undo/Redo:** Mọi thao tác khôi phục trạng thái từ `beforeSnapshot` hoặc `afterSnapshot` luôn đi qua bộ lọc bảo vệ: không bao giờ xóa hoặc làm biến dạng các môn học cố định (`isFromSchedule: true`) đang hoạt động của tuần hiện tại.

---

### FR-08: Bảng Liệt Kê Chi Tiết Hệ Thống Cài Đặt Hiển Thị LMS (`AppearanceDrawer.tsx`)

Bảng dưới đây đặc tả đầy đủ 100% các tham số điều khiển trong ngăn kéo **LMS Appearance Customizer**, giá trị mặc định, miền giá trị hợp lệ và biến CSS (`CSS Custom Property`) ánh xạ trực tiếp trên `:root`:

| Mã cài đặt | Tên hiển thị trên UI | Loại điều khiển (Control Type) | Giá trị mặc định (Default) | Miền giá trị / Tùy chọn chi tiết | Biến CSS ánh xạ trực tiếp (`:root`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **LMS-01** | **Chế độ Sáng / Tối nền tảng** | 2 Thẻ minh họa lớn (Visual Mode Cards) | `dark` | `light` (Nền sáng giấy trắng) \| `dark` (Nền tối Slate sâu) | `data-theme-mode="light\|dark"` |
| **LMS-02** | **Bộ Chủ đề Thiết kế Sẵn (7 Theme Presets)** | Lưới 7 Thẻ Swatch Màu | `cyber-slate` | 1. `cyber-slate` (Mặc định tối)<br>2. `nordic-snow` (Trắng Bắc Âu)<br>3. `morandi-pastel` (Pastel dịu mắt)<br>4. `warm-sepia` (Giấy kem chống mỏi mắt)<br>5. `forest-zen` (Xanh rừng sâu)<br>6. `dracula-pro` (Tím đêm Dracula)<br>7. `solarized-light` (Vàng nắng nhẹ) | Cập nhật đồng loạt bộ biến `--bg-app`, `--bg-card`, `--bg-header`, `--text-main`, `--border-color` |
| **LMS-03** | **Màu Hạt Giống Sinh 7 Màu Hài Hòa (1-Click Seed Color)** | Color Picker + Ma trận màu Office $10 \times 5$ | `#38bdf8` | Bất kỳ mã màu `HEX` nào; đi kèm thanh trượt sắc thái `Ấm (Warm) <-> Mát (Cool)` | Tự động xoay góc vòng màu HSL ($+51.4^\circ$/bước) cập nhật `--area-color-1` $\rightarrow$ `--area-color-7` |
| **LMS-04** | **Màu Nhấn Chủ Đạo (Primary Accent)** | Ô nhập tự do `HEX / RGB / HSL` | `#38bdf8` | Chuỗi màu hợp lệ (VD: `#38bdf8`, `rgb(56,189,248)`) | `--accent-primary` |
| **LMS-05** | **Màu Nền Ứng Dụng & Nền Ô Ngày** | 2 Ô nhập màu tự do `HEX / RGB` | `#0f172a` / `#1e293b` (Dark) | Tùy chỉnh độc lập nền tổng thể và nền thẻ ngày | `--bg-app`, `--bg-card`, `--bg-header` |
| **LMS-06** | **Màu Viền Dạ Quang Cột Hôm Nay** | Ô nhập màu + Thanh trượt độ sáng Glow | `#38bdf8` | Mã màu `HEX` + Độ tỏa sáng `0px` $\rightarrow$ `20px` | `--glow-today`, `--glow-today-shadow` |
| **LMS-07** | **Màu Viền Dạ Quang Cell Đang Chọn** | Ô nhập màu `HEX` | `#34d399` | Mã màu `HEX` bất kỳ | `--glow-active-cell` |
| **LMS-08** | **Bộ 4 Mã Màu Lớp Học TKB** | 4 Ô chọn màu riêng biệt | Lý thuyết: `#64748b`<br>Thực hành: `#22c55e`<br>Online: `#06b6d4`<br>Báo nghỉ: `#ef4444` | Cho phép đổi màu nhận diện riêng cho từng loại hình lớp học trên cả 8-Grid, Gantt và TKB | `--tkb-theory`, `--tkb-practice`, `--tkb-online`, `--tkb-suspended` |
| **LMS-09** | **Độ Bo Góc Giao Diện (Border Radius Picker)** | 5 Ô vuông hình học chọn 1-Click | `8px` (Tiêu chuẩn) | `0px` (Vuông sắc Excel) \| `4px` (Linear Pro) \| `8px` (Tiêu chuẩn) \| `12px` (Bo mềm macOS) \| `20px` (Bo tròn) | `--radius-card`, `--radius-cell`, `--radius-btn` |
| **LMS-10** | **Mật Độ Dòng Bảng Tính (Row Density)** | 3 Thẻ chọn mật độ | `normal` (`28px`) | `compact` (`24px` - Siêu gọn) \| `normal` (`28px` - Cân bằng) \| `spacious` (`34px` - Thoáng đãng) | `--row-height`, `--cell-padding-y` |
| **LMS-11** | **Độ Đậm Đường Kẻ Lưới (Gridline Contrast)** | 3 Mức chọn nhanh | `medium` (`1px`) | `subtle` (Mờ tinh tế `0.5px`) \| `medium` (Chuẩn `1px`) \| `high` (Tương phản cao cho màn hình máy chiếu) | `--border-color`, `--gridline-width` |
| **LMS-12** | **Phông Chữ Giao Diện Chính (UI Font Family)** | Thẻ xem trước trực tiếp + Nút nạp `.ttf/.woff2` | `'Be Vietnam Pro'` | `'Be Vietnam Pro'` \| `'Inter'` \| `'Lexend'` \| `'Segoe UI'` \| Phông chữ cá nhân nạp từ máy tính | `--font-sans` |
| **LMS-13** | **Phông Chữ Khung Giờ & Tọa Độ (`fx` & Time)** | Dropdown chọn phông Monospace | `'JetBrains Mono'` | `'JetBrains Mono'` \| `'Fira Code'` \| `'Consolas'` | `--font-mono` |
| **LMS-14** | **Cỡ Chữ Cơ Sở (Base Font Size)** | Stepper `11px` $\rightarrow$ `16px` | `13px` | Bước nhảy `1px` (`11px`, `12px`, `13px`, `14px`, `15px`, `16px`) | `--font-size-base` |
| **LMS-15** | **Công Tắc Hiển Thị Tinh Gọn (Clean UI Toggles)** | 3 Công tắc Switch Bật/Tắt | Bật Ribbon: `true`<br>Thu gọn dòng trống: `false`<br>Ẩn mũi tên phụ: `true` | 1. Ẩn/Hiện thanh định dạng Excel (`Ctrl+F1`)<br>2. Tự động ẩn các dòng trống sau dòng có việc cuối cùng<br>3. Ẩn mũi tên dropdown trong cell khi chưa di chuột vào | Cập nhật trực tiếp class điều khiển trên `.matrix-container` |
| **LMS-16** | **Quản Trị Sao Lưu Tự Động & Khôi Phục** | Bộ chọn thư mục Native + Cụm nút Xuất/Nhập | Thư mục `userData/backups` | Chọn thư mục Auto-Backup hàng ngày, Xuất `.json` / `.xlsx` / `.ics`, Nút `[↺ Khôi phục mặc định gốc]` ở Footer cố định | Lưu cấu hình vào `settings.json` |

---

### FR-09: Thanh Thao Tác Hàng Loạt Nổi (`FloatingBatchActionBar.tsx`) & Động Cơ Lặp Việc (`Recurring Engine`)
* **Cơ chế Chọn Đa Ô (`Multi-Select`):**
  * Giữ phím `Ctrl` (hoặc `Cmd`) + Nhấp chuột vào các dòng công việc để chọn rời rạc nhiều dòng cùng lúc.
  * Giữ phím `Shift` + Nhấp chuột để chọn một dải dòng liên tiếp từ dòng đang active tới dòng đích.
* **Thanh Công Cụ Nổi ở Đáy Màn Hình:** Tự động trượt lên khi số lượng dòng được chọn $\ge 2$, cung cấp 6 hành động tức thì thực thi trong **1 giao dịch nguyên tử duy nhất**:
  1. `[✓ Hoàn thành tất cả]` / `[○ Bỏ hoàn thành]`
  2. `[📅 Chuyển sang ngày...]` (Mở menu chọn Thứ 2 $\rightarrow$ Chủ Nhật hoặc Khẩn cấp)
  3. `[🏷️ Gán mục tiêu năm...]`
  4. `[🪣 Tô màu nền / Màu chữ đồng loạt]`
  5. `[🔁 Bật/Tắt lặp lại 7 ngày trong tuần (isRecurringDaily)]`
  6. `[🗑️ Xóa N việc đã chọn]` (Gọi thẳng kênh IPC `db:deleteBatchTasks`, tự động bỏ qua và bảo vệ các dòng có `isFromSchedule: true`).

---

### FR-10: Trung Tâm Tìm Kiếm Toàn Cục & Bảng Lệnh (`Command Palette Ctrl+K`)
* Nhấn `Ctrl + K` ở bất kỳ màn hình nào sẽ mở hộp thoại tìm kiếm trung tâm hỗ trợ tìm kiếm mờ (`Fuzzy Search`) độ trễ $< 10\text{ms}$ và 4 tiền tố lọc thông minh:
  * Gõ từ khóa thường: Tìm đồng thời trong tiêu đề công việc tuần, tên môn học TKB, mã học phần (`IT3100`), tên giảng viên, phòng học và mục tiêu năm.
  * Gõ `@`: Lọc theo 7 Lĩnh vực cuộc sống (VD: `@nckh`, `@thethao`).
  * Gõ `:`: Lọc theo trạng thái (VD: `:done` - việc đã xong, `:todo` - việc chưa xong, `:tkb` - môn học cố định, `:unscheduled` - việc trong Khay Chờ).
  * Gõ `>`: Thực thi nhanh lệnh hệ thống (VD: `> Xuất PDF`, `> Đổi sang Light Mode`, `> Sao lưu JSON`, `> Xóa việc đã hoàn thành`).

---

### FR-11: Hệ Thống Nhắc Việc Desktop & Cảnh Báo Giờ Giới Nghiêm (`Notifications & Curfew Alert`)
* **Cảnh báo Ca học TKB (`Class Alert -15m`):** Tự động phát thông báo Native OS trước `15 phút` khi sắp đến giờ vào ca học trong Thời khóa biểu (hiển thị Tên môn, Phòng học; nếu là lớp `Online`, nhấp vào thông báo sẽ mở ngay đường dẫn phòng học trực tuyến).
* **Cảnh báo Giờ Giới Nghiêm Bảo Vệ Sức Khỏe (`Night Curfew Alert 22:30`):** Khi hệ thống phát hiện người dùng lên lịch công việc có `endTime > "22:30"` hoặc vẫn đang thao tác tích cực sau `22:30`, một thanh nhắc nhở nhẹ nhàng hiển thị kèm nút `[🌙 Dời các việc còn lại sang 08:00 sáng mai]`.

---

## PHẦN IV: BẢNG TỔNG HỢP TOÀN BỘ PHÍM TẮT & THAO TÁC NHANH (MASTER SHORTCUT MATRIX)

| Ngữ cảnh áp dụng | Tổ hợp phím / Thao tác | Chức năng thực thi chính xác | Quy tắc bảo vệ / Ngoại lệ |
| :--- | :--- | :--- | :--- |
| **1. Toàn cục (Global)** | `Ctrl + K` / `Cmd + K` | Mở trung tâm tìm kiếm nhanh & Bảng lệnh (Command Palette) | Hoạt động ở mọi phân hệ |
| **Toàn cục (Global)** | `Ctrl + P` / `Cmd + P` | Mở hộp thoại Xem trước bản in & Xuất PDF Vector đa màn hình | Tự động chọn phân hệ đang mở |
| **Toàn cục (Global)** | `Ctrl + Z` | Hoàn tác (Undo) bước thao tác vừa thực hiện | Bảo toàn bất biến môn TKB gốc |
| **Toàn cục (Global)** | `Ctrl + Y` / `Ctrl+Shift+Z` | Làm lại (Redo) bước thao tác vừa hoàn tác | Bảo toàn bất biến môn TKB gốc |
| **Toàn cục (Global)** | `Ctrl + 1` $\rightarrow$ `Ctrl + 5` | Chuyển nhanh giữa 5 phân hệ: `1`: 8-Grid, `2`: Gantt, `3`: TKB, `4`: Năm, `5`: Bento BI | Phản hồi 0ms |
| **Toàn cục (Global)** | `Ctrl + F1` | Ẩn / Hiện thanh định dạng bảng tính & Thanh công thức `fx` | Mở rộng thêm 34px chiều dọc |
| **2. Ma trận 8 Ô (`weekly`)** | `↑` / `↓` | Di chuyển ô chọn lên / xuống giữa 24 dòng (`rowIndex: 0..23`) trong cùng ngày | Khi không ở chế độ sửa văn bản |
| **Ma trận 8 Ô (`weekly`)** | `←` / `→` | Di chuyển ô chọn sang cột ngày bên trái / bên phải trong cùng tầng | Khi không ở chế độ sửa văn bản |
| **Ma trận 8 Ô (`weekly`)** | `Shift + ↑` / `Shift + ↓` | Nhảy xuyên tầng giữa Hàng 1 (`urgent..wed`) và Hàng 2 (`thu..sun`) | Giữ nguyên chỉ số dòng `rowIndex` |
| **Ma trận 8 Ô (`weekly`)** | `Enter` hoặc `F2` | Đặt con trỏ soạn thảo vào trong dòng đang chọn | Vô hiệu hóa nếu `isFromSchedule: true` |
| **Ma trận 8 Ô (`weekly`)** | `Escape` | Thoát chế độ soạn thảo dòng; tự động xóa nếu tiêu đề rỗng (`Auto-Purge`) | Không xóa nếu `isFromSchedule: true` |
| **Ma trận 8 Ô (`weekly`)** | `Ctrl + B` / `I` / `U` | Định dạng chữ Đậm (`Bold`) / Nghiêng (`Italic`) / Gạch chân (`Underline`) cho dòng đang chọn | Lưu trực tiếp vào `GridTask` |
| **Ma trận 8 Ô (`weekly`)** | `Ctrl + Click` / `Shift + Click` | Chọn nhiều dòng rời rạc hoặc chọn dải dòng liên tiếp để mở `FloatingBatchActionBar` | Cho phép chọn từ 2 dòng trở lên |
| **3. Lịch Gantt 24h (`gantt`)** | `Tab` / `Shift + Tab` | Duyệt chọn tuần tự qua các khối công việc trong tuần theo thứ tự thời gian | Tự động cuộn khung nhìn theo thẻ |
| **Lịch Gantt 24h (`gantt`)** | `H` / `L` (hoặc `←` / `→`) | Nhảy sang công việc gần nhất ở cột ngày hôm trước (`H`) hoặc ngày hôm sau (`L`) | Tắt khi đang gõ trong ô `INPUT` |
| **Lịch Gantt 24h (`gantt`)** | `K` / `J` (hoặc `↑` / `↓`) | Nhảy lên công việc có giờ sớm hơn (`K`) hoặc muộn hơn (`J`) trong cùng ngày | Tắt khi đang gõ trong ô `INPUT` |
| **Lịch Gantt 24h (`gantt`)** | `Ctrl + ↑` / `Ctrl + ↓` | Dời toàn bộ khung giờ của công việc đang chọn sớm lên / muộn xuống `±15 phút` | Khóa đối với môn `isFromSchedule: true` |
| **Lịch Gantt 24h (`gantt`)** | `Ctrl+Shift+↑` / `↓` | Dời nhanh khung giờ của công việc đang chọn sớm lên / muộn xuống `±60 phút` | Khóa đối với môn `isFromSchedule: true` |
| **Lịch Gantt 24h (`gantt`)** | `Alt + ←` / `Alt + →` | Chuyển công việc đang chọn sang ngày hôm trước / hôm sau (giữ nguyên khung giờ) | Khóa đối với môn `isFromSchedule: true` |
| **Lịch Gantt 24h (`gantt`)** | `Shift + ↓` / `Shift + ↑` | Tăng thời lượng (`+15 phút`) / Giảm thời lượng (`-15 phút`, tối thiểu `15 phút`) | Khóa đối với môn `isFromSchedule: true` |
| **Lịch Gantt 24h (`gantt`)** | `Space` (Phím cách) | Đánh dấu Hoàn thành / Chưa hoàn thành cho khối công việc đang chọn | Cho phép dùng trên cả môn TKB |
| **Lịch Gantt 24h (`gantt`)** | `U` (Unschedule) | Gỡ bỏ khung giờ (`startTime = "", endTime = ""`), đưa việc về Khay Chờ bên phải | Khóa đối với môn `isFromSchedule: true` |
| **Lịch Gantt 24h (`gantt`)** | `B` (Backlog Tray) | Đóng / Mở Khay Chờ Ghim Cố Định bên phải màn hình (`Docked Unscheduled Tray`) | Mở rộng diện tích 7 cột ngày |
| **Lịch Gantt 24h (`gantt`)** | `T` (Today Now Line) | Tự động cuộn dọc đưa vạch đỏ thời gian thực (`Now Line`) vào chính giữa màn hình | Nhảy về cột Hôm Nay |
| **Lịch Gantt 24h (`gantt`)** | `W` (Working Hours) | Chuyển đổi giữa chế độ Giờ hoạt động (`06:00 - 23:00`) và Khung `24h đầy đủ` | Tự mở rộng nếu có việc ban đêm |
| **Lịch Gantt 24h (`gantt`)** | `Z` / `Shift + Z` | Chuyển đổi 3 mức độ thu phóng chiều cao giờ: `Compact (40px)` $\leftrightarrow$ `Normal (60px)` $\leftrightarrow$ `Detailed (85px)` | Giữ nguyên mốc giờ đang nhìn |
| **4. Thời khóa biểu & Gantt** | `S` (Suspend Override) | Mở hộp thoại Báo nghỉ tuần này / Học bù cho môn TKB đang chọn (`Single-Instance Override`) | Chỉ tác động lên tuần đang xem |
| **Thời khóa biểu & Gantt** | `O` (Open Online Link) | Mở trực tiếp đường dẫn học trực tuyến (Zoom / MS Teams / Google Meet) của môn đang chọn | Chỉ kích hoạt khi có `onlineUrl` |

---

## PHẦN V: ĐẶC TẢ YÊU CẦU PHI CHỨC NĂNG & KIẾN TRÚC LƯU TRỮ (NFR)

### NFR-01: Hiệu Năng Giao Diện & Độ Trễ Phản Hồi (`Latency & Frame Rate`)
* **Độ trễ tương tác nội bộ (`In-Memory Reactivity`):** Mọi thao tác gõ phím trên Ma trận 8 Ô, đồng bộ thanh `fx`, kéo thả khối việc trên Lịch Gantt hoặc lọc Bản đồ nhiệt 52 tuần phải phản hồi dưới `16ms` (duy trì tốc độ khung hình ổn định `60fps`).
* **Quy tắc CSS Animation nghiêm ngặt:** Chỉ được phép áp dụng `transition` trên 2 thuộc tính được GPU tăng tốc là `transform` và `opacity`; nghiêm cấm dùng `transition: all`, `transition: width` hoặc `transition: height` trên các phần tử lưới.

### NFR-02: An Toàn Dữ Liệu Nguyên Tử (`Atomic Local-First Persistence`)
* Trên môi trường Desktop Electron (`electron/db.ts`), mọi thao tác ghi dữ liệu xuống ổ cứng bắt buộc thực hiện theo quy trình **Ghi nguyên tử 2 bước (`Write-then-Rename`)**:
  1. Ghi toàn bộ chuỗi JSON đã kiểm tra kiểu vào tệp tạm `dailyplan_db.json.tmp` và ép đồng bộ bộ đệm đĩa (`fs.fsyncSync`).
  2. Thực hiện lệnh đổi tên nguyên tử `fs.renameSync('dailyplan_db.json.tmp', 'dailyplan_db.json')`.
* Cơ chế này đảm bảo ngay cả khi máy tính sập nguồn đột ngột đúng vào mili-giây đang lưu, tệp cơ sở dữ liệu chính `dailyplan_db.json` không bao giờ bị rỗng hoặc đứt gãy cú pháp JSON (`Corrupted JSON`).

### NFR-03: Khả Năng Tương Thích Kép (`Dual-Runtime Electron & Web Fallback`)
* Lớp dịch vụ `src/services/taskService.ts` tự động kiểm tra sự tồn tại của `typeof window !== 'undefined' && window.api`:
  * Nếu chạy trong cửa sổ Electron Desktop: Thực thi qua IPC Main Process (`window.api.*`).
  * Nếu chạy trên trình duyệt Web tiêu chuẩn (Chrome/Edge/Firefox khi phát triển hoặc dùng chế độ Web): Tự động chuyển hướng đọc/ghi sang `window.localStorage` với cùng một cấu trúc dữ liệu mà không phát sinh bất kỳ lỗi Runtime nào.

### NFR-04: Kiến Trúc Đồng Bộ 3 Tầng Mở Rộng (`3-Tier Sync Architecture`)
* **Tầng 1 (Core In-Memory Bus - Bắt buộc):** Đồng bộ 0ms giữa 5 phân hệ trong ứng dụng.
* **Tầng 2 (Local File & Calendar `.ics` Bridge - Bắt buộc):** Xuất/Nhập bản sao lưu `.json` toàn vẹn, kết xuất báo cáo Excel `.csv`/`.xlsx` và xuất bản tệp lịch chuẩn `RFC 5545 (.ics)` (ánh xạ công việc có giờ thành `VEVENT` và công việc trong Khay Chờ thành `VTODO`) vào thư mục đồng bộ đám mây trên máy tính (Google Drive Folder / OneDrive / WebDAV Mount).
* **Tầng 3 (Cross-Device Sync Module - Mở rộng theo mô-đun độc lập):** Cho phép bật máy chủ HTTP nội bộ phát luồng `iCal (.ics)` qua mạng LAN để điện thoại đăng ký lịch học tự động mà không làm phình đại kích thước gói cài đặt cốt lõi.