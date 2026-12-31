# Đặc Tả Kỹ Thuật: Kiến Trúc 24 Slots Cố Định Tuyệt Đối & Tính Năng Lặp Lại Hàng Ngày

*Phiên bản: DailyPlan V2.5.0*
*Ngày cập nhật: 24/08/2026*

---

## 1. Cơ Chế Fixed Slot Matrix (24 Slots Bất Biến)

- **Mảng dữ liệu bảng:** Luôn khởi tạo 24 slots `slotRows[0..23]`.
- **Ánh xạ vị trí:** Mỗi task luôn giữ nguyên `rowIndex` cố định (`0 <= rowIndex < 24`).
- **Khắc phục lỗi IME Telex/VNI:**
  - Nhập liệu ở dòng nào, task nằm chính xác tại dòng đó.
  - Loại bỏ hoàn toàn cơ chế gom task làm nhảy chỉ số `rowIndex`.
  - Bộ gõ Unikey/EVKey thay thế ký tự trong cùng một ô DOM mà không bao giờ bị xê dịch.

---

## 2. Đặc Tả Tính Năng Lặp Lại Hàng Ngày (Daily Recurring Tasks)

- **Schema:**
  - `isRecurringDaily: boolean`
  - `recurringGroupId: string`
- **Logic Nhân Bản:**
  - Khi bật lặp lại: Hệ thống tạo ra 7 task tương ứng với `mon`, `tue`, `wed`, `thu`, `fri`, `sat`, `sun` trong tuần hiện tại.
  - Cùng giữ nguyên `title`, `categoryId`, `areaId`, `startTime`, `endTime`.
  - Mỗi ngày quản lý trường `isCompleted` hoàn toàn độc lập.
