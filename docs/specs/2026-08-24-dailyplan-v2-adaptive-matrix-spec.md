# DailyPlan V2 - Đặc Tả Kỹ Thuật Ma Trận Thang Đo Thời Gian Linh Hoạt & Bảng Tính Chuẩn Excel

*Ngày cập nhật: 24/08/2026*
*Phiên bản: DailyPlan V2.3.0 Desktop Electron*

---

## 1. Cơ Chế Thang Đo Thời Gian Linh Hoạt (Adaptive Time-Scale)

- **Nguyên lý:**
  - Với việc ngắn ($\le$ 75 phút): Áp dụng bước chi tiết 15 phút / hàng (15m=1 hàng, 30m=2 hàng, 45m=3 hàng, 60m=4 hàng, 75m=5 hàng).
  - Với việc dài ($>$ 75 phút): Tự động chuyển sang thang đo Giờ (1 hàng = 1 giờ: 90m=2 hàng, 120m=2 hàng, 180m=3 hàng, 240m=4 hàng).
- **Lợi ích:** Trực quan hóa chính xác thời lượng của công việc mà không làm bảng bị phình to quá mức (việc 3 tiếng chỉ chiếm 3 hàng thay vì 12 hàng).

---

## 2. Hàng Trống Sạch Sẽ 100% (Excel Grid Paradigm)

- Khi một dòng chưa có dữ liệu đầu việc (`!task.title`):
  - Ô `Loại việc`, `Giờ bắt đầu`, `Giờ kết thúc` hoàn toàn trống rỗng (`<td></td>`).
  - Ô `Tên` hiển thị placeholder sạch sẽ.
- Khi người dùng click gõ tên việc ➔ Dropdown Loại và Giờ xuất hiện tức thì.

---

## 3. Kiến Trúc React Key Ổn Định (Zero-Drop Continuous Typing)

- Khắc phục triệt để lỗi mất focus sau ký tự đầu tiên bằng cách cố định `key={`sheet-row-${dayType}-${rowIndex}`}`.
- DOM node của `<input>` được bảo toàn 100% trong toàn bộ vòng đời render.
