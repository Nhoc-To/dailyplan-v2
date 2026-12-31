# BÁO CÁO ĐỐI CHỨNG REVIEW CODEBASE (DEV · ANTIGRAVITY-2)
**Thời gian:** 03/11/2026  
**Người thực hiện:** Dev (antigravity-2)  
**Mục đích:** Báo cáo đối chứng độc lập theo yêu cầu của Moderator, đối chiếu với báo cáo của Manager (`docs/CODEBASE_REVIEW_REPORT.md`).

---

## 1. KẾT QUẢ ĐỐI CHỨNG VỚI BÁO CÁO CỦA MANAGER
Sau khi kiểm tra độc lập toàn bộ codebase và phân tích báo cáo của Manager, Dev **hoàn toàn đồng thuận 100%** với 5 nhóm vấn đề chính mà Manager đã chỉ ra:

| STT | Vấn đề từ Manager | Xác nhận từ Dev | Đánh giá kỹ thuật |
|---|---|---|---|
| 1 | Mất môn TKB khi `moveTask` hoặc `batchDelete` (`useTaskManager.ts`) | **Xác nhận 100%** | `TaskService.moveGridTask` và `deleteBatchGridTasks` đọc từ DB/storage (chỉ có regular tasks). Khi `setAllTasks` ghi đè, toàn bộ task TKB `isFromSchedule` bị xóa khỏi React state. |
| 2 | Modal TKB không kích hoạt `applyMode: 'date'` (`ScheduleDetailModal.tsx`) | **Xác nhận 100%** | Nhập `startDate`/`endDate` nhưng không có cơ chế gán `applyMode = 'date'`, khiến TKB luôn chạy ở mode `'week'`. |
| 3 | Sai lệch thống kê biểu đồ 12 tháng (`WorkloadProgressPanel.tsx`) | **Xác nhận 100%** | Lọc theo `t.createdAt` (thời gian tạo task) thay vì ngày thực tế của việc (`dateStr`/`weekNumber`), đồng thời có fallback dồn toàn bộ task cả năm vào tháng hiện tại nếu tháng đó trống. |
| 4 | Lỗi Chủ Nhật trong `getWeekDateRange` (`dateUtils.ts`) | **Xác nhận 100%** | Khi ngày đầu năm là Chủ Nhật (`getUTCDay() === 0`), `0 <= 4` là true, công thức `- 0 + 1` làm ngày nhảy sang Thứ Hai tuần sau. |
| 5 | Thiếu IPC `deleteBatchTasks` gây nghẽn đĩa (`electron/db.ts`) | **Xác nhận 100%** | `deleteBatchGridTasks` chạy vòng lặp gọi `api.deleteGridTask(id)`, mỗi id thực hiện 1 lần ghi đĩa atomic (`writeFileSync` + `renameSync`), làm chậm ứng dụng khi xóa nhiều việc. |

---

## 2. CÁC PHÁT HIỆN BỔ SUNG ĐỘC QUYỀN TỪ DEV (CRITICAL DISCOVERIES)
Ngoài các điểm Manager đã nêu, Dev phát hiện thêm **6 vấn đề quan trọng** cần xử lý:

### 🔍 Phát hiện 1: Bug Kéo Thả Image Widget Lưu Toạ Độ Cũ (`CanvasImageWidget.tsx`)
- **Vị trí:** `src/components/widgets/CanvasImageWidget.tsx` (dòng 23-45)
- **Bản chất:** Trong `handleMouseDown`, `onMouseUp` gọi `onUpdate({ x: position.x, y: position.y })`. Tuy nhiên `position` trong closure của `handleMouseDown` là toạ độ ban đầu trước khi kéo (do stale closure). Khi thả chuột, toạ độ lưu lại trong state cha là vị trí cũ, khiến widget bị "nhảy" về chỗ cũ khi reload.
- **Giải pháp:** Lưu `currentPosRef = { x, y }` cập nhật theo `onMouseMove` và đọc từ ref trong `onMouseUp`.

### 🔍 Phát hiện 2: Phím Tắt MenuBar Chỉ Là "Hình Thức" (`ApplicationMenuBar.tsx`)
- **Vị trí:** `src/components/excel/ApplicationMenuBar.tsx`
- **Bản chất:** Giao diện hiển thị các phím tắt `Alt+1..4`, `Ctrl+P`, `Ctrl+S`, `Ctrl+O` cho người dùng nhưng **không hề có bất kỳ event listener `keydown` toàn cục nào** được đăng ký. Bấm phím tắt hoàn toàn vô tác dụng.
- **Giải pháp:** Đăng ký listener `keydown` toàn cục để xử lý chuyển tab (`Alt+1..4`), mở modal in PDF (`Ctrl+P`), sao lưu (`Ctrl+S`), nạp dữ liệu (`Ctrl+O`).

### 🔍 Phát hiện 3: Thiếu CSS Variable `--task-border-color` làm Hỏng Dark Theme
- **Vị trí:** `src/utils/themeApplier.ts` (dòng 179, 182)
- **Bản chất:** Khi set viền nét đứt (dashed) hoặc chấm bi (dotted), code sử dụng `var(--task-border-color, #ede8de)`. Nhưng biến `--task-border-color` không tồn tại trong bất kỳ file CSS nào. Kết quả: ở Dark Theme, các đường viền dọc bị biến thành màu kem sáng `#ede8de`, gây chói và lỗi thị giác.
- **Giải pháp:** Đổi sang dùng `var(--border-color, #ede8de)`.

### 🔍 Phát hiện 4: 3 File Test Cũ Chết Bị Lỗi Import Thiếu Thư Viện
- **Vị trí:** `src/services/taskService.test.ts`, `src/utils/dateUtils.test.ts`, `src/utils/ganttLayout.test.ts`
- **Bản chất:** Cả 3 file này import `describe, it, expect` từ package `vitest`, nhưng `vitest` không hề được cài đặt trong `package.json`. Chạy lệnh `npx tsx` vào các file này sẽ báo lỗi `Cannot find package 'vitest'`. Các file này bị bỏ hoang vì `tsconfig.json` loại trừ `src/**/*.test.ts`.
- **Giải pháp:** Chuyển đổi các assertions sang chuẩn `node:assert` và tích hợp thẳng vào bộ test runner chuẩn `src/tests/runAllTests.ts`.

### 🔍 Phát hiện 5: 24 Cảnh Báo Unused Imports & Parameters
- Chạy `npx tsc --noUnusedLocals --noUnusedParameters` phát hiện 24 vị trí khai báo thừa không dùng đến (như `currentWeekNumber`, `currentYear` trong `ScheduleDashboardView`, các icon thừa trong `AppearanceDrawer`, `CanvasImageWidget`). Cần dọn sạch để tối ưu bundle và code quality.

### 🔍 Phát hiện 6: Modal In PDF Đa Màn Hình Bỏ Qua Toàn Bộ Tuỳ Chọn
- **Vị trí:** `src/App.tsx` (dòng 526-528)
- **Bản chất:** `MultiScreenPdfModal` cho phép người dùng chọn màn hình muốn in và chọn layout 1 trang / nhiều trang, nhưng `onExecuteExport` chỉ gọi trần `window.print()` mà không dùng tham số `options`.

---

## 3. KẾ HOẠCH HÀNH ĐỘNG CỦA DEV (EXECUTION ROADMAP)
Dev sẵn sàng tiến hành sửa lỗi theo 5 giai đoạn:

1. **Giai đoạn 1 (Core State & Data Integrity):**
   - Sửa `useTaskManager.ts` để bảo tồn môn TKB khi di chuyển hoặc xóa hàng loạt.
   - Sửa `ScheduleDetailModal.tsx` để tự động bật `applyMode: 'date'` khi có `startDate`/`endDate`.
   - Bổ sung IPC `db:deleteBatchTasks` trong `electron/db.ts`, `preload.ts`, `main.ts`, và `taskService.ts`.

2. **Giai đoạn 2 (Date & Math Calculations):**
   - Sửa logic tính ngày Chủ Nhật trong `dateUtils.ts`.
   - Sửa `WorkloadProgressPanel.tsx` tính tháng theo ngày thực tế của công việc, loại bỏ fallback dồn việc sai lệch.

3. **Giai đoạn 3 (UI/UX & Widget Fixes):**
   - Sửa bug toạ độ kéo thả `CanvasImageWidget.tsx`.
   - Thêm bộ lắng nghe phím tắt toàn cục cho `ApplicationMenuBar.tsx`.
   - Sửa biến màu viền `themeApplier.ts` cho Dark Theme.
   - Thêm hộp thoại xác nhận xoá trong `AreaTableCard.tsx`.
   - Thêm kiểm tra schema JSON khi import theme trong `AppearanceDrawer.tsx`.

4. **Giai đoạn 4 (Clean-up & Code Quality):**
   - Tích hợp các test case còn thiếu vào `src/tests/runAllTests.ts`.
   - Dọn sạch các unused imports và parameters.
   - Hỗ trợ icon PNG/ICO theo nền tảng Linux/Windows trong `electron/main.ts`.

5. **Giai đoạn 5 (Nghiệm thu toàn diện):**
   - Chạy `npm test` xác minh toàn bộ test cases pass.
   - Chạy `npm run build` xác minh 0 lỗi TypeScript và bundle hoàn tất.
