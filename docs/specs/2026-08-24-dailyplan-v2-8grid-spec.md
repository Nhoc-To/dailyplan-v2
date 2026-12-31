# Bản Đặc tả Kỹ thuật: DailyPlan V2 - Bố cục Lưới 8 Ô, Header Thống kê & Bảng Tính Excel 20 Dòng

## 1. Tổng quan
DailyPlan V2 kết hợp giữa quản lý lịch trình tuần, thống kê tiến độ trực quan với biểu đồ tròn mini, 3 hộp chỉ số, lịch tháng mini và bảng tính Excel 20 dòng cho phép click nhập liệu tức thì.

---

## 2. Thiết kế Chi tiết 8 Ô (8-Grid Layout)

### A. Ô 1 (Góc trên bên trái): 🌟 Ô ĐẶC BIỆT (Việc Gấp / Tổng Quan Tuần)
Phần Header của Ô Đặc Biệt được trang bị:
1. **Lịch mini của tháng (Mini Month Calendar)**:
   - Hiển thị lịch tháng thu nhỏ, highlight 7 ngày thuộc tuần đang chọn.
2. **Thông tin tuần & Ngày bắt đầu tuần**:
   - Dải ngày tuần: `Bắt đầu: Thứ 2 (24/08) ➔ Kết thúc: Chủ Nhật (30/08)`.
3. **Tiến độ hoàn thành cả tuần**:
   - Thanh tiến độ & % hoàn thành toàn bộ tuần (từ Thứ 2 đến Chủ Nhật).
4. **Các nút tác vụ nhanh (Quick Action Buttons)**:
   - 🔄 **Xóa Checkbox (Reset All Checkboxes)**: Bỏ tích tất cả các việc đã hoàn thành trong tuần/ô.
   - 🧹 **Clear All Tasks**: Xóa trắng các việc (kèm popup xác nhận nhanh).
5. **Thân bảng tính 20 dòng (Việc Gấp / Đột Xuất)**:
   - Cột: `[✓ Checkbox] [ Đầu việc (Tên) ] [ Loại việc (Loại) ]`.
   - 20 dòng kẻ sẵn, click vào gõ để tạo việc ngay.

---

### B. 7 Ô Ngày Còn Lại (Thứ 2 ➔ Chủ Nhật):
Phần Header của mỗi ô ngày bao gồm:
1. **Tiêu đề ngày**: Tên thứ & Ngày tháng (VD: `📅 THỨ HAI - 24/08/2026`).
2. **Biểu đồ tròn mini (Donut / Circular Progress Chart)**:
   - Hiển thị trực quan tỷ lệ % hoàn thành trong ngày (Vòng tròn màu sắc pastel xanh/tím).
3. **3 Ô hộp chỉ số (Metric Boxes)** nằm ngay dưới biểu đồ tròn:
   - 🟢 **[ Hoàn thành: X ]**: Số việc đã tích xong.
   - 🟡 **[ Đang làm: Y ]**: Số việc chưa tích.
   - 🔵 **[ Tổng việc: Z ]**: Tổng số công việc trong ngày.
4. **Thân bảng tính 20 dòng**:
   - Thứ tự cột: `[✓ Checkbox] [ Đầu việc (Tên) ] [ Loại việc (Loại) ] [ Giờ: Bắt đầu ] [ Giờ: Kết thúc ]`.
   - 20 dòng kẻ sẵn chuẩn Excel, click vào gõ tạo việc, điều hướng phím `Enter`/`Tab`/`Arrow`.

---

## 3. ASCII Wireframe Thiết Kế Chi Tiết

```text
┌─ 🌟 Ô ĐẶC BIỆT: VIỆC GẤP & TỔNG QUAN TUẦN ────────────┐ ┌─ 📅 THỨ HAI (24/08/2026) ───────────────────────────┐
│ ┌─ LỊCH THÁNG 8/2026 ──┐ ┌─ TIẾN ĐỘ CẢ TUẦN ─────────┐ │ │                 ┌───────────┐                            │
│ │ T2 T3 T4 T5 T6 T7 CN │ │ Tuần 35: 24/08 -> 30/08    │ │ │                 │  ◎ 75%    │  (Biểu đồ tròn tiến độ)    │
│ │ 17 18 19 20 21 22 23 │ │ Tiến độ: [████████░░] 75%  │ │ │                 └───────────┘                            │
│ │[24 25 26 27 28 29 30]│ ├────────────────────────────┤ │ │  ┌──────────────┬──────────────┬──────────────┐          │
│ └──────────────────────┘ │ [🔄 Xoá checkbox] [🧹 Clear] │ │ │  │ 🟢 Xong: 3   │ 🟡 Làm: 1    │ 🔵 Tổng: 4   │          │
│                          └────────────────────────────┘ │ │  └──────────────┴──────────────┴──────────────┘          │
├─────────────────────────────────────────────────────────┤ ├────────────────────────────────────────────────────────────┤
│ [✓] │         ĐẦU VIỆC (TÊN)          │      LOẠI       │ │ [✓] │      ĐẦU VIỆC       │   LOẠI   │ B.ĐẦU │ K.THÚC │   │
├─────┼─────────────────────────────────┼─────────────────┤ ├─────┼─────────────────────┼──────────┼───────┼────────┼───┤
│ [x] │ Nộp báo cáo thuế khẩn           │ [Công việc ▾]   │ │ [x] │ Chạy bộ 3km         │ [S.Khỏe] │ 07:00 │ 07:45  │   │
│ [ ] │ Mua thuốc đau đầu               │ [Sức khỏe  ▾]   │ │ [x] │ Review code V2      │ [C.Việc] │ 09:00 │ 11:30  │   │
│ [ ] │ (Dòng 3 trống - click gõ...)    │ [           ]   │ │ [ ] │ Học React 19        │ [Học tập]│ 14:00 │ 16:00  │   │
│ ... │ ... (Sẵn sàng 20 dòng)          │ [           ]   │ │ ... │ ... (Sẵn sàng 20 dòng)        │       │        │   │
└─────────────────────────────────────────────────────────┘ └────────────────────────────────────────────────────────────┘
```

---

## 4. Mô hình Dữ liệu (Data Model)
```typescript
export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface GridTask {
  id: string;
  dayType: 'urgent' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
  dateStr?: string; // YYYY-MM-DD
  weekNumber: number; // 1..52
  year: number;
  rowIndex: number; // 0..19
  startTime: string; // "08:00"
  endTime: string;   // "09:30"
  title: string;
  categoryId: string;
  isCompleted: boolean;
  orderIndex: number;
  createdAt: string;
}
```
