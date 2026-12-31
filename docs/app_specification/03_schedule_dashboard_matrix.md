# BẢN VẼ GIAO DIỆN: PHÂN HỆ THỜI KHÓA BIỂU (SCHEDULE DASHBOARD)
> **Component nguồn:** [`src/components/schedule/ScheduleDashboardView.tsx`](../../src/components/schedule/ScheduleDashboardView.tsx), [`src/components/schedule/ScheduleMatrixTable.tsx`](../../src/components/schedule/ScheduleMatrixTable.tsx), [`src/components/schedule/SubjectBox.tsx`](../../src/components/schedule/SubjectBox.tsx), [`src/components/schedule/SubjectInlineEditor.tsx`](../../src/components/schedule/SubjectInlineEditor.tsx)
> **CSS Styling:** [`src/styles/schedule.css`](../../src/styles/schedule.css)

---

## 1. SƠ ĐỒ PHÂN BỐ BỐ CỤC KHÔNG GIAN (ASCII WIREFRAME)

```
╔═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╗
║ [File] [Edit] [View] [Format] [Tools] [Help]                                                                (DailyPlan Desktop v2.0 - Local Office Mode)    ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║  [📅 Hôm nay]   < [ Tuần 34 • 17/08 - 23/08/2026 ] >     | [❖ 8-Grid] [📊 Gantt] [📚 Thời Khóa Biểu*] [🎯 Kế hoạch năm] [📈 Bento BI]     | 🎨 🖨️ 📜 ⚙️ 🌙    ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ 📚 BẢNG QUẢN LÝ THỜI KHÓA BIỂU HỌC KỲ                                                                                                                       ║
║ Danh sách TKB: [ Thời Khóa Biểu Học Kỳ 1 (2026-2027) ▾]  [+ Tạo TKB Mới]   [✏️ Sửa Tên]   [🗑️ Xóa]   Trạng thái: [🟢 ĐANG KÍCH HOẠT ĐỒNG BỘ 8 Ô & GANTT]   ║
║ Tuần hiệu lực: [ Tuần 1 đến Tuần 52 ]  |  Tổng số môn học: 4 môn  |  Số tiết/tuần: 14 tiết                                                                  ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ CA / TIẾT    │ THỨ 2            │ THỨ 3            │ THỨ 4            │ THỨ 5            │ THỨ 6            │ THỨ 7            │ CHỦ NHẬT         ║
╠══════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╣
║ 🌅 CA SÁNG   │┌────────────────┐│                  │┌────────────────┐│                  │                  │                  │                  ║
║ (07:00-11:45)││📖 LẬP TRÌNH WEB ││                  ││🔬 THỰC HÀNH DS ││                  │                  │                  │                  ║
║ Tiết 1 - 3   ││   IT3100        ││                  ││   IT2000-Lab   ││                  │                  │                  │                  ║
║ (07:00-09:30)││   Tiết: 1 - 3   ││                  ││   Tiết: 1 - 4  ││                  │                  │                  │                  ║
║              ││   Phòng: B1-302 ││                  ││   Phòng: Lab-02││                  │                  │                  │                  ║
║ Tiết 4 - 6   ││   GV: TS. A     ││                  ││   GV: ThS. B   ││                  │                  │                  │                  ║
║ (09:45-11:45)││   [LÝ THUYẾT]   ││                  ││   [THỰC HÀNH]  ││                  │                  │                  │                  ║
║              │└────────────────┘│                  │└────────────────┘│                  │                  │                  │                  ║
╠══════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╣
║ ☀️ CA CHIỀU  │                  │┌────────────────┐│                  │                  │┌────────────────┐│                  │                  ║
║ (13:00-17:30)│                  ││⚠️ TOÁN RỜI RẠC  ││                  │                  ││🌐 TIẾNG ANH IT ││                  │                  ║
║ Tiết 7 - 9   │                  ││   MATH105      ││                  │                  ││   ENG202       ││                  │                  ║
║ (13:00-15:30)│                  ││   Tiết: 7 - 9  ││                  │                  ││   Tiết: 7 - 9  ││                  │                  ║
║              │                  ││   Phòng: A2-204││                  │                  ││   Zoom Online  ││                  │                  ║
║ Tiết 10 - 12 │                  ││   GV: PGS. C   ││                  │                  ││   GV: Mr. Smith││                  │                  ║
║ (15:45-17:30)│                  ││   [TẠM DỪNG]   ││                  │                  ││   [🔗 VÀO HỌC] ││                  │                  ║
║              │                  │└────────────────┘│                  │                  │└────────────────┘│                  │                  ║
╠══════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╣
║ 🌙 CA TỐI    │                  │                  │                  │                  │                  │                  │                  ║
║ (18:00-21:15)│                  │                  │                  │                  │                  │                  │                  ║
║ Tiết 13 - 16 │                  │                  │                  │                  │                  │                  │                  ║
╚══════════════╧══════════════════╧══════════════════╧══════════════════╧══════════════════╧══════════════════╧══════════════════╧══════════════════╝
```

---

## 2. MODAL THÊM / CHỈNH SỬA CHI TIẾT MÔN HỌC (`SubjectEditModal.tsx`)

```
┌────────────────────────────────────────────────────────────────────────┐
│ ✏️ THÔNG TIN HỌC PHẦN / MÔN HỌC THỜI KHÓA BIỂU                     [X] │
├────────────────────────────────────────────────────────────────────────┤
│ Tên môn học (*):    [ Lập Trình Web & React 19                      ]  │
│ Mã học phần:        [ IT3100              ]  Số tín chỉ: [ 3 tín    ]  │
│ Thứ trong tuần:     [ Thứ Hai           ▾ ]  Ca học:     [ Ca Sáng ▾]  │
│ Tiết học:           [ 1 - 3               ]  Thời gian:  [07:00-09:30]  │
│ Phòng học:          [ B1-302              ]  Giảng viên: [TS. Ng.Văn A]│
├────────────────────────────────────────────────────────────────────────┤
│ PHÂN LOẠI LỚP HỌC (CHỌN MÃ MÀU TRỰC QUAN):                             │
│ (•) ⚪ Lý thuyết     ( ) 🟢 Thực hành     ( ) 🔴 Tạm dừng  ( ) 🔵 Online │
├────────────────────────────────────────────────────────────────────────┤
│ Link phòng học Online (nếu có):                                        │
│ [ https://teams.microsoft.com/l/meetup-join/...                      ] │
│ Ghi chú thêm:                                                          │
│ [ Mang theo laptop cài sẵn Node.js 22 và VS Code                     ] │
├────────────────────────────────────────────────────────────────────────┤
│ [🗑️ Xóa môn này]                                [ Hủy bỏ ] [💾 Lưu lại] │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. CƠ CHẾ ĐỒNG BỘ BẤT BIẾN SANG MA TRẬN 8 Ô & GANTT

1. **Sinh tự động theo tuần hiệu lực:** Khi TKB được kích hoạt (`isActive: true`), hàm `TaskService.syncSchedulesToWeek()` tự động kiểm tra số tuần hiện tại (`weekNumber`). Nếu nằm trong khoảng `startWeek` đến `endWeek`, các môn học sẽ tự động xuất hiện trên Ma Trận 8 Ô và Lịch Gantt.
2. **Cờ bảo vệ `isFromSchedule: true`:**
   - Miễn nhiễm 100% trước thao tác xóa hàng loạt hoặc dọn sạch tuần.
   - Giữ nguyên giờ học, tên môn, phòng học, không bị xáo trộn do thao tác nhầm trên bảng kế hoạch.
   - Thao tác duy nhất được thực hiện trong tuần là tích chọn hoàn thành (đã đi học/đã dự lớp).
3. **Mở lớp học Online 1-Click:** Với các môn có `classType: 'online'`, thẻ môn học và thẻ trên Ma trận xuất hiện nút bấm mở thẳng phòng học trực tuyến qua trình duyệt mặc định.
