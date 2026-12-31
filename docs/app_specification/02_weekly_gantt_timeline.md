# BẢN VẼ GIAO DIỆN: LỊCH GANTT 7 NGÀY 24 GIỜ (WEEKLY GANTT TIMELINE)
> **Component nguồn:** [`src/components/gantt/WeeklyGanttTimelineView.tsx`](../../src/components/gantt/WeeklyGanttTimelineView.tsx), [`src/utils/ganttLayout.ts`](../../src/utils/ganttLayout.ts)
> **CSS Styling:** [`src/styles/gantt.css`](../../src/styles/gantt.css)

---

## 1. SƠ ĐỒ PHÂN BỐ BỐ CỤC KHÔNG GIAN (ASCII WIREFRAME)

```
╔═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╗
║ [File] [Edit] [View] [Format] [Tools] [Help]                                                                (DailyPlan Desktop v2.0 - Local Office Mode)    ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║  [📅 Hôm nay]   < [ Tuần 34 • 17/08 - 23/08/2026 ] >     | [❖ 8-Grid] [📊 Gantt 24h*] [📚 TKB] [🎯 Kế hoạch năm] [📈 Bento BI]          | 🎨 🖨️ 📜 ⚙️ 🌙    ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ GIỜ  │ THỨ 2 (17/08)    │ THỨ 3 (18/08)    │ THỨ 4 (19/08)    │ THỨ 5 (20/08)    │ THỨ 6 (21/08)    │ THỨ 7 (22/08)    │ CHỦ NHẬT (23/08) ║
╠══════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╣
║ NONE │ [📋 Đọc sách]    │ [📋 Viết nhật ký]│ (Kéo việc vào)   │ [📋 Mua quà]     │ (Kéo việc vào)   │ [📋 Giặt quần áo]│ [📋 Lên lịch tuần│
║      │ [📋 Check email] │                  │                  │                  │                  │                  │    mới]          │
╠══════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╪══════════════════╣
║06:00 │                  │                  │                  │                  │                  │┌────────────────┐│                  ║
║      │                  │                  │                  │                  │                  ││🏃 Chạy bộ 5km  ││                  ║
║07:00 │┌────────────────┐│                  │┌────────────────┐│                  │                  │└────────────────┘│                  ║
║      ││📚 Lập trình Web││                  ││🔬 Thực hành DS ││                  │                  │                  │                  ║
║08:00 ││   React 19 [TKB]││┌────────────────┐││   Lab-02 [TKB]  ││                  │                  │┌────────────────┐│┌────────────────┐║
║      ││   07:00 - 09:30 │││👥 Họp Sprint   │││   07:00 - 10:30 ││                  │                  ││💻 Code dự án   │││🧹 Dọn dẹp phòng│║
║09:00 ││   (B1-302)      │││   08:00 - 10:00│││   (ThS. B)      ││┌────────────────┐│                  ││   08:30 - 11:00│││   08:30 - 10:00│║
║      │└────────────────┘│└────────────────┘│└────────────────┘││📝 Review PR   ││                  ││   (Feature UP1)││└────────────────┘║
║10:00 │┌────────────────┐│                  │                  ││   09:00 - 11:30││                  ││                ││                  ║
║──────┼│📖 Docs API     │┼──────────────────┼──────────────────┼└────────────────┘┼──────────────────┼└────────────────┘┼──────────────────╢
║10:24 │└────────────────┘│ ─── 🔴 NOW LINE (VẠCH THỜI GIAN THỰC - PHÁT SÁNG THEO PHÚT HIỆN TẠI) ───────────────────────────────────────────── ║
║──────┼──────────────────┼──────────────────┼──────────────────┼──────────────────┼──────────────────┼──────────────────┼──────────────────╢
║11:00 │                  │                  │                  │                  │                  │                  │                  ║
║12:00 │(Nghỉ trưa)       │(Nghỉ trưa)       │(Nghỉ trưa)       │(Nghỉ trưa)       │(Nghỉ trưa)       │(Nghỉ trưa)       │(Nghỉ trưa)       ║
║13:00 │                  │                  │                  │                  │┌────────────────┐│                  │                  ║
║      │                  │┌────────────────┐│                  │                  ││🌐 Anh văn IT   ││                  │                  ║
║14:00 │┌────────────────┐││🏋️ Tập Gym      ││┌────────────────┐│┌────────────────┐││   Zoom Online   ││                  │┌────────────────┐║
║      ││🧪 Viết test 51 │││   13:30 - 15:00│││📚 Đọc sách AI │││🤝 Họp Khách    │││   13:00 - 15:30 ││                  ││☕ Cafe bạn bè   │║
║15:00 ││   cases PASS   ││└────────────────┘││   14:00 - 16:00│││   14:00 - 16:00│││   [TKB Online]  ││                  ││   14:00 - 16:00│║
║      ││   14:00 - 16:00 ││┌────────────────┐│└────────────────┘│└────────────────┘│└────────────────┘│                  │└────────────────┘║
║16:00 │└────────────────┘││🛒 Mua sắm      ││                  │                  │┌────────────────┐│                  │                  ║
║      │                  ││   15:30 - 17:00││                  │                  ││🦀 Tự học Rust  ││                  │                  ║
║17:00 │                  │└────────────────┘│                  │                  ││   16:00 - 17:30││                  │                  ║
║...23h│                  │                  │                  │                  │└────────────────┘│                  │                  ║
╚══════╧══════════════════╧══════════════════╧══════════════════╧══════════════════╧══════════════════╧══════════════════╧══════════════════╝
```

---

## 2. NGUYÊN LÝ HOẠT ĐỘNG & THUẬT TOÁN ĐẶC THÙ

### 2.1. Hàng `NONE` (Khu Việc Chưa Gắn Giờ)
- Nằm ở đỉnh mỗi cột ngày.
- Liệt kê các công việc có trong ngày đó nhưng chưa thiết lập `startTime` và `endTime`.
- **Tương tác kéo thả 1-click:** Người dùng chỉ cần kéo thẻ việc từ hàng `NONE` thả xuống bất kỳ vị trí giờ nào trên lưới, hệ thống sẽ tự động gán `startTime` tại mốc giờ đó (mặc định thời lượng 60 phút).

---

### 2.2. Vị Trí & Kích Thước Hộp Công Việc (Gantt Event Box)
Toạ độ của hộp công việc được tính bằng công thức toán học chính xác:
```typescript
const top = (timeToMinutes(task.startTime) / 60) * hourHeight;
const durationMinutes = timeToMinutes(task.endTime) - timeToMinutes(task.startTime);
const height = Math.max((durationMinutes / 60) * hourHeight, 22); // Tối thiểu 22px
```
- `hourHeight`: Chiều cao của 1 giờ (mặc định 60px).
- Lưới chia nhỏ vạch kẻ nét đứt mỗi **15 phút**.

---

### 2.3. Thuật Toán Phân Cụm Xung Đột (Overlap Clustering Algorithm)
Khi hai hay nhiều công việc bị trùng hoặc lấn khung giờ của nhau (`startA < endB && startB < endA`):
- Hệ thống kích hoạt hàm `layoutEventsForDay()` trong [`src/utils/ganttLayout.ts`](../../src/utils/ganttLayout.ts).
- Các việc giao thoa được nhóm vào cùng một **Cluster**.
- **Chia cột tự động:**
  - Nếu có 2 việc trùng giờ: Mỗi việc chiếm `width: 50%`. Việc 1 nằm ở `left: 0%`, việc 2 nằm ở `left: 50%`.
  - Nếu có 3 việc trùng giờ: Mỗi việc chiếm `width: 33.33%`, phân bổ đều sang 3 làn so le.
- Kết quả: Không bao giờ có hiện tượng hộp việc bị đè lấp mất nội dung.

---

### 2.4. Kéo Thả & Co Giãn Thời Lượng (Drag & Resize)
1. **Kéo Thân Hộp (Move/Drag):**
   - Kéo toàn bộ hộp việc để đổi giờ hoặc chuyển sang ngày khác.
   - Trong lúc kéo, xuất hiện **Hộp nét đứt xem trước (Preview Dashed Box)** màu neon xanh (`2px dashed #38bdf8`) hiển thị thời gian dự kiến thả đến (bước nhảy 15 phút) và tên việc.
2. **Handle Co Giãn Cạnh Dưới (Duration Resize):**
   - Đặt con trỏ chuột vào mép dưới hộp việc (con trỏ đổi thành dạng mũi tên `ns-resize`).
   - Kéo lên hoặc kéo xuống để tăng/giảm thời lượng công việc theo bước nhảy 15 phút.

---

### 2.5. Vạch Thời Gian Thực (Now Line Indicator)
- Một đường kẻ ngang màu đỏ/hồng dạ quang cắt ngang toàn bộ 7 cột đúng tại phút hiện tại của máy tính.
- Bên trái có chấm tròn chỉ báo kèm hiệu ứng phát sáng (pulse animation).
- Tự động cuộn mượt (auto-scroll) đến vạch giờ hiện tại khi người dùng vừa chuyển tab sang Gantt.
