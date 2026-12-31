# DAILYPLAN V2 - BIÊN BẢN BÀN GIAO & KẾ HOẠCH CHO PHIÊN LÀM VIỆC TIẾP THEO

> **Thời điểm lập:** 09/11/2026 - 22:45  
> **Người thực hiện:** QA Gate Manager (@antigravity-3) & Dev (@antigravity-4)  
> **Chỉ đạo:** Moderator  
> **Trạng thái hệ thống:** Sẵn sàng 100% (All 51/51 Tests Pass, Build sạch 0 lỗi, Git Local an toàn)  
> **Mục tiêu phiên tiếp theo:** Nâng cấp TKB tương tác, tích hợp Bảng màu Office vào Formula Bar và Cơ chế lưu tự động vào thư mục máy tính thực tế.

---

## 1. TỔNG KẾT THÀNH QUẢ ĐÃ HOÀN THÀNH TRONG PHIÊN NÀY

Trong phiên làm việc này, toàn bộ các mục tiêu trọng tâm theo chỉ đạo của Moderator và bản đặc tả **UP1** đã được triển khai, kiểm thử và nghiệm thu nghiêm ngặt:

### A. Sửa Triệt Để 5 Lỗi Cốt Lõi & Bất Biến Miễn Nhiễm TKB (Commit `3c2ed2e`)
1. **Khắc phục Mất Môn TKB khi Di chuyển & Xóa Hàng Loạt:** Viết lại `useTaskManager.ts` dùng functional update `setAllTasks(prev => ...)`, chấm dứt tình trạng state closure cũ làm mất môn TKB.
2. **Tự Động Kích Hoạt `applyMode = 'date'`:** Modal chi tiết TKB, Modal tạo mới và `taskService.ts` tự động phát hiện ngày bắt đầu/kết thúc để áp dụng đúng ngày, không rơi về `all`.
3. **Biểu Đồ Tiến Độ 12 Tháng Chuẩn Xác:** Thay thế fallback `createdAt` bằng authoritative date `getDateStrForTask` trong `WorkloadProgressPanel.tsx`, gom việc vào đúng tháng thực tế.
4. **Tính Tuần ISO & Biên Năm:** Sửa `getISOWeek` và `getWeekDateRange` trong `dateUtils.ts` dùng số học UTC, giải quyết triệt để lỗi biên năm có ngày 1/1 rơi vào Chủ Nhật (năm 2017, 2023).
5. **IPC Xóa Hàng Loạt Nguyên Tử (`db:deleteBatchTasks`):** Bổ sung IPC xóa theo danh sách ID tại `electron/db.ts` và `taskService.ts`, thay thế toàn bộ vòng lặp xóa từng việc gây nghẽn database.
6. **Bất Biến Bảo Vệ Lịch Học (`isFromSchedule: true`):** Tuyệt đối cấm kéo thả, hoán đổi ô, hoặc xóa các công việc TKB từ giao diện GridSheetTable, Gantt và phím tắt.

### B. Triển Khai Giai Đoạn 1 UP1 - Zero-Scroll Bento Analytics Dashboard (Commit `9cffdd9`)
1. **Tuân thủ Quy tắc 3 giây & Zero-Scroll:** Thiết kế Bento Grid 3 hàng, chiều cao tự động co giãn vừa khít màn hình:
   - **Hàng 1 (Command Hero & 4 KPI):** Donut SVG Focus Score (0-100) kèm gradient Cyan -> Emerald, Badge trạng thái thông minh, tính toán % so sánh delta với tuần trước. 4 thẻ KPI cốt lõi (Cam kết, Deep Work ≥ 45p, Time-blocking, Tổng giờ).
   - **Hàng 2 (Nhịp điệu tuần & Độ cân bằng):** 7 cột Velocity kép tự động gắn nhãn (`★ Best`, `⚠ Overload`), Bánh xe Lĩnh vực cuộc sống kèm câu nhận định cân bằng tự động.
   - **Hàng 3 (Executive AI Brief & Actionable Chips):** Phiên dịch số liệu tự nhiên, ấm áp kèm các nút 1-Click nhảy thẳng đến điểm xung đột giờ hoặc việc thả nổi.
2. **100% CSS Variables:** Thiết lập `bento-analytics.css` độc lập, triệt tiêu hoàn toàn theme leak.

### C. Triển Khai Giai Đoạn 2 UP1 - LMS Appearance & Visual Controls Drawer (Commit `2ccc496`)
1. **Thiết Kế 4 Nhóm Cài Đặt Trực Quan (Tabs Navigation):**
   - **Nhóm 1 - Màu & Theme:** Light/Dark Base Cards, 6 Presets quốc tế (*Nordic, Pastel, Cyberpunk, Forest, Sepia, Catppuccin*), Bộ sinh bảng màu hài hòa (Smart Harmonic Palette) và Parser màu hàng loạt.
   - **Nhóm 2 - Hình Khối & Mật Độ:** 3 mức độ giãn cách ma trận (Compact 28px, Normal 34px, Spacious 42px), 5 tùy chọn bo góc Card (0, 4, 8, 12, 16px), Thanh trượt độ rộng viền và khoảng cách lưới.
   - **Nhóm 3 - Phông Chữ & Đọc Số:** Danh sách font tối ưu tiếng Việt có câu mẫu trực tiếp, thanh trượt cỡ chữ, nạp font tùy chỉnh (.ttf, .otf, .woff2) và quét font hệ điều hành.
   - **Nhóm 4 - Dữ Liệu & Tự Động Hóa:** Thẻ trạng thái Auto-Save, chọn thư mục sao lưu an toàn trên máy, 3 nút hành động 1-Click (Xuất Excel, In ấn/PDF, Tạo bản sao lưu).
2. **Sticky Footer:** Cụm nút Đặt lại mặc định và Hoàn tác cài đặt (Undo History 10 bước).

### D. QA Audit & Polish (Commit `378ef5a`)
1. **Xử lý Theme Leaks:** Đồng bộ toàn bộ Recharts Tooltip trong `WeeklyAnalyticsModal.tsx` và `WorkloadProgressPanel.tsx` dùng `rechartsTooltipProps` với biến CSS hệ thống.
2. **Kết nối Điều hướng:** Khớp chuẩn xác tên ngày tiếng Việt (`dayFullNames`), click vào chip cảnh báo hoặc cột ngày tự động chuyển tab Tuần và mở bung ngày mục tiêu (`setExpandedDay`).
3. **Loại bỏ Blocking Alert:** Chuyển đổi toàn bộ `alert()` trong `AppearanceDrawer.tsx` sang Banner Toast mượt mà.

---

## 2. KẾ HOẠCH & DANH MỤC CÔNG VIỆC CHO PHIÊN LÀM VIỆC TIẾP THEO

Phiên làm việc tiếp theo sẽ tập trung vào 4 Module trọng tâm nhằm hoàn thiện toàn diện trải nghiệm người dùng theo hướng Microsoft Excel / Desktop App cao cấp:

```
┌────────────────────────────────────────────────────────────────────────┐
│              LỘ TRÌNH TRIỂN KHAI PHIÊN TIẾP THEO (NEXT SESSION)         │
├────────────────────────────────────────────────────────────────────────┤
│  MODULE 1: Cải Tiến Phân Hệ Thời Khóa Biểu (TKB Interactive Config)    │
│  - Cấu hình giờ Tiết 1, số phút/tiết & giờ giải lao tại chỗ           │
│  - Bảng chọn màu chuyên biệt cho từng môn học                          │
│  - Xem trước lịch tuần ngay trong modal tạo TKB                        │
├────────────────────────────────────────────────────────────────────────┤
│  MODULE 2: Tích Hợp Bảng Màu Office Palette vào Formula Bar             │
│  - Đưa bộ màu Morandi / Harmonic vào popover đổi màu ô trên thanh công │
│    thức Excel                                                          │
│  - Áp dụng màu trực tiếp cho thẻ công việc (Task Card Tint)            │
├────────────────────────────────────────────────────────────────────────┤
│  MODULE 3: Ghi Dữ Liệu Thực Tế Vào Thư Mục Máy Tính (Local Sync Engine) │
│  - Kết nối backupDirectoryPath với IPC Electron để tự động xuất JSON   │
│    vào thư mục người dùng đã chọn mỗi khi Auto-Save kích hoạt          │
│  - Bổ sung nút "Lưu thành..." (Save As) chọn file .dailyplan           │
├────────────────────────────────────────────────────────────────────────┤
│  MODULE 4: Kiểm Thử Hiệu Năng 60fps & Đo Đạt Tải Lớn (Benchmark)        │
│  - Benchmark 52 tuần x 40 việc (2.000+ tasks) trên Kế hoạch năm       │
│  - Đảm bảo chuyển đổi Density Mode (Compact <-> Spacious) mượt 60fps   │
│  - Viết bổ sung 10+ test cases tự động cho các luồng mới               │
└────────────────────────────────────────────────────────────────────────┘
```

### Chi Tiết Kỹ Thuật Từng Module:

### Module 1: Cải Tiến Phân Hệ Thời Khóa Biểu (TKB Interactive Config)
- **Mục tiêu:** Giúp học sinh/sinh viên và giáo viên tùy biến linh hoạt lịch học theo từng trường/học kỳ.
- **Các bước thực hiện:**
  1. Thêm cấu hình tiết học trong `ScheduleSettings`: `firstPeriodStartTime` (mặc định `'07:00'`), `periodDuration` (mặc định 45 phút), `breakDuration` (mặc định 5 hoặc 10 phút).
  2. Bổ sung bộ chọn màu môn học (Palette 12 màu pastel) ngay trên form thêm môn.
  3. Xây dựng mini-preview trực quan 8x4 trong `ScheduleCreateModal.tsx` để người dùng thấy ngay lịch môn trước khi nhấn "Lưu lịch".

### Module 2: Tích Hợp Bảng Màu Office Vào Thanh Công Thức (Formula Bar)
- **Mục tiêu:** Người dùng có thể tô màu tùy ý cho bất kỳ công việc nào trực tiếp từ giao diện bảng tính (tương tự như Fill Color trong Excel).
- **Các bước thực hiện:**
  1. Thêm popover Theme Colors (10 cột x 5 sắc độ) và Standard Colors (10 màu cơ bản) cạnh ô chọn Category trên `ExcelFormulaStrip.tsx`.
  2. Khi chọn màu, cập nhật trường `customColor` của `GridTask`.
  3. Cập nhật `TaskRowCard.tsx` và `WeeklyGanttTimelineView.tsx` ưu tiên render `customColor` nếu có.

### Module 3: Tự Động Lưu File Thực Vào Thư Mục Máy Tính (Local File Sync)
- **Mục tiêu:** Đảm bảo an toàn dữ liệu tuyệt đối ngoài bộ nhớ SQLite/localStorage.
- **Các bước thực hiện:**
  1. Bổ sung IPC Handler `db:saveExternalBackup(directoryPath, data)` trong `electron/db.ts` sử dụng `fs.promises.writeFile`.
  2. Tích hợp hook tự động kích hoạt `saveExternalBackup` khi `isAutoSaveEnabled: true` và `backupDirectoryPath` hợp lệ.
  3. Bổ sung tính năng "Lưu ra file..." (`Save As`) và "Mở từ file..." (`Open File`) chuẩn desktop app.

### Module 4: Tối Ưu Hóa Hiệu Năng 60fps & Kiểm Thử Mở Rộng
- **Mục tiêu:** Đảm bảo độ mượt mà khi người dùng sử dụng ứng dụng trong nhiều năm với khối lượng công việc lớn.
- **Các bước thực hiện:**
  1. Kiểm thử render 2.000+ công việc trên `YearlyPlanView.tsx` và `WeeklyGanttTimelineView.tsx`.
  2. Sử dụng `React.memo` và kiểm tra re-render thừa khi thay đổi cài đặt giao diện (Density Mode, Theme).
  3. Viết bổ sung các bài test tự động cho module TKB và Sync File, đảm bảo 100% test pass.

---

## 3. CHECKLIST TRẠNG THÁI TRƯỚC KHI ĐÓNG PHIÊN (VERIFICATION)

- [x] Chạy `npm test`: **51/51 tests PASS (100%)**.
- [x] Chạy `npm run build`: **Exit code 0, không có lỗi TypeScript hay Vite bundler**.
- [x] Rà soát Cross-Platform: `node_modules`, `dist`, `dist-electron` sạch sẽ không bị đưa vào git.
- [x] Git Commit: Toàn bộ code đã được commit an toàn trên Git Local (nhánh `feature/system-roadmap-and-bi-analytics`).
- [x] Quy tắc Git Local: **Tuyệt đối KHÔNG chạy `git push`** (tuân thủ chỉ đạo lưu trữ local).
- [x] Báo cáo Control Room: Đã gửi thông báo đầy đủ đến Moderator và Dev.

---
*Tài liệu này được lưu trữ tại `docs/plans/2026-11-09-next-session-master-handover.md` để làm căn cứ tiếp tục triển khai ngay khi mở phiên làm việc tiếp theo.*
