# DailyPlan V2 - Đặc Tả Kỹ Thuật Hệ Thống Kế Hoạch Năm & Kế Hoạch Tuần (Bản Hoàn Chỉnh)

*Ngày cập nhật: 24/08/2026*
*Phiên bản: DailyPlan V2.2.0 Desktop Electron*

---

## 1. Tổng Quan Hệ Thống

DailyPlan V2 là ứng dụng Desktop quản lý kế hoạch toàn diện kết hợp giữa **Tầm nhìn Chiến lược Năm (Yearly Plan)** và **Ma trận Thực thi Tuần 8 Ô (Weekly 8-Grid Matrix)**. Ứng dụng mô phỏng trải nghiệm nhập liệu siêu tốc như bảng tính Excel kết hợp biểu đồ phân tích thời gian thực.

---

## 2. Kiến Trúc 2 Phân Hệ Lớn

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ HEADER BAR: [Logo]  [ 📅 KẾ HOẠCH TUẦN ]  [ 🎯 KẾ HOẠCH NĂM ]  [ ◀ Hôm nay ▶ ] [Tiến độ: 78%] [📊] [🌓]   │
├──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                          │
│  [PHÂN HỆ 1: 🎯 KẾ HOẠCH NĂM (YEARLY PLAN)]                                                               │
│  ┌── PHÂN KHU 1: LƯỚI BẢNG LĨNH VỰC (2 - 3 BẢNG/HÀNG) ──┐ ┌── PHÂN KHU 2: TIẾN ĐỘ & BIỂU ĐỒ CỘT 12 THÁNG ─┐   │
│  │ 💼 Lĩnh vực Công việc [✏️ Sửa]   🎓 Học tập [✏️ Sửa]   │ │ 📊 BIỂU ĐỒ CỘT KHỐI LƯỢNG 12 THÁNG (T1-T12)  │   │
│  │   [✓] │ Nhận xét │ Lập trình │ 18/22 (81%)            │ │   T1  T2  T3  T4  T5  T6  T7  T8  T9  T10..    │   │
│  │ 🏃 Lĩnh vực Sức khỏe [✏️ Sửa]   💰 Tài chính [✏️ Sửa] │ │ 📈 BẢNG TIẾN ĐỘ THEO TỪNG LĨNH VỰC           │   │
│  │   [✓] │ Nhận xét │ Chạy bộ   │ 15/18 (83%)            │ │ 🏆 TỔNG KẾT MỤC TIÊU NĂM                      │   │
│  └──────────────────────────────────────────────────────┘ └──────────────────────────────────────────────┘   │
│                                                                                                          │
│  [PHÂN HỆ 2: 📅 KẾ HOẠCH TUẦN (WEEKLY 8-GRID MATRIX)]                                                    │
│  ┌─ 🚨 Việc Gấp ──────┐ ┌─ 📅 Thứ Hai ─────────┐ ┌─ 📅 Thứ Ba ──────────┐ ┌─ 📅 Thứ Tư ──────────┐       │
│  │ (24+ dòng mở rộng) │ │ (24+ dòng tự xếp giờ)│ │ (24+ dòng tự xếp giờ)│ │ (24+ dòng tự xếp giờ)│       │
│  ├────────────────────┤ ├──────────────────────┤ ├──────────────────────┤ ├──────────────────────┤       │
│  │ 📅 Thứ Năm ────────┤ │ 📅 Thứ Sáu ──────────┤ │ 📅 Thứ Bảy ──────────┤ │ ☀️ Chủ Nhật ─────────┤       │
│  │ (24+ dòng tự xếp giờ)│ (24+ dòng tự xếp giờ)│ │ (24+ dòng tự xếp giờ)│ │ (24+ dòng tự xếp giờ)│       │
│  └────────────────────┘ └──────────────────────┘ └──────────────────────┘ └──────────────────────┘       │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Chi Tiết Tính Năng Phân Hệ Kế Hoạch Năm

### 3.1. Phân khu 1 - Lưới Bảng Các Lĩnh Vực:
- **Dạng hiển thị:** Lưới CSS Grid hỗ trợ chuyển đổi linh hoạt `[ 2 Cột ]` (2 bảng / hàng) và `[ 3 Cột ]` (3 bảng / hàng).
- **Chỉnh sửa tên Lĩnh Vực:**
  - Nhấn nút **`✏️ Sửa`** ở Header thẻ lĩnh vực.
  - Hoặc **Bấm đúp chuột 2 lần (Double Click)** vào tên Lĩnh Vực để sửa trực tiếp inline.
- **Cấu trúc 4 Cột trong bảng Lĩnh Vực:**
  1. `[✓]` **Checkbox**: Đánh dấu hoàn thành mục tiêu năm cho loại việc.
  2. **Tự Đánh Giá (Nhận Xét)**: Ô text tự do cho phép người dùng tự gõ đánh giá cá nhân.
  3. **Tên Loại Việc**: Nhập và chỉnh sửa tên loại việc trực tiếp.
  4. **Tiến Độ Đầu Việc**: Tự động tính tổng số task hoàn thành / tổng task từ database kèm thanh % tiến độ.
  5. Nút `+ Thêm loại` nhanh trên từng thẻ và `[🗑️]` xóa lĩnh vực.

### 3.2. Phân khu 2 - Báo Cáo Tiến Độ & Khối Lượng 12 Tháng:
- **Biểu đồ Cột Khối Lượng Công Việc 12 Tháng (Recharts BarChart):** Thể hiện số lượng công việc đã hoàn thành và tổng công việc từ `T1` đến `T12`.
- **Bảng Tiến Độ Theo Từng Lĩnh Vực:** Tổng hợp số loại, tổng task và % hoàn thành cho từng mảng.
- **Thẻ Tổng Kết Mục Tiêu Năm:** Thống kê tổng số Lĩnh vực, Loại việc, Đầu việc và Tỷ lệ hoàn thành toàn năm.

---

## 4. Chi Tiết Tính Năng Phân Hệ Kế Hoạch Tuần

### 4.1. Ma Trận 8 Ô Chuẩn:
- **Ô 1:** Việc Gấp & Tổng Quan Tuần (Lịch Mini Tháng, Range ngày tuần, Tiến độ % tuần, nút `[🔄 Bỏ check]` và `[🧹 Clear all]`).
- **Ô 2 ➔ 8:** Thứ Hai đến Chủ Nhật với Header Donut Chart % và 3 hộp chỉ số `[🟢 Xong]`, `[🟡 Làm]`, `[🔵 Tổng]`.

### 4.2. Bảng Tính 24+ Dòng Thông Minh:
- **Thứ tự 5 Cột Chuẩn:**
  `[✓ Checkbox]` ➔ `[ Đầu việc (Tên) ]` ➔ `[ Loại việc (98px) ]` ➔ `[ Bắt đầu ]` ➔ `[ Kết thúc ]`.
- **Nhập ở bất kỳ dòng nào & Tự động sắp xếp (Chronological Auto-Sort):**
  Khi người dùng nhập tên việc ở bất kỳ dòng nào và chọn giờ, hệ thống tự động sắp xếp theo trình tự thời gian từ sớm nhất đến muộn nhất trong ngày (`06:00 ➔ 08:30 ➔ 10:30 ➔ 14:00...`).
- **Bộ Chọn Giờ Thông Minh (Smart Real-Time Update):**
  - Bước nhảy 15 phút: `00:00`, `00:15`, `00:30`, `00:45` ... `24:00`.
  - Chọn Giờ Bắt Đầu `08:30` ➔ Tự động đề xuất Giờ Kết Thúc `09:30` (+1h) nếu chưa có hoặc nhỏ hơn giờ bắt đầu.
- **Tự động mở rộng dòng (Dynamic Infinite Rows):**
  Duy trì tối thiểu 24 dòng và tự động nở thêm các dòng trống phía dưới khi danh sách công việc tăng lên.
- **Ô Tên Đầu Việc Sạch Sẽ:**
  Không chèn thời lượng hoặc giờ mặc định, hỗ trợ tooltip `title` khi văn bản dài.

---

## 5. Cấu Trúc Dữ Liệu & Lưu Trữ

- **Đường dẫn lưu trữ:** `%APPDATA%/DailyPlan_V2_App/dailyplan_db.json` (Atomic write đảm bảo an toàn 100% dữ liệu khi mất điện hoặc tắt app).
- **Mô hình dữ liệu:**
  - `Area`: `id`, `name`, `color`, `icon`, `orderIndex`, `createdAt`
  - `Category`: `id`, `areaId`, `name`, `color`, `icon`, `selfAssessment`, `isChecked`, `createdAt`
  - `GridTask`: `id`, `dayType`, `dateStr`, `weekNumber`, `year`, `rowIndex`, `title`, `categoryId`, `areaId`, `startTime`, `endTime`, `isCompleted`, `orderIndex`, `createdAt`
