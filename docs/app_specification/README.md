# MỤC LỤC BỘ TÀI LIỆU ĐẶC TẢ & BẢN VẼ GIAO DIỆN DAILYPLAN V2
> **Thư mục lưu trữ đồng bộ:** `docs/app_specification/`  
> Toàn bộ các file trong thư mục này cấu thành bản hồ sơ thiết kế hoàn chỉnh nhất của ứng dụng DailyPlan V2, bao gồm đặc tả kiến trúc tổng thể và các bản vẽ ASCII Wireframe chi tiết cho từng màn hình.

---

## DANH MỤC TÀI LIỆU TRONG THƯ MỤC

| STT | File Tài Liệu | Tên Phân Hệ / Màn Hình | Mô Tả Trọng Tâm |
| :---: | :--- | :--- | :--- |
| **00** | [`00_master_specification.md`](./00_master_specification.md) | **Đặc Tả Kỹ Thuật Toàn Diện (Tiếng Việt)** | Bản quy chuẩn kỹ thuật chính thức, 7 bất biến kiến trúc & chỉ dẫn thực thi |
| **00-EN** | [`00_master_specification_EN.md`](./00_master_specification_EN.md) | **Master Technical Specification (English)** | English Canonical Edition for AI Agents and systems architecture |
| **00-SRS** | [`00_srs_canonical_full.md`](./00_srs_canonical_full.md) | **Hồ Sơ SRS & Thiết Kế Hệ Thống Đầy Đủ** | Toàn bộ 5 phần SRS, FR-01 -> FR-11, Master Shortcut Matrix & NFRs |
| **01** | [`01_weekly_8grid_matrix.md`](./01_weekly_8grid_matrix.md) | **Ma Trận Tuần 8 Ô (8-Grid Matrix)** | Bản vẽ bố cục 8 cột, thanh công thức `fx`, dải định dạng Ribbon, viền dạ quang |
| **02** | [`02_weekly_gantt_timeline.md`](./02_weekly_gantt_timeline.md) | **Lịch Gantt 24 Giờ (Gantt Timeline)** | Bản vẽ trục thời gian 24h, phân cụm Overlap Clustering, Now Line, khu việc NONE |
| **03** | [`03_schedule_dashboard_matrix.md`](./03_schedule_dashboard_matrix.md) | **Thời Khóa Biểu (Schedule Dashboard)** | Bản vẽ ma trận 3 ca học x 7 ngày, 4 mã màu lớp học, modal biên tập môn học |
| **04** | [`04_yearly_plan_heatmap.md`](./04_yearly_plan_heatmap.md) | **Kế Hoạch Năm & Heatmap 52 Tuần** | Bản vẽ 7 thẻ lĩnh vực cuộc sống, ma trận Heatmap 52 tuần kiểu GitHub, 1-click jump |
| **05** | [`05_bento_analytics_dashboard.md`](./05_bento_analytics_dashboard.md) | **Bento Analytics BI Dashboard** | Bản vẽ màn hình điều hành 4 tầng: KPI Velocity, Deep Work ratio, Chronotype, AI Standup |
| **06** | [`06_drawers_and_modals.md`](./06_drawers_and_modals.md) | **Hệ Thống Drawer, Menu & Modal Bổ Trợ** | Bản vẽ Menu Desktop Native, Drawer tuỳ biến LMS, Undo/Redo Drawer, In ấn PDF |

---

## HƯỚNG DẪN DÀNH CHO CHATBOT / LLM:
- Muốn hiểu **logic nghiệp vụ, CSDL, quy tắc bất biến**: Đọc [`00_master_specification.md`](./00_master_specification.md).
- Muốn nắm bắt **bố cục không gian, toạ độ, giao diện từng màn hình**: Đọc các file tương ứng từ `01` đến `06`.
- Tất cả các bản vẽ đều dùng chuẩn Box-Drawing ASCII kết hợp sơ đồ phân cấp Mermaid, mapping trực tiếp tới các file mã nguồn `.tsx` và `.css`.
