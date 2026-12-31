# BÁO CÁO REVIEW TOÀN DIỆN CODEBASE DAILYPLAN V2
**Người thực hiện:** Antigravity (maneger · test, ideas)  
**Thời gian:** 03/11/2026  
**Dự án:** DailyPlan V2 (Desktop Electron + React 19 + TypeScript + Vite)  
**Môi trường:** Cross-platform (Windows 11 / Ubuntu Dual-boot)

---

## 1. TỔNG QUAN KIẾN TRÚC & HIỆN TRẠNG (EXECUTIVE SUMMARY)

DailyPlan V2 là ứng dụng Desktop Planner cá nhân hoá chuyên sâu, gồm 4 phân hệ chính:
1. **Kế hoạch tuần (Ma trận 8 ô):** Urgent Box (Việc gấp + Lịch mini + Image Widget) và 7 ô ngày (Thứ 2 - Chủ Nhật) với bảng dạng Excel Spreadsheet, hỗ trợ kéo thả, phím tắt, đổi vị trí cột động, lặp lại hàng ngày (Recurring).
2. **Tiến độ Gantt:** Biểu đồ đồng bộ 7 ngày với trục thời gian 48 slot (30 phút/slot), thuật toán Overlap Clustering chống đè chéo lịch, hàng chuyên biệt cho việc chưa gắn giờ (NONE row).
3. **Thời khoá biểu (Schedule Dashboard):** Quản lý TKB học kỳ theo tuần/khoảng ngày, lưới 8 cột x 4 ca học (Sáng, Chiều, Tối), phân loại màu sắc môn học (Lý thuyết, Thực hành, Online, Nghỉ), tự động đồng bộ sang 8 ô và Gantt với cơ chế miễn nhiễm xóa (Immunity).
4. **Kế hoạch năm (Yearly Plan):** Quản lý Lĩnh vực (Areas) & Loại việc (Categories), tự đánh giá, thống kê tiến độ và biểu đồ cột khối lượng công việc 12 tháng.
5. **Excel Workspace & LMS Customizer:** MenuBar ứng dụng, thanh công cụ định dạng Excel Strip + thanh fx, ngăn kéo tùy biến giao diện Live (LMS Appearance Drawer) hỗ trợ theme presets, kích thước, bo góc, và xem trước/in PDF đa màn hình.

### Kết quả kiểm tra sơ bộ:
- **Build (`npm run build`):** Pass (0 lỗi TypeScript, bundler hoàn thành trong 5.5s).
- **Test Suite (`npm test`):** Pass 19/19 test cases (100%).
- **Cross-Platform:** Script `ensure-platform.cjs` đã tích hợp vào lifecycle npm hooks (`predev`, `prebuild`, `pretest`).

---

## 2. DANH SÁCH CÁC VẤN ĐỀ & LỖI PHÁT HIỆN (FINDINGS)

### 🔴 MỨC ĐỘ CAO (CRITICAL & HIGH SEVERITY BUGS)

#### 1. Bug Mất Sạch Môn Thời Khoá Biểu khi Di Chuyển hoặc Xoá Hàng Loạt Task (`useTaskManager.ts`)
- **Vị trí:** `src/hooks/useTaskManager.ts` (dòng 48-74)
- **Hiện tượng:** Khi người dùng di chuyển công việc (`handleMoveTask`) hoặc xoá hàng loạt (`handleBatchDeleteTasks`), các hàm `TaskService.moveGridTask` và `TaskService.deleteBatchGridTasks` trả về danh sách task từ DB/localStorage (chỉ chứa regular tasks). Khi `setAllTasks(updated)` chạy, toàn bộ môn học TKB (`isFromSchedule: true`) trong bộ nhớ bị ghi đè và biến mất khỏi ma trận 8 ô và Gantt.
- **Khắc phục:** `useTaskManager` phải duy trì các task TKB hoặc tái đồng bộ `TaskService.syncSchedulesToWeek` sau khi thao tác.

#### 2. Bug Thời Khoá Biểu Không Nhận Chế Độ Ngày (`ScheduleDetailModal.tsx`)
- **Vị trí:** `src/components/schedule/ScheduleDetailModal.tsx` (dòng 93-113)
- **Hiện tượng:** Người dùng nhập `startDate` và `endDate` trong modal TKB, nhưng `applyMode` không được cập nhật sang `'date'` (vẫn giữ mặc định `'week'`), dẫn đến việc chọn khoảng ngày bị bỏ qua hoàn toàn trong logic đồng bộ `syncSchedulesToWeek`.
- **Khắc phục:** Bổ sung cơ chế chọn hoặc tự động đặt `applyMode: 'date'` khi người dùng nhập khoảng ngày.

#### 3. Bug Sai Lệch Trầm Trọng Biểu Đồ Khối Lượng Công Việc 12 Tháng (`WorkloadProgressPanel.tsx`)
- **Vị trí:** `src/components/yearly/WorkloadProgressPanel.tsx` (dòng 44-64)
- **Nguyên nhân:**
  1. Gom nhóm tháng dựa vào `t.createdAt` (thời điểm tạo dòng) thay vì ngày thực tế của công việc (`t.dateStr` hoặc tính từ `t.weekNumber` và `t.year`).
  2. Fallback sai: nếu tháng trống mà trùng tháng hiện tại thì gán toàn bộ `totalTasks` của cả năm vào tháng đó.
- **Khắc phục:** Tính tháng theo `t.dateStr` (hoặc tính từ `weekNumber`), loại bỏ fallback sai.

#### 4. Bug Tính Ngày Đầu Tuần Bị Nhảy Sai Khi Năm Bắt Đầu Vào Chủ Nhật (`dateUtils.ts`)
- **Vị trí:** `src/utils/dateUtils.ts` (dòng 12-27)
- **Nguyên nhân:** Trong `getWeekDateRange`, khi `simple.getUTCDay() === 0` (Chủ Nhật), điều kiện `dayOfWeek <= 4` đánh giá là `true`. Phép tính `simple.getUTCDate() - 0 + 1` làm ngày nhảy sang Thứ Hai tuần sau thay vì lùi về Thứ Hai tuần hiện tại.
- **Khắc phục:** Dùng `const day = simple.getUTCDay() || 7; ISOweekStart.setUTCDate(simple.getUTCDate() - day + 1);`.

---

### 🟡 MỨC ĐỘ TRUNG BÌNH (MEDIUM SEVERITY - ARCHITECTURE, PERFORMANCE & UX)

#### 5. Vấn Đề Hiệu Năng: Xóa Hàng Loạt Gây Nghẽn I/O Ổ Đĩa (`electron/db.ts` & `taskService.ts`)
- **Vị trí:** `src/services/taskService.ts` (dòng 293-298) và `electron/db.ts`
- **Hiện tượng:** `deleteBatchGridTasks` lặp `for (const id of taskIds) await api.deleteGridTask(id);`, kích hoạt hàng chục lượt ghi đĩa liên tiếp.
- **Khắc phục:** Bổ sung IPC `db:deleteBatchTasks` xử lý 1 lần duy nhất trong Database.

#### 6. Nguy Cơ Mất Dữ Liệu: Xoá Lĩnh Vực / Loại Việc Không Có Hộp Thoại Xác Nhận (`AreaTableCard.tsx`)
- **Vị trí:** `src/components/yearly/AreaTableCard.tsx` (dòng 144-149, 228)
- **Hiện tượng:** Nút xoá Lĩnh Vực và Loại Việc bấm vào là xoá ngay lập tức, không có `window.confirm`.
- **Khắc phục:** Thêm xác nhận trước khi xoá.

#### 7. Giao Diện Giả Lập: Nút Đậm / Nghiêng / Gạch Chân Chưa Hoạt Động (`ExcelFormattingStrip.tsx`)
- **Vị trí:** `src/components/excel/ExcelFormattingStrip.tsx` (dòng 27-29)
- **Hiện tượng:** Nút B, I, U chỉ đổi state nội bộ, không có tác dụng với các ô công việc.
- **Khắc phục:** Tích hợp thực tế hoặc gắn chú thích rõ ràng.

#### 8. Thiếu Kiểm Tra Dữ Liệu Hợp Lệ khi Nạp Theme JSON (`AppearanceDrawer.tsx`)
- **Vị trí:** `src/components/excel/AppearanceDrawer.tsx` (dòng 68-85)
- **Hiện tượng:** Nạp file JSON tuỳ ý không qua schema validation.
- **Khắc phục:** Thêm hàm kiểm tra cấu trúc `AppearanceSettings`.

#### 9. Lỗi Hardcode Chiều Cao Trong Thuật Toán Gantt (`ganttLayout.ts`)
- **Vị trí:** `src/utils/ganttLayout.ts` (dòng 81-82)
- **Hiện tượng:** Hardcode `28px` mỗi 30 phút, không phản ánh tùy chọn `ganttBarHeight` trong LMS Customizer.
- **Khắc phục:** Nhận tham số chiều cao linh hoạt.

---

### 🟢 MỨC ĐỘ THẤP & CROSS-PLATFORM (LOW SEVERITY & ENVIRONMENT)

#### 10. Tương Thích Icon Đa Nền Tảng (Windows & Linux) (`electron/main.ts`)
- **Vị trí:** `electron/main.ts` (dòng 29)
- **Khắc phục:** Dùng `resources/icon.ico` cho Windows và `resources/icon.png` cho Linux.

---

## 3. DANH SÁCH 5 TASK BÀN GIAO CHO DEV (ANTIGRAVITY-2)

1. **Task 1 (State Desync):** Sửa `src/hooks/useTaskManager.ts` để `handleMoveTask` và `handleBatchDeleteTasks` không làm mất môn học TKB.
2. **Task 2 (TKB Date Mode):** Sửa `src/components/schedule/ScheduleDetailModal.tsx` để hỗ trợ chọn và kích hoạt `applyMode: 'date'`.
3. **Task 3 (Biểu đồ 12 tháng):** Sửa `src/components/yearly/WorkloadProgressPanel.tsx` tính tháng theo ngày công việc (`dateStr`/`weekNumber`), bỏ fallback sai.
4. **Task 4 (IPC Batch Delete & Date Fix):** 
   - Thêm `deleteBatchTasks` vào `electron/db.ts`, `electron/preload.ts`, `electron/main.ts`, `taskService.ts`.
   - Sửa lỗi Chủ Nhật trong `src/utils/dateUtils.ts`.
   - Bổ sung test cases vào `src/tests/runAllTests.ts`.
5. **Task 5 (UX, Validation, Widget & Platform):** 
   - Ẩn hoàn toàn Image Widget khỏi giao diện theo chỉ đạo của Moderator (không render trong UrgentBox & App, default enabled: false, ẩn tab widget trong LMS drawer, giữ nguyên file component).
   - Thêm confirm delete vào `AreaTableCard.tsx`.
   - Validate Theme JSON trong `AppearanceDrawer.tsx`.
   - Fix icon Linux trong `electron/main.ts`.

Kiểm tra nghiệm thu toàn diện: Chạy `npm test` và `npm run build` đạt 100%.
