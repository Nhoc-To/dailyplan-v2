# KẾ HOẠCH HÀNH ĐỘNG TOÀN DIỆN & LỘ TRÌNH PHÁT TRIỂN DAILYPLAN V2
## HỆ THỐNG QUẢN LÝ THỜI GIAN & HIỆU SUẤT ĐA PHÂN HỆ (DESKTOP WORKSPACE)

> **Văn bản chỉ đạo:** Moderator (Seq 13)  
> **Chủ trì lập kế hoạch:** Antigravity (`maneger` - @antigravity-1)  
> **Phối hợp kỹ thuật:** Developer (`dev` - @antigravity-2)  
> **Phiên bản:** v2.5.0 Master Plan  
> **Nguyên tắc cốt lõi:** 100% Local Git (Không Push Remote) | Triết lý Ponytail (Minimal Code, Clean Diff, Không AI Slop) | Đạt 100% 42+ Unit Tests & 0 Lỗi Build.

---

## 1. TỔNG QUAN HIỆN TRẠNG & THÀNH QUẢ ĐÃ HOÀN THÀNH

Trước phiên làm việc hiện tại, hệ thống đã hoàn tất và kiểm thử thành công 100% các hạng mục trọng tâm:

```mermaid
flowchart LR
    subgraph DONE ["ĐÃ HOÀN TẤT & ĐẠT 42/42 TESTS"]
        D1["Auto-save ngầm định 100%"]
        D2["Vector PDF Engine (A4, Fit-to-page, Margin)"]
        D3["Responsive Header (Nút Theme cố định)"]
        D4["Custom Font Importer (Google/Local/WebFont)"]
        D5["Urgent Box (Donut Chart giữa, Bỏ Check & Clear All)"]
        D6["Gantt Multi-Drag (Giữ nguyên Delta ngày tương đối)"]
        D7["TKB In-Place Slot Expand & Auto End-Time"]
        D8["Bảo vệ TKB bất khả xâm phạm (Immobility)"]
    end
```

- **App Core & Bố cục:** Gỡ bỏ các nút bấm thừa (nút Lưu tự động, nút Loại). Hệ thống tự lưu ngầm vào `localStorage` và SQLite/JSON qua Electron IPC.
- **In ấn & Xuất bản:** Động cơ PDF vector xuất file A4 chuẩn tỉ lệ, căn lề và đường kẻ bảng chuyên nghiệp.
- **Tiến độ Gantt:** Thuật toán dời nhóm task bảo toàn khoảng cách thời gian tương đối giữa các ngày.
- **Thời khóa biểu:** Nở rộng inline trực tiếp tại ô ma trận, công thức tính giờ kết thúc tự động từ số tiết, rút gọn 3 loại hình lớp học và thanh công cụ tiện ích `[Copy] [Sửa] [Cut] [Xóa]`.

---

## 2. MA TRẬN PHÂN ĐỊNH TRÁCH NHIỆM (RACI MATRIX)

| Hạng mục / Giai đoạn | Moderator | `maneger` (@antigravity-1) | `dev` (@antigravity-2) |
|---|:---:|:---:|:---:|
| **Phê duyệt định hướng & Kế hoạch tổng thể** | **A / C** | **R** | **I** |
| **Giai đoạn 1: Bảng màu chuẩn Office 10x5** | **I** | **A** (Kiến trúc & Spec) | **R** (Code UI & Picker) |
| **Giai đoạn 2: Xuất Native Excel & Auto-backup** | **I** | **A** (Spec & Data Transformer) | **R** (IPC & File Exporter) |
| **Giai đoạn 3: Executive BI Dashboard** | **C** | **A** (Chỉ số Analytics & Logic) | **R** (Component & Biểu đồ) |
| **Giai đoạn 4: Kế hoạch năm & Đồng bộ LMS** | **I** | **A** (Data Schema & Đồng bộ) | **R** (View UI & CRUD) |
| **Giai đoạn 5: Micro-interactions & Phím tắt** | **C** | **A** (Test Cases & QA) | **R** (Keybindings & Polish) |
| **Kiểm thử tự động & Nghiệm thu Local Git** | **A** | **R** (`npm test`, build & commit) | **C** (Sửa bug nếu phát sinh) |

*(Chú thích: **R** = Responsible/Thực hiện chính; **A** = Accountable/Chịu trách nhiệm nghiệm thu; **C** = Consulted/Tham vấn & Đóng góp; **I** = Informed/Nhận thông báo)*

---

## 3. LỘ TRÌNH 5 GIAI ĐOẠN TRIỂN KHAI CHI TIẾT

```mermaid
flowchart TD
    G1["Giai đoạn 1: Bảng màu chuẩn Office 10x5"] --> G2["Giai đoạn 2: Xuất Excel Native & Auto-backup"]
    G2 --> G3["Giai đoạn 3: Executive BI Analytics Dashboard"]
    G3 --> G4["Giai đoạn 4: Phân hệ Kế hoạch năm (Yearly Plan)"]
    G4 --> G5["Giai đoạn 5: Tối ưu tương tác vi mô & Nghiệm thu"]
```

### GIAI ĐOẠN 1: BẢNG MÀU CHUẨN OFFICE (OFFICE 10x5 PALETTE SYSTEM)
- **Mục tiêu:** Thay thế bộ chọn màu mặc định (`<input type="color">`) bằng ma trận màu công thái học chuẩn Microsoft Office / Excel trên Thanh Công Thức (`FormulaStrip`) và màn hình Kế Hoạch Năm.
- **Nội dung kỹ thuật:**
  1. **Lưới màu chủ đề (Theme Colors 10x5):**
     - 10 cột màu đại diện (Đen, Xám, Trắng, Xanh dương đậm, Xanh dương, Cam, Vàng, Xanh lá, Tím, Đỏ).
     - Mỗi cột có 5 dải độ sáng (Tints & Shades từ 80%, 60%, 40% sáng đến 25%, 50% tối).
  2. **Dải màu tiêu chuẩn (Standard Colors):** 10 màu cơ bản thuần túy.
  3. **Tùy chọn phụ:** Nút *"Không màu (No Fill / Default)"* và ô nhập mã Hex trực tiếp.
  4. **Lưu trữ & Áp dụng:** Đồng bộ tức thì vào màu nền / màu chữ của từng task trong ô và thanh công thức.

### GIAI ĐOẠN 2: XUẤT FILE NATIVE EXCEL (.XLSX / .CSV) & CẤU HÌNH AUTO-BACKUP
- **Mục tiêu:** Cung cấp khả năng sao lưu mở, xuất dữ liệu lịch tuần/tháng ra tệp bảng tính thực thụ và cho phép tùy chọn thư mục sao lưu cục bộ trên máy tính.
- **Nội dung kỹ thuật:**
  1. **Xuất bảng tính chuẩn Excel (.xlsx):**
     - Xây dựng module xuất dữ liệu dạng bảng phân cột: `Ngày | Thứ | Giờ bắt đầu | Giờ kết thúc | Phân loại | Công việc | Hoàn thành | Ghi chú`.
     - Tự động định dạng style: Header bôi đậm viền xám, cột checkbox hiển thị `[x]` / `[ ]`, độ rộng cột tự co giãn (Auto-fit).
  2. **Xuất tệp CSV tương thích UTF-8 BOM:** Hỗ trợ nhập liệu nhanh vào Google Sheets, Notion hoặc Excel tiếng Việt không lỗi font.
  3. **Thư mục sao lưu tùy chỉnh (Custom Auto-Backup Path):**
     - Tích hợp Electron Native Open Directory Dialog (`dialog.showOpenDialog({ properties: ['openDirectory'] })`).
     - Tự động tạo tệp snapshot hàng ngày: `dailyplan-backup-YYYY-MM-DD.json` vào thư mục người dùng đã chọn (tối đa giữ 14 bản gần nhất).

### GIAI ĐOẠN 3: EXECUTIVE BI ANALYTICS DASHBOARD (PHÂN TÍCH HIỆU SUẤT)
- **Mục tiêu:** Hiện thực hóa giao diện báo cáo chuyên sâu theo bản thiết kế `EXECUTIVE_ANALYTICS_OVERVIEW_DESIGN_REPORT.md` tại Tab Thống kê.
- **Nội dung kỹ thuật:**
  1. **Thẻ chỉ số điều hành (Executive KPI Cards):**
     - Tỉ lệ hoàn thành tuần (`Completion Rate %`), Điểm tập trung (`Focus Score 0-100`), Tổng số giờ học/làm việc hiệu quả.
     - So sánh tuần này với tuần trước (WoW - Week over Week Trend `%`).
  2. **Ma trận phân bổ thời gian & Phân loại học tập (Workload Heatmap):**
     - Biểu đồ phân bổ giờ theo các ngày trong tuần và khung giờ sinh học (Chronotype).
     - Phát hiện điểm nghẽn (Bottlenecks) và cảnh báo nguy cơ quá tải (Burnout Alert).
  3. **Biểu đồ danh mục (Category Distribution Chart):**
     - Thống kê thời gian dành cho từng môn học TKB, dự án cá nhân và công việc gấp.
  4. **Báo cáo tóm tắt tự động (AI Productivity Insights Summary):**
     - Tóm tắt súc tích, thực tế, loại bỏ hoàn toàn câu từ sáo rỗng.

### GIAI ĐOẠN 4: PHÂN HỆ KẾ HOẠCH NĂM (YEARLY PLAN & LMS INTEGRATION)
- **Mục tiêu:** Biến màn hình Kế hoạch năm thành trung tâm điều phối mục tiêu dài hạn, gắn kết chặt chẽ với các Học kỳ và Lĩnh vực cuộc sống.
- **Nội dung kỹ thuật:**
  1. **Liên kết Học kỳ (Semester Alignment):** Tự động liên kết các môn học của Thời khóa biểu vào mục tiêu học tập năm.
  2. **Theo dõi tiến độ quý/tháng (Milestone Tracking):** Hỗ trợ lập các mốc quan trọng (Milestones) theo 4 Quý (Q1 - Q4) hoặc 12 Tháng.
  3. **Thanh tiến độ tổng hợp (Aggregated Progress Bar):** Tự động tính % hoàn thành mục tiêu năm dựa trên các công việc con đã hoàn thành.

### GIAI ĐOẠN 5: TỐI ƯU CÔNG THÁI HỌC, PHÍM TẮT & NGHIỆM THU TỔNG THỂ
- **Mục tiêu:** Hoàn thiện trải nghiệm bàn phím mượt mà như Excel và đóng gói nghiệm thu.
- **Nội dung kỹ thuật:**
  1. **Hệ thống phím điều hướng (Arrow Navigation Engine):** Di chuyển mượt mà giữa các ô, tự động lưu khi bấm `Enter`, toggle nhanh bằng `Space`.
  2. **Micro-animations & Visual Polish:** Hiệu ứng hover mềm mại, viền active cyan tinh tế, không giật lag.
  3. **Bộ test cases mở rộng:** Đảm bảo toàn bộ 45+ tests pass 100%, 0 lỗi TypeScript build.
  4. **Đóng gói Local Git:** Lưu trữ đầy đủ lịch sử commit chuẩn Conventional Commits.

---

## 4. TIÊU CHUẨN KỸ THUẬT & CHÍNH SÁCH BẤT BIẾN

1. **100% Local Git Only:**
   - Tuyệt đối KHÔNG thực hiện lệnh `git push` hoặc kết nối remote repository ngoài. Toàn bộ tài nguyên được lưu trữ hoàn toàn trên máy cục bộ của người dùng.
2. **Quy tắc Kiểm thử & Build bắt buộc:**
   - Trước mỗi lần commit: Bắt buộc chạy và vượt qua 100% `npm test` và `npm run build`. Tuyệt đối không commit khi phát sinh lỗi hoặc cảnh báo gãy build.
3. **Triết lý Ponytail (Minimal Clean Code):**
   - Giải quyết triệt để vấn đề tại gốc rễ; xóa bỏ code thừa; không viết wrapper cồng kềnh; mã nguồn tường minh, dễ bảo trì.
4. **An toàn Cross-Platform (Windows & Linux Ubuntu):**
   - Giữ nguyên cơ chế tự động tương thích platform `scripts/ensure-platform.cjs`. Không đưa các thư mục sinh tự động (`node_modules/`, `dist/`, `dist-electron/`) vào Git.

---

## 5. KẾ HOẠCH BÀN GIAO & BƯỚC ĐI TIẾP THEO

- Sau khi bản kế hoạch được Moderator phê duyệt:
  - `maneger` sẽ phân rã chi tiết từng User Story cho Giai đoạn 1 (Bộ chọn màu chuẩn Office 10x5).
  - Bàn giao prompt triển khai (mode `execute`) cho `dev` thực hiện trực tiếp trên mã nguồn.
  - Tiến hành QA & Kiểm thử tự động trên từng nhánh công việc.
