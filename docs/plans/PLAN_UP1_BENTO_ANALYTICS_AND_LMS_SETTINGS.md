# KẾ HOẠCH TRIỂN KHAI TOÀN DIỆN UP1: ZERO-SCROLL BENTO ANALYTICS & SETTINGS / LMS DASHBOARD
**Tài liệu tham chiếu:** `docs/specs/moderator/up1.md`
**Dự án:** DailyPlan V2 (Desktop Electron + React 19 + TypeScript + Vite)  
**Tác giả:** `@antigravity-4` (Dev) & `@antigravity-3` (Manager / QA / Ideas)  
**Phê duyệt:** Moderator  
**Phiên bản:** 1.0 (Quy chuẩn Ponytail & Zero-Regression)

---

## I. MỤC TIÊU CỐT LÕI & TRIẾT LÝ THIẾT KẾ (EXECUTIVE SUMMARY)

Bản kế hoạch này chuyển hóa toàn bộ các đặc tả từ `docs/specs/moderator/up1.md` thành lộ trình kỹ thuật chi tiết, thực hiện nâng cấp 2 phân hệ trọng tâm:
1. **Phân hệ 1: Trang Phân Tích Số Liệu Cho Người Không Chuyên (Zero-Scroll Bento Analytics)**:
   - Thay thế các biểu đồ phức tạp gây "ngợp số liệu" bằng bố cục **Bento Box 3 hàng chuẩn Linear / Sunsama**, hiển thị trọn vẹn trong **1 màn hình duy nhất (Zero-Scroll Viewport)**.
   - Áp dụng **"Quy tắc 3 Giây" (3-Second Rule)**: Người dùng phổ thông nhìn vào là hiểu ngay tình trạng sức khỏe năng suất tuần của mình mà không cần đọc bảng biểu.
   - Chuyển dữ liệu khô khan thành **Storytelling & Actionable Insights** với các nút hành động 1-click.

2. **Phân hệ 2: Bảng Cài Đặt & Tùy Biến Giao Diện (Settings & LMS Appearance Dashboard)**:
   - Mô hình **Visual Controls** (chọn bằng mắt, hạn chế nhập chữ/số).
   - Phản hồi trực tiếp mượt mà **60fps Live Preview** qua CSS Variables (`:root`).
   - Gom gọn thành **4 nhóm thẻ trực quan**: Themes & Smart Palette, Geometry & Density, Typography Studio, Data & Native Backup Engine.

3. **Nguyên tắc kỹ thuật bất biến (Ponytail & Quality Invariants)**:
   - Triệt tiêu 100% lỗi **Theme Leak**: Tuyệt đối không hardcode màu tối vào modal/tooltip/option; dùng 100% `var(--...)`.
   - Bảo toàn 100% các **Schedule Immutability Invariants** (môn TKB không bao giờ bị ảnh hưởng).
   - Local Git Only (không `git push`). Nghiệm thu bắt buộc qua `npm test` (100% pass) và `npm run build` (mã thoát 0).

---

## II. CHI TIẾT KIẾN TRÚC & PHÂN PHÁCH KỸ THUẬT (TECHNICAL ARCHITECTURE)

```
========================================================================================
                          ZERO-SCROLL BENTO ANALYTICS (VIEWPORT 100VH)
========================================================================================
+--------------------------------------------------------------------------------------+
| HÀNG 1: COMMAND HERO & 4 KPI CARDS                                                  |
| +-------------------------------------+ +--------------------+ +--------------------+ |
| | HERO CARD (40% width)               | | KPI 1: Cam kết     | | KPI 2: Deep Work   | |
| | - SVG Donut Focus Score (0-100)     | | 82% (18/22 việc)   | | 64% (14.5 giờ)     | |
| | - Badge: Xuất sắc / Đúng lộ trình...| +--------------------+ +--------------------+ |
| | - So sánh: "↑ 8% so với tuần trước" | | KPI 3: Time-Block  | | KPI 4: Quỹ thời gian| |
| |                                     | | 78% (17 việc gắn giờ| | 26.5h (~3.8h/ngày) | |
| +-------------------------------------+ +--------------------+ +--------------------+ |
+--------------------------------------------------------------------------------------+
| HÀNG 2: NHỊP ĐIỆU TUẦN & ĐỘ CÂN BẰNG (50% / 50%)                                     |
| +-------------------------------------+ +------------------------------------------+ |
| | CỘT TRÁI: Weekly Velocity Bars (7D) | | CỘT PHẢI: Life-Domain Donut              | |
| | - 7 cột T2 -> CN (Tổng vs Đã xong)  | | - Bánh xe phân bổ % giữa các Lĩnh vực    | |
| | - Smart Tags: ★ Best Day, ⚠ Overload| | - Nhận xét cân bằng cuộc sống tự động     | |
| +-------------------------------------+ +------------------------------------------+ |
+--------------------------------------------------------------------------------------+
| HÀNG 3: TRỢ LÝ ĐỌC SỐ LIỆU & NÚT HÀNH ĐỘNG 1-CLICK (EXECUTIVE AI BRIEF)               |
| +----------------------------------------------------------------------------------+ |
| | Narrative Box: 2-3 câu ngắn gọn, ấm áp ("Tuần này bạn duy trì nhịp độ rất tốt...") | |
| | 1-Click Action Chips: [ ⚠ Trùng lịch ] [ 📌 Việc chưa gắn giờ ] [ 🔥 Làm đêm 15% ] | |
| +----------------------------------------------------------------------------------+ |
========================================================================================
```

---

## III. KẾ HOẠCH TRIỂN KHAI 4 GIAI ĐOẠN (4-PHASE IMPLEMENTATION PLAN)

### 🟢 GIAI ĐOẠN 1: BENTO ANALYTICS - HÀNG 1 & HÀNG 2 (CORE METRICS & VISUAL RHYTHM)
- **Tập tin mục tiêu:**
  - `src/components/analytics/BentoAnalyticsDashboard.tsx` (Component mới hoặc tái cấu trúc từ `WeeklyAnalyticsModal.tsx`)
  - `src/utils/productivityAdvisor.ts` (Bổ sung tính toán Deep Work ≥ 45p, Time-blocking coverage, velocity comparison)
  - `src/styles/bento-analytics.css` (CSS Bento Box, không cuộn, responsive)
- **Nội dung công việc:**
  1. Xây dựng **Hero Focus Score Card**:
     - SVG Donut 160px với gradient Cyan (`#06b6d4`) sang Emerald (`#10b981`).
     - Badge tự nhiên: `Xuất sắc (85-100)`, `Đang đúng lộ trình (65-84)`, `Cần giảm tải (<65)`.
     - Delta so sánh với tuần liền trước (`↑ Tốt hơn X% so với tuần trước`).
  2. Xây dựng **Lưới 4 KPI Mini Cards**:
     - Thẻ 1: *Cam kết hoàn thành* (`#10b981`).
     - Thẻ 2: *Tập trung sâu Deep Work* (`#38bdf8`) - tính tổng thời lượng các task ≥ 45 phút.
     - Thẻ 3: *Độ phủ lịch trình Time-Blocking* (`#c084fc`) - % task có gắn startTime & endTime.
     - Thẻ 4: *Tổng quỹ thời gian* (`#f59e0b`) - tổng số giờ và trung bình giờ/ngày.
  3. Xây dựng **Nhịp điệu tuần 7 ngày (Weekly Velocity Bars)**:
     - 7 cột đứng T2 -> CN.
     - Auto-tagging thông minh trên đầu cột: `★ Ngày hiệu quả nhất (T3)` và `⚠ Ngày quá tải (T5 - 9.5h)`.
  4. Xây dựng **Bánh xe cân bằng cuộc sống (Life-Domain Donut)**:
     - Donut Chart phân bổ % thời gian theo Lĩnh vực (Harmonic Palette).
     - 1 dòng nhận xét tự động về độ lệch phân bổ năng lượng.

---

### 🟢 GIAI ĐOẠN 2: BENTO ANALYTICS - HÀNG 3 & ACTIONABLE CHIPS (EXECUTIVE AI BRIEF)
- **Tập tin mục tiêu:**
  - `src/components/analytics/BentoAnalyticsDashboard.tsx`
  - `src/utils/productivityAdvisor.ts`
  - `src/App.tsx` (Kết nối navigation handler khi bấm vào chip)
- **Nội dung công việc:**
  1. Xây dựng **Narrative Box**:
     - Nền kính mờ (`backdrop-filter: blur(12px)`), viền `1px solid var(--border-color)`.
     - Icon Sparkles, tự động sinh 2-3 câu phân tích ngôn ngữ tự nhiên xúc tích, ấm áp.
  2. Xây dựng cụm **1-Click Actionable Chips**:
     - `[ ⚠ Trùng lịch Thứ X lúc HH:mm -> Xem ngay ]`: Nhảy trực tiếp đến ngày/ô trùng trên ma trận tuần hoặc Gantt.
     - `[ 📌 Có N việc thả nổi chưa gắn giờ -> Gắn giờ ]`: Lọc hoặc focus vào các task chưa có giờ.
     - `[ 🔥 Làm đêm chiếm X% -> Xem cảnh báo sức khỏe ]`: Mở popup/tooltip tư vấn chronotype & phục hồi năng lượng.
  3. Tinh chỉnh bố cục Zero-Scroll Viewport:
     - Đảm bảo toàn bộ dashboard hiển thị vừa vặn trong chiều cao `100vh` trừ header, không sinh thanh cuộn dọc (Zero-scroll).

---

### 🟢 GIAI ĐOẠN 3: SETTINGS & LMS APPEARANCE DASHBOARD - 4 NHÓM VISUAL CONTROLS
- **Tập tin mục tiêu:**
  - `src/components/excel/AppearanceDrawer.tsx` (hoặc view `SettingsDashboardView.tsx`)
  - `src/utils/themeApplier.ts` & `src/utils/harmonicPalette.ts`
  - `src/hooks/useAppearanceSettings.ts`
  - `src/styles/appearance-drawer.css`
- **Nội dung công việc:**
  1. **Nhóm 1: Bảng Màu & Chủ Đề Thông Minh**:
     - Base Theme Cards: 2 thẻ minh họa `Light Mode` & `Dark Mode` + 6 presets quốc tế (Nordic Snow, Morandi Pastel, Cyberpunk Midnight, Forest Zen, Warm Sepia, Catppuccin).
     - "Chọn 1 Màu - Sinh Cả Bộ" (1-Click Seed Color to Harmonic Palette): Chọn 1 màu chủ đạo hoặc chọn ma trận Office 10x5 -> tự động xoay góc HSL sinh 7 màu hài hòa kèm thanh trượt Ấm áp ⟷ Mát mẻ.
  2. **Nhóm 2: Hình Khối, Mật Độ & Bố Cục**:
     - Preset Bo Góc 1-Click: 5 ô vuông trực quan (0px, 4px, 8px, 12px, 20px).
     - 3-Card Density Selector: Gọn gàng (Compact 24px), Tiêu chuẩn (Normal 28px), Thoáng đãng (Spacious 34px).
     - Clean UI Toggles: Ẩn mũi tên dropdown, tự thu gọn hàng trống, bật/tắt thanh fx (`Ctrl+F1`).
  3. **Nhóm 3: Phông Chữ & Trải Nghiệm Đọc**:
     - Typography Studio: Các thẻ font mẫu tiếng Việt (Be Vietnam Pro, Inter, Lexend, JetBrains Mono) hiển thị câu mẫu trực tiếp + nút nạp font cá nhân (`.ttf`, `.woff2`).
  4. **Nhóm 4: Dữ Liệu, Sao Lưu & Xuất File**:
     - Badge xanh lá: `✓ Đang tự động lưu ngầm 100% vào máy tính`.
     - Cấu hình thư mục sao lưu tự động (Native Electron Dialog `openDirectory`).
     - 3 nút hành động: Xuất Excel (`.xlsx/.csv`), In PDF Vector A4, Sao lưu/Khôi phục JSON.
     - Sticky Footer: Nút `↺ Khôi phục mặc định` và `Hoàn tác (Undo)`.

---

### 🟢 GIAI ĐOẠN 4: TIÊU DIỆT THEO DÕI THEME LEAK & NGHIỆM THU TOÀN DIỆN (QA GATES)
- **Tập tin mục tiêu:**
  - `src/styles/*.css`, `electron/preload.ts`, `electron/main.ts`
  - `src/tests/runAllTests.ts`
- **Nội dung công việc:**
  1. Rà soát quét mã triệt tiêu **Theme Leak**:
     - Thay thế 100% các mã màu hex tối hardcode trong Recharts Tooltip, `<option>`, Popover bằng CSS variables.
  2. Kiểm tra hiệu năng 60fps:
     - Cập nhật trực tiếp trên `:root` qua `CSSStyleDeclaration.setProperty`.
     - Loại bỏ transitions gây giật layout (`width`, `height`), chỉ dùng `transform` và `opacity`.
  3. Mở rộng Automated Test Suite:
     - Bổ sung test cases xác minh: Tính toán Deep Work, Time-blocking coverage, Smart Tags trên Velocity bars, Seed color to harmonic palette, và Density selector.
  4. Nghiệm thu:
     - `npm test` -> 100% pass (≥ 50 tests).
     - `npm run build` -> Kết thúc thành công mã 0.
     - Local Git Commit với format Conventional Commits chuẩn.

---

## IV. MA TRẬN PHÂN CÔNG TRÁCH NHIỆM (RACI MATRIX)

| Hạng mục / Module | `@antigravity-4` (Dev) | `@antigravity-3` (Manager / QA) | Moderator |
|---|---|---|---|
| Thiết kế thuật toán Deep Work, KPI & Smart Tags | **R** (Responsible) | **A** (Accountable) | **C** (Consulted) |
| Xây dựng UI Bento Analytics Zero-Scroll | **R** (Thực thi code) | **A** (Review & Test) | **I** (Informed) |
| Cải tiến Settings 4 nhóm Visual Controls & 60fps | **R** (Thực thi code) | **A** (Review UX/UI) | **I** (Informed) |
| Rà soát Theme Leak & Cross-Platform | **R** (Thực thi code) | **A** (Xác minh QA) | **I** (Informed) |
| Chạy `npm test` & `npm run build` | **R** (Bắt buộc chạy) | **A** (Nghiệm thu) | **I** (Phê duyệt) |
| Git commit Local Only | **R** (Thực hiện commit) | **A** (Kiểm tra git status) | **I** (Báo cáo) |

---

## V. CÂU HỎI THỐNG NHẤT VỚI MODERATOR & MANAGER

1. **Phương thức triển khai Bento Analytics:**
   - **Lựa chọn A (Khuyến nghị):** Giữ nguyên nút chuyển Tab "Thống kê & Phân tích" trên Header, nhưng biến toàn bộ nội dung hiển thị thành **Zero-Scroll Bento Analytics Dashboard** (có thể phóng to toàn màn hình hoặc nhúng inline mượt mà).
   - **Lựa chọn B:** Giữ cả modal phân tích cũ và thêm nút toggle chuyển sang chế độ Bento.
   *(Khuyến nghị: Lựa chọn A vì triệt tiêu hoàn toàn sự cồng kềnh, đúng chuẩn 3-second rule).*

2. **Thứ tự thực hiện:**
   - Triển khai **Phần 1: Zero-Scroll Bento Analytics** trước, nghiệm thu test & build.
   - Sau đó tiếp tục triển khai **Phần 2: Settings & LMS Appearance Dashboard**.
