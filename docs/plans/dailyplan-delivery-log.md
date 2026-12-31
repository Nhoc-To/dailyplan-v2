# DailyPlan V2 · Nhật ký triển khai và kiểm chứng

Phạm vi theo [kế hoạch kỹ thuật](./2026-12-31-dailyplan-technical-delivery-and-refactor.md) và [20 phát hiện, T01–T11](./2026-12-31-dailyplan-audit-and-implementation.md). [Bản rà soát sau triển khai](./2026-12-31-dailyplan-post-implementation-review.md) ghi kết quả mới nhất. Cột cuối là công việc còn lại tại từng thời điểm. Kiểm thử tự động chạy trên Windows, dữ liệu giả và thư mục tạm. Không dùng hồ sơ cá nhân.

| Thay đổi | Kết quả đã kiểm tra | Cần kiểm tra hoặc hoàn thiện tiếp |
|---|---|---|
| `3ece891` · A1, C4 | 188/188 test và build. Kiểm tra lại việc, ngày, giờ, nhắc riêng, tạm dừng và giờ yên tĩnh khi nhắc lại. Desktop dùng lịch từ main | Đếm timer lúc nghỉ và khi đóng thật, nghe âm qua khay, overlay, kiểm tra khi thức máy |
| `4709b8e` · A2, A3 | 199/199 test và build. Hồ sơ mới trống. Lỗi đọc, mở, ghi, đồng bộ, đóng, thay tệp không làm mất bản cũ. Thử phục hồi ngược và khóa ghi sau lỗi đọc lại. Lô 100 việc có 1 lần đồng bộ và đổi tên | Thử hộp chọn bản sao native, hai phiên, trạng thái lỗi từng thao tác, hồ sơ cũ thiếu liên kết và sao lưu liên tục |
| C2, C3 · Báo cáo và phạm vi | 202/202 test và build. T06–T07 có test hàm ở `src/tests/suites/reportActionsSuite.ts`. T07 cho 0 cặp giả, đúng 1 cặp thêm, đúng 3 cặp lồng nhau. Tính cả khoảng qua nửa đêm. Kỳ trống không chấm điểm | Kiểm tra điều hướng và xác nhận trên UI thực tế. Kiểm tra khi dữ liệu thay đổi lúc đang xem trước, đồng bộ mẫu số và ngoại lệ lịch |
| fc393a8 · A4, B2, B3 | 206/206 test và build. Lưới ghi khi rời ô, dán nhiều dòng một lô, giữ ID khi cắt, ESC hủy sửa. Đã tách lệnh trong hộp thoại và IME | Gộp thay đổi điểm và lịch sử cùng giao dịch, thử dán và hoàn tác từ cửa sổ |
| D1–D3, C1 · Bố cục, điều hướng, nhãn tuần ISO | 207/207 test và build. Đã chạy trên Electron Windows với hồ sơ tạm, chặn HTTP. Enter lưu đúng một việc, Escape không thay nội dung. Đã mở 5 tab ở 6 cấu hình. 4/4 tên mẫu đọc được. Một lịch dùng cả chiều rộng | Cần thử nhóm dữ liệu lớn, tab theo giờ, lịch ngoại lệ, in, chế độ tùy chỉnh và kiểm thử hệ điều hành |
| B1–B3, R1, D3 · Ghi việc, mục tiêu và lịch sử | 213/213 test và build. Lỗi thay tệp giữ nguyên việc và điểm, một lần thay tệp khi thành công. Kiểm thử việc lặp giữ nhắc 0, tránh dòng môn, giữ bản hoàn thành. Trong Electron đã thử dán hai dòng, hoàn tác, làm lại, tích việc, gắn giờ từ khay và đưa mục tiêu vào thứ Ba có môn | Cần thử mất điện thật, hết dung lượng lịch sử, hẹn tuần qua đêm và tệp cũ có liên kết bất nhất |
| B4, R2 · Sao lưu cục bộ và IPC | 215/215 test và build. 16 ngày giữ 14 tệp đã xác minh, đọc lại bản cũ nhất, giữ tệp lạ và liên kết cứng, chống lặp khi thức cùng ngày, đổi đường dẫn và thử lại sau lỗi ghi. Hai preload chạy trong sandbox, đã thấy thẻ nổi nhận nội dung. Gỡ các kênh ghi theo đường dẫn bất kỳ và cảnh báo platform | Cần thử bản đóng gói, hộp thoại thật, đường dẫn Ubuntu và thiết bị âm thanh. Còn cảnh báo dung lượng renderer |
| 25dc29d · R3 | Dọn mã thừa trong drawer, bật hai cờ TypeScript kiểm tra biến và tham số thừa. 215/215 | Đối chiếu UI và gói chính sau khi tách tải |
| e4a3a40 · C1–C2 | 218/218. Cùng một cách sinh buổi cho tuần, báo cáo và mục tiêu. Tách nghỉ trường, vắng cá nhân và buổi bù | Đối chiếu xuất tệp và tuần khác mốc |
| a9a9206 · C5, P | 219/219. Chốt dữ liệu trước xuất, tách trang in và hộp thoại khỏi tải đầu, PDF A4/A3 ngang dọc | Thử tệp qua menu desktop và phần mềm bên ngoài |
| 677d4da, 7176391 · D3, A2 | Tìm đúng ID, focus khi chuyển màn hình, chờ lưu trước thoát, phông dự phòng cục bộ | Thử đóng khi đổi tên tệp lỗi và chạy gói |
| 431fcac, 0bc783f · E, kiểm tra lại | 4 ca nền tảng và 219 ca ứng dụng. Kiểm tra hai preload đóng gói, giao năm, cảnh báo bỏ ngày và giữ ngoại lệ lịch | Vẫn cần chuyển OS thật |
| c1cd3f0 · Tuần học kỳ | 4 + 221. Ngày riêng, xem trước tuần 1–2, nhãn học kỳ song song với số tuần và năm ISO, thu phóng Electron 125% | Kiểm tra tình huống không chọn hiển thị học kỳ mới |
| 2efbc11, 983e965 · Kiểm tra lại dữ liệu | 4 + 222. Lọc cảnh báo theo buổi thực, giữ bản lặp đã chuyển, xem trước chuyển đổi giờ cũ. Enter trên Hủy giữ lịch. Menu xuất CSV, Excel và lịch theo tuần | Kiểm tra tệp bên ngoài, lệch lịch cũ không suy ra được |
| 60653c9, 08030d7 · Kiểu dữ liệu và phạm vi | 4 + 222. Đọc nguồn trước khi dọn trạng thái kéo. Giữ nhãn khi bỏ chọn chuyển lịch. Tính việc gấp có ngày trong tiến độ | Xem giới hạn của lượt cuối trong bản rà soát |
| c33e8a7 · Sửa TKB | 4 + 222 và thử desktop. Đổi tab giữ nháp, Ctrl+S lưu lịch, ở lại khi thoát, thêm môn bằng hộp thoại, tuần thực hành theo phạm vi môn | Nháp chưa lưu chỉ giữ trong phiên |
| 5e327c0 · Kiểm tra gói | 4 + 222, build, chạy Portable, thử năm học và nhập ngày tiếng Việt, UI Automation 5 tab, nhập liệu Chromium, Excel 16, đọc ICS, in PDF và thử lại khay, lớp phủ | NSIS trên máy thử, Ubuntu, thiết bị và phần mềm lịch thật theo báo cáo sau triển khai |
| 67df35e · R3 | 4 + 222 và chạy desktop. Bỏ 12 ghi đè CSS, kiểm tra nút báo nghỉ trên dòng được chọn và độ rộng tiêu đề theo cửa sổ | Thử thêm tỉ lệ DPI hệ điều hành và cấu hình màu cá nhân |
| 8ee9e89 · Ngày đang chọn | 4 + 224 và desktop. Đổi năm ISO, tháng, Chủ nhật, mũi tên ở Theo giờ và cắt qua tuần 53 → 1, Esc và hoàn tác | Đã xác nhận đổi ngày thực tế lúc giao thừa trong báo cáo sau triển khai |
| dadad5e · Theo giờ và nhắc | 4 + 224, build, desktop, Portable. Đo hình học 06–23 giờ ở mức thu gọn, điều chỉnh thời lượng, Ctrl+S, Ctrl+Z. Bỏ nhánh nhắc buổi học mồ côi khi danh sách TKB trống | Kiểm tra âm thanh thiết bị và ngủ thật |
| 01/01/2027 · T02, T08, T09 | Qua nửa đêm với đồng hồ máy. Đổi tháng, ngày, bảo toàn tuần ISO 53. Sau mở lại còn hai bản sao đúng thư mục. Main gửi 1 nhắc đúng việc trong 5 bản ghi thử | Máy thức và tắt âm trong phép thử |

Thư mục con DailyPlan-Auto chỉ luân phiên bản mới có dấu nhận dạng và ngày hợp lệ. Các bản cũ ở thư mục cha giữ nguyên. Cấu hình thư mục được tách khỏi JSON nhập sau khi chuyển lần đầu. Việc ghi nhắc và khôi phục được thử bằng dữ liệu mẫu, đã tắt tiếng trong harness.

### Quy ước sau B1–B3

Các thao tác mới ghi trong lịch sử phiên bản 2. Khi mở lại, chỉ phát lại nếu dữ liệu việc, mục tiêu, lĩnh vực và lịch vẫn khớp. Lịch sử cũ không đủ thông tin về các đối tượng liên quan nên không đưa vào danh sách hoàn tác. Mỗi lệnh đi qua một hàng đợi. Chỉ cập nhật giao diện và lịch sử sau khi lưu xong. Ở bản web, kế hoạch dùng một khóa lưu trữ chung và đọc các khóa cũ nếu chưa có kế hoạch mới.

### Đo T09

Sau khi build, chạy **node node_modules/electron/cli.js scripts/desktop-smoke.cjs**. Đặt biến môi trường DAILYPLAN_CAPTURE=1 để ghi PNG trong thư mục tạm của phiên. Kiểm thử khởi chạy main, preload và renderer đã build với dữ liệu mẫu, mô phỏng focus và kích thước vùng nội dung bằng Chromium. Kiểm tra cả tệp lưu trên đĩa. Ảnh chụp và thao tác DOM chưa bao phủ việc bấm chuột vật lý, tỷ lệ màn hình Windows hoặc các hộp thoại native.

| Vùng nội dung | Chữ tên môn trước → sau, đã trừ đệm | Vùng bảng mục tiêu trước → sau | Cột sau |
|---|---|---|---|
| 1050×700 sáng, tối | 0 → 111 px | 0–16 → 73–137 px | 1 |
| 1366×768 sáng, tối | 72 → 173 px | 53–54 → 73–137 px | 1 |
| 1920×1080 sáng | 210 → 250–251 px | 108–174 → 73–137 px | 2 |
| 840×560 tối, tương ứng diện tích CSS còn lại khi thu hẹp cửa sổ | Chưa đo trước → 58–59 px, tên xuống dòng | 73–137 px sau | 1 |

Số trước dùng giao diện sáng ở fc393a8, trừ cả nút và đệm nên khác số đo cột ở kế hoạch. Không có bảng nào cần cuộn dọc bên trong. Lịch tháng trong Việc gấp có thể thu lại, mặc định thu nếu chiều cao khi mở dưới 760 px. Thanh công thức xuống dòng khi chiều rộng đến 1240 px. Tuần 53/2026 hiển thị đúng cả hai năm.

### Đo T07

Windows, Node 22.18.0. Dùng `reportYearFixture()`, gọi `buildPeriodAnalyticsReport({ periodType: 'year', year: 2026 }, rows, [], [])`. Chạy nóng 2 lượt, bấm giờ 10 lượt bằng `performance.now()`. Bộ 1.805 việc, cùng lịch giờ và năm với mục 8 của kế hoạch.

| Trạng thái | Cặp giả | Trung vị | Dải 10 mẫu |
|---|---:|---:|---:|
| Trước | 45.645 | 234 ms | 232–247 ms |
| Sau nhóm theo ngày | 0 | 43,13 ms | 42,1–45,6 ms |

Số đo chỉ bao gồm hàm tính báo cáo. Thời gian mở tab và vẽ biểu đồ cần đo riêng. Ở lượt đầu Vite còn cảnh báo kích thước gói chính và tùy chọn platform. Hai cảnh báo đã được xử lý trong các đợt sau.
