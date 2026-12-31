# Kế Hoạch Triển Khai: Khắc Phục Triệt Để Lỗi Nhập Liệu Tiếng Việt (Fixed 24-Slot Matrix) & Tính Năng Lặp Lại Hàng Ngày

*Mã tài liệu: PLAN-2026-08-24-FIXED-SLOT-RECURRING*
*Trạng thái: Đã lưu & Sẵn sàng triển khai*

---

## 1. Mục Tiêu Dự Án (Objectives)

1. **Khắc Phục Dứt Điểm 100% Hiện Tượng Nhập Tiếng Việt Bị Nhảy Chữ Dưới Hàng Cuối Cùng:**
   - Sử dụng **Kiến Trúc 24 Slots Cố Định Tuyệt Đối (`slots[0..23]`)**.
   - Mỗi dòng từ 0 đến 23 có vị trí cố định bất biến. Khi người dùng click vào dòng thứ 5 (hoặc bất kỳ dòng nào) để gõ Telex/VNI tiếng Việt (VD: gõ `e` rồi `e` để ra `ê`), task được lưu và giữ nguyên vĩnh viễn tại dòng 5.
   - Các dòng trống ở giữa (dòng 2, 3, 4) hoàn toàn giữ nguyên vị trí, không bao giờ bị co rút hay xáo trộn thứ tự.
2. **Tính Năng Đầu Việc Lặp Lại Hàng Ngày (Daily Recurring Tasks):**
   - Thêm nút icon `🔁` trên từng hàng công việc trong bảng và biểu đồ Gantt.
   - Khi bật `🔁`: Tự động nhân bản công việc sang **tất cả 7 ngày trong tuần (Thứ 2 ➔ Chủ Nhật)** với cùng Loại việc, cùng Giờ Bắt Đầu và Giờ Kết Thúc.
   - Trạng thái Checkbox hoàn thành độc lập theo từng ngày.

---

## 2. Chi Tiết Kiến Trúc Kỹ Thuật (Architecture & Data Flow)

```text
VỊ TRÍ HÀNG │      TRƯỚC KHI SỬA (LỖI CO RÚT HÀNG)      │      SAU KHI SỬA (FIXED SLOT MATRIX 100%)
════════════╪═══════════════════════════════════════════╪═════════════════════════════════════════════════
 Hàng 0     │ [x] Việc cũ 1                             │ [x] Việc cũ 1 (rowIndex: 0)
 Hàng 1     │ [x] Việc cũ 2                             │ [x] Việc cũ 2 (rowIndex: 1)
 Hàng 2     │ ❌ Bị nhét chữ "e" (từ hàng dưới kéo lên) │ ⚪ Ô trống (rowIndex: 2) - KHÔNG BỊ CHẠM VÀO
 Hàng 3     │ ❌ Bị nhét chữ "e" (từ hàng dưới kéo lên) │ ⚪ Ô trống (rowIndex: 3) - KHÔNG BỊ CHẠM VÀO
 Hàng 4     │ ⚪ Ô trống                                │ ⚪ Ô trống (rowIndex: 4)
 Hàng 5     │ ⚪ Ô trống                                │ [x] Gõ "ê" ➔ NẰM NGUYÊN TẠI ĐÂY! (rowIndex: 5)
```

---

## 3. Danh Sách Các File Cần Thay Đổi

1. **`src/types/domain.ts`**:
   - Thêm `isRecurringDaily?: boolean` và `recurringGroupId?: string` vào interface `GridTask`.
2. **`src/services/taskService.ts`**:
   - Thêm phương thức `toggleDailyRecurring(task, weekDays)` để nhân bản sang 7 ngày hoặc hủy lặp lại.
3. **`src/components/GridSheetTable.tsx`**:
   - Triển khai Fixed 24-Slot Array Engine (`slots[0..23]`).
   - Tích hợp nút `🔁 Lặp lại hàng ngày` và icon badge.
4. **`src/components/WeeklyGanttTimelineView.tsx`**:
   - Hiển thị badge `🔁` trên các Hộp Công Việc lặp lại.
5. **`src/index.css`**:
   - Thêm styling cho nút `btn-recurring-toggle` và badge `recurring-badge`.
