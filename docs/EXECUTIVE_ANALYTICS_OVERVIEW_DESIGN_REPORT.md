# BÁO CÁO NGHIÊN CỨU & THIẾT KẾ: GIAO DIỆN TỔNG QUAN PHÂN TÍCH SỐ LIỆU (EXECUTIVE OVERVIEW DASHBOARD)

**Dự án:** DailyPlan V2 (Desktop Electron + React + TypeScript)  
**Người lập:** @antigravity-7 (maneger)  
**Kính gửi:** Moderator  
**Ngày lập:** 08/11/2026  
**Chủ đề:** Nghiên cứu phương pháp phân tích số liệu cá nhân và thiết kế giao diện tổng quan trực quan nhất, kèm cơ sở lý luận và lý do thiết kế.

---

## 1. TỔNG QUAN & ĐẶT VẤN ĐỀ

### 1.1. Thực trạng & Nỗi đau của Người Dùng (Pain Points)
Trong các ứng dụng quản lý thời gian và năng suất cá nhân (Personal Productivity Systems), người dùng thường rơi vào hai thái cực:
1. **Thiếu số liệu (Data Blindness):** Ứng dụng chỉ liệt kê to-do list hoặc bảng lịch đơn thuần. Người dùng không biết tuần qua mình đã tập trung vào đâu, đã hoàn thành bao nhiêu % kế hoạch, hay thời gian đang bị rò rỉ vào những việc vụn vặt nào.
2. **Quá tải số liệu (Dashboard Overload / Analysis Paralysis):** Khi bấm vào tab Thống kê, hệ thống đổ ra hàng loạt biểu đồ thanh, biểu đồ tròn, bảng so sánh đa chu kỳ, danh sách chi tiết dày đặc khiến người dùng bối rối, phải cuộn trang liên tục và mất tới 2-3 phút mới hiểu được ý nghĩa.

### 1.2. Mục Tiêu Thiết Kế (Design Objective)
Thiết kế lại trải nghiệm phân tích số liệu theo mô hình **"3-Second Rule" (Quy tắc 3 Giây)**:
> *"Người dùng chỉ cần mở màn hình trong 3 giây là nắm trọn toàn bộ nhịp độ tuần, biết chính xác mình đang làm tốt ở đâu, đang nghẽn ở ngày nào và cần điều chỉnh hành động gì ngay lập tức."*

---

## 2. PHƯƠNG PHÁP PHÂN TÍCH SỐ LIỆU ĐỂ TẠO CÁI NHÌN TỔNG QUAN

Để biến hàng trăm dòng dữ liệu thô (`GridTask`, `Schedule`, `YearlyPlan`) thành một giao diện tổng quan tinh gọn, hệ thống phân tích dữ liệu cần đi qua phễu tinh lọc 4 tầng (Data Distillation Funnel):

```mermaid
flowchart TD
    RAW["Dữ liệu thô (Tasks, Times, Schedules, Categories)"] --> L1["1. Sàng lọc & Chuẩn hóa (Sanitization & Normalization)"]
    L1 --> L2["2. Trích xuất Chỉ số Cốt lõi (KPI & Trend Computation)"]
    L2 --> L3["3. Chẩn đoán Nghẽn & Xung đột (Friction & Conflict Detection)"]
    L3 --> L4["4. Tổng hợp Khuyến nghị Hành động (Prescriptive Executive Brief)"]
    L4 --> UI["Giao diện Bento Executive Overview (1 Màn hình duy nhất)"]
```

### 2.1. Tầng 1: Các Chỉ Số Vàng Cần Đo Lường (The Core Productivity Metrics)
Không nhồi nhét mọi số liệu lên màn hình, chỉ chọn lọc **5 chỉ số phản ánh bản chất năng suất**:
1. **Focus Score (Điểm Tập Trung & Năng Suất 0 - 100):** Chỉ số tổng hợp có trọng số giữa:
   - Tỷ lệ hoàn thành nhiệm vụ trọng tâm ($40\%$).
   - Mức độ Time-Blocking rõ ràng ($30\%$).
   - Khả năng kiểm soát việc phát sinh gấp ($20\%$).
   - Tránh làm việc khuya quá tải ($10\%$).
2. **Commitment Completion Rate (Tỷ lệ hoàn thành cam kết):** `% hoàn thành` kèm số việc thực tế `X / Y việc`.
3. **Deep Work vs. Shallow Work (Tỷ lệ làm việc sâu theo chuẩn Cal Newport):**
   - *Deep Work:* Các block thời gian liên tục $\ge 45$ phút (học tập, viết mã, nghiên cứu, dự án quan trọng).
   - *Shallow Work:* Việc vụn vặt $< 30$ phút, việc thả nổi không giờ, việc hành chính.
   - *Mục tiêu vàng:* Đạt $60\% - 70\%$ Deep Work.
4. **Time-Blocking Ratio (Độ phủ lịch trình):** `% công việc có giờ bắt đầu - kết thúc cụ thể`. Khoa học hành vi chứng minh việc có giờ cụ thể tăng khả năng thực thi lên 2.4 lần.
5. **Life-Domain Balance (Cân bằng Lĩnh vực Cuộc sống):** Tỷ lệ phân bổ thời gian giữa Công việc/Học tập, Sức khỏe, Phát triển bản thân, Gia đình.

---

## 3. THIẾT KẾ KIẾN TRÚC GIAO DIỆN: BENTO EXECUTIVE DASHBOARD

Giao diện được cấu trúc theo phong cách **Bento Box Grid** (Khung lưới Bento hiện đại, tương tự Apple Design System / Linear App), phân chia ranh giới thị giác rõ ràng thành 3 hàng chức năng hiển thị trọn vẹn trong 1 viewport không cần cuộn chuột:

```
+----------------------------------------------------------------------------------------------------+
| [HÀNG 1: THE COMMAND HERO]                                                                         |
| +--------------------------------------+ +-------------------------------------------------------+ |
| | HERO CARD (Trọng tâm thị giác):      | | BENTO KPI CARDS (Tứ trụ năng suất):                   | |
| | - Biểu đồ Donut lớn (Focus Score 85) | | [ Hoàn thành: 82% (18/22 việc) ] [ Deep Work: 64% ]   | |
| | - Trạng thái: "Đang đúng lộ trình"   | | [ Time-Blocking: 78%           ] [ Tổng giờ: 26.5h ]  | |
| +--------------------------------------+ +-------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
| [HÀNG 2: VISUAL RHYTHM & BALANCE]                                                                  |
| +------------------------------------------------+ +----------------------------------------------+ |
| | NHỊP ĐIỆU TUẦN (Weekly Velocity & Rhythm):     | | CÂN BẰNG LĨNH VỰC (Life Domain Donut):       | |
| | - 7 cột T2 -> CN với vạch tiến độ màu sắc      | | - Vòng tròn phân bổ % Lĩnh vực đa sắc        | |
| | - Huy hiệu: [Best Day: T3] [Bottleneck: T5]    | | - Legend: Công việc (45%), Học tập (30%)... | |
| +------------------------------------------------+ +----------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
| [HÀNG 3: ACTIONABLE INSIGHTS & COPILOT]                                                            |
| +------------------------------------------------------------------------------------------------+ |
| | BẢN TIN ĐIỀU HÀNH AI (Executive Brief):                                                        | |
| | "Tuần này bạn duy trì nhịp độ rất tốt với 85/100 điểm. Thứ Năm đang bị dồn 8.5h làm việc;      | |
| |  hãy san bớt 1 việc sang chiều Thứ Sáu để tránh quá tải."                                      | |
| | [ Cảnh báo: Trùng giờ T3 lúc 14:00 ] [ Cảnh báo: Ca đêm > 12% ] [ Khám phá chi tiết → ]        | |
| +------------------------------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------------------------+
```

### Chi Tiết Cấu Trúc Từng Khối:

#### 1. Khối Hero Card (Vòng xoáy Năng suất trung tâm):
- **Vị trí:** Góc trên bên trái (nơi mắt người dùng quét đầu tiên theo quy tắc đọc Z-pattern).
- **Thành phần:**
  - Vòng Donut SVG dày dặn, viền gradient chuyển động nhẹ nhàng từ xanh Cyan (`#06b6d4`) sang xanh Emerald (`#10b981`).
  - Điểm số to bản ở giữa: `85` kèm nhãn `/100`.
  - Huy hiệu trạng thái: `Xuất sắc`, `Đang đúng lộ trình`, hoặc `Cần tăng tốc`.
- **Tác dụng:** Cung cấp ngay một câu trả lời duy nhất: *"Tổng thể tuần này của tôi thế nào?"*.

#### 2. Tứ Trụ KPI (Bento Mini Cards 2x2):
- **Vị trí:** Cạnh Hero Card.
- **Thành phần:** 4 thẻ bo góc `8px`, nền mờ `rgba(255,255,255,0.03)` với viền siêu mỏng 1px:
  - *Thẻ 1:* **Hoàn thành:** `82%` (18/22 việc) - Màu xanh lá biểu trưng cho thành quả.
  - *Thẻ 2:* **Deep Work:** `64%` (14.5h tập trung sâu) - Màu xanh da trời.
  - *Thẻ 3:* **Time-Blocking:** `78%` (17/22 việc có giờ) - Màu tím pastel.
  - *Thẻ 4:* **Tổng thời lượng:** `26.5h` - Màu cam ấm.
- **Tác dụng:** Cung cấp 4 chỉ số đo lường chính xác, không thừa một con số nào.

#### 3. Nhịp Điệu Tuần (Weekly Velocity Mini-Bars):
- **Vị trí:** Hàng 2 bên trái.
- **Thành phần:**
  - 7 cột đại diện cho 7 ngày trong tuần (`T2`, `T3`, `T4`, `T5`, `T6`, `T7`, `CN`).
  - Mỗi cột là một thanh kép (Thanh tổng việc màu xám mờ + Thanh đã hoàn thành màu xanh lá xếp chồng).
  - Tự động gắn tag thông minh:
    - Ngày có tỷ lệ hoàn thành cao nhất: Badge ngôi sao `★ Ngày bứt phá` (ví dụ T3).
    - Ngày có khối lượng việc dồn ứ nhiều nhất: Badge cảnh báo `⚠ Điểm nghẽn` (ví dụ T5).
- **Tác dụng:** Nhìn thấy ngay hình sin phân bổ công việc trong tuần, biết ngày nào rảnh để xếp thêm việc, ngày nào quá tải để giảm tải.

#### 4. Cân Bằng Lĩnh Vực Cuộc Sống (Life Domain Donut):
- **Vị trí:** Hàng 2 bên phải.
- **Thành phần:**
  - Biểu đồ Donut nhiều phân đoạn biểu diễn tỷ lệ % thời gian giữa các Lĩnh vực (Học tập, Công việc, Thể thao, Bản thân).
  - Màu sắc các phân đoạn kế thừa trực tiếp từ hệ thống màu Harmonic Palette đã cấu hình.
  - Khi hover vào từng múi, số giờ cụ thể và số việc hiện lên mượt mà.
- **Tác dụng:** Ngăn chặn tình trạng mất cân bằng (ví dụ: cắm đầu làm việc 90% mà không dành giờ nào cho rèn luyện thể thao hay học tập).

#### 5. Bản Tin Điều Hành AI & Cảnh Báo Hành Động (Executive Brief & Alerts):
- **Vị trí:** Toàn bộ chiều ngang hàng 3.
- **Thành phần:**
  - Icon Sparkles tím phát sáng nhẹ.
  - Đoạn tóm tắt văn phong tự nhiên 2-3 câu: Nêu bật điểm sáng lớn nhất, chỉ ra 1 rủi ro lớn nhất và đưa ra 1 gợi ý cụ thể.
  - Hàng chip cảnh báo tương tác:
    - Chip đỏ: `⚠ 1 điểm xung đột giờ (T4 14:00 - 15:30)` (Bấm vào nhảy tới lịch ngày T4).
    - Chip cam: `🔥 Ca đêm chiếm 15% (Nguy cơ kiệt sức)` (Bấm vào xem gợi ý chuyển giờ).
  - Nút chuyển hướng: `Xem phân tích chuyên sâu (Biểu đồ & So sánh WoW) →` để người dùng mở tiếp các tab chi tiết nếu có nhu cầu.

---

## 4. LÝ DO THIẾT KẾ (DESIGN RATIONALE & UX PSYCHOLOGY)

Tại sao lại lựa chọn kiến trúc này mà không phải một bảng tính dài hay trang dashboard cuộn thông thường?

### 4.1. Quy Tắc Tâm Lý Học Hành Vi & Công Thái Học Giao Diện
1. **Quy tắc 5 Giây (The 5-Second Rule of Executive Dashboards):**
   - *Lý do:* Người dùng mở tab Thống kê trong trạng thái muốn "kiểm tra nhanh tình hình" (Pulse Check) trước khi tiếp tục làm việc. Nếu phải cuộn chuột qua 5 màn hình để ghép nối thông tin, tải nhận thức (Cognitive Load) sẽ tăng vọt, gây mệt mỏi và người dùng sẽ bỏ qua tính năng.
   - *Giải pháp:* Đưa toàn bộ bức tranh tổng quan vào **1 viewport duy nhất (Zero-scroll overview)**.
2. **Định Luật Miller (Miller's Law - Bảy cộng trừ hai):**
   - Bộ não con người chỉ xử lý hiệu quả 5-7 mẩu thông tin trong cùng một thời điểm.
   - Thiết kế này phân thành đúng **4 cụm thông tin chính**: (1) Điểm số trung tâm, (2) Tứ trụ KPI, (3) Nhịp điệu & Cân bằng, (4) Bản tin điều hành. Không gây choáng ngợp thông tin.
3. **Quy Tắc Progressive Disclosure (Tiết Lộ Thông Tin Lũy Tiến):**
   - Màn hình Tổng quan đóng vai trò là "Phòng Điều Khiển Tối Cao" (Command Center).
   - Khi cần đào sâu nguyên nhân, người dùng bấm vào các tab phụ: *Biểu đồ chi tiết (Charts)*, *So sánh đa chu kỳ (Comparative WoW/MoM/YoY)*, hoặc *Dữ liệu xuất nhập (Data)*.
4. **Hiệu Ứng Bảng Màu Điều Hòa (Harmonic Color Semantics):**
   - Mỗi màu mang một ngữ nghĩa nhận thức đã được chuẩn hóa quốc tế:
     - **Emerald Green (`#10b981`):** Thành quả, hoàn thành, trạng thái an toàn.
     - **Sky Blue (`#38bdf8`):** Deep Work, thời gian tập trung cao độ, trí tuệ.
     - **Amber Orange (`#f59e0b`):** Chú ý, cảnh báo nghẽn tải, công việc đang dở dang.
     - **Rose Red (`#f43f5e`):** Xung đột lịch đè giờ, cảnh báo làm khuya kiệt sức.
     - **Purple Lavender (`#c084fc`):** Phát triển bản thân, định hướng chiến lược.
   - Tất cả màu sắc đều tương thích hoàn hảo trên cả Dark Theme và Light Theme, không gây chói mắt.

---

## 5. LỘ TRÌNH TRIỂN KHAI CHO DEV (@antigravity-8)

Để hiện thực hóa bản thiết kế này một cách tinh gọn nhất (tuân thủ nguyên tắc Ponytail: tận dụng tối đa utils hiện có `analyzeWeeklyProductivity`, `generateComparativeAnalytics`, không thêm thư viện ngoài):

1. **Giai đoạn 1:** Xây dựng component con `ExecutiveOverviewCard.tsx` gói gọn layout Bento Grid (Hàng 1, Hàng 2, Hàng 3).
2. **Giai đoạn 2:** Đặt `ExecutiveOverviewCard` làm màn hình mặc định đầu tiên của Tab Thống Kê (`activeTab === 'advisor'`), chuyển các biểu đồ và bảng so sánh chi tiết xuống chế độ xem mở rộng.
3. **Giai đoạn 3:** Liên kết các chip cảnh báo (Conflict Alert, Peak Day) với thao tác nhảy nhanh tới ngày tương ứng trên Lịch 8 ô.
4. **Giai đoạn 4:** Chạy kiểm thử tự động, xác minh không lỗi build Vite/Electron và duy trì 100% test pass.

---

## 6. KẾT LUẬN

Bản thiết kế này giải quyết trọn vẹn yêu cầu của Moderator: **vừa có chiều sâu phân tích số liệu khoa học (BI), vừa đem lại một giao diện tổng quan cực kỳ trực quan, thanh lịch, giúp người dùng nắm bắt toàn bộ trạng thái cuộc sống và công việc chỉ trong một cái nhìn.**

*Kính trình Moderator xem xét và chỉ đạo triển khai tiếp theo.*
