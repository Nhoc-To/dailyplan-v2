# BẢN VẼ GIAO DIỆN: HỆ THỐNG DRAWER, MENU & MODAL BỔ TRỢ
> **Component nguồn:** [`src/components/layout/ApplicationMenuBar.tsx`](../../src/components/layout/ApplicationMenuBar.tsx), [`src/components/excel/AppearanceDrawer.tsx`](../../src/components/excel/AppearanceDrawer.tsx), [`src/components/common/ActionHistoryDrawer.tsx`](../../src/components/common/ActionHistoryDrawer.tsx), [`src/components/excel/MultiScreenPdfModal.tsx`](../../src/components/excel/MultiScreenPdfModal.tsx)
> **CSS Styling:** [`src/styles/menubar.css`](../../src/styles/menubar.css), [`src/styles/appearance-drawer.css`](../../src/styles/appearance-drawer.css), [`src/styles/print.css`](../../src/styles/print.css)

---

## 1. THANH MENU DESKTOP NATIVE (`ApplicationMenuBar.tsx`)

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [File ▾]   [Edit ▾]   [View ▾]   [Format ▾]   [Tools ▾]   [Help ▾]                              DailyPlan Desktop v2.0 (Local)   │
├──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ │ Sao lưu CSDL (Export JSON)...      Ctrl+S  │                                                                               │
│ │ Nhập dữ liệu (Import JSON)...      Ctrl+O  │                                                                               │
│ │ Xuất tài liệu PDF đa màn hình...   Ctrl+P  │                                                                               │
│ ├────────────────────────────────────────────┤                                                                               │
│ │ Thoát ứng dụng                     Alt+F4  │                                                                               │
└─┴────────────────────────────────────────────┘
```
- **File:** Sao lưu CSDL (JSON), Nhập CSDL, Xuất PDF nhiều màn hình, Thoát.
- **Edit:** Hoàn tác (`Ctrl+Z`), Làm lại (`Ctrl+Y`), Cắt (`Ctrl+X`), Sao chép (`Ctrl+C`), Dán (`Ctrl+V`), Xóa dòng đang chọn.
- **View:** Chuyển nhanh 5 Tab (`Ctrl+1` Ma trận 8 Ô, `Ctrl+2` Gantt, `Ctrl+3` TKB, `Ctrl+4` Kế hoạch năm, `Ctrl+5` Bento BI).
- **Format:** In đậm (`Ctrl+B`), In nghiêng (`Ctrl+I`), Gạch chân (`Ctrl+U`), Bảng màu chữ, Bảng màu nền, Đặt lại định dạng ô.
- **Tools:** Bảng tuỳ biến giao diện sống (LMS Customizer), Cài đặt Widget tranh ảnh Lo-fi, Xóa cache.
- **Help:** Phím tắt sử dụng, Thông tin bản quyền & Kiến trúc ứng dụng.

---

## 2. BẢNG TUỲ BIẾN GIAO DIỆN SỐNG (`AppearanceDrawer.tsx` - LMS CUSTOMIZER)
Trượt ra từ mép phải màn hình khi bấm nút 🎨 trên HeaderBar:

```
┌─────────────────────────────────────────────────────────────┐
│ 🎨 BẢNG TUỲ BIẾN GIAO DIỆN SỐNG (LMS CUSTOMIZER)        [X] │
├─────────────────────────────────────────────────────────────┤
│ 1. CHỦ ĐỀ GIAO DIỆN (THEME PRESETS):                        │
│ [ Pastel ]  [ Dark ]  [ Nordic ]  [ Sepia ]  [ Cyberpunk ]  │
│ [ Forest ]  [ Dracula ]                                     │
├─────────────────────────────────────────────────────────────┤
│ 2. FONT CHỮ VÀ VĂN BẢN:                                     │
│ Font hệ thống: [ Segoe UI                               ▾ ] │
│ Tự nạp font máy: [📂 Chọn file .ttf / .woff2...]            │
│ Cỡ chữ cơ sở:  [-]  13px  [+]                               │
├─────────────────────────────────────────────────────────────┤
│ 3. MẬT ĐỘ HIỂN THỊ (DENSITY MODE):                          │
│ ( ) Gọn gàng (Compact)  (•) Chuẩn (Normal)  ( ) Thoáng đãng │
│ Chiều cao dòng ô: [──────────●─────] 32px                   │
│ Độ bo góc thẻ:    [─────●──────────] 8px                    │
├─────────────────────────────────────────────────────────────┤
│ 4. MÀU SẮC CHỦ ĐẠO & BẢNG MÀU HÀI HÒA:                      │
│ Màu nhấn (Accent): [ #38bdf8 ■ ]  Màu nền: [ #0f172a ■ ]    │
│ [⚡ Tự động tạo bảng màu hài hòa cho 7 Lĩnh Vực (Harmonic)]  │
├─────────────────────────────────────────────────────────────┤
│ 5. WIDGET TRANH ẢNH TRANG TRÍ (LO-FI CANVAS WIDGET):        │
│ [x] Bật widget trang trí                                    │
│ Thư viện có sẵn: [ ☕ Cafe Lo-Fi ] [ 🐱 Mèo Chill ] [ 🌿 Cây ]│
│ Vị trí ghim:     (•) Dưới ô Khẩn Cấp   ( ) Dưới Chủ Nhật    │
│ Độ mờ (Opacity): [────────────●────] 85%                    │
├─────────────────────────────────────────────────────────────┤
│ [🔄 Khôi phục mặc định]                        [💾 Áp dụng] │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. MODAL XUẤT BÁO CÁO IN ẤN & PDF ĐA MÀN HÌNH (`MultiScreenPdfModal.tsx`)

```
┌────────────────────────────────────────────────────────────────────────┐
│ 🖨️ XUẤT BÁO CÁO IN ẤN & TÀI LIỆU PDF ĐA PHÂN HỆ                    [X] │
├────────────────────────────────────────────────────────────────────────┤
│ 1. CHỌN CÁC MÀN HÌNH CẦN GHÉP VÀO TÀI LIỆU PDF:                        │
│   [x] Ma Trận Tuần 8 Ô (Weekly 8-Grid Matrix)                          │
│   [x] Lịch Gantt 24 Giờ (24h Timeline Gantt)                           │
│   [x] Bảng Thời Khóa Biểu Cố Định (Schedule Matrix)                    │
│   [ ] Kế Hoạch Năm & Bản Đồ Nhiệt 52 Tuần (Yearly Plan & Heatmap)      │
├────────────────────────────────────────────────────────────────────────┤
│ 2. BỐ CỤC VÀ KHỔ GIẤY IN:                                              │
│   Khổ giấy:       (•) A4 Khổ Ngang (Landscape)    ( ) A4 Khổ Dọc       │
│   Chế độ ghép:    (•) Mỗi phân hệ 1 trang riêng   ( ) Ghép liên tục    │
├────────────────────────────────────────────────────────────────────────┤
│ 3. TÙY CHỌN TỐI ƯU HÓA:                                                │
│   [x] 🌿 Chế độ tiết kiệm mực in (Ink-Saver Mode: Nền trắng, viền mảnh)│
│   [x] Đính kèm bảng thống kê năng suất tuần                            │
│   [x] Đính kèm dấu thời gian xuất tài liệu (Timestamp & Chữ ký)        │
├────────────────────────────────────────────────────────────────────────┤
│ [👁️ Xem trước trang in]                   [ Hủy bỏ ] [📑 Xuất file PDF] │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 4. DRAWER LỊCH SỬ THAO TÁC & HOÀN TÁC (`ActionHistoryDrawer.tsx`)
Trượt ra từ mép phải khi người dùng bấm nút 📜 trên HeaderBar:

```
┌─────────────────────────────────────────────────────────────┐
│ 📜 NHẬT KÝ THAO TÁC & HOÀN TÁC (UNDO / REDO AUDIT)      [X] │
├─────────────────────────────────────────────────────────────┤
│ [ ↩ Hoàn tác bước trước (Ctrl+Z) ]   [ ↪ Làm lại (Ctrl+Y) ] │
├─────────────────────────────────────────────────────────────┤
│ 10:22:15 • Hoàn thành công việc                             │
│   ✓ Đã tích hoàn thành: "Lập trình Web & React 19"          │
│   [Hoàn tác bước này]                                       │
│ ─────────────────────────────────────────────────────────── │
│ 10:15:30 • Chỉnh sửa tên công việc                          │
│   Đổi: "Code API" ➔ "Hoàn thiện API xác thực người dùng"     │
│   [Hoàn tác bước này]                                       │
│ ─────────────────────────────────────────────────────────── │
│ 09:40:12 • Kéo thả đổi ngày                                 │
│   Đã chuyển: "Họp Khách hàng" từ Thứ 4 sang Thứ 5           │
│   [Hoàn tác bước này]                                       │
│ ─────────────────────────────────────────────────────────── │
│ 09:05:00 • Xóa hàng loạt                                    │
│   Đã xóa 3 công việc ở Thứ 7                                │
│   [Khôi phục lại cả 3 việc]                                 │
├─────────────────────────────────────────────────────────────┤
│ [ 🗑️ Dọn sạch nhật ký ]                                     │
└─────────────────────────────────────────────────────────────┘
```
