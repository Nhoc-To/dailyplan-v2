# BẢN VẼ GIAO DIỆN: MA TRẬN TUẦN 8 Ô (WEEKLY 8-GRID MATRIX)
> **Component nguồn:** [`src/components/weekly/GridSheetTable.tsx`](../../src/components/weekly/GridSheetTable.tsx), [`src/components/weekly/DayCell.tsx`](../../src/components/weekly/DayCell.tsx), [`src/components/weekly/UrgentBox.tsx`](../../src/components/weekly/UrgentBox.tsx), [`src/components/layout/ExcelFormattingStrip.tsx`](../../src/components/layout/ExcelFormattingStrip.tsx)
> **CSS Styling:** [`src/styles/grid-matrix.css`](../../src/styles/grid-matrix.css), [`src/styles/excel-workspace.css`](../../src/styles/excel-workspace.css)

---

## 1. SƠ ĐỒ PHÂN BỐ BỐ CỤC KHÔNG GIAN (ASCII WIREFRAME)

```
╔═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╗
║ [File] [Edit] [View] [Format] [Tools] [Help]                                                                (DailyPlan Desktop v2.0 - Local Office Mode)    ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║  [📅 Hôm nay]   < [ Tuần 34 • 17/08 - 23/08/2026 ] >     | [❖ 8-Grid Ma Trận*] [📊 Gantt 24h] [📚 TKB] [🎯 Kế hoạch năm] [📈 Bento BI] | 🎨 🖨️ 📜 ⚙️ 🌙    ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ [Segoe UI ▾] [13px ▾] | [B] [/I/] [U] [S] | [🎨 A ▾] [🪣 Fill ▾] | [⊞ Viền ▾] [≡ Căn lề ▾] | fx: [ Thứ Hai, Dòng 3 | Hoàn thiện slide thuyết trình     ] ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ ┌───────────────┐ ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ ┌────────────────┐ ║
║ │ 🚨 KHẨN CẤP   │ │ THỨ 2 • 17/08  │ │ THỨ 3 • 18/08  │ │ THỨ 4 • 19/08  │ │ THỨ 5 • 20/08  │ │ THỨ 6 • 21/08  │ │ THỨ 7 • 22/08  │ │ CHỦ NHẬT • 23/08│ ║
║ │ [Progress:70%]│ │ [Progress:80%] │ │ [Progress:50%] │ │ (HÔM NAY - NEON) │ │ [Progress:60%] │ │ [Progress:40%] │ │ [Progress:90%] │ │ [Progress:30%] │ ║
║ │ (3/4 Hoàn tất)│ │ ⚡ Sort: Time▾   │ │ ⚡ Sort: Time▾   │ │ ⚡ Sort: Time▾   │ │ ⚡ Sort: Time▾   │ │ ⚡ Sort: Time▾   │ │ ⚡ Sort: Time▾   │ │ ⚡ Sort: Time▾   │ ║
║ ├───────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ║
║ │[x] Nộp bài tập│ │[x] 07:00-09:30 │ │[ ] 08:00-10:00 │ │[x] 07:00-10:30 │ │[ ] 09:00-11:30 │ │[x] 13:00-15:30 │ │[x] 06:00-07:00 │ │[ ] 08:30-10:00 │ ║
║ │    Học máy IT │ │    React 19 [TKB]│ │    Họp Sprint  │ │    Thực hành DS│ │    Review PR   │ │    English [TKB]│ │    Chạy bộ 5km │ │    Dọn dẹp phòng│ ║
║ ├───────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ║
║ │[ ] Sửa gấp bug│ │[x] 10:00-11:30 │ │[ ] 13:30-15:00 │ │[ ] 14:00-16:00 │ │[x] 14:00-16:00 │ │[ ] 16:00-17:30 │ │[x] 08:30-11:00 │ │[ ] 14:00-16:00 │ ║
║ │    Server API │ │    Viết Docs API │ │    Tập Gym     │ │    Đọc sách AI │ │    Họp Khách   │ │    Tự học Rust │ │    Code Dự án  │ │    Cafe bạn bè  │ ║
║ ├───────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ║
║ │[ ] Đóng tiền  │ │[ ] 14:00-16:00 │ │[ ] 15:30-17:00 │ │[ ]             │ │[ ] 19:30-21:00 │ │[ ]             │ │[ ]             │ │[ ]             │ ║
║ │    Học phí HK1│ │    Viết test 51│ │    Mua sắm     │ │                │ │    Học Ngoại ngữ│ │                │ │                │ │                │ ║
║ ├───────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ├────────────────┤ ║
║ │... (Slot 3-23)│ │... (Slot 3-23) │ │... (Slot 3-23) │ │... (Slot 3-23) │ │... (Slot 3-23) │ │... (Slot 3-23) │ │... (Slot 3-23) │ │... (Slot 3-23) │ ║
║ └───────────────┘ └────────────────┘ └────────────────┘ └────────────────┘ └────────────────┘ └────────────────┘ └────────────────┘ └────────────────┘ ║
║                                                                                                                                                             ║
║                                  [ ⚡ Đã chọn 3 việc:  (✓ Hoàn thành)  (🎨 Đổi màu)  (📅 Đổi ngày)  (🗑️ Xoá)  (Esc Đóng) ]  <-- FloatingBatchActionBar     ║
╚═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╝
```

---

## 2. CHI TIẾT CẤU TẠO TỪNG THÀNH PHẦN

### 2.1. Thanh Điều Hướng Đỉnh (`HeaderBar.tsx`)
- **Nút "Hôm nay" độc lập:** 1-click đưa con trỏ về tuần và ngày hiện tại của máy tính.
- **Cụm chuyển tuần `< [ Tuần n • Khoảng ngày ] >`:**
  - Nút `<`: Giảm 1 tuần (`handlePrevWeek`).
  - Huy hiệu trung tâm: Hiển thị tuần ISO hiện tại và khoảng ngày từ Thứ 2 đến Chủ Nhật.
  - Nút `>`: Tăng 1 tuần (`handleNextWeek`).
- **Cụm 5 Tab chuyển chế độ xem:**
  - `weekly` (8-Grid Ma Trận - mặc định).
  - `gantt` (Lịch Gantt 24 Giờ).
  - `schedule` (Thời Khóa Biểu Cố Định).
  - `yearly` (Kế Hoạch Năm Dài Hạn).
  - `analytics` (Bento BI Dashboard).
- **Cụm công cụ bên phải:** Nút đổi theme Sáng/Tối (`theme`), Nút mở Bảng tuỳ biến giao diện (`AppearanceDrawer`), Nút Xuất PDF (`MultiScreenPdfModal`), Nút Lịch sử thao tác (`ActionHistoryDrawer`).

---

### 2.2. Dải Công Cụ Định Dạng Bảng Tính (`ExcelFormattingStrip.tsx`)
Nằm ngay dưới HeaderBar, hoạt động tương tự Ribbon của Microsoft Excel:
1. **Dropdown Font chữ:** Calibri, Arial, Segoe UI, Roboto, JetBrains Mono hoặc Custom Font nạp từ máy.
2. **Cỡ chữ:** 11px, 12px, 13px, 14px, 16px.
3. **Bộ nút B/I/U/S:**
   - **`B` (Bold):** Phím tắt `Ctrl+B`.
   - **`I` (Italic):** Phím tắt `Ctrl+I`.
   - **`U` (Underline):** Phím tắt `Ctrl+U`.
   - **`S` (Strikethrough):** Gạch ngang chữ.
4. **Màu chữ & Màu nền (Text Color & Fill Color):** Mở bảng màu popup để tô màu cho ô đang chọn.
5. **Bộ chọn viền (`BorderPickerDropdown`):** Viền ngang, viền đầy đủ, viền nét đứt, không viền.
6. **Thanh công thức (`fx` Formula Bar):**
   - Hộp tên toạ độ bên trái: Hiển thị `[Thứ, Dòng]` của ô đang được focus (ví dụ: `Thứ 2, Dòng 3`).
   - Ô nhập text bên phải: Đồng bộ 2 chiều (two-way binding) với trường `title` của task đang chọn.

---

### 2.3. Cấu Trúc Ô Công Việc (`DayCell.tsx`) & 24 Dòng Dữ Liệu
Mỗi ngày gồm chính xác 24 dòng (`rowIndex: 0..23`):
```
┌────┬──────────────────────────────────┬──────────────┬─────────────┬────────────┐
│ ☑  │ Tên công việc (Inline Input)     │ Danh mục Tag │ Bắt đầu (h) │ Kết thúc(h)│
│28px│ (Hỗ trợ kéo thả cả dòng row)     │ (Badge màu)  │ "07:00"     │ "09:30"    │
└────┴──────────────────────────────────┴──────────────┴─────────────┴────────────┘
```
- **Ô Checkbox:** Kích thước chuẩn 28x28px, dễ bấm, khi tích chuyển `isCompleted: true`.
- **Hiệu ứng khi Hoàn thành:** Toàn bộ chữ bị gạch ngang (`line-through`) và giảm độ mờ (`opacity: 0.52`).
- **Môn Thời Khóa Biểu (`isFromSchedule: true`):**
  - Khóa kéo thả (`draggable={false}`).
  - Khóa ô nhập tên (read-only hoặc chỉ xem).
  - Không thể bị xóa hay di dời sang slot khác.
- **Tự động xóa khi để trống:** Khi xóa sạch tiêu đề và nhấp chuột ra ngoài, task sẽ tự động bị xóa khỏi CSDL để giải phóng dòng.

---

### 2.4. Viền Dạ Quang & Hiệu Ứng Trực Quan (Glow Borders)
1. **Ngày Hôm Nay (Today Column):**
   - Viền dạ quang màu xanh Neon: `box-shadow: 0 0 0 2px #38bdf8, 0 0 15px rgba(56, 189, 248, 0.3)`.
   - Tiêu đề cột gắn badge `(Hôm nay)`.
2. **Ngày Được Chọn (Selected Column / Cell):**
   - Viền dạ quang màu tím Violet: `box-shadow: 0 0 0 2px #c084fc, 0 0 15px rgba(192, 132, 252, 0.3)`.
3. **Thanh Thao Tác Hàng Loạt Nổi (`FloatingBatchActionBar.tsx`):**
   - Khi chọn nhiều dòng (giữ `Ctrl` hoặc `Shift` click): Thanh nổi glassmorphism bật lên ở đáy màn hình.
   - Các nút 1-click: Hoàn thành, Tô màu, Chuyển sang ngày khác, Xóa hàng loạt, Phím `Esc` để hủy chọn.
