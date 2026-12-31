# DailyPlan V2 - Đặc Tả Kỹ Thuật 3 Chế Độ Xem Hoàn Chỉnh

*Ngày cập nhật: 24/08/2026*
*Phiên bản: DailyPlan V2.4.0 Desktop Electron*

---

## 1. Tổng Quan 3 Chế Độ Xem

1. **`📅 KẾ HOẠCH TUẦN` (Ma Trận 8 Ô Chuẩn):**
   - Giữ nguyên ma trận 8 ô: Ô Việc Gấp + 7 ngày Thứ Hai ➔ Chủ Nhật.
   - Chiều cao dòng chuẩn cố định 28px.
   - Xuất hiện các hàng nối tiếp 28px riêng biệt phủ màu Pastel của Loại việc khi thời lượng kéo dài.
   - Hàng trống sạch sẽ 100%, gõ chữ liên tục mượt mà.

2. **`📊 GANTT 7 NGÀY` (Toàn Cảnh Trục Thời Gian):**
   - Trải rộng toàn màn hình 7 cột ngày từ Thứ Hai đến Chủ Nhật.
   - Trục thời gian chuẩn ở mép trái (06:00 ➔ 23:30).
   - Thẳng hàng ngang 100% giữa tất cả các thứ dạng thanh Gantt trực quan.

3. **`🎯 KẾ HOẠCH NĂM` (Yearly Plan):**
   - Lưới các bảng Lĩnh Vực (2-3 cột linh hoạt), sửa tên Lĩnh Vực trực tiếp (bấm đúp hoặc nút ✏️).
   - Biểu đồ Cột Khối Lượng Công Việc 12 Tháng (Recharts BarChart từ T1 tới T12).
