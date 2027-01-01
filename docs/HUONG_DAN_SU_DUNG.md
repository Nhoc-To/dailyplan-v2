# DailyPlan V2 · Hướng dẫn sử dụng trên Windows

Phiên bản 2.0.2 · Windows x64

## Mục lục

1. [Cài đặt và nâng cấp Windows](#muc-1)
2. [Bắt đầu với lịch tuần](#muc-2)
3. [Chỉnh sửa và sắp xếp công việc](#muc-3)
4. [Lịch theo giờ và khay chờ](#muc-4)
5. [Tạo và quản lý thời khóa biểu](#muc-5)
6. [Tuần học kỳ và tuần ISO](#muc-6)
7. [Môn học và B-Learning](#muc-7)
8. [Ngoại lệ và buổi học bù](#muc-8)
9. [Mục tiêu năm và bốn quý](#muc-9)
10. [Đọc báo cáo tiến độ](#muc-10)
11. [Tùy chỉnh giao diện](#muc-11)
12. [Thông báo và nhắc lịch](#muc-12)
13. [In PDF và xuất lịch](#muc-13)
14. [Lưu, sao lưu và khôi phục](#muc-14)
15. [Xử lý sự cố thường gặp](#muc-15)
16. [Phím tắt Windows](#muc-16)

<a id="muc-1"></a>

## 1. Cài đặt và nâng cấp Windows

Giữ kế hoạch và giao diện khi chuyển sang phiên bản mới.

### Cài lần đầu

Dùng Windows x64. Mở DailyPlan V2 Setup 2.0.2.exe, chọn phạm vi cài, thư mục và hoàn tất trình cài đặt. Mở DailyPlan V2 từ Start hoặc lối tắt. Trong Trợ giúp, chọn Về DailyPlan V2 để kiểm tra phiên bản.

### Trước khi cài đè

Trong bản cũ, lưu các môn và bảng đang sửa bằng Ctrl + S. Đợi trạng thái Đã lưu. Nhấn Ctrl + Shift + S, lưu một tệp JSON có ngày tháng vào thư mục riêng ngoài thư mục cài đặt. Kiểm tra tệp đã xuất hiện. Nếu muốn giữ nguyên cả cấu hình máy, sau khi thoát hãy sao chép cả thư mục hồ sơ.

### Đóng hẳn bản cũ

Nếu nhấn X mà vẫn thấy biểu tượng DailyPlan cạnh đồng hồ Windows, nhấn chuột phải vào biểu tượng và chọn Thoát hoàn toàn. Đóng cả phiên bản Portable và bản chạy thử nếu đang mở.

### Cài đè và đối chiếu

Đăng nhập đúng tài khoản Windows cũ, chạy bộ cài mới và giữ cùng phạm vi, đường dẫn cài đặt. Mở ứng dụng, chọn đúng tuần từng có việc. Kiểm tra tên môn, trạng thái hoàn thành, màu nền, thứ tự cột và thư mục sao lưu. Nếu đã khớp, tiếp tục sử dụng.

### Hồ sơ nằm ở đâu?

Nhấn Windows + R và nhập %APPDATA%\DailyPlan_V2_App để mở hồ sơ mặc định. Tệp kế hoạch là dailyplan_v2_grid_data.json. Các bản cài đặt, Portable và phát triển dùng chung hồ sơ mặc định trên cùng tài khoản. Chỉ mở một bản tại một thời điểm.

> Nếu thấy lịch trống sau nâng cấp, hãy kiểm tra tài khoản và tuần đang xem. Giữ bản sao của hồ sơ hiện có trước khi nạp lại JSON.

<a id="muc-2"></a>

## 2. Bắt đầu với lịch tuần

Tạo một công việc, đặt giờ và kiểm tra kết quả trong vài phút.

### Chọn tuần cần lập kế hoạch

Nhấn Alt + 1. Dùng hai mũi tên để lùi hoặc tiến một tuần, hoặc chọn ngày trên lịch nhỏ. Nhấn Hôm nay hay Alt + 0 để trở về tuần hiện tại. Kiểm tra khoảng ngày khi tuần đi qua hai năm.

### Đọc bảng tám ô

Ô Việc gấp chứa lịch nhỏ, tiến độ và các việc cần xử lý chưa gắn ngày. Bảy ô còn lại tương ứng thứ Hai đến Chủ nhật. Nhấn biểu tượng mở rộng ở góc thẻ để tập trung vào một ngày.

### Thử nhập một việc

Chọn dòng trống của thứ Ba, gõ Ôn bài chương 2 rồi nhấn Enter. Gán loại việc, đặt giờ bắt đầu 19:00 và kết thúc 20:00. Nhấn Alt + 2 để xem khối việc ở cột thứ Ba. Quay lại lịch tuần, tích ô vuông để ghi nhận hoàn thành.

### Tìm lại nhanh

Nhấn Ctrl + K để tìm việc trong tuần, môn học, mục tiêu hoặc lệnh. Chọn kết quả phù hợp. Muốn xem lại thao tác đã thực hiện, mở Lịch sử bằng Ctrl + H.

> Vòng tròn trong ô đầu là tiến độ tuần. Mỗi thẻ ngày còn có bộ đếm và thanh tiến độ riêng.

<a id="muc-3"></a>

## 3. Chỉnh sửa và sắp xếp công việc

Nhập nhanh, định dạng từng dòng và xử lý nhiều việc cùng lúc.

### Sửa trong ô hoặc trên thanh nhập

Chọn ô để hiện ngày và dòng trên thanh nhập nhanh. Các trường tên, loại và giờ đi theo thứ tự cột của bảng. Enter xác nhận và đi xuống, Esc hủy phần đang gõ. Dùng mũi tên để di chuyển khi đã kết thúc nhập.

### Định dạng và sắp xếp

Dùng thanh công cụ để đổi kiểu chữ, cỡ, màu chữ, màu nền, căn lề hoặc gạch ngang. Chọn Giờ hoặc Loại trên thẻ ngày để sắp lại danh sách. Ctrl + F1 ẩn hoặc hiện thanh định dạng và nhập nhanh.

### Làm việc theo nhóm

Chọn nhiều việc để dùng thanh tác vụ nhóm. Có thể chuyển ngày, gán mục tiêu, tô màu, đánh dấu xong hoặc xóa. Dùng Ctrl + C, X, V để sao chép, cắt, dán. Có thể dán nhiều dòng từ bảng tính. Kiểm tra vị trí bắt đầu và kết quả sau khi dán.

### Lặp và nhắc riêng

Mở các nút cạnh tên việc để đặt nhắc riêng hoặc bật lặp từ thứ Hai đến Chủ nhật trong tuần. Nhấn lại biểu tượng lặp để hủy. Với dòng khóa do TKB tạo, chỉnh môn hoặc dùng ngoại lệ cho buổi học.

> Bỏ đánh dấu chỉ đặt lại trạng thái hoàn thành. Xóa tuần có thể loại bỏ nhiều việc. Hãy sao lưu trước và đọc kỹ hộp xác nhận.

<a id="muc-4"></a>

## 4. Lịch theo giờ và khay chờ

Dùng trục thời gian để phân bố công việc quanh các buổi học.

### Xếp việc chưa có giờ

Nhấn Alt + 2 rồi B để mở khay chờ. Kéo việc cần xếp sang cột ngày tại giờ mong muốn. Kiểm tra tên và thời lượng. Chọn một việc cá nhân đã xếp rồi nhấn U để gỡ giờ, đưa về khay chờ.

### Đổi thời gian

Kéo thân khối để dời lịch, kéo mép khối để đổi thời lượng. Mở trình sửa để nhập giờ chính xác, sau đó lưu. Nếu hai khối trùng giờ, so sánh giờ bắt đầu và kết thúc rồi dời việc cá nhân sang khoảng trống.

### Đọc đúng thời lượng

Khi giờ kết thúc để trống hoặc trùng giờ bắt đầu, lịch dùng thời lượng mặc định 60 phút. Với dữ liệu có giờ kết thúc sớm hơn giờ bắt đầu, kiểm tra xem việc có kéo dài qua nửa đêm hay không.

### Điều chỉnh tầm nhìn

W chuyển giữa 06:00–23:00 và đủ 24 giờ. Z và Shift + Z thay đổi mức thu phóng. Tab và Shift + Tab chuyển giữa các khối. Nhấn Ctrl + Z để hoàn tác nếu vừa kéo sai.

> Không thấy việc lúc 04:30? Nhấn W để mở đủ ngày. Nếu việc chưa có giờ, tìm trong khay chờ.

<a id="muc-5"></a>

## 5. Tạo và quản lý thời khóa biểu

Thiết lập một lịch cho mỗi học kỳ rồi bật đồng bộ với lịch tuần.

### Chọn hoặc tạo TKB

Nhấn Alt + 3. Dùng hàng Chuyển nhanh TKB để chọn lịch cần sửa hoặc nhấn Thêm TKB. Đặt tên dễ phân biệt, học kỳ và năm học. Chọn giờ bắt đầu tiết 1 và số phút mỗi tiết.

### Xác định phạm vi

Chọn Theo tuần học để đặt ngày bắt đầu học kỳ và tuần đầu, tuần cuối. Chọn Theo khoảng ngày nếu lịch chỉ áp dụng giữa hai mốc ngày. Kiểm tra ngày thực tế trước khi điền môn.

### Thêm môn theo thứ và ca

Tìm giao điểm giữa cột thứ và hàng sáng, chiều hoặc tối. Nhấn Thêm môn, nhập thông tin và xác nhận. Dùng nút trên thẻ môn để sửa, sao chép, cắt, chuyển hoặc xóa. Kiểm tra lại tiết sau khi đổi ca.

### Bật đồng bộ và lưu

Bật Đang kích hoạt (Đồng bộ) cho lịch cần hiện trong kế hoạch. Nhấn Lưu TKB hoặc Ctrl + S sau khi chỉnh sửa. Chọn đúng tuần rồi mở lịch tuần và lịch theo giờ để đối chiếu.

> Có thể quản lý nhiều TKB. Nếu thấy buổi học trùng, kiểm tra các lịch đang cùng kích hoạt và thời gian áp dụng của từng lịch.

<a id="muc-6"></a>

## 6. Tuần học kỳ và tuần ISO

Phân biệt số tuần của trường với số tuần trên lịch năm.

### Đặt tuần 1

Mở Tuần học kỳ từ nút cạnh số tuần. Chọn TKB trong mục Hiển thị tuần của hoặc chọn mốc chung cho các lịch chưa có ngày riêng. Nhập tên, ngày bắt đầu và xem trước tuần 1, tuần 2. Tuần chứa ngày được chọn tính từ thứ Hai đến Chủ nhật.

### Đọc khoảng ngày

Ví dụ, chọn ngày 07/04/2027 thì tuần 1 là 05/04/2027 – 11/04/2027, tuần 2 là 12/04/2027 – 18/04/2027. Lịch từ tuần 1 đến hết tuần 15 trong ví dụ này kết thúc vào Chủ nhật 18/07/2027.

### Chọn cách hiển thị

Chọn tuần năm ISO, tuần học kỳ hoặc cả hai. Nhấn Lưu để giữ tuần đang xem hoặc Lưu và đến tuần 1 để nhảy tới đầu kỳ. Trong TKB, kiểm tra mốc riêng của lịch đang chỉnh trước khi dùng số tuần lẻ, chẵn.

### Khi tuần đi qua năm mới

Ngày 01/01/2027 vẫn thuộc tuần ISO 53 của năm 2026, từ 28/12/2026 đến 03/01/2027. Tuần ISO 1 năm 2027 bắt đầu ngày 04/01. Nếu không có mốc riêng hoặc mốc chung, lịch theo tuần dùng tuần ISO.

> Chỉ thay cách hiển thị khi muốn đổi nhãn. Thay ngày bắt đầu có thể dịch các buổi học và đổi tuần trực tuyến.

<a id="muc-7"></a>

## 7. Môn học và B-Learning

Đặt quy luật lặp, phòng, giảng viên và đường dẫn lớp học.

### Khai báo môn

Nhập tên, mã học phần, tiết học, phòng và giảng viên. Chọn hình thức học. Dùng ghi chú cho thông tin bổ sung. Kiểm tra giờ quy đổi từ tiết và thêm thông tin thực hành nếu môn có phòng hoặc giảng viên riêng.

### Chọn tuần học

Chọn Hàng tuần, Tuần lẻ, Tuần chẵn hoặc Tùy biến. Ví dụ 1-8, 10, 12 áp dụng cho tám tuần đầu, thêm tuần 10 và 12. Giữ các số trong phạm vi TKB. Điền các tuần thực hành và phòng Lab nếu có.

### Thiết lập lớp kết hợp

Chọn B-Learning và điền các tuần trực tuyến, ví dụ 2, 4, 6, 8-12. Dán đường dẫn Meet, Teams hoặc Zoom vào ô link lớp học. Xác nhận phần môn rồi nhấn Lưu TKB.

### Đối chiếu màu

Trong bảng TKB, thẻ B-Learning màu tím biểu thị cả môn. Trên lịch áp dụng, buổi trực tuyến theo màu xanh dương và buổi lý thuyết theo màu lý thuyết. Buổi thực hành dùng màu xanh lá. Đọc thêm nhãn để biết hình thức khi đã đổi giao diện.

> Thử mở hai tuần liên tiếp, một tuần trực tuyến và một tuần học tại lớp. Chọn buổi trực tuyến có link rồi nhấn O để mở lớp.

<a id="muc-8"></a>

## 8. Ngoại lệ và buổi học bù

Thay đổi một buổi mà vẫn giữ lịch học các tuần khác.

### Chọn đúng buổi

Lưu TKB trước. Trong Lịch tuần, chọn dòng môn đang khóa và dùng nút ngoại lệ cạnh tên môn hoặc nhấn S. Đọc lại ngày, giờ và tên môn trong cửa sổ. Thay đổi lặp lại nhiều tuần nên được sửa trong môn gốc.

### Đổi hình thức hoặc phòng

Chọn Trực tuyến để dán link riêng. Để trống nếu dùng link có sẵn của môn. Chọn Trực tiếp, Lý thuyết hoặc Thực hành khi hình thức thay đổi. Với Đổi phòng, nhập phòng mới rồi nhấn Lưu thay đổi.

### Ghi nhận nghỉ

Chọn Trường báo nghỉ khi lớp được nghỉ chung. Chọn Nghỉ cá nhân khi bạn vắng. Kiểm tra số buổi nghỉ trên tổng số buổi và cảnh báo khi tỷ lệ đạt 20%. Đối chiếu thêm quy định của trường.

### Thêm và bỏ buổi bù

Chọn Học bù, đặt ngày trong phạm vi TKB cùng giờ bắt đầu và kết thúc khác buổi gốc. Chọn Học bù trực tuyến để nhập link nếu cần. Nhấn Thêm buổi bù. Buổi gốc vẫn còn. Mở lại buổi bù và chọn Bỏ buổi bù nếu tạo nhầm.

> Để hủy một thay đổi của buổi gốc, chọn Theo TKB rồi Khôi phục lịch gốc. Xem lại cả Lịch tuần và Lịch theo giờ.

<a id="muc-9"></a>

## 9. Mục tiêu năm và bốn quý

Nối từng việc trong tuần với một mục tiêu dài hạn.

### Tạo lĩnh vực và mục tiêu

Nhấn Alt + 4, chọn năm, nhấn Thêm lĩnh vực và đặt tên, màu đại diện. Trong lĩnh vực, thêm loại việc hoặc mục tiêu, ví dụ Đọc 12 cuốn sách. Gán loại này cho các việc liên quan trên lịch tuần.

### Quý 1, 2, 3, 4 là gì?

Q1 là tháng 1–3, Q2 là tháng 4–6, Q3 là tháng 7–9 và Q4 là tháng 10–12. Khi sửa mục tiêu, chọn quý tương ứng. Bộ lọc quý lọc mục tiêu theo nhãn đã gán. Chọn Tất cả để xem cả các mục tiêu dùng chung.

### Ghi nhận tiến độ

Đánh dấu mục tiêu hoàn thành hoặc dùng nút cộng, trừ cho mục tiêu số lượng. Ghi nhận xét ở cột Tự đánh giá. Mở danh sách việc kèm ngày để kiểm tra những việc đang góp vào mục tiêu.

### Đọc tổng quan năm

So sánh nhịp độ mục tiêu với thời gian đã qua. Xem khối lượng theo tháng và tiến độ theo lĩnh vực. Nhấn một ô trong bản đồ nhiệt để chuyển tới tuần đó. Dấu sao đánh dấu tuần giao năm.

> Số việc cả năm vẫn phản ánh năm đang chọn. Để xem riêng hoạt động trong ba tháng, vào Báo cáo tiến độ và chọn Quý.

<a id="muc-10"></a>

## 10. Đọc báo cáo tiến độ

Từ một chỉ số tổng hợp, tìm lại việc cần hoàn thành.

### Chọn khoảng cần xem

Nhấn Alt + 5. Chọn Tuần, Tháng, Quý, Học kỳ hoặc Năm. Dùng mũi tên để xem kỳ liền trước hoặc sau, nhấn Hiện tại để quay lại. Đọc cả ngày đầu và ngày cuối, nhất là với học kỳ.

### Hiểu các chỉ số

Xem điểm tổng hợp trên thang 100 và mức thay đổi khi có kỳ đối chiếu. Đọc thêm tỷ lệ hoàn thành, số khung giờ từ 45 phút, độ phủ lịch và tổng quỹ thời gian. Đây là số liệu dựa trên công việc đã nhập.

### Xem nguồn công việc

So sánh các cột theo thời gian và xem phân bổ theo lĩnh vực. Đối chiếu việc cá nhân với ca học TKB, việc gấp chưa có ngày, buổi trường cho nghỉ và nghỉ cá nhân. Xem danh sách cần xử lý, nhấn mục có liên kết để tới vị trí sửa.

### Khi báo cáo trống

Kiểm tra kỳ đang lọc, chuyển sang kỳ khác hoặc dùng nút về lịch tuần. Thêm một việc có ngày rồi quay lại. Nếu thiếu ca học, kiểm tra lịch đang kích hoạt, tuần được chọn và ngoại lệ.

> Để đánh giá một tuần, hãy xem cả số việc hoàn thành và khung giờ đã xếp. Việc chưa có giờ cần được kiểm tra riêng.

<a id="muc-11"></a>

## 11. Tùy chỉnh giao diện

Đổi màu, bố cục và chữ theo đúng phần muốn chỉnh.

### Mở bảng tùy chỉnh

Nhấn F2 hoặc chọn Giao diện. Dùng ô tìm nhanh để tìm cài đặt. Ctrl + T đổi sáng và tối. Trong thẻ Màu, thử một mẫu trước khi tinh chỉnh màu nền ứng dụng, thẻ và chữ.

### Phân biệt nền và từng khối

Dùng Chọn khối rồi nhấn đúng phần trên màn hình. Đọc tên đối tượng đang chọn. Ở Khối và Phần tử, chỉnh nền, viền, độ bo hoặc thông số có sẵn cho đối tượng đó. Muốn đổi nền một ô riêng, chọn ô và dùng nút tô màu trên thanh định dạng.

### Bố cục và phông chữ

Chỉnh chiều cao dòng, kích thước và thứ tự cột để bảng vừa cửa sổ. Mở thẻ Chữ để chọn phông, cỡ chữ và phông tùy chỉnh nếu cần. Kiểm tra cả dòng có tiêu đề dài, chữ có dấu và thanh nhập nhanh.

### Giữ lại mẫu ưa thích

Trong Bộ giao diện đã lưu, đặt tên rồi nhấn Lưu mới để dùng lại. Dùng So sánh khi thử màu, Hoàn tác để lùi thay đổi. Trước khi Đặt lại, xuất một bản JSON nếu muốn giữ giao diện hiện tại.

> Thẻ Dữ liệu tập hợp phần nhắc lịch, sao lưu, cài đặt tuần và các lệnh xuất. Sao lưu JSON toàn bộ có kèm cài đặt giao diện.

<a id="muc-12"></a>

## 12. Thông báo và nhắc lịch

Đặt thời điểm, chọn nơi hiển thị và kiểm tra âm báo.

### Bật nhắc lịch

Nhấn biểu tượng chuông để mở bảng nhanh. Vào phần tùy chỉnh thông báo hoặc mở F2, chọn Dữ liệu và mở bảng tùy chỉnh thông báo. Bật nhắc lịch. Thử một trong ba chế độ Chuẩn hằng ngày, Nhẹ nhàng tập trung hoặc Không bỏ lỡ.

### Chọn sự kiện cần nhắc

Đặt thời gian báo trước riêng cho việc cá nhân và lịch học. Có thể thêm nhắc đúng lúc bắt đầu, trước khi hết giờ và nhắc nghỉ buổi tối. Kiểm tra ngày và giờ đã gán cho việc.

### Nhắc riêng một việc

Chọn dòng việc rồi bấm chuông hoặc mốc phút đã lưu. Chọn 5, 15, 30, 60 phút hoặc nhập từ 1 đến 180 phút và bấm Lưu. Không báo tắt nhắc cho việc này. Mặc định dùng lại thiết lập chung. Nhấn Esc để đóng.

### Chọn nơi nhận

Bật thẻ trong ứng dụng, thẻ nổi trên màn hình hoặc thông báo của hệ điều hành. Chọn góc đặt thẻ và tùy chỉnh kiểu thẻ. Chọn âm có sẵn hoặc tải âm từ máy, chỉnh âm lượng và nhấn Xem thử để kiểm tra.

### Tạm ngưng khi bận

Trong bảng chuông, chọn Không làm phiền trong 30 phút, 1 giờ, 2 giờ hoặc hết hôm nay. Tắt chế độ này để nhận lại. Khi thẻ nhắc xuất hiện, dùng nút hoãn nếu cần nhắc lại. Xem lịch sử thông báo để kiểm tra các nhắc việc đã nhận.

### Giữ ứng dụng chạy nền

Bật tùy chọn thu xuống khay khi đóng nếu cần nhận nhắc lúc cửa sổ chính đã ẩn. Mở lại từ biểu tượng cạnh đồng hồ. Chọn Thoát hoàn toàn trong menu khay khi muốn kết thúc ứng dụng hoặc trước khi cập nhật.

> Nếu không nhận thông báo, thử Xem thử, kiểm tra giờ, nguồn nhắc, chế độ Không làm phiền, quyền thông báo Windows và biểu tượng ứng dụng trong khay.

<a id="muc-13"></a>

## 13. In PDF và xuất lịch

Chọn định dạng theo cách bạn muốn sử dụng dữ liệu.

### PDF để in và gửi

Nhấn Ctrl + P hoặc In PDF. Chọn màn hình cần xuất, khổ A4 hoặc A3, hướng dọc hoặc ngang. Điều chỉnh tỷ lệ, thử Vừa 1 trang nếu cần. Duyệt Từng trang hoặc Tất cả trang, kiểm tra tổng số trang rồi xuất và mở tệp để kiểm tra.

### Excel để tổng hợp

Mở Tệp và chọn xuất bảng tính Excel (.xlsx) cho tuần đang xem hoặc toàn bộ. Có thể dùng F2, thẻ Dữ liệu, chọn phạm vi rồi nhấn Xuất (.xlsx). Mở bảng để lọc, tổng hợp và chia sẻ thông tin đã chọn.

### CSV để trao đổi dữ liệu

Trong thẻ Dữ liệu chọn phạm vi xuất, nhấn Xuất (.csv). Nếu ứng dụng bảng tính hiển thị sai tiếng Việt, dùng lệnh nhập từ tệp văn bản với mã hóa UTF-8. Kiểm tra các trường ngày và giờ trước khi phân tích.

### iCalendar để đưa sang lịch khác

Chọn Xuất (.ics) cho tuần hoặc toàn bộ. Trong ứng dụng lịch đích, mở chức năng nhập tệp iCalendar, chọn lịch đích và kiểm tra một vài sự kiện có giờ. Nhập lại cùng tệp có thể tạo sự kiện trùng.

### Chọn đúng phạm vi

Trước khi chia sẻ, kiểm tra nội dung công việc, môn học, phòng và liên kết lớp trực tuyến. Chỉ xuất tuần đang xem khi người nhận chỉ cần một tuần. Tệp đã xuất phản ánh thời điểm tạo, hãy xuất lại sau khi sửa lịch.

> Muốn chuyển máy và giữ cả kế hoạch, TKB cùng giao diện, hãy dùng bản sao lưu JSON. PDF, Excel, CSV và ICS dùng cho in, xem hoặc trao đổi.

<a id="muc-14"></a>

## 14. Lưu, sao lưu và khôi phục

Phân biệt lưu công việc đang làm với tạo một bản có thể quay lại.

### Lưu công việc hiện tại

Hoàn tất ô đang nhập bằng Enter. Nhấn Ctrl + S và đợi Đã lưu. Trong TKB, dùng Lưu TKB để ghi các thay đổi môn. Nếu ứng dụng báo lỗi ghi, giữ cửa sổ mở, kiểm tra dung lượng và quyền ghi, sau đó thử lưu lại.

### Tạo bản sao chủ động

Nhấn Ctrl + Shift + S hoặc chọn Tệp → Sao lưu toàn bộ dữ liệu (JSON). Đặt tên có ngày và lưu ở nơi riêng, ví dụ ổ sao lưu. Bản này chứa công việc, lĩnh vực, mục tiêu, lịch và cài đặt giao diện. Nên tạo trước khi nhập dữ liệu, cập nhật hoặc đổi máy.

### Theo dõi sao lưu hằng ngày

Vào F2 → Dữ liệu → Sao lưu hằng ngày. Mặc định, các bản nằm trong backups\DailyPlan-Auto bên trong hồ sơ. Dùng Đổi thư mục để chọn nơi khác. Ứng dụng giữ tối đa 14 bản ngày hợp lệ do ứng dụng quản lý. Bản của một ngày có thể được tạo trước lần sửa cuối ngày.

### Nạp lại hoặc chuyển máy

Trên máy đích, sao lưu kế hoạch hiện tại trước. Nhấn Ctrl + O, chọn JSON và so sánh số việc, lĩnh vực, mục tiêu, lịch, năm và thông tin giao diện trong hộp xem trước. Chỉ chọn Thay kế hoạch khi đúng tệp. Sau khi nạp, kiểm tra tuần có dữ liệu và thư mục sao lưu trên máy này.

### Quay lại sau khi nạp nhầm

Bản gốc được giữ trong thư mục recovery của hồ sơ. Lịch sử hoàn tác được xóa sau khi thay kế hoạch. Sao chép tệp cần giữ ra nơi riêng, dùng Ctrl + O để kiểm tra bản phù hợp rồi mới xác nhận.

> Đã lưu xác nhận lần ghi hiện tại. Kiểm tra riêng trạng thái Sao lưu hằng ngày. Nếu có lỗi, sửa thư mục đích hoặc kết nối lại ổ rồi nhấn Thử lại.

<a id="muc-15"></a>

## 15. Xử lý sự cố thường gặp

Ưu tiên giữ bản gốc khi có vấn đề về dữ liệu.

### Ứng dụng báo không đọc được kế hoạch

Chọn Mở thư mục, sao chép toàn bộ hồ sơ sang chỗ khác trước khi sửa. Nếu ổ đĩa vừa kết nối lại, chọn Thử đọc lại. Nếu tệp lỗi, dùng Chọn bản sao, chọn bản JSON tốt, đối chiếu số liệu rồi nhấn Phục hồi. Chọn Thoát nếu chưa chắc.

### Dữ liệu cũ cần chuyển đổi hoặc thiếu lĩnh vực

Đọc nội dung trước khi chọn Sao lưu và chuyển đổi. Nếu mục tiêu xuất hiện trong Cần rà soát ở Mục tiêu năm, xác định đúng lĩnh vực rồi nhấn Liên kết. Xuất lại JSON sau khi kiểm tra. Khi tệp bị từ chối, giữ tệp gốc và thử một bản sao hợp lệ khác.

### Không thấy lịch học hoặc sai hình thức

Kiểm tra ngày, tuần, lịch đang kích hoạt và Lưu TKB. Xem mốc học kỳ riêng, tuần lẻ hoặc chẵn, các tuần trực tuyến, tuần thực hành và ngoại lệ. Với lớp trực tuyến, kiểm tra link của buổi trước rồi đến link mặc định của môn.

### Không thấy việc hoặc bảng bị chật

Về đúng ngày bằng lịch nhỏ. Kiểm tra ô Việc gấp, khay chờ và chế độ 24 giờ. Thử Ctrl + F1, mở rộng thẻ ngày hoặc đưa thu phóng về mặc định trong menu Giao diện. Kiểm tra cỡ chữ, chiều cao dòng và thứ tự cột.

### Thay đổi giao diện ngoài ý muốn

Mở F2, kiểm tra khối đang chọn, dùng Hoàn tác hoặc áp dụng lại bộ giao diện đã lưu. Nếu cần khôi phục giao diện mặc định, sao lưu JSON trước rồi chọn lệnh khôi phục giao diện gốc trong menu Giao diện.

> Khi cần hỗ trợ, ghi lại phiên bản, tuần đang xem, thao tác vừa làm và thông báo lỗi. Che tên cá nhân, đường dẫn lớp học và nội dung riêng trước khi gửi ảnh.

<a id="muc-16"></a>

## 16. Phím tắt Windows

Nhấn F1 hoặc dấu ? để tra cứu ngay trong ứng dụng.

### Chuyển màn hình

- Alt + 1   Lịch tuần     •     Alt + 2   Lịch theo giờ     •     Alt + 3   Thời khóa biểu
- Alt + 4   Mục tiêu năm     •     Alt + 5   Báo cáo tiến độ
- Alt + 0   Tuần hiện tại     •     Ctrl + K   Tìm việc và lệnh

### Lưu và in

- Ctrl + S   Lưu nhanh     •     Ctrl + Shift + S   Sao lưu JSON
- Ctrl + O   Nạp bản sao     •     Ctrl + P   Xem trước và xuất PDF

### Lịch sử và thao tác

- Ctrl + Z   Hoàn tác     •     Ctrl + Y   Làm lại     •     Ctrl + H   Lịch sử
- Ctrl + C / X / V   Sao chép, cắt, dán     •     Delete   Xóa mục chọn

### Bảng và buổi học

- Enter   Xác nhận ô     •     Esc   Hủy     •     Space   Đánh dấu ở ô kiểm
- Ctrl + B / I / U   Đậm, nghiêng, gạch chân
- S   Ngoại lệ của buổi học     •     O   Mở lớp trực tuyến có link

### Lịch theo giờ

- W   Đổi khung giờ     •     B   Khay chờ     •     U   Gỡ giờ của việc cá nhân
- Tab / Shift + Tab   Duyệt các khối     •     Z / Shift + Z   Đổi mức thu phóng

### Giao diện

- F2   Tùy chỉnh     •     Ctrl + T   Sáng hoặc tối
- Ctrl + F1   Ẩn hoặc hiện thanh định dạng và nhập nhanh

> Phím đơn phụ thuộc vào màn hình và mục đang chọn. Hãy kết thúc nhập văn bản trước khi dùng các phím này.
