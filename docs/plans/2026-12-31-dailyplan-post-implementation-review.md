# DailyPlan V2 · Rà soát sau triển khai

Đối chiếu với `36f3a33`, [20 phát hiện ban đầu](./2026-12-31-dailyplan-audit-and-implementation.md) và [kế hoạch A, B, C, D, R, P, E](./2026-12-31-dailyplan-technical-delivery-and-refactor.md). Các lượt thử chỉ dùng hồ sơ giả trong thư mục tạm. Xem thêm [nhật ký theo đợt](./dailyplan-delivery-log.md).

## 1. Chọn ngày bắt đầu và đọc số tuần

Vào **TKB → Thêm TKB → Ngày bắt đầu học kỳ**. Chọn một ngày bất kỳ. Ngay bên dưới có khoảng ngày của hai tuần đầu và số tuần ISO tương ứng. Để sửa, bấm nhãn tuần ở Lịch tuần, Theo giờ hoặc TKB, chọn đúng tên lịch, đổi ngày rồi bấm **Lưu** hoặc **Lưu và đến tuần 1**. Nút Lưu giữ nguyên tuần đang xem. Cũng có thể mở hộp này từ bảng cài đặt.

| Ngày chọn | Tuần 1 của học kỳ | Tuần theo năm ISO | Tuần 2 của học kỳ | Tuần theo năm ISO |
|---|---|---|---|---|
| Thứ Tư 06/01/2027 | 04–10/01/2027 | 1/52 · 2027 | 11–17/01/2027 | 2/52 · 2027 |
| Chủ nhật 03/01/2027 | 28/12/2026–03/01/2027 | 53/53 · 2026 | 04–10/01/2027 | 1/52 · 2027 |

**Năm học và năm ISO là hai thông tin khác nhau.** Ô ngày dùng định dạng ngày/tháng/năm theo ngôn ngữ mặc định tiếng Việt. Khi tạo lịch, ứng dụng gợi ý năm học bắt đầu vào năm của ngày chọn. Riêng Học kỳ 2 và Học kỳ Hè bắt đầu từ tháng 1 đến hết tháng 6, ứng dụng gợi ý năm học bắt đầu từ năm trước. Có thể sửa năm học và tên lịch theo trường. Khi đã có ngày bắt đầu, sửa riêng năm học không dời tuần 1.

Hai lịch trên có thể cùng hoạt động. Trong tuần 04–10/01, lịch thứ nhất đang ở tuần 1 và lịch thứ hai ở tuần 2. Lịch được chọn quyết định nhãn tuần. Để dừng sinh buổi học, dùng công tắc đồng bộ riêng của từng TKB.

- **Theo tuần học** áp dụng nguyên tuần từ thứ Hai đến Chủ nhật. Chọn ngày 06/01 và dạy từ tuần 3 nghĩa là tuần 1 vẫn bắt đầu ngày 04/01, các lớp bắt đầu từ tuần 18/01. Nếu dạy từ tuần 1, buổi thứ Hai 04/01 có thể xuất hiện.
- **Theo khoảng ngày** vẫn đánh số như trên nhưng giới hạn từng buổi theo ngày chính xác. Chọn 06/01 thì không sinh buổi 04/01. Ngày kết thúc được tính vào khoảng học.
- **Hiển thị** có ba lựa chọn gồm cả hai, riêng học kỳ, riêng năm ISO. Khi chưa có mốc, giao diện dùng tuần ISO. Năm ISO có 52 hoặc 53 tuần. Năm của một số ngày đầu tháng Một có thể khác năm ISO. Không quay về tuần 1 sau 52 tuần. Trước hoặc sau khoảng học đã biết có nhãn trạng thái.
- **Ngày đang chọn** điều khiển cả lịch tháng và cột ngày của Theo giờ. Tuần trước và tuần sau giữ cùng thứ. Ví dụ chọn Chủ nhật 03/01/2027 thì lịch nhỏ mở tháng 1/2027, nhãn ISO vẫn ghi tuần 53 của năm 2026. Chuyển sang tuần sau chọn 10/01/2027. Bấm mũi tên trái ở Theo giờ sẽ chọn 09/01, quay lại lưới vẫn giữ ngày này. Cuộn theo tháng từ 31/01 sẽ đến ngày cuối tháng 2. Chọn Hôm nay để theo ngày hệ thống trở lại.
- **Dữ liệu cũ** giữ mốc chung cho các TKB chưa có ngày riêng. Nếu không có mốc chung, các lịch đó dùng tuần ISO. Đặt ngày riêng cho từng lịch cũ trước khi so sánh. Đổi mốc có thể thay đổi các buổi tuần lẻ, tuần chẵn, tuần chỉ định. Ngoại lệ và trạng thái đã lưu gắn với năm, tuần ISO thực tế. Không tự dời lịch sử sang ngày khác.

Nguyên nhân trước đây là phép chia dư 52, mốc tự suy từ tuần trong năm khi tạo TKB và việc sử dụng cùng một ngày cho cả nhãn tuần lẫn lịch chưa đặt mốc. Hiện `calculateAcademicWeek` lấy chênh lệch giữa hai thứ Hai UTC, chia cho 7 ngày rồi cộng 1. `Schedule.startDate` lưu chính ngày chọn, `weekScheduleId` chỉ chọn lịch để hiển thị. `weekLabels` phục vụ nhãn, `syncSchedulesToWeek` sinh buổi theo từng TKB và `resolveSemesterDates` giới hạn báo cáo và xuất tệp. Khóa dữ liệu tuần vẫn dùng năm và số tuần ISO.

## 2. Rà soát lại mã và luồng thao tác

| Mã | Vấn đề và thay đổi đã đối chiếu | Nơi kiểm tra lại |
|---|---|---|
| 01, 02 | Đọc lỗi dừng ghi. Ghi tệp tạm cùng thư mục, đồng bộ và đổi tên trước khi cập nhật RAM. Nhập có xem trước, xác nhận, bản gốc và đọc lại. Ký hiệu giờ cũ `--:--` được chuyển sang trống sau xác nhận. Dữ liệu mơ hồ phải đối chiếu, không tự bỏ bản ghi. | `electron/db.ts`, `profile.ts`, `planSchema.ts`, `databaseSuite.ts` |
| 03, 05 | Hủy nhận focus trước khi xóa. Phím tắt xét hộp thoại, trường nhập và trạng thái ghép chữ. Cắt chỉ đánh dấu nguồn, dán theo ID và vị trí. Enter chốt một lần, Escape trả bản trước. | `ConfirmDialogModal.tsx`, `keyboardScope.ts`, `useTaskClipboard.ts`, `GridSheetTable.tsx` |
| 04, 12 | Xung đột so theo ngày. Cảnh báo trùng ca học tra các buổi thực tế của kỳ, không ghép môn của hai học kỳ rời nhau. Dời việc có danh sách xem trước và xác nhận lại phạm vi. | `reportActions.ts`, `useReportTargets.ts`, `productivityAdvisor.ts`, `BentoAnalyticsDashboard.tsx` |
| 06, 07, 08 | Việc mới tách khỏi nhóm môn. Giữ chỗ lớp, cấp dòng trống và lưu nhóm cùng điểm. Tắt lặp giữ bản đã xong, việc gấp và việc chuyển sang tuần khác. Lịch sử có phiên bản, giới hạn 60 bước và kiểm tra dữ liệu trước phát lại. | `gridTasks.ts`, `recurringTaskService.ts`, `planChanges.ts`, `useActionHistory.ts` |
| 09, 13 | Ngoại lệ có năm và ID môn. Buổi bù độc lập, nghỉ học tách khỏi mẫu số. Việc gấp chưa ngày hiện riêng, việc có ngày tính theo kỳ. Dùng ID lịch và môn để nối mục tiêu, tổng hợp nhiều tuần từ ngày thực. | `scheduleSync.ts`, `periodAnalytics.ts`, `yearlyHeatmap.ts`, `scheduleYearlySync.ts` |
| 10, 11 | Desktop lên lịch trong main. Kiểm tra lại trạng thái sau hẹn, giờ yên tĩnh, việc bị tắt nhắc. Phân công nơi phát âm, đổi ngày cập nhật chuông. | `electron/notifications.ts`, `notificationScheduler.ts` và bộ kiểm thử nhắc |
| 14 | Đợi lưu xong mới lấy dữ liệu xuất. CSV, Excel và lịch đều có phạm vi tuần hoặc tất cả. Lịch thiếu mốc cần khoảng xuất. PDF dùng ảnh chụp dữ liệu, chờ phông và thu dọn trang in. | `useFileExport.ts`, `exportRows.ts`, `taskColumns.ts`, `PrintSession.tsx` |
| 15, 16 | Tự sao lưu theo ngày, giới hạn 14 bản đã xác minh trong thư mục riêng. Tách cấu hình đích khỏi dữ liệu nhập. Hai preload chạy sandbox, kênh tệp giới hạn định dạng và hộp thoại đích. | `electron/backups.ts`, `ipcHandlers.ts`, `src/types/global.d.ts` |
| 17, 18 | Tách phần tính và ghi, tải khi cần, bật kiểm tra biến thừa, khai báo kiểu cho drawer, điều hướng và kéo thả. Kiểm tra bộ chạy theo hệ điều hành và phiên bản, dừng nếu sửa không thành công. | `tsconfig.json`, `vite.config.ts`, `scripts/ensure-platform.cjs`, `electron-builder.json5` |
| 19, 20 | Giữ 4×2, co giờ và nhóm, tên môn xuống dòng. Bảng mục tiêu năm dùng cuộn chung và đổi số cột. Điều hướng tuần ở các màn hình dùng tuần, tìm kiếm đưa focus tới kết quả, sao lưu nằm trong Tệp. | `HeaderBar.tsx`, `GridRowTitleCell.tsx`, `YearlyPlanView.tsx`, `CommandPaletteModal.tsx`, `MenuBarMenus.tsx` |

### Những lỗi phát hiện khi trực tiếp sửa TKB

| Tình huống | Nguyên nhân | Cách xử lý và kết quả |
|---|---|---|
| Sửa TKB, đổi tab, quay lại bị mất dữ liệu dù góc trên báo đã lưu | Dữ liệu đang sửa nằm trong màn hình bị tháo khi chuyển tab. Lệnh lưu chỉ đợi hàng đợi ghi và cài đặt | `useScheduleDraft` giữ một bản nháp ở cấp ứng dụng. Trạng thái **TKB chưa lưu** theo người dùng qua các tab. **Lưu TKB** hoặc **Ctrl+S** ghi cả tên, ngày và danh sách môn. So khớp lịch gốc trước khi ghi để tránh đè phiên bản mới hơn |
| Thu nhỏ lịch, chuyển sang lịch khác, xuất tệp hoặc thoát giữa lúc sửa | Các đường rời màn hình xử lý khác nhau | Thu nhỏ hoặc đổi TKB hỏi trước khi bỏ bản nháp. Xuất tệp hỏi lưu trước. Khi thoát, chọn ở lại để hoàn tất biểu mẫu và lưu. Bản nháp chỉ ở RAM, chưa có phục hồi sau khi tắt tiến trình đột ngột |
| Thêm môn phải nhập trong ô hẹp, nhấp bên ngoài làm mất nội dung | Mỗi ô chỉ rộng bằng một cột và bắt sự kiện chuột trên toàn tài liệu | Hộp thoại có tên thứ và ca học, co theo cửa sổ, hỗ trợ Esc. Chọn **Thêm vào TKB** rồi lưu lịch. Giữ trạng thái tạm nghỉ khi sửa thông tin khác |
| Chọn tuần chẵn hoặc lẻ bị thiếu buổi sau tuần 20 | Nút tạo danh sách thực hành và học trực tuyến cố định từ 1 đến 20 | Dùng tuần đầu và cuối môn, kiểm tra môn 1–25 cho ra cả tuần 22 và 24. Lịch tùy chọn cần ít nhất một tuần trong khoảng môn |

### Những lỗi khi chuyển tuần và đổi mức thu phóng

- Lịch nhỏ từng dùng tháng của thứ Hai đầu tuần và năm ISO để mở bộ chọn tháng. Nút đổi tuần chỉ đổi độ lệch, còn ngày được chọn vẫn ở tuần cũ. useWeekNavigation nay chỉ giữ một ngày do người dùng chọn hoặc theo Hôm nay. Các phép cộng ngày làm việc trên lịch UTC để tránh lệch khi đổi giờ mùa hè. Theo giờ dùng chung ngày đó, tránh việc mỗi lần vẽ lại đặt lại cột vừa chọn bằng phím.
- Thao tác kéo, khung xem trước, ô bàn phím và chiều cao nền từng giả định 22 px mỗi 15 phút, đủ 24 giờ. Bản hiện tại dùng chiều cao thực tế và giờ đầu, giờ cuối đang hiển thị. Trong khoảng 06–23 giờ, mức 10 px mỗi vạch, khung ngày có 68 vạch, cao 680 px. Việc 08–09 giờ bắt đầu tại 80 px. Kéo thêm 20 px cập nhật đến 09 giờ 30. Đã thử Ctrl+S trên ô nhập, Enter trong lúc ghép chữ, Ctrl+Z hai lần để hoàn tác kéo rồi hoàn tác tạo việc.
- Đã thử cắt, Esc, dán cùng vị trí và cắt lại từ thứ Hai 28/12/2026 đến 04/01/2027. Giữ ID gốc, một lần ghi khi chuyển và một lần hoàn tác khôi phục nguyên dòng. Trước đây Esc trong ô nhập chỉ hủy chữ, lệnh cắt vẫn còn vì ô đã xử lý sự kiện.

## 3. Kiểm chứng hành vi T01–T11

Windows NT 10.0.26300 x64, Ryzen 7 7435HS, 15,7 GiB RAM, Node 22.18.0, npm 10.9.3, Electron 43.8.6. Đã chạy `npm test` với 4 ca nền tảng và 224 ca ứng dụng. `npm run build` qua TypeScript và bốn đầu ra Vite. Không gặp lại cảnh báo gói chính quá lớn hoặc tùy chọn platform.

`scripts/desktop-smoke.cjs` chạy cửa sổ Electron ẩn với React, preload, IPC, tệp JSON và bộ in Chromium thật. Cửa sổ dùng thư mục tạm, chặn HTTP và HTTPS, tắt âm, điều khiển bằng DOM và giao thức gỡ lỗi Chromium. Chọn tệp và xác nhận của hệ điều hành dùng đáp án mô phỏng. Ca thử lỗi đóng chủ động làm `renameSync` thất bại. Kết quả cần là cửa sổ vẫn mở, tệp gốc nguyên vẹn và lưu lại được khi thử lần nữa.

| Ca | Đã kiểm tra | Phần chưa xác nhận trực tiếp |
|---|---|---|
| T01 | Hồ sơ trống, tệp hỏng, tệp tạm dở, lỗi mở, ghi, đồng bộ, đóng, đổi tên. So byte trên đĩa, RAM và sau mở lại. Thử lỗi khi thoát trên desktop. | Mất điện và lỗi phần cứng thật |
| T02 | Hủy nhập, đồng ý nhập, bản trước nhập và phục hồi ngược. Chặn xem trước cũ, thiếu chỗ giả lập, lỗi sau ghi. 16 ngày giả lập giữ 14 bản đã kiểm chứng. Đã đổi thư mục và mở lại sau giao thừa thật. | Duyệt hộp chọn tệp bằng tay, thiết bị lưu trữ rời và máy ngủ qua nửa đêm |
| T03 | Nhập việc chưa giờ, Enter tạo 1 việc cá nhân, Escape giữ bản cũ. Gắn 08–09 giờ từ khay và hoàn tác. Đưa mục tiêu vào thứ Ba đã có môn. | Kéo chuột vật lý giữa màn hình có tỉ lệ khác nhau |
| T04 | Thử ghép chữ tiếng Việt qua Chromium, Enter lúc ghép, chốt chữ và Escape. Dán, hoàn tác, làm lại, tích và mở lại renderer. Lô 100 việc ghi 1 lần, hoàn tác 1 lần. Kiểm thử hàm với dòng bị chiếm, cắt, lặp, dịch qua năm. | Bộ gõ tiếng Việt ngoài ứng dụng và kéo nhóm bằng thiết bị thật |
| T05 | Điểm, thay đổi nhóm, xóa, hoàn tác, vắng, học bù và liên kết. Thử hai lịch khác mốc qua giao thừa, mở lại hộp chọn. Đã thử bỏ chọn đổi nhãn khi tạo lịch, đổi năm học, thêm môn, đóng rồi chọn ở lại, chuyển tab và lưu bằng Ctrl+S. | Tệp lịch cũ không có năm ngoại lệ hoặc sai liên kết cần đối chiếu thủ công |
| T06 | Bấm xung đột thứ Hai đưa focus về đúng ngày. “Gắn giờ” từ báo cáo đưa tới đúng việc. Bộ test hàm kiểm tra thứ Tư, tuần khác, việc đã xong và kỳ trống. | Chưa thử bằng tay mọi tổ hợp qua nửa đêm |
| T07 | 1.805 việc, 0 cặp giả. Thêm 1 giao cắt cho đúng 1 cặp, 3 khoảng lồng nhau cho 3 cặp. Kiểm tra hai khoảng nối đuôi và qua đêm. | Số đo dưới đây chỉ bao gồm tính toán |
| T08 | Kiểm tra logic hẹn lại, giờ yên tĩnh, tắt riêng, lịch nghỉ. Đóng xuống khay, hiện lại, mở lớp phủ, mở và đóng menu hẹn lại 20 lần. Phát sự kiện resume mô phỏng rồi kiểm tra thư mục sao lưu vẫn có đúng một bản trong ngày. | Nghe âm, thông báo hệ điều hành, mất focus và ngủ qua đêm thật |
| T09 | 5 tab tại 1050×700 và 1366×768 sáng/tối, 1920×1080 sáng, 840×560 tối. Chuyển focus bằng tìm kiếm và Tab, Enter khi Hủy giữ nguyên TKB. Thử nhãn kép ở 125%. Dùng Windows UI Automation trên Portable để bấm 5 tab, mở và hủy tạo TKB. | Trình đọc màn hình, DPI hệ điều hành, mọi phối màu tự đặt |
| T10 | Từ Tệp xuất tuần có 5 dòng CSV, 5 dòng Excel ngoài tiêu đề, 4 VEVENT và 1 VTODO. Đối chiếu chuỗi cuối tên dài, nội dung XML và lịch. In A3/A4 dọc/ngang. | Nhập trong ứng dụng lịch người dùng và máy in vật lý |
| T11 | Hai tiến trình Electron tranh cùng khóa hồ sơ thử. Tiến trình thứ hai không lấy được khóa, tệp không đổi. Kiểm tra đường dẫn, launcher và sửa lỗi offline qua mô phỏng. Đã chạy bản thư mục và Portable với đường dẫn hồ sơ có dấu. | Windows → Ubuntu → Windows thật, cài và gỡ NSIS |

### Qua giao thừa trên máy thử, 31/12/2026 – 01/01/2027 (UTC+7)

**T02 và T09.** Mở bản ASAR lúc 23 giờ 55 trong hồ sơ tạm với 4 môn mẫu. Đổi thư mục sao lưu sang thư mục có khoảng trắng và dấu tiếng Việt qua hộp chọn trả lời mô phỏng. Trước giao thừa lịch chọn 31/12, hiện tháng 12 và có đúng một bản sao. Giữ ứng dụng chạy, không đổi đồng hồ, không tải lại trang và không kích hoạt lại cửa sổ. Tệp mới được tạo lúc 00 giờ 00. Lúc 00 giờ 00 phút 02 giây, cả ngày đang chọn lẫn ngày hiện tại đều là 01/01/2027, lịch tháng 1 và tuần ISO vẫn là 53/53 của năm 2026. Tệp ngày cũ giữ nguyên từng byte. Sau khi phát sự kiện resume thử, vẫn đúng hai bản sao. Mở lại cùng hồ sơ xác nhận đúng thư mục, đúng hai bản và tệp kế hoạch không thay đổi. Máy thức suốt phép thử.

**T08.** Ở hồ sơ thử thứ hai, khởi động trước nửa đêm với 5 việc mẫu. Đặt giờ bắt đầu 00 giờ và bật nhắc đúng giờ. Chỉ một việc hợp lệ. Bốn trường hợp còn lại là việc đã tắt nhắc, việc đã xong, việc của ngày trước và buổi học còn sót lại khi đã xóa TKB cuối. Tới 00 giờ 01 phút 04 giây, main đã gửi đúng một thông báo tới renderer vào 00 giờ 00 phút 08 giây ngày 01/01/2027 theo nhịp kiểm tra 30 giây. Tệp cũ từng có thể gây nhắc thừa vì bỏ qua lọc buổi học khi không còn TKB. Đã bỏ nhánh đó. Phiên này tắt âm, lớp phủ và thông báo hệ thống. Đã chạy lại thử nghiệm desktop từ gói sau giao thừa, gồm cả hai preload, tạo và lưu, nhập và xuất, bàn phím, thoát lỗi và thử lại.

## 4. Số đo và đối chiếu giao diện

Mã ứng dụng `dadad5e`. So với bản nền, 164 tệp thay đổi trong `src`, `electron` và `scripts`, thêm 5.791 dòng và bỏ 6.846 dòng, gồm cả kiểm thử. Bộ dựng kiểm tra biến và tham số thừa ở toàn dự án. Đã bỏ kiểu `any` khỏi chữ ký API desktop, năm tab drawer và phần nối điều hướng. Trong CSS còn 463 lần ghi đè so với 471 lúc đầu. Lượt cuối giảm từ 475 xuống 463 bằng cách bỏ kích thước trùng trong JSX, chuyển giá trị theo tùy chọn về quy tắc gốc, giữ chiều cao thanh công thức tự co khi hẹp và bỏ biểu tượng khóa luôn bị ẩn. Nút báo nghỉ hiện khi chọn môn và ẩn khi chuyển sang dòng khác. Không xóa hàng loạt các quy tắc riêng của giao diện và bản in.

| Phép đo | Bản nền | Sau sửa |
|---|---:|---:|
| T07, số cặp trùng giả | 45.645 | 0 |
| T07, trung vị 10 lượt | 227,69 ms | 53,69 ms |
| T07, khoảng dao động | 223,64–240,74 ms | 52,15–68,89 ms |
| JS tham chiếu trực tiếp từ HTML | 702.071 byte | 517.755 byte |
| Cùng các tệp JS khi nén gzip riêng từng tệp | 195.745 byte | 153.851 byte, giảm 21,4% |
| Chiều rộng hữu dụng tên môn tại 1050×700 | 0 px | 110–111 px, đọc 4/4 tên mẫu |
| Chiều rộng hữu dụng tên môn tại 1366×768 | 72 px | 173 px |
| Phần nội dung bảng năm tại 1050×700 | 0–16 px | 73–137 px, cuộn chung |

**Cách đo.** Lấy hai bản từ cùng kho Git local và dựng cùng môi trường. Dữ liệu `reportYearFixture()` trong `reportActionsSuite.ts` đi từ tuần ISO 2 đến 53 của 2026. Gọi `buildPeriodAnalyticsReport` cho năm 2026 hai lần làm nóng, sau đó 10 lượt với `performance.now()`. Lấy trung bình mẫu 5 và 6 sau sắp xếp. Số đo trong nhật ký ở thời điểm C2 là lượt riêng. JS tải đầu gồm index và vendor-icons, không gồm các màn hình tải sau. Đây là số byte của tệp và kích thước nén phục vụ so sánh, không đo lưu lượng mạng.

**Ghi và phản hồi.** Với 10 lô, mỗi lô đổi 100 dấu tích ở cơ sở thử, ghi đúng 10 lần thay tệp. Trung vị lập thay đổi và ghi ở 1.000 việc lần lượt là 0,81 ms và 5,07 ms. Ở 10.000 việc là 3,35 ms và 33,70 ms. Phép đo này gồm `makeChange` và `db.commitChange`, chưa gồm IPC, tính chữ ký lịch sử hay vẽ. Ghi JSON đồng bộ vẫn là chi phí đáng kể ở hồ sơ lớn.

**Khởi động tại `5e327c0` trước lượt dọn CSS.** Dùng bản dựng theo thư mục, chạy xen kẽ 5 tiến trình cho mỗi bản, mỗi lượt một hồ sơ tạm, cùng 4 môn mẫu và chặn mạng. Từ khi nạp main đến khi có API preload và ô nhập, bản nền mất 410, 377, 377, 377, 371 ms, trung vị 377 ms. Bản hiện tại mất 359, 331, 349, 317, 350 ms, trung vị 349 ms. Đây là thời gian trong tiến trình Electron, chưa gồm thời gian giải nén Portable. Bản nền có cảnh báo GPU khi công cụ dừng nhanh ở 4 lượt.

**Lượt kiểm tra gói Windows tại `5e327c0`.** Mở lưới nhập được sau 383 ms tính từ lúc nạp main trong công cụ thử. Với 30 ký tự mô phỏng, P95 tới khung hình kế là 20,9 ms, chưa ghi trong lúc gõ, Enter ghi một lần. Trong 60 giây tắt nhắc, không có lần thay tệp, danh sách interval của renderer trống, không ghi nhận thay đổi DOM tại ô lịch theo dõi. Đây là phép đo một ô, không đếm mọi lần React render. Qua 20 vòng mở rồi đóng xem trước và cài đặt, sau thu gom bộ nhớ, Chrome báo 2 tài liệu và 882 bộ lắng nghe sự kiện trước và sau, số nút từ 1.615 lên 1.616. Không suy diễn từ đây về phiên chạy nhiều ngày.

**Các lỗi thấy khi mở giao diện.** Hộp tạo lịch ban đầu bị che tiêu đề, nút xác nhận vượt đáy ở 1050×700. Đã chuyển sang hộp thoại gốc, để phần nhập tự cuộn và nút ở ngoài vùng cuộn. Cột Chủ nhật trong trình sửa đã hiện đủ ở chiều rộng này. Khi tăng zoom renderer lên 125%, vùng nhìn đo được 841×561 px CSS. Mép phải nút giao diện từng ở 866,55 px, sau khi thu gọn biểu tượng còn 835,60 px. Các lựa chọn tuần vẫn mở được bằng nhãn tuần. Ô ngày gốc có thể theo định dạng của hệ điều hành, dòng diễn giải ngay dưới hiển thị ngày/tháng/năm.

**Đối chiếu sau khi dọn CSS tại 67df35e.** Gói ASAR mới có cùng nội dung với bản dựng ở main, hai preload, HTML, lớp phủ, tất cả JS và CSS. Năm lượt với tùy chọn --packaged --startup-only cho 374, 354, 359, 347, 354 ms, trung vị 354 ms. Lượt mở rộng riêng cho 385 ms. P95 gõ 30 ký tự tới khung hình kế là 7 ms trong lượt này. Cả hai lượt đo P95 đều dưới 50 ms. Không quy chênh lệch giữa hai lượt cho việc sửa CSS. Kết quả nghỉ, ghi, hoàn tác, chuyển tab, in, số nút và bộ lắng nghe lặp lại như trên.

Ở Lịch tuần, chiều rộng chữ của bốn môn đạt 110–111 px tại 1050, 173 px tại 1366, 250 px tại 1920 và 58 px tại 840. Trang không tràn ngang ở cả sáu tổ hợp kích thước và giao diện đã thử. Ảnh tối 840, 1050, 1366 và ảnh sáng 1920 khớp từng byte trước và sau lần dọn CSS. Hai ảnh sáng còn lại có khác biệt điểm ảnh, trong đó thông báo lưu tệp có tên thư mục tạm khác nhau. Đã kiểm tra lại kích thước ô, nút thao tác trên dòng và vùng công thức bằng DOM.

**Lượt giao bản dadad5e.** Năm lượt khởi động phần ứng dụng bên trong ASAR mất 350, 335, 352, 342 và 349 ms, trung vị 349 ms. Lượt mở rộng đo riêng 420 ms, P95 đến khung hình kế 7 ms, 0 lần ghi khi gõ 30 ký tự. Các phép thử 60 giây nghỉ, dán 100 dòng, hành vi thu phóng, in và đóng khi lỗi ghi đều đạt. Kiểm tra lại Excel, tệp lịch, PDF và cửa sổ Portable với đúng bản này.

## 5. Chạy lại và phát hành cục bộ

```powershell
npm test
npm run build
npm run test:desktop
npm run dist:win -- --config.directories.output=release/dailyplan-hoc-ky
$env:DAILYPLAN_CAPTURE = '1'
npm run test:desktop -- --extended --packaged
```

Lệnh đóng gói trên tạo lại thư mục đầu ra của riêng bản này. Các lệnh dist tắt phát hành. Lượt kiểm tra gói nạp `release/dailyplan-hoc-ky/win-unpacked/resources/app.asar` bằng Electron của dự án, kiểm tra main và hai preload. Hai tệp nhận được là `DailyPlan V2 Setup 2.0.0.exe` và `DailyPlan V2 2.0.0 Portable.exe`. Chỉ dùng thư mục `dailyplan-hoc-ky` cho lượt cuối. Các thư mục thử trước có thể chứa bản cũ cùng tên phiên bản.

Ảnh thật của bộ dữ liệu mẫu và hai PDF minh họa nằm trong `release/dailyplan-hoc-ky/kiem-tra`, ngoài Git. Bốn PDF A4 và A3 dọc, ngang đều có 3 trang tương ứng lựa chọn. Đã kiểm tra bằng `pdfinfo`, trích chữ có “HẾT DÒNG” ở cả bốn và xem bản dựng ảnh trang đầu A4 ngang.

**Đối chiếu ngoài ứng dụng.** Mở bản xuất tuần bằng Excel 16 trong phiên riêng, chỉ đọc. CSV và XLSX đều có 6 hàng kể cả tiêu đề, 12 cột. Đối chiếu năm, tuần, thứ, tiêu đề, lĩnh vực, nhóm, trạng thái, nguồn và ghi chú từng dòng. Ngày cuối là 01/01/2027. Dùng ical.js 2.2.1 trong thư mục thử riêng để đọc ICS. Bốn sự kiện có một buổi nghỉ, ba báo thức, kèm một việc chưa giờ. Kiểm tra bổ sung hai việc 23 giờ 30 ngày 31/12/2026 kết thúc đúng 0 giờ và 0 giờ 30 ngày 01/01/2027, giữ dấu tiếng Việt và dấu câu. Thư mục kiem-tra có cả ba tệp mẫu.

**Kiểm tra tệp chạy.** Đã chạy các lệnh dist cho dir, win và portable. Lượt portable riêng dùng chế độ không nén để kiểm tra quy trình. Hai tệp bàn giao lấy từ dist:win. 7-Zip kiểm tra cả hai tệp thành công. Chạy bản thư mục và bản Portable trực tiếp với cờ --user-data-dir trỏ tới đường dẫn tuyệt đối của hồ sơ thử. Nếu không có cờ, ứng dụng vẫn dùng DailyPlan_V2_App như cũ. Hai lượt chạy Portable ở `5e327c0` đều tạo một bản sao trong hồ sơ mới sau khoảng 5,3 giây tính từ khi chạy tệp, đóng bằng thông điệp cửa sổ và trả mã 0. Windows UI Automation đọc được nhãn ngày, tháng, năm theo đúng thứ tự trong biểu mẫu.

Lượt Portable tại dadad5e qua chuyển cả năm tab, mở rồi hủy tạo TKB, đọc các trường ngày, đóng cửa sổ và kiểm tra dữ liệu còn bốn môn mẫu, không có việc cá nhân, đúng một bản sao trong ngày. Khi đọc trực tiếp phần 7z bên trong hai EXE, 7-Zip báo còn dữ liệu phía sau khối nén. Đã trích riêng DailyPlan V2.exe và resources/app.asar từ mỗi gói. Cả hai tệp đều khớp theo SHA-256 với bản thư mục. Kiểm tra riêng ASAR với bản dựng cũng khớp main, preload, HTML, JS, CSS và lớp phủ. Kết quả này chưa xác nhận các bước cài và gỡ của NSIS.

| Tệp bàn giao | Số byte | SHA-256 |
|---|---:|---|
| DailyPlan V2 2.0.0 Portable.exe | 97.612.456 | 934CC974E4B5D5F6DBEFE0E68DBB1C9CDE0F28E8CBA4F3B294B40FECFACE3783 |
| DailyPlan V2 Setup 2.0.0.exe | 97.807.557 | 881EE30B1F134D6E706A024384AD7EC1445FDB88E93670EE12A456EC10478B06 |

**Mức sẵn sàng.** Có bản Windows để thử cục bộ. Chưa đủ bằng chứng để duyệt phát hành trên cả hai hệ điều hành. Máy này không có Ubuntu trong WSL. Kiểm tra tiếp trên hồ sơ thử theo thứ tự dưới đây.

1. Cài, chạy và gỡ NSIS trên máy thử. Mở hai lần, thử tắt khay và thoát. So sánh dữ liệu trước và sau khởi động lại. Dùng hồ sơ riêng để tránh chạm kế hoạch thật.
2. Kiểm tra ba kênh nhắc, âm lượng, tắt từng việc, hẹn lại, mất focus và ngủ qua nửa đêm. Mỗi lượt hợp lệ chỉ có một âm. Thử IME, đọc màn hình, kéo thả, phím hủy và DPI thật.
3. Thực hiện Windows → Ubuntu → Windows trên ổ dùng chung. Chạy lại test, build và desktop, kiểm tra quyền chạy và tray trên từng OS. Cấu hình bộ chạy theo OS không đồng bộ dữ liệu cá nhân giữa hai hồ sơ.
4. Nhập ICS vào ứng dụng lịch trên hồ sơ thử, kiểm tra tiếng Việt, ngày giao năm, buổi hủy, việc chưa giờ và báo thức. Đối chiếu máy in với bản PDF đã xác minh.

**Nếu cần quay lại.** Trước khi thử trên hồ sơ thật, xuất bản JSON và giữ một bản độc lập ngoài thư mục luân phiên. Khi nhập, kiểm tra số việc, mục tiêu, lịch và năm trước xác nhận. Nếu cần phục hồi, dùng bản trước nhập trong `recovery` hoặc bản JSON đã giữ. Nếu phải quay về bản chương trình cũ, dùng bản dữ liệu cùng thời điểm để tránh diễn giải sai mốc mới. Không xóa hồ sơ hiện tại hoặc đặt lại lịch sử Git để quay lui.
