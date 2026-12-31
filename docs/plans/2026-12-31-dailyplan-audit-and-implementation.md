# DailyPlan V2 · Rà soát hệ thống và kế hoạch cải thiện

Ngày 31/12/2026 · Mốc đối chiếu `36f3a33` · Nhánh `feature/notifications-linkages-and-refactor`

[Bản rà soát sau triển khai](./2026-12-31-dailyplan-post-implementation-review.md) ghi nhận những gì đã sửa, cách dùng tuần học kỳ và kết quả kiểm thử. Phần bên dưới mô tả phiên bản ban đầu.

**Ưu tiên đầu tiên là bảo vệ kế hoạch đã nhập.** Một tệp lỗi có thể bị thay bằng ba việc mẫu. Ngay cả khi cả hai cách ghi đều thất bại, giao diện vẫn có thể báo thành công. Sau khi khóa hai đường này, sửa những thao tác có thể đụng nhầm việc, rồi mới thu gọn giao diện và tối ưu.

DailyPlan phục vụ một người lập kế hoạch, học tập và theo dõi mục tiêu trên desktop. Giả định dùng hằng ngày, có thể để ứng dụng ở khay qua đêm và giữ nhiều năm dữ liệu. Windows và Ubuntu dùng chung thư mục dự án. Tệp người dùng nằm trong thư mục dữ liệu của từng hệ điều hành, việc chuyển bộ chạy không đồng nghĩa với đồng bộ kế hoạch cá nhân.

### Đọc nhanh theo mục đích

| Cần tra cứu | Mục | Quyết định chính |
|---|---|---|
| Cần chặn ngay | 01–05, 10 | Không ghi đè dữ liệu lỗi, không sửa nhầm phạm vi, không tự render liên tục. |
| Nghiệp vụ và dữ liệu | 06–09, 11–15 | Cùng một việc có cùng ngày, nguồn, tiến độ và cách nhắc trên mọi màn hình. |
| Kỹ thuật và bản phát hành | 16–18 | Cầu nối Electron, hiệu năng, kiểm thử và chuyển hệ điều hành. |
| UI/UX và vị trí tính năng | 19–20 | Bố cục theo màn hình, mẫu khung 1366×768, nơi đặt lệnh và phím tắt. |
| Triển khai | Phần 6 và [kế hoạch kỹ thuật](./2026-12-31-dailyplan-technical-delivery-and-refactor.md) | 7 đợt, 28–44 ngày công ước tính, 11 ca nghiệm thu, thứ tự và cách quay lui. |

**[Mở kế hoạch triển khai kỹ thuật, tối ưu và refactor](./2026-12-31-dailyplan-technical-delivery-and-refactor.md)** để xem từng bước sửa, hợp đồng dữ liệu, cách chuyển đổi, mốc đo trước–sau, bộ test và điều kiện phát hành cho các mục 01–20.

[Bản đánh giá giao diện độc lập, 25/40 theo 10 tiêu chí Nielsen](../reviews/2026-12-31-ui-review.md). Điểm phản ánh đánh giá trải nghiệm. Mức ưu tiên triển khai bên dưới tính thêm rủi ro mất dữ liệu và hành vi mã nguồn.

## 1. Mốc kiểm chứng

| Hạng mục | Kết quả và giới hạn |
|---|---|
| Phạm vi | Kiểm kê 209 tệp trong `src/`, `electron/`, `scripts/`, gồm 198 tệp phía React và kiểm thử, 9 tệp Electron, 2 script. Đối chiếu thêm HTML overlay, cấu hình TypeScript, Vite, đóng gói, đặc tả và kế hoạch gần nhất. Đi sâu theo đường dữ liệu và thao tác có rủi ro. |
| Kiểm tra chuẩn trên Windows | `npm test` đạt **186/186** qua 14 bộ. `npm run build` thành công. Vite cảnh báo gói JS chính 647,64 kB sau rút gọn, 183,68 kB gzip. Cả 3 lần dựng phần Electron đều báo `Unknown input options: platform`. |
| Độ tin cậy của test | Phân tích cú pháp 186 khai báo test tìm được 28 thân test có đọc mã nguồn hoặc CSS trực tiếp qua `readFileSync`, `readDirSources` hoặc `readCssBundle`. Đây là phép đếm tham chiếu, không phải 28 test vô dụng hay tỷ lệ bao phủ. |
| Chẩn đoán bổ sung | `tsc --noEmit --noUnusedLocals --noUnusedParameters --pretty false` cho 1.067 dòng chẩn đoán, trong đó 575 ở test và 384 ở thư mục drawer. Hai cờ này đang tắt trong cấu hình chuẩn. Ưu tiên bỏ import và biến thừa ở nơi đang sửa. |
| Cách đọc kết quả | **Tái hiện** là chạy hàm, hook với callback giả hoặc kết xuất component bằng Node trên dữ liệu tự tạo. **Đọc mã** là lần theo nhánh xử lý. **Rủi ro** cần kiểm tra thêm trên ứng dụng đóng gói. Số đo tại mục 12 là một lượt cục bộ. Phần 8 của kế hoạch kỹ thuật bổ sung phép đo lặp 10 lượt và so sánh hai đường ghi dữ liệu. |

**Các điểm nên giữ.** Lịch tuần nhập trực tiếp, Lịch theo giờ nhận việc chưa xếp giờ, bản đồ nhiệt mở về tuần, và bộ tính kỳ có thể tái sử dụng khi in. Giữ phím Alt+1…5, khả năng dùng ngoại tuyến, cách lưu JSON cục bộ, các bộ màu và phân tách tiến trình Electron. Chưa có căn cứ để đổi framework, đổi cơ sở dữ liệu hay viết lại toàn bộ giao diện.

## 2. Những lỗi cần chặn trước khi phát hành

Các đường dẫn và dòng dưới đây tính từ thư mục gốc ở mốc đối chiếu. P0 có thể gây mất dữ liệu, ghi nhầm, xóa ngoài ý muốn hoặc làm ứng dụng cập nhật liên tục khi không thao tác. P1 ảnh hưởng kết quả, tương tác chính hoặc khả năng khôi phục. P2 là cải tiến có thể thực hiện sau khi luồng chính ổn định.

### 01 · P0 · Tệp lỗi bị ghi đè, ghi hỏng vẫn báo đã lưu

- **Tái hiện** bằng `AppDatabase` với `fs` trong bộ nhớ. Đọc `{broken` dẫn đến ghi bộ `urgent-1, mon-2, mon-3`. Ép cả ghi tạm lẫn ghi trực tiếp thất bại vẫn trả về việc mới, có trong RAM và vắng trên đĩa. Hai tiến trình cũng có thể cùng giữ bản cũ của một tệp.
- **Sửa** ở `electron/db.ts:104–176,233–270`, `electron/main.ts:115–145`. Chỉ khởi tạo khi tệp thực sự thiếu. Khi lỗi, giữ nguyên bản gốc, ngừng ghi kể cả cài đặt tự động, cho chọn bản sao hoặc thử lại. Tạo dữ liệu kế tiếp riêng, ghi tạm cùng thư mục, đồng bộ, đổi tên thành công mới thay trạng thái. Bỏ ghi đè trực tiếp khi lỗi. Giới hạn một tiến trình ghi cho cùng hồ sơ.
- **Đạt khi** lỗi đọc, thiếu quyền, đầy đĩa và lỗi đổi tên đều giữ nguyên bản cũ từng byte. Giao diện hiện “Chưa lưu” và “Thử lại”. Mở cửa sổ lần hai đưa về phiên hiện tại. Tạo mới vẫn hoạt động.

### 02 · P0 · Khôi phục thay toàn bộ kế hoạch quá dễ

- **Tái hiện** `{areas:[], categories:[], tasks:[{id:"x"}]}` qua được bộ kiểm tra. Hai nơi chỉ xác minh các mảng và ID. Giao diện đọc file rồi nhập, xóa lịch sử và báo thành công mà không kiểm tra kết quả boolean. Một việc thiếu tên có thể biến mất lúc đọc lại. Giao diện cục bộ đã đổi trước khi Electron xác nhận.
- **Sửa** tại `src/services/backupService.ts:14–23,73–97`, `electron/db.ts:435–459`, `src/App.tsx:215–232,271–299`. Dùng chung bộ kiểm tra theo phiên bản cho cả đọc và nhập. Kiểm tra trường bắt buộc, kiểu, ID trùng, ngày giờ, phạm vi dòng, liên kết và cấu trúc môn học. Phân biệt bản cũ thiếu trường tùy chọn với bản hỏng. Xem trước số việc, mục tiêu, lịch và phạm vi thay thế → xác nhận → lưu bản trước khi nhập → nhập một lần → đọc lại → cập nhật UI và lịch sử. Giữ riêng bản trước nhập với bản định kỳ.
- **Đạt khi** hủy, lỗi xác thực, sao lưu trước nhập thất bại hay IPC trả về false đều không thay dữ liệu hoặc lịch sử. Tệp cũ hợp lệ có đường chuyển đổi. Thử phục hồi ngược về bản trước nhập sau khi mở lại.

### 03 · P0 · Phím Enter có thể xác nhận xóa khi đang chọn Hủy

- **Đọc mã** `src/components/common/ConfirmDialogModal.tsx:23–53` bắt mọi Enter trên `window`, gọi `onConfirm` kể cả khi tiêu điểm ở Hủy. `electron/menu.ts:41–54` và `src/hooks/useElectronMenuBridge.ts:93–109` chuyển Delete thành lệnh xóa mà không kiểm tra nơi nhập. Cần kiểm tra ưu tiên phím trên bản desktop. `SpecialUrgentHeader.tsx:370–388` đặt “Bỏ đánh dấu” một chạm ngay cạnh “Xóa tuần”. Đặt lại chưa tạo lịch sử.
- **Sửa** để nút đang có tiêu điểm xử lý Enter/Space. Mở hộp ở Hủy, giữ Tab trong hộp, Esc hủy và trả tiêu điểm. Chặn lệnh nền khi đang nhập hoặc mở hộp. Đưa tác vụ toàn tuần vào trình đơn có tên tuần và số việc ảnh hưởng. Ghi một bước hoàn tác cho đặt lại.
- **Đạt khi** Tab → Hủy → Enter không thay dữ liệu. Delete trong ô chỉ sửa chữ. Xóa tuần giữ buổi học, đặt lại rồi hoàn tác trả đúng mọi dấu tích và giá trị mục tiêu.

### 04 · P0 · Nút trong báo cáo có thể sửa nhầm tuần

- **Đọc mã** `src/App.tsx:69–80,144–159,406–417`, `src/components/analytics/BentoAnalyticsDashboard.tsx:108–117,260–326`, `src/hooks/useTaskOperations.ts:310–392`. Chọn tuần A ở lịch rồi chuyển báo cáo sang B. Báo cáo tính B nhưng lệnh dời vẫn nhận `weekTasks` của A. “Hôm nay” lấy thứ của ngày thật gắn vào tuần đang mở. **Tái hiện** hook dời cả hai việc đã xong lúc 23 giờ sang ngày kế tiếp.
- **Sửa** cho lệnh nhận tuần, ngày và danh sách ID hiển thị rõ. Tạm ẩn lệnh “hôm nay/sáng mai” ngoài tuần thực, hoặc cho xem danh sách đích trước khi chuyển. Chỉ chọn việc cá nhân còn mở phù hợp tiêu chí. Nút xem trùng lịch phải mang đúng ngày và hai ID thay cho `'mon'`. “Gắn giờ” tới khay chờ ở Lịch theo giờ. Bỏ nút không có hành động hoặc hiển thị như thông tin.
- **Đạt khi** ở báo cáo B không một ID của A bị thay đổi. Bấm cảnh báo thứ Tư mở đúng thứ Tư của B. Danh sách xem trước khớp hoàn toàn với kết quả và một lần hoàn tác khôi phục tất cả.

### 05 · P0 · Hai bộ nhớ cắt/dán và thanh nhập có thể tác động sai việc

- **Tái hiện** `src/components/weekly/gridRowKeyDown.ts:45–79` giữ năm nguồn 2026 khi dán vào 04/01/2027. `src/hooks/useTaskClipboard.ts:58–106` giữ `dateStr` 05/01 khi dán sang thứ Ba 06/01/2026. Bộ nhắc phát vào 05/01, bộ xuất XLSX tính 06/01. Cắt rồi dán nguyên ô tạo lịch sử thiếu bản trước. Hoàn tác nhánh `paste` sẽ xóa ID vừa dán. Đường trong ô xóa ngay lúc cắt.
- **Đọc mã** `src/App.tsx:179–182,368–375`, `src/hooks/useFormulaBarSync.ts:109–145`, `src/components/layout/ExcelFormattingStrip.tsx:95–101,388–419`. Đổi tab chỉ bỏ nhóm chọn, thanh nhập vẫn có thể sửa việc cũ. Ô trống cho gõ nhưng thiếu ID nên không lưu. Khi có ID, mỗi ký tự gửi lệnh ghi, xóa hết chữ có thể xóa việc trước khi gõ tên mới.
- **Sửa** dùng một luồng chỉnh sửa có bản nháp, xác nhận bằng Enter hoặc rời ô đúng một lần. Ctrl+S chốt bản nháp đang nhập. Dùng một clipboard nội bộ cho việc, nhường thao tác văn bản khi bôi đen. Chỉ di chuyển khi dán thành công, giữ ID khi cắt, bỏ qua cùng ô và chặn sao chép khóa môn học. Tính ngày từ tuần/năm đích, bỏ lựa chọn cũ khi đổi ngữ cảnh.
- **Đạt khi** gõ → Enter thật nhanh tạo đúng một việc, thay tên bằng Ctrl+A không mất việc, Esc hủy. Cắt rồi hủy không mất nguồn. Qua giao thừa, lịch, thông báo, CSV, XLSX, ICS cùng trỏ đến một ngày. Hoàn tác dán cùng ô không xóa việc.

## 3. Tính đúng đắn và hiệu năng giữa các màn hình

### 06 · P1 · Việc cá nhân bị nhận nhầm là buổi học

- **Tái hiện** `src/utils/defaults.ts:14` đặt `cat-schedule` đầu danh sách. `GridSheetRow.tsx:119–135` và `WeeklyGanttTimelineView.tsx:239–284` lấy phần tử đầu. Kết xuất `GanttBacklogTray.tsx:47–76` với việc cá nhân này cho nhãn TKB và `draggable="false"`. `GanttEventBlock.tsx:39–82` cũng khóa. Người dùng bị chặn ngay ở thao tác kéo việc mới để xếp giờ.
- **Sửa** chọn nhóm cá nhân hợp lệ, dùng nguồn phát sinh và liên kết buổi học để xác định khóa, tách quy tắc đó khỏi mã nhóm. Với bản cũ chỉ có nhóm TKB, không tự biến thành buổi học nếu thiếu bằng chứng liên kết.
- **Đạt khi** tạo việc trên dữ liệu mặc định → kéo từ khay lúc 09 giờ → đổi ngày → mở lại vẫn sửa được. Môn thật chỉ đổi lịch qua Thời khóa biểu.

### 07 · P1 · Trùng dòng sau tạo, lặp, kéo và sắp xếp

- **Tái hiện** lặp việc thứ Hai khi thứ Ba đã có dòng 0 cho hai việc cùng chỉ số 0. Bản sao mất `customLeadMinutes: 0`. Thêm việc nhanh ở Lịch theo giờ cũng đặt dòng 0. Lưới tạm dời dòng khi vẽ, nên vị trí trên màn hình có thể khác dữ liệu lưu. Tắt lặp xóa cả các bản đã hoàn thành mà không ghi lịch sử nhóm.
- **Sửa** tái dùng `allocateNextFreeRowIndex` trong `src/services/taskService.ts:27–42`, ưu tiên giữ dòng trống mong muốn, dành trước dòng môn học. Dùng chung quy tắc cho `recurringTaskService.ts:9–88`, `GridSheetTable.tsx:67–95`, `DayCell.tsx:66–91`, `useFormulaBarSync.ts:82–108` và Gantt. Thống nhất cách sao chép nhắc riêng, xem trước số bản sẽ xóa và cho hoàn tác.
- **Đạt khi** khóa (năm ISO, tuần, thứ, dòng) duy nhất sau tạo, dán, kéo nhóm, lặp, sắp xếp và mở lại. Hai nút sắp xếp theo giờ trả cùng kết quả, giữ môn cố định. Tắt lặp và hoàn tác trả đủ trạng thái, số đếm và nhắc riêng.

### 08 · P1 · Hoàn tác thiếu dữ liệu liên quan

- **Đọc mã** `electron/db.ts:195–199,395–415` xóa cả mục tiêu con của lĩnh vực hoặc việc của thời khóa biểu. `src/hooks/useTaskOperations.ts:203–278` chỉ ghi bản cha. `useActionHistory.ts:92–134,156–201` chỉ tạo lại cha. Hoàn tác xóa lĩnh vực vì vậy không trả đủ mục tiêu. Các hook quản lý còn bắt lỗi rồi trả về bình thường, trong khi lịch sử và điểm có thể đã thay đổi.
- **Sửa** mỗi lệnh nhiều đối tượng lưu phần thay đổi trước/sau, gồm liên kết và giá trị mục tiêu liên quan. Ghi cùng một lần, chỉ đẩy lịch sử và báo thành công sau khi ghi xong. Khi xóa danh mục, cho chọn chuyển việc sang nhóm khác hoặc bỏ phân loại rõ ràng.
- **Đạt khi** xóa lĩnh vực có hai mục tiêu và việc đã hoàn tất, hoàn tác, làm lại, khởi động lại đều cho dữ liệu mong đợi. Tương tự với thời khóa biểu có học bù. Lỗi giữa chừng không đổi điểm, lịch sử hay thông báo thành công.

### 09 · P1 · Tuần giao năm và trạng thái học bù bị lẫn

- **Tái hiện** `src/utils/dateUtils.ts:94–133` trả `28/12 - 03/01/2026` dù ngày cuối là 03/01/2027. `HeaderBar.tsx:229–250`, `SpecialUrgentHeader.tsx:306–311` và `ScheduleDashboardView.tsx:160–194` có mẫu 53/52. `src/services/scheduleSync.ts:56–92,121–170,214–255` áp dụng nghỉ tuần 2/2026 sang tuần 2/2027 trong chế độ tuần. Chỉ lưu dấu tích học bù rồi sinh lại tuần khiến buổi gốc cũng hoàn thành. Môn online chuyển trực tiếp vẫn giữ loại online trong ca thử.
- **Sửa** dùng số tuần từ `getISOWeeksInYear` riêng cho ISO, giữ quy tắc học kỳ độc lập. Giới hạn lịch theo thời gian áp dụng, dùng năm và tuần khi ghi/đọc ngoại lệ. Khớp đúng ID buổi, ưu tiên dữ liệu sau thay đổi khi hiển thị ở Gantt. Dùng cùng phép tính ở lịch nhỏ, báo cáo và thông báo. Ánh xạ bản cũ theo trường năm nếu có, không đoán khi mơ hồ.
- **Đạt khi** kiểm tra tuần 52, 53, 1, học kỳ qua năm, buổi nghỉ, học bù và đổi hình thức. Đổi chỗ học phải nhất quán ở cả lịch, chi tiết, nhắc và xuất. Chọn chế độ “cả hai” thấy đủ hai số tuần.

### 10 · P0 · Nhắc lịch tự kích hoạt render khi để yên

- **Tái hiện** `src/hooks/useDesktopNotifications.ts:47–50,302–378` và `src/utils/notificationDefaults.ts:138–216`. Mỗi render tạo cấu hình mới. Effect phụ thuộc cấu hình, gọi kiểm tra ngay, rồi `filter` tạo mảng nhắc mới dù mảng đã rỗng. Trong bộ thử React DOM tối giản, đầu vào cố định, tắt nhắc và không có việc, đếm được 14 render và 14 lần đặt interval 30 giây trước khi chủ động dừng. Đây là số lượt trong phép thử giới hạn, không phải tốc độ render đo trên Electron.
- **Sửa ngay** ổn định cấu hình theo đầu vào, giữ tham chiếu cũ khi danh sách không đổi. Trong Electron dùng bộ lập lịch ở main làm nguồn phát, renderer nhận sự kiện và chỉ chạy lịch dự phòng khi thiếu bridge. Chỉ dựng tài liệu in khi xem trước hoặc in.
- **Đạt khi** để yên 60 giây, đếm số effect, timer và lần gọi IPC bằng bộ đếm trong test. Không render tự kích lặp, không đăng ký lặp sau khi chuyển tab, còn tối đa một bộ lập lịch chính, dọn sạch khi đóng.

### 11 · P1 · Nhắc lại dùng trạng thái cũ và có hai nơi có thể phát âm

- **Đọc mã** `electron/notifications.ts:208–248,276–294` gửi cảnh báo vào ứng dụng và có thể giao âm thanh cho overlay. `src/hooks/useDesktopNotifications.ts:208–220` vẫn gọi `pushReminder(alert, true)`. Hẹn lại không kiểm tra việc đã xong, bị xóa, tắt nhắc hay đổi giờ trước khi phát. Chuông nhanh chỉ tính lại khi `tasks` thay đổi. “Dời sáng mai” thiếu so sánh tuần/năm nếu bản ghi không có ngày.
- **Sửa** truyền rõ bên chịu trách nhiệm phát âm. Đến hạn, đọc lại việc và trạng thái tạm dừng. Dùng cùng bộ lọc ngày cho chuông, thông báo và nút dời. Cập nhật ngày khi qua nửa đêm hoặc máy thức dậy. Phân biệt nút thử với nhắc thật.
- **Đạt khi** hẹn 5 phút rồi hoàn thành, xóa, đổi giờ, chọn Không báo hoặc bật giờ yên tĩnh không phát nhắc cũ. Alt+Tab qua lại không phát hai tiếng. Để qua Chủ nhật không chuyển việc cùng thứ của tuần trước.

### 12 · P1 · Báo cáo dài kỳ phát hiện trùng lịch giả

- **Tái hiện** `src/utils/periodAnalytics.ts:292–317` gọi `analyzeWeeklyProductivity` cho cả tháng, quý, học kỳ, năm. `productivityAdvisor.ts:45–52,183–220` ghép cặp theo thứ. Hai việc 09–10 giờ vào 05/01 và 12/01/2026 bị tính một xung đột và trừ 7 điểm. Bộ thử 1.805 việc trong năm, tối đa 5 việc/ngày ở các khung giờ rời nhau, trả **45.645 cặp sai** trong khoảng 379 ms.
- **Sửa** nhóm theo ngày thực trước khi kiểm tra chồng giờ, mang ngày và ID vào kết quả. Giữ thống kê theo thứ cho biểu đồ phù hợp, tách khỏi thuật toán tìm xung đột. Loại buổi nghỉ khỏi giờ bận. Không chấm 50/100 và khuyên giảm tải khi kỳ trống. Đổi “Tập trung sâu” thành “Thời lượng đã xếp ≥ 45 phút” hoặc giải thích rõ phép ước tính.
- **Đạt khi** bộ thử trên có 0 cặp. Hai khung chồng thật cùng ngày có 1 cặp, hai khung nối đuôi có 0. Áp dụng cùng quy tắc cho kỳ trước và PDF. Đo lại 10 lần trên cùng máy sau 2 lượt khởi động.

### 13 · P1 · Mục tiêu, tiến độ và bản đồ năm chưa cùng phạm vi

- **Đọc mã** `src/utils/scheduleYearlySync.ts:48–78` sinh nhóm `cat-sub-*`, nhưng `scheduleSync.ts:193–194,238–239` gán mọi buổi vào `cat-schedule`. `AreaTableCard.tsx:316` đếm theo nhóm nên môn có thể vẫn hiện 0 việc. `YearlyPlanView.tsx:58–81` lọc việc theo năm nhưng tiến độ lấy các mục tiêu dùng chung. `App.tsx:150` loại việc gấp trong khi báo cáo tính cả việc gấp. `WorkloadProgressPanel.tsx:22–40` nhận tập việc đã nạp, còn báo cáo sinh lịch theo kỳ.
- **Sửa** phân biệt nhóm phân loại và mục tiêu có thời hạn. Trước mắt ghi rõ mục tiêu dùng chung và phạm vi bộ lọc năm. Liên kết môn bằng ID ổn định, tránh ghép chỉ theo tên. Tái dùng bộ thu thập theo kỳ cho bản đồ năm, báo cáo và xuất. Hiển thị riêng việc chưa gán ngày, buổi nghỉ và số được tính vào mẫu số.
- **Đạt khi** chuyển năm, mở thêm 5 tuần rồi quay lại không làm lệch tổng. Một môn, một buổi học thật, một buổi nghỉ, một việc gấp cho kết quả giải thích được trên từng màn hình. Chưa tự gán năm cho mục tiêu cũ.

### 14 · P1 · Xuất tệp chưa phản ánh đúng lựa chọn

- **Tái hiện** `src/utils/icsExport.ts:66–119` tạo báo trước 15 phút cho việc “Không báo”. Việc 23:30 thiếu giờ kết thúc có DTSTART và DTEND trùng nhau. `useFileExport.ts:145–201` xuất “Toàn bộ” từ `allTasks` có thể thiếu tuần chưa từng mở. `PrintDocumentView.tsx:390–435` lấy năm của lịch và in chú thích mẫu thay vì nội dung mục tiêu. `App.tsx:427–449,491–495` chờ thời gian cố định và giữ tùy chọn sau khi in.
- **Sửa** dùng ngày nhất quán cho CSV/XLSX/ICS, xử lý ô văn bản giống công thức như văn bản, kế thừa nhắc riêng và giờ kết thúc qua ngày hợp lệ. Xem trước phạm vi xuất theo từng trang, dùng năm/quý được chọn. Chờ trang và phông sẵn sàng, chỉ áp dụng tỉ lệ in ở một nơi sau khi đối chiếu đầu ra thật. Dọn trạng thái sau in hoặc hủy.
- **Đạt khi** nhập lại ICS trên lịch thử và kiểm tra file Excel, PDF A3/A4 ngang dọc. So khớp ngày, nhắc, dữ liệu ngoài tuần đang xem, số việc, tiếng Việt, mục tiêu thật và hàng cuối của trang dài. Kết quả không đổi khi người dùng từng mở tuần khác.

### 15 · P1 · Sao lưu hằng ngày thiếu trạng thái kiểm chứng

- **Đọc mã** `src/App.tsx:229–232` chỉ kích hoạt lúc gắn ứng dụng. `useFileExport.ts:63–104,234–260` bỏ qua lỗi, lưu mốc thành công kể cả khi thiếu API ở web và giữ đường dẫn cũ trong callback Lưu thành. `DataTab.tsx:71–93` luôn hiển thị dấu thành công và đường dẫn Windows. `electron/ipcHandlers.ts:50–76` dọn theo mẫu tên rộng.
- **Sửa** tách trạng thái lưu thay đổi và sao lưu. Kiểm tra sau khởi động thành công, qua ngày và khi máy thức. Đọc đường dẫn thực của hệ điều hành, hiện lần cuối, lỗi và nút thử lại. Luân phiên 14 bản do ứng dụng tạo, chỉ dọn tên ngày hợp lệ sau khi xác minh bản mới. Đổi thư mục phải có hiệu lực ngay.
- **Đạt khi** để ở khay hai đêm vẫn có bản cho từng ngày có hoạt động. Thư mục chỉ đọc báo lỗi. Không xóa tệp ngoài phạm vi quản lý. Bản trước nhập được giữ độc lập.

## 4. Khả năng bảo trì và vận hành

### 16 · P1 · Giảm quyền thao tác tệp và thu hẹp dữ liệu qua cầu nối Electron

- **Đọc mã** `electron/main.ts:49–65` đã tắt Node trong trang và bật cách ly ngữ cảnh. Một số lệnh `electron/preload.ts:27–46`, `ipcHandlers.ts:45–108,187–197` vẫn nhận đường dẫn trực tiếp, kiểu rộng và bỏ qua nguồn yêu cầu. Đây là đề xuất gia cố phòng ngừa.
- **Sửa** để tiến trình chính quản lý cả bước chọn và ghi tệp như luồng PDF, kiểm tra cửa sổ gửi và dữ liệu cùng quy tắc. Chỉ cho mở liên kết ngoài theo giao thức đã hỗ trợ, từ chối cửa sổ ngoài danh sách. Kiểm tra khả năng bật sandbox cho hai preload riêng trên bản đóng gói.
- **Đạt khi** kiểm thử hợp đồng với đầu vào sai kiểu, hủy hộp thoại, đường dẫn không được chọn, liên kết không hợp lệ. Ghi hợp lệ, mở lớp và overlay vẫn chạy trên cả hai hệ điều hành.

### 17 · P2 · Chi phí ghi, mã thừa và kiểm thử thiên về chuỗi

- **Đọc mã** `electron/db.ts:151–163,254–270` ghi và đồng bộ cả tệp, tìm tuyến tính cho từng phần tử. `CategoryGoalRow.tsx:48–56` gửi thay đổi khi gõ. `src/App.tsx:202–213` ghi từng lĩnh vực và mục tiêu khi đổi màu. 5 tab trong `src/components/excel/drawer` dùng `ctx: any` và danh sách import, biến rất giống nhau. `src/tests/suites/pdfAndBackupSuite.ts:151–170` xác nhận bằng văn bản mã nguồn.
- **Sửa** gom một thao tác thành một lần ghi và một mục lịch sử. Dùng chỉ mục Map khi lưu nhóm lớn nếu đo thấy cần. Bỏ import, tham số thừa, suy kiểu từ hook có sẵn. Ưu tiên test hành vi mới cho các lỗi 01–15, giữ kiểm tra tĩnh cho quy ước thật sự cần thiết. Tách theo trách nhiệm khi có lý do thay đổi, không chia thêm theo số dòng.
- **Đạt khi** dán 100 dòng, sắp xếp ngày hoặc đổi bộ màu ghi một lần cho mỗi thao tác. Đo 1.000 và 10.000 việc trước/sau, ghi số lần ghi, thời gian thao tác và lúc chờ. Giảm chẩn đoán tùy chọn theo từng thư mục, không tắt thêm kiểm tra.

### 18 · P2 · Kiểm tra chuyển hệ điều hành và bản phân phối

- **Đọc mã** `scripts/ensure-platform.cjs:20–39` chỉ kiểm tra thiếu trình chạy tsx phía Windows, đi một nhánh sửa và bắt lỗi mà không xác nhận lại kết quả. `vite.config.ts` có 3 điểm vào Electron. `index.html` tham chiếu phông Google. Cảnh báo lúc build chưa chứng minh bản cài lỗi.
- **Sửa** sau khi tự chuẩn hóa, xác minh lại tệp thực thi, quyền chạy và shim cần thiết trên hai OS. Khi không thể sửa, báo bước hỏng cụ thể và mã lỗi. Truy nguồn cảnh báo platform theo cấu hình/plugin đang khóa. Đo tải đầu và tách công cụ in, thiết lập ít dùng nếu có lợi. Kiểm tra font dự phòng khi ngoại tuyến.
- **Đạt khi** chuyển Windows → Ubuntu → Windows, dùng `npm run dev`, `npm test` và `npm run build` không cần cài lại bằng tay. Kiểm tra bản Windows cài đặt và portable, khởi chạy Ubuntu, biểu tượng khay, thoát thật, thông báo, in và dữ liệu theo đúng hồ sơ. Không đưa thư mục sinh tự động vào Git.

## 5. Bố cục và cách sắp xếp tính năng

### 19 · P1 · Bảo vệ diện tích cho tên việc và dòng mục tiêu

**Đã đo trên giao diện.** Kiểm tra cả năm tab của bản dựng web ở 1366×768 và 1050×700. Ở tuần 52/2026, chiều rộng ô tên giảm từ 127 xuống 51 px, cả bốn tên môn mẫu biến mất ở kích thước nhỏ. Ở trang Năm, vùng cuộn bảy bảng cao 43–45 px tại 1366 trong khi hàng tiêu đề 56 px. Ở 1050, bốn vùng cao 0 px, ba vùng 7 px. Các màn hình cần ưu tiên nội dung đọc và chỉnh sửa.

- **Lịch tuần · Đã chốt giữ 4×2 và ưu tiên tên việc.** Khi hẹp, thu nhãn nhóm và gộp hai cột giờ thành một khoảng, mở chi tiết khi chọn dòng. Tên việc luôn có thể đọc bằng bàn phím, không phụ thuộc di chuột. Giữ ngày hiện tại và trạng thái đã xong có cả chữ hoặc biểu tượng. Tách trạng thái “Không báo” khỏi nút đặt phút, chỉ hiện thao tác phụ khi chọn hoặc di chuột, có đường truy cập bằng phím.
- **Mục tiêu năm · Đã chốt giữ bảng từng lĩnh vực, cuộn chung và tự giảm số cột khi hẹp.** Đặt chiều cao đủ cho tiêu đề và dòng đầu, tránh nhiều vùng cuộn lồng nhau. Khi chọn quý, giữ đúng tiến độ và năm đang xem. Chuyển nút tia sét thành lệnh có tên “Đưa vào tuần …” kèm ngày đích. Dùng chung dữ liệu trên màn hình và bản in.
- **Thời khóa biểu.** `ScheduleDashboardView.tsx:229–289` và `schedule-part-1.css:146–163` chia ba cột ngay cả khi chỉ có một lịch. Cho lịch đang dùng chiếm phần rộng, giữ một nút “Thêm lịch”. Hiện lịch mẫu khi chưa có dữ liệu bằng lựa chọn rõ ràng. Phân biệt “Sửa lịch gốc” với “Đổi riêng tuần này”, thể hiện phòng và hình thức sau thay đổi.
- **Đạt khi** ở cả hai cỡ đã thử, đọc được phần phân biệt của bốn môn mà không mở rộng từng ngày. Tên dài có cách đọc đủ qua focus. Mỗi bảng có dữ liệu hiện được tiêu đề và tối thiểu một dòng hoàn chỉnh khi cuộn tới bảng. Giờ không bị tách giữa chữ số. Thử thêm 1920×1080, mức hiển thị 125%, sáng, tối và màu tự chọn.

### 20 · P1 · Sắp xếp chức năng theo công việc người dùng đang làm

`src/App.tsx:332–375` đặt thanh tuần và định dạng trên mọi tab. `src/components/excel/drawer/DataTab.tsx:33–199` gom thông báo, học kỳ, sao lưu, xuất tệp vào Giao diện. `ApplicationMenuBar.tsx:160–178` gợi ý tìm chỉ số nhưng `commandPaletteItems.tsx:80–148` trả lệnh, việc tuần, môn và mục tiêu. Khi mở máy, 5 menu, 5 tab và khoảng 15 công cụ định dạng cùng cạnh tranh với 8 vùng nhập.

**Đề xuất giữ 5 tab và thứ tự phím hiện tại.** Từng màn hình có một câu hỏi chính và bộ điều khiển thời gian tương ứng. Menu, Ctrl+K và phím tắt gọi cùng lệnh. Tên rút gọn dùng “Tuần · Theo giờ · Lịch học · Mục tiêu · Báo cáo”.

| Màn hình | Người dùng cần quyết định | Hiện thường xuyên | Chỉ hiện theo ngữ cảnh |
|---|---|---|---|
| Lịch tuần | Tuần này cần làm gì? | Tuần, Hôm nay, 7 ngày và Việc gấp, một chỉ báo tiến độ có mẫu số | Nhóm, giờ, nhắc, lặp và định dạng khi chọn dòng. Đặt lại/xóa trong “Thao tác tuần”. |
| Lịch theo giờ | Việc nào cần xếp giờ? | Cùng tuần với Lịch tuần, khay chưa có giờ và lịch ngày | Kéo, đổi thời lượng, thao tác nhóm. Giữ vị trí khi đồng hồ cập nhật, dùng nút “Bây giờ” để quay lại. |
| Thời khóa biểu | Học kỳ này học gì, tuần này có ngoại lệ gì? | Học kỳ, lịch đang áp dụng, mốc tuần 1, ngày áp dụng | Sửa môn, báo nghỉ, học bù, đổi hình thức và cảnh báo chồng giờ tại đúng môn. |
| Mục tiêu năm | Cần làm gì tiếp để đạt mục tiêu? | Năm, quý, tiến độ, danh sách lĩnh vực | Điều chỉnh chỉ tiêu, xem việc liên quan, đưa vào tuần có ngày đích rõ. |
| Báo cáo | Kết quả kỳ này ra sao, cần xử lý gì? | Một bộ chọn kỳ, tổng hoàn thành, việc chưa xếp và xung đột thật | Xem chi tiết, tới đúng ngày hoặc khay chờ. Chỉ cho sửa sau khi thấy phạm vi. |

**Khung tham khảo ở 1366×768**

```text
Tệp   Chỉnh sửa   Xem   Trợ giúp           Tìm việc hoặc lệnh  Ctrl+K     Đã lưu    Lịch sử   Chuông
Tuần   Theo giờ   Lịch học   Mục tiêu   Báo cáo          Hôm nay    ‹  28/12/2026 – 03/01/2027  ›   …
┌ Việc gấp          ┬ Thứ Hai 28/12      ┬ Thứ Ba 29/12       ┬ Thứ Tư 30/12       ┐
│ Nhập việc…        │ □ Nộp bài   09–10  │ □ Học nhóm  14–16  │ Nhập việc…         │
├ Thứ Năm 31/12     ┼ Thứ Sáu 01/01      ┼ Thứ Bảy 02/01      ┼ Chủ nhật 03/01     ┤
│ Hôm nay           │                    │                    │                    │
└───────────────────┴────────────────────┴────────────────────┴────────────────────┘
Khi chọn việc     Tên đầy đủ   ·   Nhóm   ·   Thời gian   ·   Nhắc   ·   Lặp   ·   Định dạng
```

**Vị trí chức năng chung**

| Nơi chính | Trách nhiệm | Lối tắt được giữ |
|---|---|---|
| Tệp | In, xuất bảng/lịch, sao lưu, khôi phục, thư mục và lần sao lưu gần nhất | Ctrl+P, Ctrl+Shift+S, Ctrl+O. Ctrl+S lưu thay đổi đang nhập. |
| Chỉnh sửa và Lịch sử | Hoàn tác, làm lại và thao tác với vùng chọn hợp lệ. Hiện số lượng trước khi áp dụng. | Ctrl+Z/Y, Ctrl+H. Trong ô đang gõ, ưu tiên sửa văn bản. |
| Chuông | Nhắc hôm nay, tạm dừng, lịch sử thông báo và cài đặt đầy đủ | Cùng trạng thái với khay hệ thống. Nút nhắc trên hàng chỉ tác động việc hiện tại. |
| Giao diện | Màu, chữ, mật độ, cột, viền, hồ sơ và tùy chỉnh từng phần | F2, Ctrl+F1. Giữ lối dẫn tới dữ liệu khi chuyển vị trí nếu cần. |
| Tìm kiếm và trợ giúp | Ghi rõ tìm trong tuần hay trong danh mục. Chọn kết quả phải cuộn đến và đưa tiêu điểm vào đúng đối tượng. | Ctrl+K và F1. Có hướng dẫn khi không có kết quả. |

**Trạng thái và tiếp cận.** Lưới trống có 192 cặp ô tên và đánh dấu. Dùng nhãn như “Thứ Ba 29/12, dòng 3, tên việc”, chỉ bật ô đánh dấu khi có việc. Có lối thoát khỏi chu kỳ Tab. Giữ viền focus thấy được, có tên cho nút biểu tượng và thông báo lỗi được đọc bằng công cụ trợ năng. Đưa lỗi lưu tồn tại đến khi giải quyết, tránh chỉ hiện thông báo 3,2 giây. Khi cài mới, đề xuất bắt đầu trống, có thể chọn xem mẫu riêng. Không xóa mẫu hay sửa việc cũ tự động.

**Đạt khi** tạo việc, xếp giờ, báo nghỉ, mở mục tiêu, xem trùng lịch và xuất bản sao đều làm được bằng bàn phím. Đổi sang Báo cáo không còn thanh sửa việc của tuần trước. Tìm thấy sao lưu từ Tệp, nhắc lịch từ Chuông và tuần 1 từ Lịch học trong tối đa hai lần mở menu.

## 6. Trình tự triển khai

Ước lượng sơ bộ cho một người đã quen repository, có sẵn máy thử Windows và Ubuntu. Đơn vị là ngày công, gồm viết test và kiểm tra của từng đợt. Đây là dự tính để sắp việc, chưa đo tốc độ thực tế. Các mã trong bảng trỏ đến mục 01–20.

| Đợt | Thời lượng | Việc triển khai theo thứ tự | Điều kiện chuyển đợt |
|---|---:|---|---|
| A · Ngăn mất dữ liệu và vòng lặp | 5–7 | 10 ổn định effect → 01 lưu an toàn → 02 chặn nhập sai → 03 bảo vệ phím → 04 khóa lệnh ngoài kỳ → 05 chặn thao tác cắt/xóa sai. Hạn chế tạm thời lệnh chưa bảo đảm đúng dữ liệu. | Test tái hiện thất bại trước sửa, qua sau sửa. Có đường phục hồi tệp và không còn cập nhật lặp khi nghỉ. |
| B · Một thao tác, một kết quả | 5–8 | Hoàn thiện 05–08. Chốt bản nháp, dùng chung thao tác cắt/dán, xác định nguồn, cấp dòng, cập nhật điểm và lưu lịch sử theo nhóm. Hoàn thiện sao lưu định kỳ 15. | Thử đủ chuỗi nhập → dán → xếp giờ → lặp → hoàn tác → mở lại. Dữ liệu, thao tác đảo ngược và điểm nhất quán. |
| C · Thời gian và báo cáo | 6–9 | 09 chuẩn hóa ngày và buổi → 12, 13 thống nhất thống kê → 04 mở lại các lệnh đã xác định rõ đối tượng → 11 nhắc theo trạng thái thực → 14 đồng bộ xuất tệp. | Bộ dữ liệu chuẩn cho kết quả đúng trên 5 màn hình, thông báo và tệp xuất. Thử giao năm và máy ngủ qua ngày. |
| D · Tổ chức màn hình | 4–6 | 19 sửa vùng đọc tuần và năm trước. 20 điều hướng, công cụ theo ngữ cảnh, trạng thái trống, nhãn, bàn phím và tiêu điểm. Dùng lại biến màu sẵn có. | Đạt ma trận giao diện, không đổi phím chuyển tab. Tác vụ chính dùng được cả chuột và bàn phím. |
| R · Refactor | 3–5 | 16, 17 thu gọn App và các hook, chốt kiểu IPC, giới hạn thao tác tệp, gỡ đường gọi cũ, dọn drawer, CSS và test. | Kiểm tra tương đương hành vi, không còn đường ghi trùng, các kênh đã chuyển có kiểu rõ. |
| P · Tối ưu | 2–4 | 10, 12, 17, 18 đo lại số lần ghi, kết xuất, báo cáo năm, thời gian tới ô nhập và gói tải đầu. | Báo cáo trước/sau trên cùng môi trường. Giữ những thay đổi có lợi và không làm sai kết quả. |
| E · Kiểm tra phát hành | 3–5 | 16, 18 xác minh hai preload, bản dựng, đường dẫn, phông, quá trình chuyển OS và phục hồi. | Kết quả thực trên từng hệ điều hành công bố, không còn P0, qua T01–T11 và diễn tập quay lui. |

**Tổng dự kiến 28–44 ngày công.** Phạm vi mở rộng gồm cả chuyển đổi dữ liệu, refactor và tối ưu có kiểm chứng. Đo mốc ban đầu trước A. Có thể làm phần CSS của 19 sau A nếu nhu cầu đọc trên laptop cấp bách. Không chờ đến đợt E mới viết test. Mỗi thay đổi hành vi đi cùng test trong chính đợt đó. Chưa tính thiết kế lại toàn bộ thương hiệu, lưu trữ đám mây hay chuyển công nghệ.

### Danh sách công việc có thể bắt đầu ngay

- [ ] A1 · Dùng đầu vào rỗng, thông báo tắt và đồng hồ giả để tái hiện 10. Đếm số lần đăng ký và dọn bộ hẹn giờ sau khi mở màn hình, đổi tab, đóng ứng dụng.
- [ ] A2 · Tách đường dẫn thử nghiệm của `AppDatabase`. Dùng thư mục tạm, tạo tệp thiếu, tệp cắt dở và tình huống ghi lỗi. Kiểm tra cả dữ liệu trước và sau khi khởi động lại.
- [ ] A3 · Kiểm tra bản sao hợp lệ, hỏng, trùng ID, phiên bản cũ, phiên bản chưa hỗ trợ. Đảm bảo trạng thái chỉ đổi sau khi xác nhận và đã lưu bản trước nhập.
- [ ] A4 · Chặn Enter ngoài nút xác nhận, Delete xuyên hộp, sửa sai tuần và cắt xóa sớm. Khi chưa xác định được đích, vô hiệu lệnh kèm lý do.
- [ ] A5 · Chạy lại toàn bộ kiểm thử và build. Kiểm tra chỉ các tệp liên quan được đưa vào Git cục bộ. Tách commit theo lỗi để có thể hoàn lại riêng.

### Bộ kiểm thử chấp nhận xuyên màn hình

| Ca | Dữ liệu và thao tác | Kết quả bắt buộc |
|---|---|---|
| T01 | Hồ sơ mới, JSON hỏng, tệp cũ còn giá trị, lỗi ghi tạm hoặc đổi tên | Chỉ hồ sơ mới được khởi tạo. Lỗi không làm mất bản gốc hay báo lưu thành công. |
| T02 | Nhập bản sao, hủy, thử lại, đổi thư mục, thức máy qua nửa đêm | Có bản trước nhập. Dữ liệu và đường dẫn đúng sau mở lại. Không mất lịch sử nếu hủy. |
| T03 | Tạo việc chưa giờ từ lưới mặc định, kéo vào khay giờ, đổi ngày rồi hoàn tác | Mỗi bước chỉ một việc, đúng ngày, đúng nhóm, không bị khóa như môn học. |
| T04 | Dòng đã có môn, dán nhiều dòng, cắt cùng ô, qua tuần 53 → 1, hủy lặp | Không mất nguồn hoặc đè buổi học. Không có dòng trùng. Một lệnh đảo được cả nhóm. |
| T05 | Việc gấp, việc đã xong, mục tiêu số, buổi nghỉ, buổi bù, xóa lĩnh vực rồi hoàn tác | Tên, liên kết, tiến độ, dấu tích và mục tiêu con khớp dữ liệu gốc. |
| T06 | Lịch ở tuần A, báo cáo ở B, bấm xung đột thứ Tư, dời việc tối, kỳ trống | Về đúng thứ và tuần. Chỉ sửa ID đã xem trước. Không chấm điểm kỳ trống. |
| T07 | 52 tuần từ W02/2026 đến W53, 5 việc/ngày lúc 08, 10, 12, 14, 16 giờ, mỗi việc 60 phút, lấy riêng năm dương lịch 2026 | 1.805 việc, 0 xung đột. Thêm một ca trùng thật trong cùng ngày để xác minh bộ lọc không bỏ sót. |
| T08 | Bật/tắt nhắc riêng, hẹn lại, đổi giờ, Alt+Tab, thu vào khay, ngủ qua đêm | Cảnh báo đúng ngày và trạng thái, tối đa một âm mỗi lần, không có timer chạy lặp bất thường. |
| T09 | 1050×700, 1366×768, 1920×1080, thu phóng 125%, sáng/tối, tên dài, bàn phím | Tên và mục tiêu đọc được, focus rõ, Tab thoát được, Esc đóng đúng lớp, Hủy không xác nhận. |
| T10 | In nhiều trang với tên dài, tuần và năm khác nhau, dữ liệu tiếng Việt, ICS 23:30, ghi và hủy | File và xem trước khớp kỳ, hàng cuối còn đủ, báo thức tôn trọng Không báo, giờ kết thúc sau giờ bắt đầu. |
| T11 | Windows → Ubuntu → Windows, khởi chạy lần hai, đóng xuống khay rồi thoát | Không cài lại bằng tay, không ghi đè giữa hai tiến trình, tray và overlay đóng sạch. |

### Cách phát hành và quay lui

1. Chạy thử trên bản sao hồ sơ. Trước khi thay cấu trúc, sao lưu riêng, ghi số bản ghi và các ID liên kết. Chạy chuyển đổi hai lần trên bản thử phải cho cùng kết quả. Bản không xác định được năm hoặc liên kết cần hiện danh sách để kiểm tra.
2. Sau mỗi đợt, chạy `npm test` và `npm run build`, lưu kết quả cùng ca thử thủ công tương ứng. Nếu lỗi, dừng phát hành. Kiểm tra `git diff --cached --name-only`, loại `node_modules/`, `dist/`, `dist-electron/` và `release/`. Chỉ commit local.
3. Khi cần quay lui, dùng bản ứng dụng trước với bản sao dữ liệu đúng phiên bản. Giữ nguyên tệp lỗi để đối chiếu. Đối với thay đổi chỉ ở CSS, hoàn lại riêng commit giao diện.
4. Dùng tài liệu này làm danh sách theo dõi tại mốc đã nêu. Cập nhật ô kiểm, kết quả và mã commit sau từng đợt. Các kế hoạch cũ giữ vai trò lịch sử, cần đối chiếu hành vi hiện có trước khi triển khai lại.

**Giới hạn.** Đã rà theo kiến trúc và kiểm tra sâu các đường chính. Chưa đọc từng dòng của mọi CSS, test, tài liệu lịch sử, tài nguyên công cụ hoặc thư viện. Chưa chạy bản cài Electron, thử khay/âm thật, truy cập hồ sơ người dùng thật, thử phát hành Ubuntu, in vật lý hay nhập tệp vào phần mềm lịch/văn phòng bên ngoài. Phần giao diện dùng renderer trong trình duyệt với dữ liệu mẫu. Những bước này nằm trong ma trận nghiệm thu, chưa được đánh dấu hoàn tất.
