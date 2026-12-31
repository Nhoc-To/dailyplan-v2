# Kế Hoạch Loại Bỏ Triệt Để "AI Slop" & Nâng Cấp Cohesive UI Design System (Đã Hoàn Thành)

## Mục Tiêu & Bối Cảnh
Hiện tại trong codebase trước đây tồn đọng nhiều chi tiết "AI Slop" — các dấu hiệu điển hình của việc code do AI sinh ra thiếu sự tinh chỉnh của designer chuyên nghiệp:
1. **Lạm dụng icon Sparkles (`✨`) và Zap (`⚡`)**: Đặt ở các vị trí vô nghĩa như header cột "CA / THỨ", chú thích bảng màu, hoặc empty state.
2. **Trộn lẫn Emoji thô sơ vào UI**: Dùng các emoji Unicode (`💡`, `📚`, `📅`, `📊`, `🔁`, `⚪`, `🟢`, `🔴`, `🌐`, `⭐`, `✏️`, `➕`, `✓`, `➔`, `📥`) trực tiếp trong chuỗi text, nút bấm, tiêu đề modal và tooltip thay vì hệ thống icon vector đồng bộ.
3. **Câu chữ rườm rà, giải thích như lời nhắc prompt (AI copy)**: Ví dụ: *"💡 Hàng NONE chứa việc chưa có giờ. Các việc xiên/trùng lịch tự động chia nhánh song song theo chuẩn Google Calendar!"* hay *"Miễn nhiễm với nút Clear All"*.
4. **Hiệu ứng đồ họa neon lòe loẹt**: Dùng `box-shadow: 0 0 16px rgba(...)` (halo glow không offset) thay vì hệ thống viền và độ sâu có tính phân cấp (subtle borders, elevation).

Kế hoạch này đã **thanh lọc 100% các yếu tố AI Slop**, đưa DailyPlan V2 về chuẩn mực thiết kế ứng dụng năng suất cao cấp (tương tự Linear, Notion, Things 3, Raycast).

---

## Danh Mục Các Thay Đổi Đã Thực Hiện

### 1. Phân Hệ Thời Khóa Biểu (Schedule System)
- `src/components/schedule/ScheduleMatrixTable.tsx`:
  - Thay icon `Sparkles` tại cột `CA / THỨ` bằng `<Clock size={12} strokeWidth={1.75} color="#94a3b8" />`.
  - Thay `➔ Nhấp nút [📥 Dán Vào Đây] tại ô bất kỳ hoặc nhấn Ctrl+V` bằng `Chọn một ca học để dán (Ctrl+V)`.
  - Thay text nút `Dán Vào Đây` thành `Dán môn`.
- `src/components/schedule/ScheduleDetailModal.tsx`:
  - Xóa import `Sparkles`.
  - Thay icon `Sparkles` tại thanh chú thích bảng màu bằng `<Layers size={13} strokeWidth={1.75} color="#94a3b8" />`.
  - Xóa ký tự mũi tên `➔` thành dấu gạch ngang chuẩn `–` trong input khoảng tuần và khoảng ngày.
  - Xóa các emoji hình tròn (`⚪`, `🟢`, `🔴`, `🌐`) trong danh sách phân loại lớp; giữ giao diện màu sắc tinh tế qua các class CSS badge.
  - Thay ghi chú rườm rà bằng câu hướng dẫn gọn: `Nhấp vào môn học để chỉnh sửa thông tin hoặc kéo thả để đổi ca.`
- `src/components/schedule/ScheduleCard.tsx`:
  - Xóa emoji `📅` và `➔` ở dòng khoảng ngày; hiển thị ngày gọn gàng với dấu gạch ngang `–`.
  - Xóa emoji `📊` ở dòng thống kê: `${totalSubjects} môn học đã xếp lịch`.
- `src/components/schedule/SubjectEditModal.tsx`:
  - Xóa emoji `✏️` và `➕` ở tiêu đề modal.
  - Xóa emoji `⚪`, `🟢`, `🔴`, `🌐` trong danh sách `CLASS_TYPE_OPTIONS` (chỉ dùng các icon Lucide SVG chuẩn mực).
- `src/components/schedule/ScheduleDashboardView.tsx`:
  - Xóa import `Sparkles` thừa.
  - Thay văn phong AI `Miễn nhiễm với nút Clear All` thành `Cố định theo học kỳ`.

### 2. Biểu Đồ Gantt & Lịch Tuần (Weekly & Gantt Views)
- `src/components/WeeklyGanttTimelineView.tsx`:
  - Xóa câu chữ prompt AI giải thích Google Calendar; thay bằng câu súc tích: `Chưa đặt giờ: các đầu việc linh hoạt trong ngày.`
  - Thay emoji sách `📚` bằng pill tag vector CSS `.event-box-sch-tag` (`TKB`).
  - Xóa emoji `[🔁]` trong tooltip thành `(Lặp lại hàng ngày)`.
- `src/components/SpecialUrgentHeader.tsx`:
  - Xóa icon `Zap` cho ô Việc Gấp; thay bằng `<AlertCircle size={14} className="urgent-badge-icon" />`.
- `src/components/yearly/AreaTableCard.tsx`:
  - Xóa emoji `✏️` trong tooltip.
  - Thay ký tự unicode `✓` trong `<th>` bằng icon vector `<Check size={12} strokeWidth={2.5} />`.
- `src/components/yearly/YearlyPlanView.tsx`:
  - Xóa import `Sparkles`.
  - Thay icon `Sparkles` lớn (size 32) ở empty state bằng `<FolderPlus size={32} strokeWidth={1.5} color="#94a3b8" />`.
  - Xóa emoji `📊` ở badge thống kê năm.

### 3. Data Models & Services
- `src/services/taskService.ts` & `electron/db.ts`:
  - Xóa các emoji 5 sao (`⭐⭐⭐⭐⭐`, `⭐⭐⭐⭐`) trong `DEFAULT_CATEGORIES`, thay bằng các nhận xét tự đánh giá thực tế (`'Xuất sắc'`, `'Tốt'`, `'Đạt mục tiêu'`, `'Duy trì đều'`).
  - Thay icon `'Zap'` của lĩnh vực kỹ năng bổ trợ thành `'Award'`.
  - Loại bỏ chuỗi gắn cứng `[TKB] ` khỏi `title` khi đồng bộ tự động `syncSchedulesToWeek`.
- `src/types/domain.ts`:
  - Cập nhật chú thích của thuộc tính `selfAssessment` để loại bỏ emoji sao.

### 4. Tinh Chỉnh Thẩm Mỹ CSS (`src/index.css`)
- Loại bỏ hiệu ứng hào quang neon (zero-offset halo glow) tại `.cell-today` và `.cell-selected`.
- Thay thế bằng hệ thống viền ring sắc nét, thanh thoát:
  - `box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2), 0 0 0 1.5px rgba(...) !important;`
- Bổ sung định dạng phong cách pill tag cho `.event-box-sch-tag` với font chữ đậm, nền xanh pastel trong suốt và bo góc 3px.
- Xóa các comment AI thừa thãi trong file CSS.

---

## Kết Quả Kiểm Thử & Xác Minh
- **Kiểm thử tự động (`npm test`)**: 11/11 tests PASS (100%).
- **Kiểm tra biên dịch (`npm run build`)**: 0 lỗi (TypeScript + Vite).
- **Kiểm tra rà soát mã nguồn tự động**: Không còn bất kỳ emoji thô hay icon Sparkles/Zap nào trong toàn bộ mã nguồn `src/`.
