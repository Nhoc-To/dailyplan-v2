# KẾ HOẠCH TRIỂN KHAI NÂNG CẤP CHUẨN HÓA V2 (V2 SPEC STANDARDIZATION PLAN)

> **Nhánh thực thi:** `feature/v2-spec-standardization`  
> **Chỉ đạo:** Moderator  
> **Tài liệu căn cứ:** `docs/updates/t_i_li_u_2_b_n_c_t_k_thu_t_cho_agent_ti_ng_vi_t_r_so_t_to_n_di_n.md` & `docs/updates/google_docs.md`  
> **Người lập kế hoạch:** Manager / QA Lead (`@antigravity-1`)  
> **Trạng thái khởi tạo:** Toàn bộ 51/51 tests pass, build 0 lỗi.  

---

## 1. MỤC TIÊU & TỔNG QUAN

Phiên làm việc này tập trung hoàn thiện 5 Module cốt lõi còn thiếu để đạt độ tương thích 100% với tài liệu quy chuẩn kỹ thuật `DP-V2-SRS-2026`:

| Module | Hạng mục kỹ thuật | Tệp phụ trách chính | Yêu cầu kiểm thử |
| :--- | :--- | :--- | :--- |
| **M1** | **Gantt Docked Unscheduled Tray & Bỏ hàng NONE** | `src/components/WeeklyGanttTimelineView.tsx`<br>`src/styles/` | Xóa `NONE` header/row. Khay chờ 190px bên phải, phím `B`, kéo thả 15m, phím `U` gỡ giờ. Past-dimming 0.6. |
| **M2** | **TKB Overrides (Phím S) & Online (Phím O)** | `src/components/schedule/ScheduleOverrideModal.tsx`<br>`src/hooks/useScheduleManager.ts`<br>`src/types/domain.ts` | Bấm `S` trên môn TKB mở modal báo nghỉ/học bù tuần này (`weekScheduleOverrides`). Bấm `O` mở link online. |
| **M3** | **Command Palette Toàn Cục (`Ctrl + K`)** | `src/components/common/CommandPaletteModal.tsx`<br>`src/App.tsx` | Tìm kiếm mờ < 10ms, hỗ trợ tiền tố `@` (Lĩnh vực), `:` (Trạng thái), `>` (Lệnh hệ thống). |
| **M4** | **Cảnh Báo Giờ Giới Nghiêm 22:30 & Nhắc Lớp 15p** | `src/components/common/CurfewAlertToast.tsx`<br>`src/App.tsx` | Nhắc việc sau 22:30 kèm nút 1-click dời sang 08:00 sáng mai; nhắc trước 15p vào ca học TKB. |
| **M5** | **Dọn Dẹp Lo-Fi Canvas & Rà Soát 16 LMS Params** | `src/components/excel/AppearanceDrawer.tsx`<br>`src/components/UrgentBox.tsx`<br>`src/types/domain.ts` | Triệt tiêu 100% Lo-Fi study widget code còn sót, đảm bảo 100% biến CSS trên `:root`. |

---

## 2. CHI TIẾT TỪNG MODULE & PHÂN CÔNG THỰC THI

### Module 1: Gantt Docked Unscheduled Tray (190px) & Xóa Bỏ Hàng NONE (INV-03, FR-02)
- **Tệp chỉnh sửa:** `src/components/WeeklyGanttTimelineView.tsx`
- **Mô tả hành động:**
  1. Xóa bỏ `.gantt-none-axis-slot` và `.gantt-none-day-row` ở đỉnh mỗi cột ngày. Giờ đây trục thời gian và 7 cột ngày hoàn toàn đồng phẳng từ `00:00` (hoặc `06:00`).
  2. Tạo component / phân vùng `DockedUnscheduledTray` cố định bên phải (chiều rộng 190px). Chứa các task trong tuần có `startTime === ""` hoặc `endTime === ""`.
  3. Bổ sung state `isTrayOpen` (mặc định `true`), điều khiển bằng nút trên toolbar hoặc phím tắt `B`.
  4. Kéo thả một task từ Khay Chờ vào lưới timeline: tính `startTime` làm tròn theo bước nhảy 15 phút, gán `endTime = startTime + 60m`.
  5. Phím tắt `U`: Khi chọn 1 task trên timeline (không phải môn TKB), xóa `startTime` và `endTime` đưa task về lại Khay Chờ.
  6. Past-dimming: Thêm class `.is-past-event` (`opacity: 0.6; filter: saturate(0.75);`) cho các sự kiện đã qua hoặc ngày trước hôm nay.

### Module 2: Ngoại Lệ Thời Khóa Biểu Tuần (Phím S) & Lớp Trực Tuyến (Phím O) (INV-05, FR-03)
- **Tệp chỉnh sửa / tạo mới:**
  - `src/components/schedule/ScheduleOverrideModal.tsx` (Tạo mới)
  - `src/hooks/useScheduleManager.ts`
  - `src/components/GridSheetTable.tsx` & `src/components/WeeklyGanttTimelineView.tsx`
- **Mô tả hành động:**
  1. Khi người dùng đang chọn 1 dòng môn học TKB (`isFromSchedule: true`) ở 8-Grid hoặc Gantt và nhấn phím `S`: Mở `ScheduleOverrideModal`.
  2. Modal cho phép:
     - Báo nghỉ học (`suspended_by_school` hoặc `absent_personal`). Nếu `absent_personal`, cập nhật cảnh báo tỷ lệ vắng mặt $\ge 20\%$.
     - Đăng ký học bù (`makeup`): Chọn thứ trong tuần, giờ bắt đầu, giờ kết thúc, phòng học bù.
  3. Cập nhật `Schedule.weekScheduleOverrides[weekNumber]` và đồng bộ lại danh sách task của tuần.
  4. Khi nhấn phím `O`: Nếu môn học có `onlineUrl`, mở link trong trình duyệt bằng `window.open` hoặc `window.api`.

### Module 3: Command Palette Toàn Cục (`Ctrl + K`) (FR-10)
- **Tệp chỉnh sửa / tạo mới:**
  - `src/components/common/CommandPaletteModal.tsx` (Tạo mới)
  - `src/App.tsx` (Bắt phím `Ctrl+K` / `Cmd+K`)
- **Mô tả hành động:**
  1. Input tìm kiếm trung tâm tự động focus khi mở.
  2. Tìm kiếm mờ trong danh sách công việc tuần, môn học TKB, mục tiêu năm.
  3. Tiền tố lọc:
     - `@`: Lọc theo 7 Lĩnh vực cuộc sống (`@học tập`, `@công việc`...).
     - `:`: Lọc theo trạng thái (`:done`, `:todo`, `:tkb`, `:unscheduled`).
     - `>`: Lệnh hệ thống (`> Chuyển Light/Dark Mode`, `> Xuất PDF`, `> Mở Cài đặt giao diện`, `> Sao lưu JSON`).

### Module 4: Cảnh Báo Giờ Giới Nghiêm 22:30 & Nhắc Lịch Học 15 Phút (FR-11)
- **Tệp chỉnh sửa / tạo mới:**
  - `src/components/common/Toast.tsx` / `src/App.tsx`
- **Mô tả hành động:**
  1. Kiểm tra nếu có task với `endTime > "22:30"` hoặc thời gian hiện tại $\ge 22:30$: hiển thị banner toast dịu mắt cảnh báo sức khỏe kèm nút `[🌙 Dời việc sang 08:00 sáng mai]`.
  2. Bấm nút dời việc: tự động cập nhật `startTime: "08:00"`, `endTime: "09:00"` (hoặc theo độ dài task cũ) cho ngày kế tiếp.

### Module 5: Dọn Dẹp Lo-Fi Study Canvas & Kiểm Thử Mở Rộng
- **Tệp chỉnh sửa:**
  - `src/types/domain.ts` (Xóa bỏ `CanvasWidgetSettings`)
  - `src/components/UrgentBox.tsx` & `src/components/excel/AppearanceDrawer.tsx` (Loại bỏ các props/cấu hình liên quan đến imageWidget/lo-fi widget)
  - `src/tests/runAllTests.ts` (Bổ sung bộ test cho Docked Tray, Schedule Overrides, Command Palette và Curfew)

---

## 3. CỔNG NGHIỆM THU (VERIFICATION GATES)
1. `npm test` đảm bảo $\ge 55$ test cases pass 100%.
2. `npm run build` không phát sinh bất kỳ lỗi TypeScript hay bundler nào.
3. Git commit trên branch `feature/v2-spec-standardization` (Local only).
