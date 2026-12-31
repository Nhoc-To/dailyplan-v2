# BẢN VẼ GIAO DIỆN: BENTO ANALYTICS BI DASHBOARD
> **Component nguồn:** [`src/components/analytics/BentoAnalyticsDashboard.tsx`](../../src/components/analytics/BentoAnalyticsDashboard.tsx), [`src/utils/productivityAdvisor.ts`](../../src/utils/productivityAdvisor.ts)
> **CSS Styling:** [`src/styles/bento-analytics.css`](../../src/styles/bento-analytics.css)

---

## 1. SƠ ĐỒ PHÂN BỐ BỐ CỤC KHÔNG GIAN (ASCII WIREFRAME)

```
╔═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╗
║ [File] [Edit] [View] [Format] [Tools] [Help]                                                                (DailyPlan Desktop v2.0 - Local Office Mode)    ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║  [📅 Hôm nay]   < [ Tuần 34 • 17/08 - 23/08/2026 ] >     | [❖ 8-Grid] [📊 Gantt] [📚 TKB] [🎯 Kế hoạch năm] [📈 Bento BI*]                 | 🎨 🖨️ 📜 ⚙️ 🌙    ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ 📈 TRUNG TÂM ĐIỀU HÀNH NĂNG SUẤT BENTO BI (EXECUTIVE DECISION INTELLIGENCE)                                                                                 ║
║ Bộ lọc: [ Tuần Này (Tuần 34) ▾]  |  Khoảng thời gian: 17/08/2026 - 23/08/2026  |  Chế độ: BI Executive View                                                ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ ═══ TẦNG 1: CHỈ SỐ VẬN TỐC HIỆU SUẤT (KPI VELOCITY LAYER) ══════════════════════════════════════════════════════════════════════════════════════════════════ ║
║ ┌──────────────────────────────────────┐ ┌──────────────────────────────────────┐ ┌──────────────────────────────────────┐                                 ║
║ │ 🎯 TỶ LỆ HOÀN THÀNH TUẦN             │ │ ⏱️ TỔNG THỜI LƯỢNG LÊN LỊCH          │ │ 🚀 TĂNG TRƯỞNG SO TUẦN TRƯỚC (WoW)   │                                 ║
║ │                                      │ │                                      │ │                                      │                                 ║
║ │          78.5%                       │ │          38.5 Giờ                    │ │          +14.2%  ▲                   │                                 ║
║ │   22/28 Công việc đã hoàn tất        │ │   82% Việc đã gán giờ cố định        │ │   Tăng 4.5h Deep Work so với Tuần 33│                                 ║
║ │   [████████████████████░░░░░]        │ │   [████████████████████████░]        │ │   [ Tốc độ đạt mức: Xuất sắc ]     │                                 ║
║ └──────────────────────────────────────┘ └──────────────────────────────────────┘ └──────────────────────────────────────┘                                 ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ ═══ TẦNG 2: ĐỘ SÂU CÔNG VIỆC & BÁNH XE CÂN BẰNG (FOCUS & BALANCE LAYER) ═══════════════════════════════════════════════════════════════════════════════════ ║
║ ┌─────────────────────────────────────────────────────┐ ┌─────────────────────────────────────────────────────────────────┐                                 ║
║ │ 🧠 TỶ LỆ TẬP TRUNG SÂU (DEEP WORK RATIO - CAL NEWPORT)│ │ 🎡 BÁNH XE CÂN BẰNG CUỘC SỐNG (7 LĨNH VỰC)                     │                                 ║
║ │                                                     │ │                                                                 │                                 ║
║ │ Deep Work (>= 45m liên tục):  24.5 Giờ (63.6%)      │ │                ╭─────────╮                                      │                                 ║
║ │ Shallow Work (< 45m / Vụn vặt):14.0 Giờ (36.4%)     │ │             ╭──╯  HỌC TẬP ╰──╮       • Học tập:      35%        │                                 ║
║ │                                                     │ │            │   (35%)   C.VIỆC │      • Công việc:    28%        │                                 ║
║ │ [███████████████████████░░░░░░░░░░░░]               │ │            │  NCKH     (28%)  │      • NCKH:         12%        │                                 ║
║ │ Chuẩn khuyến nghị: 60% - 70% Deep Work -> [ĐẠT YÊU CẦU]│ │             ╰──╮  SỨC KHỎE ╭──╯       • Sức khỏe:     15%        │                                 ║
║ │ Điểm cộng: Không có phiên làm việc quá 3h liên tục  │ │                ╰─────────╯       • Khác:         10%        │                                 ║
║ └─────────────────────────────────────────────────────┘ └─────────────────────────────────────────────────────────────────┘                                 ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ ═══ TẦNG 3: NHỊP SINH HỌC & CẢNH BÁO QUÁ TẢI (CHRONOTYPE & WORKLOAD HOTSPOTS) ══════════════════════════════════════════════════════════════════════════════ ║
║ ┌─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐                                 ║
║ │ 🌅 PHÂN BỔ NĂNG SUẤT THEO 4 BUỔI TRONG NGÀY (CHRONOTYPE HEATMAP):                                                       │                                 ║
║ │   Ca Sáng (06:00 - 12:00):  [████████████████████████████████████] 16.5 Giờ (42.8%)  <-- Khung giờ năng suất vàng      │                                 ║
║ │   Ca Chiều (12:00 - 18:00): [████████████████████████] 12.0 Giờ (31.2%)                                                │                                 ║
║ │   Ca Tối (18:00 - 22:00):   [██████████████] 7.0 Giờ (18.2%)                                                            │                                 ║
║ │   Đêm muộn (22:00 - 06:00): [████] 3.0 Giờ (7.8%)                                                                      │                                 ║
║ │                                                                                                                         │                                 ║
║ │ ⚠️ CHẨN ĐOÁN & CẢNH BÁO:                                                                                                 │                                 ║
║ │ • [✓ AN TOÀN] Không có xung đột giờ (0 Time Conflicts).                                                                 │                                 ║
║ │ • [💡 LƯU Ý] Có 2 công việc làm việc sau 22h vào tối Thứ 5. Khuyến nghị dời sang sáng Thứ 6 để tránh kiệt sức.          │                                 ║
║ └─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘                                 ║
╠═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╣
║ ═══ TẦNG 4: BÁO CÁO ĐIỀU HÀNH AI & ĐỀ XUẤT HÀNH ĐỘNG 1-CLICK (AI STANDUP & ACTION CARDS) ══════════════════════════════════════════════════════════════════ ║
║ ┌──────────────────────────────────────────────────────────────────────────────────┐ ┌────────────────────────────────────┐                                 ║
║ │ 🤖 BẢN TIN ĐIỀU HÀNH AI (EXECUTIVE BRIEF FOR STANDUP / JOURNAL):                 │ │ ⚡ GỢI Ý HÀNH ĐỘNG 1-CLICK:        │                                 ║
║ │                                                                                  │ │                                    │                                 ║
║ │ ĐIỂM TẬP TRUNG TUẦN: [ 88/100 • XUẤT SẮC ]                                       │ │ 1. [📅 Tối ưu Thứ Năm]             │                                 ║
║ │ "Tuần 34 của bạn có hiệu suất rất ấn tượng. Bạn đã duy trì được 24.5 giờ Deep   │ │    Chuyển 2 task đêm sang ca sáng  │                                 ║
║ │ Work, tập trung cao điểm vào các buổi sáng Thứ Hai và Thứ Tư với 2 môn Thời khóa │ │ 2. [🧘 Cân bằng Cuộc sống]         │                                 ║
║ │ biểu học kỳ. Lĩnh vực Học tập và Công việc chiếm 63% thời lượng, đảm bảo đúng tiến│ │    Dành thêm 1.5h cho Giải trí    │                                 ║
║ │ độ Kế hoạch năm. Điểm cần tối ưu duy nhất là giải phóng 6 công việc chưa gắn giờ │ │ 3. [🎯 Khóa mục tiêu Tuần 35]      │                                 ║
║ │ ở hàng NONE."                                                                    │ │    Sao chép mẫu TKB sang tuần sau  │                                 ║
║ └──────────────────────────────────────────────────────────────────────────────────┘ └────────────────────────────────────┘                                 ║
╚═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════╝
```

---

## 2. NGUYÊN LÝ TÍNH TOÁN CÁC CHỈ SỐ BI TRONG `productivityAdvisor.ts`

### 2.1. Điểm Tập Trung (Focus Score: 0..100)
Hàm `analyzeWeeklyProductivity()` tính toán điểm số tổng hợp dựa trên 4 trọng số:
1. **Tỷ lệ hoàn thành nhiệm vụ (Completion Rate):** Chiếm trọng số 40%.
2. **Tỷ lệ có gắn giờ cụ thể (Time-blocking Ratio):** Chiếm trọng số 25% (lên lịch chi tiết giúp giảm trì hoãn).
3. **Tỷ lệ Deep Work (phiên làm việc $\ge 45$ phút):** Chiếm trọng số 25%.
4. **Điểm trừ phạt (Penalties):** Trừ điểm khi có xung đột thời gian (`timeConflicts`) hoặc làm việc quá khuya sau 22h (`lateNightTasksCount`).

---

### 2.2. Chuẩn Deep Work của Cal Newport
- Mọi công việc có `startTime` và `endTime` với độ dài $\ge 45$ phút được tự động cộng dồn vào `deepWorkHours`.
- Các việc không có giờ hoặc độ dài $< 45$ phút được tính vào `shallowWorkHours`.
- Mục tiêu chuẩn công nghiệp: Duy trì tỷ lệ Deep Work trong khoảng **60% - 70%** để đạt năng suất tối đa mà không gây quá tải não bộ.

---

### 2.3. Bản Tin Điều Hành AI Tự Nhiên (Executive Narrative Brief)
Hệ thống sử dụng bộ mẫu phân tích quy nạp (Inductive Narrative Synthesizer) để tạo ra đoạn văn báo cáo điều hành tự nhiên hoàn chỉnh, phân tích:
- Ngày năng suất nhất trong tuần (`busiestDayName`).
- Ngày nhẹ nhàng nhất (`lightestDayName`).
- Mức độ bám sát Thời khóa biểu và 7 mục tiêu năm.
- Cung cấp sẵn bản tóm tắt để người dùng copy vào sổ tay cá nhân hoặc báo cáo daily standup.
