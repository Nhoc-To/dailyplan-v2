# BẢN VẼ GIAO DIỆN: KẾ HOẠCH NĂM & BẢN ĐỒ NHIỆT 52 TUẦN (YEARLY PLAN & HEATMAP)
> **Component nguồn:** [`src/components/yearly/YearlyPlanView.tsx`](../../src/components/yearly/YearlyPlanView.tsx), [`src/components/yearly/AreaTableCard.tsx`](../../src/components/yearly/AreaTableCard.tsx), [`src/components/yearly/WorkloadProgressPanel.tsx`](../../src/components/yearly/WorkloadProgressPanel.tsx)
> **CSS Styling:** [`src/styles/yearly.css`](../../src/styles/yearly.css)

---

## 1. SƠ ĐỒ PHÂN BỐ BỐ CỤC KHÔNG GIAN (ASCII WIREFRAME)

```
╔═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╗
║ [File] [Edit] [View] [Format] [Tools] [Help]                                                                (DailyPlan Desktop v2.0 - Local Office Mode)    ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║  [📅 Hôm nay]   < [ Tuần 34 • 17/08 - 23/08/2026 ] >     | [❖ 8-Grid] [📊 Gantt] [📚 TKB] [🎯 Kế Hoạch Năm*] [📈 Bento BI]                 | 🎨 🖨️ 📜 ⚙️ 🌙    ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ 🎯 KẾ HOẠCH MỤC TIÊU CHIẾN LƯỢC NĂM 2026                                                                                                                    ║
║ Tiến độ tổng thể năm: [████████████████████████████████░░░░░░░░] 68% Hoàn thành (34/50 Mục tiêu chiến lược)  |  Tổng số lĩnh vực: 7 Lĩnh vực                ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ 🟩 BẢN ĐỒ NHIỆT MẬT ĐỘ HOẠT ĐỘNG 52 TUẦN (WORKLOAD CONTRIBUTION HEATMAP - CLICK Ô ĐỂ NHẢY TUẦN):                                                             ║
║ Tháng: [ T.1 ] [ T.2 ] [ T.3 ] [ T.4 ] [ T.5 ] [ T.6 ] [ T.7 ] [ T.8 ] [ T.9 ] [ T.10 ] [ T.11 ] [ T.12 ]                                                   ║
║ Hàng 1: ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ▣ ■  ■ ■ ■ ■   ■ ■ ■ ■   ■ ■ ■ ■   ■ ■ ■ ■                                       ║
║ Hàng 2: ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■   ■ ■ ■ ■   ■ ■ ■ ■   ■ ■ ■ ■                                       ║
║ Hàng 3: ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■   ■ ■ ■ ■   ■ ■ ■ ■   ■ ■ ■ ■                                       ║
║ Hàng 4: ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■  ■ ■ ■ ■   ■ ■ ■ ■   ■ ■ ■ ■   ■ ■ ■ ■  <-- ▣ Tuần 34 (Đang chọn)           ║
║ Chú thích mật độ: Ít [ ░ ] [ ▒ ] [ ▓ ] [ █ ] Nhiều  |  (Tooltip: Tuần 34: 28 việc • 22 hoàn thành • Tỷ lệ 78.5%)                                            ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ ┌──────────────────────────────────────┐ ┌──────────────────────────────────────┐ ┌──────────────────────────────────────┐                                 ║
║ │ 📘 HỌC TẬP & HỌC KỲ           [85%]  │ │ 💼 CÔNG VIỆC & DỰ ÁN          [70%]  │ │ 🔬 HỌC THUẬT & NCKH           [60%]  │                                 ║
║ ├──────────────────────────────────────┤ ├──────────────────────────────────────┤ ├──────────────────────────────────────┤                                 ║
║ │ [x] GPA Học kỳ 1 >= 3.6  [Xuất sắc]  │ │ [x] Release DailyPlan v2.0   [Tốt]   │ │ [x] Hoàn thành bài báo Q2     [Tốt]  │                                 ║
║ │ [x] Qua môn Tiếng Anh B2 [Đạt chuẩn] │ │ [x] Tối ưu hóa hiệu năng 60fps [Tốt] │ │ [ ] Nộp đề tài NCKH cấp Trường       │                                 ║
║ │ [ ] Ôn thi chứng chỉ AWS [Đang học]  │ │ [ ] Xây dựng Mobile Prototype        │ │ [ ] Viết xong chương 3 luận văn      │                                 ║
║ │ [+ Thêm mục tiêu con]                │ │ [+ Thêm mục tiêu con]                │ │ [+ Thêm mục tiêu con]                │                                 ║
║ └──────────────────────────────────────┘ └──────────────────────────────────────┘ └──────────────────────────────────────┘                                 ║
║ ┌──────────────────────────────────────┐ ┌──────────────────────────────────────┐ ┌──────────────────────────────────────┐ ┌──────────────────────────────┐ ║
║ │ 🎪 SỰ KIỆN & CLB              [50%]  │ │ 💖 GIẢI TRÍ & ĐỜI SỐNG        [75%]  │ │ 🏃 THỂ THAO & SỨC KHỎE        [80%]  │ │ 🏆 BỔ TRỢ & KỸ NĂNG  [65%]   │ ║
║ ├──────────────────────────────────────┤ ├──────────────────────────────────────┤ ├──────────────────────────────────────┤ ├──────────────────────────────┤ ║
║ │ [x] Tổ chức Workshop IT  [Thành công]│ │ [x] Du lịch Đà Lạt mùa hè [Hài lòng] │ │ [x] Chạy bộ 500km tích lũy    [Tốt]  │ │ [x] Tự học Rust cơ bản [Khá] │ ║
║ │ [ ] Tham gia Hackathon Mùa Thu       │ │ [ ] Đọc 12 cuốn sách phát triển      │ │ [x] Khám sức khỏe định kỳ     [Tốt]  │ │ [ ] Kỹ năng đàm phán thương vụ│║
║ │ [+ Thêm mục tiêu con]                │ │ [+ Thêm mục tiêu con]                │ │ [ ] Duy trì ngủ trước 23h30          │ │ [+ Thêm mục tiêu con]        │ ║
║ └──────────────────────────────────────┘ └──────────────────────────────────────┘ └──────────────────────────────────────┘ └──────────────────────────────┘ ║
╚═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╝
```

---

## 2. NGUYÊN LÝ HOẠT ĐỘNG CÁC KHỐI CHỨC NĂNG

### 2.1. Bản Đồ Nhiệt 52 Tuần (Workload Contribution Heatmap)
- **Cấu trúc lưới:** 52 tuần chia theo 12 tháng trong năm. Mỗi tuần là một ô vuông tương tác.
- **Mã màu phản ánh mật độ (Density Shading):**
  - Mức 0 (Trắng/Xám mờ): Không có công việc nào lên lịch.
  - Mức 1 (Xanh nhạt): 1 - 5 công việc.
  - Mức 2 (Xanh trung bình): 6 - 15 công việc.
  - Mức 3 (Xanh đậm): 16 - 25 công việc.
  - Mức 4 (Xanh rực neon): Trên 25 công việc (tuần cao điểm).
- **Tuần đang xem hiện tại:** Được bao quanh bởi viền dạ quang nổi bật (ký hiệu `▣`).
- **Tương tác 1-Click Time Travel:** Click chuột vào bất kỳ ô tuần nào trên Heatmap sẽ ngay lập tức chuyển toàn bộ lịch trình của ứng dụng sang tuần đó.

---

### 2.2. 7 Thẻ Lĩnh Vực Cuộc Sống (Area Table Cards)
Tổ chức cuộc sống cân bằng theo 7 trụ cột:
1. **Học tập & Học kỳ (`#38bdf8` - Xanh dương):** Mục tiêu GPA, môn học chính khóa, chứng chỉ.
2. **Công việc & Dự án (`#c084fc` - Tím):** Dự án công ty, freelance, xây dựng sản phẩm.
3. **Học thuật & NCKH (`#34d399` - Xanh ngọc):** Nghiên cứu khoa học, viết bài báo, luận văn.
4. **Sự kiện & CLB (`#fb923c` - Cam):** Hoạt động ngoại khóa, hội thảo, câu lạc bộ.
5. **Giải trí & Đời sống (`#f472b6` - Hồng):** Du lịch, sở thích, gia đình, đời sống tinh thần.
6. **Thể thao & Sức khỏe (`#4ade80` - Xanh lá):** Chạy bộ, gym, thói quen ngủ nghỉ, ăn uống.
7. **Bổ trợ & Kỹ năng (`#facc15` - Vàng):** Ngoại ngữ, kỹ năng mềm, đọc sách.

Mỗi mục tiêu con gồm:
- **Checkbox:** Đánh dấu hoàn thành mục tiêu chiến lược.
- **Huy hiệu Tự đánh giá (`selfAssessment`):** Đánh giá mức độ hài lòng ("Xuất sắc", "Tốt", "Đạt chuẩn", "Cần cố gắng").
