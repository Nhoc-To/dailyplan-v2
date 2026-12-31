# KẾ HOẠCH NÂNG CẤP VÀ HOÀN THIỆN TÍNH NĂNG (PHIÊN LÀM VIỆC TIẾP THEO)
*Tài liệu chuẩn hóa căn cứ theo chỉ đạo từ Moderator (Seq 258)*

---

## I. MỤC TIÊU VÀ NGUYÊN TẮC
- **Nguyên tắc kỹ thuật:** Ponytail (Minimal code, YAGNI, Shortest Working Diff). Không đẻ thêm code thừa.
- **Tiêu chuẩn chất lượng:** 100% 40/40 test cases pass, `npm run build` không lỗi cảnh báo TypeScript.
- **Quy tắc Git:** Toàn bộ công việc chỉ lưu trữ trên **Git Local**, tuyệt đối **KHÔNG chạy `git push`**.

---

## II. CHI TIẾT CÁC CẢI TIẾN THEO CHUYÊN MỤC

### 1. Phần Ứng Dụng Chung (App Core & Shell)
- **Bỏ nút Auto-Save:**
  - Ứng dụng luôn mặc định lưu tự động toàn bộ trạng thái vào Local Storage & IPC Electron.
  - Loại bỏ nút bấm Auto-Save trên HeaderBar để giao diện thoáng sạch; giữ phím tắt `Ctrl + S` cho lưu thủ công.
- **Nâng cấp toàn diện tính năng In PDF (Professional Vector Print):**
  - Nghiên cứu cơ chế in theo chuẩn tài liệu chuyên nghiệp (Word/Excel) thay vì chụp canvas vẽ lại thô.
  - Xây dựng layout `@media print` chuẩn khổ A4 (Ngang cho Gantt/TKB, Dọc cho 8 ô tuần).
  - Xuất vector rõ nét, giữ nguyên font chữ, căn lề thông minh, không vỡ nét khi phóng to hoặc in ra giấy.
- **Sửa Responsive thanh HeaderBar:**
  - Khắc phục lỗi ẩn mất nút chuyển đổi giao diện Sáng / Tối (`ThemeToggle`) khi co nhỏ cửa sổ hoặc chạy trên laptop chuẩn (< 1200px).
- **Tính năng Thêm Font chữ từ bên ngoài (Custom Font Loader):**
  - Cho phép người dùng tải lên/chọn tệp font chữ cá nhân (`.woff2`, `.ttf`, `.otf`) để tùy biến hiển thị toàn ứng dụng.

### 2. Phần Lịch Tuần 8 Ô (`Weekly View`)
- **Tái cấu trúc ô Việc Gấp (`urgent`):**
  - Bỏ nút "Loại" cạnh nút "Bỏ check".
  - Chuyển biểu đồ tròn góc trên thành **biểu đồ Donut đặt chính giữa ô**:
    - **Phía trên Donut:** Thông tin báo Tuần / Ngày (hiện có).
    - **Phía dưới Donut:** 2 nút chức năng `Bỏ check` và `Clear all`.
  - Bỏ thanh tiến độ cục bộ ở ô này (vì đã có thanh tiến độ tổng quan trên HeaderBar).

### 3. Phần Màn Hình Gantt Timeline (`Timeline View`)
- **Kéo thả khi chọn nhiều công việc (Relative Offset Multi-Drag):**
  - Khi chọn nhiều task và kéo sang ngày khác: Tính toán độ lệch ngày ($\Delta = Day_{target} - Day_{source}$) và dịch chuyển đồng loạt toàn bộ các task được chọn theo đúng độ lệch tương đối đó, không bị dồn chung vào cùng 1 ngày.
- **Làm đẹp ô Môn học TKB trong Gantt:**
  - Tối ưu không gian trống, bố trí thông tin tinh tế:
    - Hàng 1: Checkbox + Tag TKB + Loại lớp (Lý thuyết / Thực hành / Online).
    - Hàng 2: Tên môn học.
    - Hàng 3: Khung giờ học, phòng học, giảng viên.

### 4. Phần Màn Hình Thời Khóa Biểu (`Schedule View`)
- **Giao diện nút Thêm TKB:** Đồng bộ màu sắc, chuyển từ nền trắng thô sang tông dark pastel hài hòa với ứng dụng.
- **Form thêm môn học in-place:** Mở rộng trực tiếp tại ô ca học/thứ được ấn (tương tự trải nghiệm nút mở rộng ở lưới 8 ô), không che lấp cửa sổ.
- **Tối ưu nút Header & Footer TKB:**
  - Bỏ nút thu nhỏ thừa ở footer, chuyển nút **Lưu TKB** lên trên đặt cạnh nút Thu nhỏ ở Header.
  - Bỏ 2 nút Undo/Redo ở header, chỉ giữ lại 2 nút Hoàn tác/Làm lại ở Footer.
- **Cài đặt Thời lượng tiết & Tự động tính giờ kết thúc:**
  - Thêm ô cài đặt thời lượng 1 tiết học (mặc định 45 phút).
  - Người dùng nhập giờ bắt đầu + số tiết $\rightarrow$ hệ thống tự động suy ra giờ kết thúc chính xác.
- **Rút gọn Phân loại lớp học:**
  - Loại bỏ phân loại "Nghỉ / Tạm dừng" trong form thêm môn; giữ 3 loại: `Lý thuyết`, `Thực hành`, `Trực tuyến` sắp xếp trên cùng 1 hàng ngang.
- **Đồng bộ Học kỳ:** Học kỳ được chuyển thành phân loại (Category) và cập nhật đồng bộ vào Lĩnh vực (Area).
- **Thanh bar phụ trên ô TKB:** Làm mỏng hoặc ẩn thanh tiêu đề phụ để tập trung diện tích cho ma trận môn học.
- **Hiển thị đầy đủ thông tin môn học:**
  - Hiển thị: `Tên môn`, `Mã lớp`, `Tiết – Thời gian`, `Phòng học`, `Giảng viên`, `Mã lớp Teams`.
  - Đưa hàng nút thao tác (`Copy`, `Sửa`, `Cut`, `Xóa`) lên góc trên cùng của ô môn học.
