# KẾ HOẠCH TRIỂN KHAI TOÀN DIỆN DAILYPLAN V2 (PHIÊN BẢN V4)
> **Dự án:** DailyPlan V2 - Ứng dụng Desktop Quản lý Kế hoạch & Học tập Cá nhân  
> **Kiến trúc:** Electron + React 18 + TypeScript + Vite  
> **Quy chuẩn bất biến:** 100% Local Git (Tuyệt đối không `git push`), Triết lý Ponytail (Clean minimal diff, YAGNI, Zero AI-slop), Kiểm thử tự động 100% Pass trước mỗi commit.

---

## 1. TỔNG QUAN ĐỊNH HƯỚNG & CÁC TRỤ CỘT CHÍNH

Bản kế hoạch này được thiết lập theo yêu cầu trực tiếp từ **Moderator**, nhằm nâng tầm DailyPlan V2 đạt tiêu chuẩn chuyên nghiệp như các bộ phần mềm Office hàng đầu kết hợp trải nghiệm tối ưu cho người học và chuyên gia:

```mermaid
flowchart TD
    subgraph P1 ["TRỤ CỘT 1: BẢNG MÀU CHUẨN OFFICE (COLOR PALETTE)"]
        A1["Bảng màu Theme Colors 10 cột x 5 sắc độ"]
        A2["10 Màu Chuẩn Standard Colors"]
        A3["Tùy chọn Không màu (No Fill / Default)"]
        A4["Bộ nhập mã màu Hex tùy biến tức thì"]
    end

    subgraph P2 ["TRỤ CỘT 2: XUẤT & LƯU FILE ĐỘC LẬP (NATIVE FILE ENGINE)"]
        B1["Lưu thành tệp Save As (Ctrl + Shift + S)"]
        B2["Hộp thoại File Dialog chuẩn hệ điều hành"]
        B3["Xuất bản sao lưu an toàn định dạng .json"]
        B4["Xuất bảng tính chuẩn định dạng .xlsx / .csv"]
    end

    subgraph P3 ["TRỤ CỘT 3: ĐỒNG BỘ TKB ⟷ KẾ HOẠCH NĂM (YEARLY SYNC)"]
        C1["Tự động liên kết Học kỳ TKB thành Lĩnh vực năm"]
        C2["Môn học TKB thành Phân loại trong Kế hoạch năm"]
        C3["Thống kê tải học tập, số tín chỉ & tiết học"]
    end

    subgraph P4 ["TRỤ CỘT 4: PHÍM TẮT & TRỢ NĂNG HOÀN THIỆN (KEYBOARD & UX)"]
        D1["Hoàn thiện luồng phím Excel Enter/Tab/Arrows"]
        D2["Modal Bảng tra cứu phím tắt nhanh (F1 / ?)"]
        D3["Đồng bộ độ tương phản Theme Sáng/Tối 100%"]
    end

    P1 --> P2
    P2 --> P3
    P3 --> P4
```

---

## 2. CHI TIẾT CÁC HẠNG MỤC TRIỂN KHAI

### TRỤ CỘT 1: HỆ THỐNG BẢNG MÀU CHUẨN OFFICE (OFFICE-GRADE COLOR PALETTE)
*Mục tiêu:* Thay thế hoàn toàn `<input type="color">` native trên thanh công thức `ExcelFormattingStrip.tsx` và modal Lĩnh vực bằng Popover bảng màu chuẩn Microsoft Office.

1. **Cấu trúc Bảng màu Theme Colors (10 Cột x 5 Hàng sắc độ):**
   - 10 cột tone màu: White/Black, Gray, Dark Blue, Blue, Orange, Light Gray/Blue, Gold, Blue Accent, Green, Purple.
   - Mỗi cột gồm 1 màu gốc (Base Color) + 4 sắc độ tăng dần độ sáng (Tint 80%, 60%, 40%) hoặc làm tối (Shade 25%, 50%).
2. **Dải Màu Chuẩn (Standard Colors):**
   - 10 màu cơ bản: Đỏ sẫm (`#c00000`), Đỏ tươi (`#ff0000`), Cam (`#ffc000`), Vàng (`#ffff00`), Xanh lục nhạt (`#92d050`), Xanh lá (`#00b050`), Xanh dương nhạt (`#00b0f0`), Xanh da trời (`#0070c0`), Xanh navy (`#002060`), Tím (`#7030a0`).
3. **Thao tác nhanh:**
   - Nút **"Không màu" (No Fill / Mặc định)**: Xóa `bgColor` hoặc trả `textColor` về mặc định của hệ thống.
   - Nút **"Màu tùy chỉnh (Hex)"**: Cho phép dán hoặc nhập mã hex tùy ý (`#xxxxxx`).
4. **Vị trí tích hợp:**
   - Nút **Màu chữ** (`textColor`) trên thanh Ribbon `ExcelFormattingStrip`.
   - Nút **Màu nền ô** (`bgColor`) trên thanh Ribbon `ExcelFormattingStrip`.
   - Bảng chọn màu Lĩnh vực trong `YearlyPlanView.tsx`.

---

### TRỤ CỘT 2: LƯU & XUẤT TỆP ĐỘC LẬP NGOÀI MÁY TÍNH (NATIVE FILE ENGINE)
*Mục tiêu:* Bên cạnh cơ chế Auto-save ngầm định 100% vào database app (`tasks.json` / `localStorage`), cung cấp cho người dùng quyền lưu tệp ra bất kỳ thư mục nào trên ổ đĩa.

1. **Hộp thoại Lưu Tệp Chuẩn (Native Save Dialog):**
   - Tích hợp IPC Electron `dialog.showSaveDialog` (có fallback tải file `Blob` trên Web/Browser).
   - Tùy chọn định dạng:
     - `DailyPlan Backup (*.json)`
     - `Microsoft Excel Workbook (*.xlsx)` hoặc `Comma Separated Values (*.csv)`
2. **Bộ Chuyển Đổi Dữ Liệu Bảng Tính (Excel / CSV Exporter):**
   - Chuyển đổi toàn bộ công việc tuần hiện tại hoặc tất cả các tuần thành bảng tính phẳng gồm các cột:
     `[Tuần, Ngày, Khung giờ bắt đầu, Khung giờ kết thúc, Tên công việc, Phân loại, Trạng thái, Nguồn (Thủ công / TKB)]`.
   - Chuẩn hóa encoding UTF-8 có BOM (`\uFEFF`) để Microsoft Excel trên Windows mở trực tiếp không bị lỗi font tiếng Việt.
3. **Giao diện & Phím tắt:**
   - Thêm nút **"Lưu thành tệp..." (Save As)** vào `ApplicationMenuBar` và menu logo.
   - Gán phím tắt tiêu chuẩn: `Ctrl + Shift + S`.

---

### TRỤ CỘT 3: ĐỒNG BỘ TKB HỌC KỲ VÀO KẾ HOẠCH NĂM (YEARLY PLAN DEEP-LINK)
*Mục tiêu:* Kết nối liền mạch giữa màn hình Thời khóa biểu (TKB) và Kế hoạch năm (Yearly Plan), biến TKB thành một phần tự nhiên trong bức tranh mục tiêu năm học.

1. **Liên kết Tự động:**
   - Khi người dùng tạo hoặc chọn một Học kỳ trong TKB (VD: *"Học kỳ 1 - 2026-2027"*):
     - Hệ thống tự động tạo (hoặc cập nhật) một Lĩnh vực tương ứng trong `YearlyPlanView` (`Area: Học kỳ 1`).
     - Từng môn học trong TKB tự động trở thành các Danh mục (`Category`) con thuộc Lĩnh vực đó.
2. **Bảng Theo Dõi Tải Học Tập (Semester Workload Metrics):**
   - Hiển thị chỉ số trực quan trong `WorkloadProgressPanel`:
     - Tổng số tiết học/tuần của học kỳ.
     - Số môn học đang diễn ra.
     - Tỉ lệ hoàn thành các buổi học và bài tập liên quan theo tuần.
3. **Bảo toàn dữ liệu (Zero Corruption Guarantee):**
   - Các môn học liên kết giữ nguyên cờ `isFromSchedule: true`, được bảo vệ an toàn, không bị xóa nhầm khi reset kế hoạch tuần.

---

### TRỤ CỘT 4: HOÀN THIỆN PHÍM TẮT & TRỢ NĂNG (KEYBOARD & UX REFINEMENT)
*Mục tiêu:* Đạt tốc độ thao tác tối đa mà không cần chạm vào chuột.

1. **Bảng Tra Cứu Phím Tắt Nhanh (Keyboard Cheat Sheet Modal):**
   - Bấm phím `F1` hoặc `?`: Mở modal hiển thị toàn bộ phím tắt được gom nhóm khoa học:
     - *Thao tác lưới 8 ô*: Mũi tên di chuyển ô/cột, `Space` check hoàn thành, `Enter` commit và nhảy dòng, `Del` xóa nhanh.
     - *Thao tác biểu đồ Gantt*: Mũi tên chọn mốc giờ, `Enter` sửa/tạo việc, `Space` toggle.
     - *Thao tác hệ thống*: `Ctrl + S` lưu, `Ctrl + Shift + S` Save As, `Ctrl + Z` Undo, `Ctrl + Y` Redo, `Ctrl + P` In PDF.
2. **Tinh chỉnh Focus & Active States:**
   - Đường viền focus sắc nét chuẩn phong cách Excel (`2px solid var(--accent-color)`).
   - Tự động scroll mượt mà vào ô đang focus nếu nằm ngoài tầm nhìn màn hình.

---

## 3. LỘ TRÌNH THỰC HIỆN BITE-SIZED (TASK BREAKDOWN)

| Task | Module | Nội dung công việc | File ảnh hưởng | Kiểm thử xác minh |
|---|---|---|---|---|
| **Task 1** | **Office Palette** | Xây dựng component `OfficeColorPaletteDropdown.tsx` với đầy đủ Theme Colors (10x5), Standard Colors, No Fill, Hex Input | `src/components/common/OfficeColorPaletteDropdown.tsx` | Unit test render bảng màu + chọn màu |
| **Task 2** | **Formula Bar Integration** | Thay thế input color trong `ExcelFormattingStrip.tsx` bằng `OfficeColorPaletteDropdown` cho text color và bg color | `src/components/excel/ExcelFormattingStrip.tsx` | Cập nhật màu chữ & màu nền trên lưới 8 ô |
| **Task 3** | **Save As & Export Engine** | Bổ sung hàm xuất CSV/JSON và tích hợp `dialog.showSaveDialog` vào Electron preload/IPC | `src/services/TaskService.ts`, `electron/preload.ts`, `electron/main.ts` | Test xuất dữ liệu mở trên Excel không lỗi font |
| **Task 4** | **Semester Sync** | Kết nối Học kỳ TKB tự động ánh xạ thành Lĩnh vực & Phân loại trong `YearlyPlanView` | `src/services/ScheduleService.ts`, `src/components/yearly/YearlyPlanView.tsx` | Test sync không mất dữ liệu |
| **Task 5** | **Shortcut Modal** | Bổ sung Modal phím tắt `KeyboardShortcutsModal.tsx` mở qua phím `F1` / `?` hoặc nút trên Header | `src/components/common/KeyboardShortcutsModal.tsx`, `src/App.tsx` | Bấm F1 modal hiển thị đầy đủ phím tắt |
| **Task 6** | **Full Verification** | Chạy toàn bộ test suites (42+ tests), kiểm tra build sạch và thực hiện commit local | Toàn bộ repo | `npm test && npm run build` (100% pass) |

---

## 4. TIÊU CHUẨN KIỂM THỬ & CHẤP THUẬN (ACCEPTANCE CRITERIA)

1. **Automated Tests:** Toàn bộ test suites đạt 100% Pass (tối thiểu 42/42 tests hiện có và bổ sung test mới tương ứng).
2. **Build Sạch:** `npm run build` kết thúc với code 0, không có bất kỳ warning hoặc TypeScript error nào.
3. **Hiệu năng & Trải nghiệm:**
   - Không giật lag khi mở popover bảng màu.
   - Thao tác xuất tệp diễn ra tức thì (< 300ms cho tuần 100 tasks).
   - Dữ liệu đồng bộ an toàn, không bao giờ xảy ra mất mát dữ liệu.
4. **Git Discipline:** Commit với message Conventional rõ ràng trên Git Local. Không bao giờ chạy `git push`.
