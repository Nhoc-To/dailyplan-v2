# KẾ HOẠCH TRIỂN KHAI: BENTO ANALYTICS & VISUAL SETTINGS DASHBOARD (UP1)

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Triển khai nâng cấp toàn diện 2 phân hệ UI/UX trọng tâm theo bản đặc tả `docs/specs/moderator/up1.md`: (1) Zero-Scroll Bento Analytics Dashboard chuẩn "Quy tắc 3 Giây" (Human-Centric & Actionable Insights) và (2) Visual Settings & Appearance Dashboard (chọn bằng mắt, Live Preview 60fps qua CSS Variables).

**Architecture:** 
- Phân hệ Analytics chuyển đổi từ mô hình hiển thị biểu đồ truyền thống sang kiến trúc **Bento Box Grid 3 Hàng gói gọn trong 1 viewport (Zero-Scroll)**, với Hero Donut Focus Score SVG, 4 Bento Mini KPIs, Weekly Velocity Bars tự gắn nhãn thông minh, Life-Domain Balance Donut, và Executive AI Brief kèm Actionable Chips 1-Click.
- Phân hệ Settings chuyển đổi sang **Visual Controls (trực quan hóa bằng thẻ mẫu thay vì thanh trượt số mù mờ)**, điều khiển 100% qua CSS Custom Properties trên `:root` đạt 60fps, loại bỏ hoàn toàn hiện tượng Theme Leak trên Light/Dark Mode.

**Tech Stack:** React 19, TypeScript, Recharts, Lucide React, CSS Variables, Electron IPC Native APIs.

## Global Constraints
- Triết lý Ponytail: Tối giản code, YAGNI, ngắn gọn, tái sử dụng tối đa logic hiện có, không đẻ AI-slop.
- 100% Local Git (nhánh `feature/system-roadmap-and-bi-analytics`), tuyệt đối không push remote.
- Triệt tiêu Theme Leak: 100% sử dụng biến CSS (`var(--bg-card)`, `var(--text-main)`, `var(--border-color)`), không hardcode màu nền tối vào Tooltip/Option/Modal.
- Nghiệm thu kỹ thuật bắt buộc: `npm test` và `npm run build` phải đạt 100% pass, 0 lỗi TypeScript, exit code 0 trước khi commit.

---

## BẢN ĐỒ CÁC FILE THỰC THI (FILE STRUCTURE)

### Files sửa đổi & nâng cấp:
1. `src/types/domain.ts`: Bổ sung kiểu dữ liệu cho Bento Analytics KPIs, Weekly Velocity auto-tags, và Actionable Chips.
2. `src/utils/productivityAdvisor.ts`: Nâng cấp engine phân tích, tính toán Focus Score SVG gradient, độ phủ Time-blocking, Deep Work ≥ 45 phút, nhận xét cân bằng cuộc sống và sinh chip hành động 1-click.
3. `src/components/WeeklyAnalyticsModal.tsx`: Tái cấu trúc thành Zero-Scroll Bento Grid 3 Hàng (hoặc module Bento Analytics trực tiếp).
4. `src/styles/analytics.css`: Cập nhật CSS Bento Grid, viền mảnh `1px solid var(--border-color)`, subtle background tints, loại bỏ viền thô `border-left: 4px solid`.
5. `src/components/excel/AppearanceDrawer.tsx`: Nâng cấp 4 nhóm thẻ Visual Controls (Smart Palette 1-click, Visual Border Radius 5 ô, 3-Card Density Selector, Clean UI toggles, Typography Studio mẫu tiếng Việt, Native Backup Engine).
6. `src/styles/appearance-drawer.css`: Thêm kiểu dáng visual cards, sticky footer, và visual pickers 60fps.
7. `src/App.tsx`: Kết nối sự kiện nhảy tab/ngày từ Actionable Chips trong Analytics.
8. `src/tests/runAllTests.ts`: Bổ sung automated test suite cho Bento KPIs, auto-tagging, và visual theme helpers.

---

## CHI TIẾT CÁC TÁC VỤ (TASKS)

### Task 1: Bổ Sung Type Definitions & Engine Tính Số Liệu Bento Analytics

**Files:**
- Modify: `src/types/domain.ts`
- Modify: `src/utils/productivityAdvisor.ts`
- Test: `src/tests/runAllTests.ts`

**Interfaces:**
- Consumes: `GridTask`, `Category`, `Area`, `WeekInfo`
- Produces: `BentoAnalyticsData`, `WeeklyVelocityDay`, `ActionableChip`, `LifeDomainShare`

- [ ] **Step 1: Định nghĩa Types trong `src/types/domain.ts`**
  Thêm interface `BentoKPIs`:
  - `focusScore`: number (0-100)
  - `focusBadge`: { label: string; tone: 'emerald' | 'amber' | 'rose'; comparisonText: string }
  - `completionRate`: { percent: number; completedCount: number; totalCount: number }
  - `deepWorkRate`: { percent: number; hours: number }
  - `timeBlockingCoverage`: { percent: number; scheduledCount: number }
  - `totalWorkload`: { hours: number; avgHoursPerDay: number }
  - `weeklyVelocity`: Array<{ dayType: DayType; name: string; total: number; completed: number; hours: number; autoTag?: string; tagType?: 'star' | 'warning' }>
  - `lifeDomainBalance`: Array<{ areaId: string; name: string; color: string; percent: number; hours: number }>
  - `balanceNarrative`: string
  - `narrativeText`: string
  - `actionableChips`: Array<{ id: string; label: string; iconType: 'warning' | 'pin' | 'flame'; actionType: 'navigate_day' | 'filter_unscheduled' | 'open_burnout'; dayType?: DayType }>

- [ ] **Step 2: Nâng cấp hàm tính toán trong `src/utils/productivityAdvisor.ts`**
  - Viết hàm `calculateBentoAnalytics(weekTasks: GridTask[], prevWeekTasks: GridTask[], areas: Area[], categories: Category[]): BentoAnalyticsData`.
  - Tính Deep Work: tổng thời lượng các task có thời lượng liên tục ≥ 45 phút.
  - Auto-tagging: tìm ngày có số giờ cao nhất (> 8h -> `⚠ Ngày quá tải (Xh)`), ngày có tỷ lệ hoàn thành cao nhất với ≥ 2 việc -> `★ Ngày hiệu quả nhất`.
  - Actionable Chips: phát hiện trùng lịch, task thả nổi chưa gán giờ, và làm đêm > 22h.

- [ ] **Step 3: Viết Unit Test trong `src/tests/runAllTests.ts`**
  - Test `calculateBentoAnalytics` sinh đúng 4 mini KPIs, Focus Score, auto-tags, và actionable chips.

- [ ] **Step 4: Chạy test & xác minh**
  - Lệnh: `npm test`
  - Kỳ vọng: 100% tests pass.

- [ ] **Step 5: Commit Git Local**
  - `git commit -m "feat(analytics): implement Bento analytics calculation engine and type definitions"`

---

### Task 2: Xây Dựng Giao Diện Bento Grid 3 Hàng (Zero-Scroll Viewport)

**Files:**
- Modify: `src/components/WeeklyAnalyticsModal.tsx`
- Modify: `src/styles/analytics.css`

**Interfaces:**
- Consumes: `calculateBentoAnalytics`, `BentoAnalyticsData`
- Produces: Giao diện Bento Analytics 3 hàng hiển thị toàn diện không cần cuộn.

- [ ] **Step 1: Dựng Hàng 1 (The Command Hero & 4 KPI Cards)**
  - Khối Trái (40% width): Hero Card với SVG Circular Progress Ring (Donut lớn), dải màu gradient `#06b6d4` sang `#10b981`, điểm số trung tâm cỡ chữ 44px, badge ngôn ngữ tự nhiên (`Xuất sắc`, `Đang đúng lộ trình`, `Cần giảm tải`) kèm dòng so sánh `↑ Tốt hơn 8% so với tuần trước`.
  - Khối Phải (60% width): Lưới 2x2 Bento Mini Cards:
    1. Cam kết hoàn thành (Emerald `#10b981`)
    2. Tập trung sâu (Sky Blue `#38bdf8`)
    3. Độ phủ lịch trình (Pastel Purple `#c084fc`)
    4. Tổng quỹ thời gian (Warm Amber `#f59e0b`)

- [ ] **Step 2: Dựng Hàng 2 (Nhịp Điệu Tuần & Độ Cân Bằng Cuộc Sống - 50/50)**
  - Cột Trái: Biểu đồ 7 cột đứng (Weekly Velocity Bars) thể hiện số lượng/giờ việc 7 ngày (T2 - CN), hiển thị thanh nền xám mờ + cột màu xanh hoàn thành. Phía trên đầu cột tự động hiển thị pill huy hiệu `★ Ngày hiệu quả nhất` hoặc `⚠ Ngày quá tải`.
  - Cột Phải: Bánh Xe Cân Bằng Cuộc Sống (Life-Domain Donut) phân bổ % thời gian giữa các Lĩnh vực (kế thừa màu Harmonic Palette) + 1 dòng nhận xét tự động ấm áp bên dưới.

- [ ] **Step 3: Dựng Hàng 3 (Executive AI Brief & Actionable Chips)**
  - Khung tóm tắt ngôn ngữ tự nhiên (Narrative Box) nền kính mờ `backdrop-filter: blur(12px)`, viền mảnh `1px solid var(--border-color)`, icon Sparkles lấp lánh, văn phong đồng cảm 2-3 câu.
  - Hàng Actionable Chips 1-Click: các nút dạng viên thuốc bấm được ngay (`[ ⚠ Trùng lịch Thứ 4 lúc 14:00 -> Xem ngay ]`, `[ 📌 Có 3 việc thả nổi chưa gắn giờ -> Gắn giờ ]`, `[ 🔥 Làm đêm chiếm 15% -> Xem cảnh báo ]`).

- [ ] **Step 4: Chạy kiểm thử & build**
  - Lệnh: `npm test; npm run build`
  - Kỳ vọng: 0 lỗi compile.

- [ ] **Step 5: Commit Git Local**
  - `git commit -m "feat(analytics): create zero-scroll bento grid analytics view"`

---

### Task 3: Triệt Tiêu Theme Leak & Tinh Chỉnh CSS Bento Grid

**Files:**
- Modify: `src/styles/analytics.css`

- [ ] **Step 1: Chuẩn hóa Semantic Color Tokens & CSS Variables**
  - Thay thế toàn bộ mã màu hardcode tối (`#1e293b`, `#0f172a`, `#111a2e`) bằng `var(--bg-card)`, `var(--bg-card-subtle)`, `var(--border-color)`, `var(--text-main)`, `var(--text-muted)`.
  - Thêm CSS classes cho Bento Grid: `.bento-analytics-container`, `.bento-row-hero`, `.bento-hero-card`, `.bento-kpi-grid`, `.bento-mini-card`, `.bento-row-middle`, `.bento-velocity-card`, `.bento-domain-card`, `.bento-row-bottom`, `.bento-narrative-card`, `.bento-action-chip`.

- [ ] **Step 2: Loại bỏ viền thô & áp dụng Visual Hierarchy Linear/Apple**
  - Loại bỏ hoàn toàn `border-left: 4px solid`.
  - Áp dụng viền mảnh `1px solid var(--border-color)`, bán kính góc bo mềm mại `var(--card-radius, 12px)`, hiệu ứng hover nâng nhẹ `transform: translateY(-1px)`.

- [ ] **Step 3: Đảm bảo Zero-Scroll trên màn hình tiêu chuẩn**
  - Cấu trúc layout với `height: 100%`, flexbox/grid co giãn vừa vặn chiều cao viewport.

- [ ] **Step 4: Commit Git Local**
  - `git commit -m "style(analytics): enforce theme tokens and zero-scroll bento styling"`

---

### Task 4: Nâng Cấp Settings - Nhóm "Bảng Màu & Chủ Đề Thông Minh"

**Files:**
- Modify: `src/components/excel/AppearanceDrawer.tsx`
- Modify: `src/styles/appearance-drawer.css`

- [ ] **Step 1: Thẻ Nền Tảng Trực Quan (Base Theme Cards)**
  - 2 thẻ visual lớn cho `Light Mode` và `Dark Mode` với thumbnail preview giao diện thực tế.
  - Hàng 6 thẻ Theme Preset quốc tế (*Nordic Snow, Morandi Pastel, Cyberpunk Midnight, Forest Zen, Warm Sepia, Catppuccin*) có chấm tròn màu đặc trưng.

- [ ] **Step 2: Công Cụ "Chọn 1 Màu - Sinh Cả Bộ" (1-Click Harmonic Palette)**
  - Ma trận màu Office 10x5 trực quan và ô chọn màu Custom.
  - Khi chọn 1 màu chủ đạo (Seed Color), tự động sinh ngay 7 màu hài hòa cho 7 Lĩnh vực/Danh mục kèm thanh trượt Warm/Cool.
  - Áp dụng ngay lập tức vào CSS Variables trên `:root`.

- [ ] **Step 3: Commit Git Local**
  - `git commit -m "feat(settings): add visual base theme cards and 1-click harmonic palette"`

---

### Task 5: Nâng Cấp Settings - Nhóm "Hình Khối, Mật Độ & Clean UI"

**Files:**
- Modify: `src/components/excel/AppearanceDrawer.tsx`
- Modify: `src/styles/appearance-drawer.css`

- [ ] **Step 1: Visual Border Radius Picker (5 Ô Vuông Mẫu)**
  - Hiển thị 5 ô vuông minh họa trực tiếp độ cong góc:
    1. `0px` (Vuông vức Excel)
    2. `4px` (Linear Pro)
    3. `8px` (Tiêu chuẩn hiện đại)
    4. `12px` (Bo mềm macOS)
    5. `20px` (Viên thuốc Pill)
  - Click chọn ô nào thì cập nhật trực tiếp biến CSS `--card-radius` và `--pill-radius`.

- [ ] **Step 2: 3-Card Display Density Selector**
  - 3 thẻ chọn mật độ hiển thị với hình minh họa chiều cao hàng:
    1. `Gọn gàng (Compact - 24px)`
    2. `Tiêu chuẩn (Normal - 28px)`
    3. `Thoáng đãng (Spacious - 34px)`

- [ ] **Step 3: Clean UI Toggles**
  - Công tắc chuyển đổi:
    - Ẩn mũi tên dropdown trong bảng 8 ô (phẳng đẹp như sổ tay).
    - Tự động thu gọn các hàng trống.
    - Bật/tắt thanh công thức Excel (`Ctrl + F1`).

- [ ] **Step 4: Commit Git Local**
  - `git commit -m "feat(settings): add visual border radius, density selector, and clean UI toggles"`

---

### Task 6: Nâng Cấp Settings - Nhóm "Typography Studio & Native Backup Engine"

**Files:**
- Modify: `src/components/excel/AppearanceDrawer.tsx`
- Modify: `src/styles/appearance-drawer.css`

- [ ] **Step 1: Typography Studio với Câu Mẫu Tiếng Việt**
  - Các thẻ chọn font chữ hiển thị trực tiếp câu mẫu tiếng Việt (vd: *"Kế hoạch hôm nay là thành công ngày mai"*):
    - `Be Vietnam Pro`
    - `Inter`
    - `Lexend`
    - `JetBrains Mono`
  - Nút nạp font cá nhân (`.ttf`, `.woff2`) qua File API.

- [ ] **Step 2: Native Backup Engine & Auto-Save Status**
  - Huy hiệu trạng thái: `✓ Đang tự động lưu ngầm 100% vào máy tính`.
  - Hàng cấu hình thư mục sao lưu với nút `[ Đổi thư mục... ]` gọi Electron Native Dialog `showOpenDialog({ properties: ['openDirectory'] })`.
  - Cụm 3 nút hành động xuất/nhập: Xuất Excel (`.xlsx`), In Vector PDF A4, Sao lưu/Khôi phục JSON.
  - Sticky Footer cố định ở đáy: nút `[ ↺ Khôi phục mặc định ]` và `[ Hoàn tác (Undo) ]`.

- [ ] **Step 3: Commit Git Local**
  - `git commit -m "feat(settings): integrate typography studio and native backup engine in appearance drawer"`

---

### Task 7: Tích Hợp Sự Kiện & Điều Hướng Thực Tế (App.tsx)

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Nối Dây Actionable Chips từ Bento Analytics**
  - Khi người dùng click chip `[ ⚠ Trùng lịch Thứ 4 lúc 14:00 -> Xem ngay ]`: tự động đóng modal/chuyển sang tab Lưới 8 Ô hoặc Gantt và focus vào ngày Thứ 4.
  - Khi click `[ 📌 Có 3 việc thả nổi chưa gắn giờ -> Gắn giờ ]`: lọc nhanh hoặc điều hướng tới danh sách việc chưa xếp giờ.

- [ ] **Step 2: Đồng Bộ Phím Tắt & Menu Bar**
  - F2 / Cài đặt: mở Appearance Drawer trực tiếp tại nhóm thẻ đang làm việc.
  - Đảm bảo chuyển đổi theme không làm gián đoạn trạng thái undo/redo hay dữ liệu TKB.

- [ ] **Step 3: Commit Git Local**
  - `git commit -m "feat(app): connect actionable chips navigation and appearance drawer shortcuts"`

---

### Task 8: Kiểm Thử Toàn Diện, QA Gates & Bàn Giao

**Files:**
- Modify: `src/tests/runAllTests.ts`
- Modify: `docs/sessions/CHANGELOG_DEV.md`

- [ ] **Step 1: Bổ Sung Test Suite Cho Bento KPIs & Visual Helpers**
  - Viết 5+ unit tests mới cho `calculateBentoAnalytics`, Focus Score thresholds, Deep Work duration aggregation, và Harmonic Palette visual generator.

- [ ] **Step 2: Chạy Automated Test Suite**
  - Chạy `npm test`. Đảm bảo 100% test cases pass (dự kiến ≥ 52 tests).

- [ ] **Step 3: Chạy TypeScript & Bundler Build**
  - Chạy `npm run build`. Đảm bảo hoàn thành với exit code 0, không có bất kỳ warning/lỗi nào.

- [ ] **Step 4: Cập Nhật Nhật Ký Bàn Giao `docs/sessions/CHANGELOG_DEV.md`**
  - Ghi nhận chi tiết các hạng mục đã hoàn thành theo `docs/specs/moderator/up1.md`.

- [ ] **Step 5: Commit Git Local Cuối Cùng**
  - Commit Git Local trên nhánh `feature/system-roadmap-and-bi-analytics`.

---

## LỰA CHỌN THỰC THI (EXECUTION HANDOFF)

Kế hoạch đã được hoàn tất và lưu tại `docs/plans/2026-11-09-bento-analytics-and-appearance-dashboard-plan.md`.

**Có 2 hướng tiếp cận để thực hiện:**
1. **Subagent-Driven Development (Khuyến nghị):** Phân công agent `dev` (`@antigravity-4`) thực hiện tuần tự từng task, `@antigravity-3` (Manager/QA) thực hiện review checkpoint sau mỗi task.
2. **Inline Execution:** Thực hiện trực tiếp từng bước ngay trong session này, chạy kiểm thử và build liên tục sau mỗi checkpoint.
