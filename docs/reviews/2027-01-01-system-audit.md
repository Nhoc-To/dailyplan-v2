# DailyPlan V2 · Kiểm tra hệ thống ngày 01/01/2027

## Kết quả sau khi sửa ngày 01/01/2027

Đã xử lý các mục A1–A4, B1–B5 và C1–C5 dưới đây. Phần **Kiểm tra ban đầu** giữ lại cách tái hiện ở phiên bản cũ.

| Mục | Kết quả kiểm tra lại |
| --- | --- |
| A1, A2 | Electron ghi được ba lần sửa môn liên tiếp bằng nút Lưu và Ctrl+S. Tệp lưu giữ giảng viên thực hành, số buổi nghỉ và tổng số buổi. |
| A3 | Với một lĩnh vực tự tạo bị thiếu, cả bản xuất thủ công và tự động giữ mã ban đầu trong mục “Cần rà soát”. Trong Mục tiêu năm, chọn lĩnh vực rồi bấm **Liên kết**. Đã đọc lại liên kết sau khi mở lại và xác minh bản gốc riêng trong thư mục recovery. Dữ liệu sai cấu trúc hoặc thiếu mã loại việc không xác định vẫn bị chặn. |
| A4 | Mảng cột rỗng phục hồi đủ 5 cột và 192 ô nhập trong hồ sơ mẫu. Thử thêm mảng thiếu, dư, lặp và thứ tự hợp lệ. |
| B1 | Chọn 08:00 từ bảng, thanh nhập hiện 08:00–09:00. Đổi giờ bắt đầu thành 10:00 trên thanh nhập, cả hai và tệp lưu cùng ghi 10:00–11:00. Với dữ liệu cũ, giờ kết thúc sớm hơn được hiểu là qua đêm. Thiếu giờ kết thúc hoặc giờ trùng nhau dùng thời lượng mặc định 60 phút. |
| B2, B3 | Ngày 01/01/2027 mở từ tuần ISO 53/2026 ra tháng 1/2027. TKB chưa có mốc, chọn năm ISO 2027 và tuần 1–53 cho ra đúng 52 tuần, 04/01/2027–02/01/2028. |
| B4 | Chuyển B-Learning sang Lý thuyết bỏ các tuần online cũ theo mặc định. Có ô chọn giữ lại. Ngoại lệ theo buổi được quản lý riêng. |
| B5 | Môn 11 buổi nghỉ cá nhân 2 buổi, hộp thoại và báo cáo đều hiện 18%, tổng 11 buổi. Trường hủy một buổi thì còn 10, cảnh báo ở 20%. Buổi bù riêng được tính là buổi phải dự. Tổng buổi khai báo riêng của môn được ưu tiên nếu có. |
| C1, C2 | Kiểm thử bộ lập lịch chặn nhắc lại có tên, phòng hoặc link cũ. Lớp 00:10 thứ Hai nhận nhắc từ tối Chủ nhật trong khoảng đã đặt, không lặp sau 00:00. |
| C3, C4 | Form báo tuần sai hoặc ngoài giới hạn, hỗ trợ tuần sau 53 nếu học theo khoảng ngày đủ dài. Chặn nhập cặp ID có thể tạo cùng mã buổi học. |
| C5 | Trình kiểm thử kiểm tra phiên bản và đối chiếu tệp chính, hai preload và trang đầu với bản vừa build. Có thể đặt `DAILYPLAN_PACKAGE_DIR` trỏ đến thư mục chứa `resources/app.asar`. |

### Xác minh trên Windows x64

- `npm test` đạt 4/4 ca chuẩn bị môi trường và 238/238 ca ứng dụng. Bộ ứng dụng cũng đạt ở UTC, Asia/Ho_Chi_Minh và America/New_York.
- `npm run build`, `npm run test:desktop -- --extended` và lượt `--packaged --extended` đều qua. Thử cả lỗi ghi khi đóng và thử lại với dữ liệu gốc còn nguyên.
- Kiểm tra thêm 4.312 tổ hợp đồng bộ, báo cáo và xuất tuần. Kiểm tra ngày ISO trên 36.525 ngày dương lịch từ 2000 đến hết 2099 và 5.218 tuần ISO. Không ghi nhận sai khác.
- Mỗi lượt mở rộng thử 30 tổ hợp màn hình, kích thước và chủ đề. Kiểm tra thêm mức thu phóng 125% và 150%. Tại ô hẹp, **TT** là **Trực tuyến**.
- Các phép thử dùng hồ sơ tạm. Chưa kiểm tra hệ điều hành Ubuntu, bộ cài, thông báo hệ điều hành thật, thiết bị in hoặc dữ liệu cá nhân.

## Kiểm tra ban đầu

**Mốc kiểm tra** `ca4d4a4` · Windows x64 · Node 22.18.0 · Electron 43.8.6 · UTC+7.

**Đề xuất hoãn phát hành** cho tới khi xử lý được hai lỗi đầu tiên. Sửa môn liên tiếp có thể bị khóa lưu. Chỉ đổi tên môn cũng có thể làm mất thông tin chuyên cần và giảng viên thực hành. Cả hai đều xảy ra trong hồ sơ thử nghiệm riêng.

Đợt này kiểm tra và lập kế hoạch. Các phát hiện dưới đây vẫn còn trên bản đã thử. Mọi thao tác ghi, nhập, xóa, khôi phục và mô phỏng lỗi dùng dữ liệu mẫu, không dùng hồ sơ cá nhân.

## Kết quả và phạm vi

| Phép kiểm tra | Kết quả quan sát |
| --- | --- |
| `npm test` | 4/4 kiểm thử chuẩn bị môi trường và 231/231 kiểm thử ứng dụng trong 18 nhóm. Chạy riêng bộ ứng dụng với UTC, Asia/Ho_Chi_Minh và America/New_York đều qua. |
| `npm run build` | TypeScript, Vite, tiến trình chính và hai preload đều build thành công. |
| `npm run test:desktop -- --extended` | Electron thật chạy tự động với hồ sơ tạm. Qua nhập bằng IME, Enter/Escape, dán 100 dòng, hoàn tác, làm lại, tải lại, chặn tiến trình thứ hai, khay hệ thống, đổi tuần, TKB, kéo giãn lịch giờ, tìm kiếm và điều hướng. |
| Giao diện | 30 tổ hợp màn hình, kích thước và giao diện sáng/tối. Không ghi nhận tràn ngang toàn trang. Có kiểm tra riêng mức thu phóng 125%. Ở 840×560, nhãn Online trong bảng tuần bị cắt, tên môn dài xuống nhiều dòng. |
| Lưu và phục hồi | Đã kiểm tra bản sao hằng ngày, xuất và nhập JSON, hủy nhập và bản trước khi nhập. Kịch bản cố ý làm ghi tệp thất bại lúc đóng giữ được bản gốc và ghi được bản nháp khi thử lại. Lỗi mô phỏng trong log là kết quả mong đợi. |
| Xuất và in | Đã tạo Excel, CSV, iCalendar và bốn PDF A3/A4 dọc/ngang. Kiểm tra riêng thời điểm bắt đầu, kết thúc trong iCalendar. |
| Đóng gói | Tạo mới Windows x64 dạng thư mục, không ký, không phát hành. Chạy bộ desktop với `app.asar` mới qua Electron của dự án, đã qua. Bản sao tạm của trình kiểm thử chỉ điều chỉnh đường dẫn. |
| Ngày và tuần | Đối chiếu 36.526 ngày trong 2000–2099, 5.218 tuần ISO và 18 năm có tuần 53. Không thấy lệch giữa số tuần và khoảng ngày trong phép kiểm tra này. |
| TKB → báo cáo tuần → xuất tuần | 4.312 trường hợp kết hợp thứ, tần suất, mốc chung/riêng, theo ngày/tuần, B-Learning và giao năm. Khớp ID, ngày, loại buổi, trạng thái hoàn thành. Các luồng có dùng chung mã, nên kết quả khớp vẫn có thể cùng sai quy tắc. |
| Hiệu năng tham khảo | Lần chạy mở rộng có ô nhập sau 395 ms. Trong 30 lần gõ, P95 đến khung hình kế tiếp khoảng 7,1 ms. Sau 20 vòng mở/đóng xem trước và cài đặt, số bộ lắng nghe sự kiện giữ ở 880, số nút DOM từ 1.615 lên 1.616. |
| Dữ liệu lớn | Sửa một dòng, tạo và áp dụng thay đổi, chuyển thành JSON, đọc lại và xác thực trong bộ nhớ mất khoảng 7 ms với 1.000 việc, 67 ms với 10.000 việc. Đo 10 lượt sau hai lượt làm nóng. Chưa tính ghi đĩa, IPC hoặc vẽ lại. |

Các tình huống riêng bên dưới nằm ngoài bộ kiểm thử chính. Nhãn **Electron** chỉ thao tác UI kèm đối chiếu DOM hoặc tệp lưu. **Hàm** là gọi trực tiếp mã của dự án với dữ liệu tổng hợp. **Mã** là nhận định từ việc đọc mã cần kiểm tra thêm ở môi trường đích.

## Nhóm A · Lưu và bảo toàn dữ liệu

### A1 · Lưu lần thứ hai bị khóa trong cùng trình sửa TKB · Electron

1. Mở TKB mẫu, chỉnh tên môn thứ Hai thành “Môn 1”, xác nhận rồi bấm **Lưu TKB**.
2. Giữ màn hình đang mở, sửa tên môn đó thành “Môn 2”, xác nhận.
3. Màn hình hiện “Môn 2” và cảnh báo “Lịch đã thay đổi. Kiểm tra lại trước khi bỏ bản nháp.” Nút lưu bị vô hiệu hóa. JSON vẫn ghi “Môn 1”. Thông báo thành công của lần trước có thể còn hiện.

Đã tái hiện khi đổi loại môn lần hai và khi đổi tên TKB trước rồi mới sửa môn. Đổi riêng tên TKB ba lần liên tục vẫn lưu được. Mở lại sau khi lưu lần đầu cho phép thực hiện lượt sửa tiếp trên mẫu thử.

**Điểm cần sửa** trong `src/components/schedule/ScheduleDetailModal.tsx:39–67`, các callback sửa môn và hoàn tác giữ hàm sửa bản nháp theo phiên render cũ. Đối chiếu `src/hooks/useScheduleDraft.ts:25–55` với bản gốc sau khi ghi thành công. Cần kiểm tra lại giả thuyết callback giữ bản gốc cũ bằng test trước khi sửa. Giữ nguyên kiểm tra xung đột khi có thay đổi thật.

**Đạt khi** lưu ba lần liên tiếp bằng nút và Ctrl+S, gồm sửa môn, đổi tên, hoàn tác, làm lại, rồi khởi động lại vẫn đúng. Trong lúc ghi chậm, lần sửa mới phải còn ở bản nháp.

### A2 · Đổi tên làm mất trường dữ liệu của môn · Electron

Gắn `absentCount=2`, `totalSessions=11` và `practiceTeacher` vào môn mẫu, chỉ đổi tên rồi lưu. Cả ba trường biến mất trong JSON. Các bản ghi ngoại lệ lưu riêng có thể còn, nên cần phân biệt mất số tổng hợp và mất lịch sử.

`src/components/schedule/SubjectInlineEditor.tsx:147–171` dựng mới đối tượng từ các ô trên form. `ScheduleMatrixTable.tsx:237–251` thay cả môn bằng đối tượng đó. Giữ các trường ngoài form của cùng môn, chỉ ghi đè trường đã chỉnh. Kiểm tra riêng việc sao chép môn để tránh mang số buổi nghỉ sang môn mới.

**Đạt khi** so sánh JSON trước và sau khi đổi tên chỉ có thay đổi dự kiến. Kiểm tra cả sao lưu, nhập lại và hoàn tác.

### A3 · Hồ sơ cũ thiếu lĩnh vực tự tạo vẫn có thể không sao lưu được · Hàm

Thay `categories[2].areaId` bằng ID tự tạo không có trong `areas`. `backupPayload` báo đúng “Dữ liệu sao lưu không hợp lệ tại categories[2].areaId”. Nếu thiếu lĩnh vực mặc định thì bản xuất bổ sung lại được. Lĩnh vực tự tạo còn tồn tại cũng qua. Môn cũ đã xóa được giữ dưới dạng việc độc lập trong mẫu. Các phép thử không sửa dữ liệu nguồn.

`electron/db.ts:82–90` đọc và ghi hồ sơ cũ ở chế độ cho phép liên kết thiếu. `electron/backups.ts:28–59` chỉ phục hồi được mục mặc định, sau đó `src/services/planSchema.ts:85–89` xác thực chặt khi nhập. Đây là một nguyên nhân tái hiện được thông báo trong ảnh. Chưa thể xác định ID bị thiếu trong hồ sơ thật.

**Đề xuất** tách trạng thái lưu máy và sao lưu, nêu tên nhóm cần xử lý, giữ bản gốc trước sửa và cho chọn lĩnh vực thay thế. Không tự đoán liên kết hoặc báo sao lưu thành công khi chưa đọc lại được. Thử mất thư mục, hết dung lượng và tệp đích bị khóa.

### A4 · Cài đặt cột rỗng làm bảng tuần mất ô nhập · Hàm và Electron

`readPlan` chấp nhận `appearanceSettings.columnOrder = []`. Lưu cấu hình này qua API vào hồ sơ mẫu rồi tải lại làm số ô nhập tiêu đề từ 192 xuống 0. Không có lỗi renderer. Đây là mất khả năng hiển thị, chưa thấy bằng chứng xóa công việc.

Kiểm tra `src/services/planSchema.ts:65–74`, `src/hooks/useAppearanceSettings.ts:31–44`, `GridSheetTable.tsx:46` và `ExcelFormattingStrip.tsx:312`. Chuẩn hóa danh sách cột dùng chung, bỏ khóa lạ và trùng, thêm cột thiếu theo thứ tự mặc định. Thử mảng rỗng, mảng thiếu giờ kết thúc, lặp khóa, đổi thứ tự hợp lệ, lưu cấu hình và nhập JSON.

## Nhóm B · Tính đúng của lịch và báo cáo

### B1 · Giờ từ thanh nhập nhanh khác bảng tuần, lịch giờ và tệp xuất · Electron và hàm

Tạo việc thứ Hai, dòng 9. Chọn 08:00 ở bảng, JSON ghi 08:00–09:00 nhưng thanh nhập vẫn trống cho tới khi chọn lại ô. Chọn lại ô rồi đổi giờ bắt đầu trên thanh nhập thành 10:00. JSON nhận 10:00–09:00.

| Dữ liệu một việc | Lịch giờ | Tổng giờ báo cáo | iCalendar |
| --- | --- | --- | --- |
| 08:00–09:00 | 60 phút | 1 giờ | Kết thúc 09:00 cùng ngày |
| 10:00–09:00 | 15 phút | 23 giờ | Kết thúc 09:00 hôm sau |
| 10:00–10:00 hoặc bỏ giờ kết thúc | 15 phút | 0 giờ | Kết thúc 11:00 cùng ngày |
| 23:45–24:00 | 15 phút | 0,3 giờ sau làm tròn | 00:00 hôm sau |

`GridSheetRow.tsx:175–238` tự điều chỉnh cặp giờ, `ExcelFormattingStrip.tsx:385–399` chuyển một trường, `useFormulaBarSync.ts:28–48,112–130` có thể đọc lại giá trị cũ. `ganttLayout.ts:63–71`, `periodRangeResolver.ts:120–128` và `icsExport.ts:92–110` diễn giải khác nhau.

**Đề xuất** dùng cùng hàm xử lý cặp giờ khi nhập và cùng cách tính thời lượng cho các đầu ra. Quyết định rõ hỗ trợ qua đêm và việc chưa có giờ kết thúc. Không tự đổi dữ liệu cũ khi mở. Kiểm tra giờ sát 00:00, 24:00, xóa một đầu giờ, hoàn tác và xuất lại.

### B2 · Báo cáo tháng mở sai năm lúc giao năm · Electron

Ngày 01/01/2027 thuộc tuần ISO 53/2026. Từ Báo cáo tuần chọn Tháng thấy 01/01/2026–31/01/2026. Chọn **Hiện tại** mới trở về tháng 1/2027. `BentoAnalyticsDashboard.tsx:118–176` ghép năm ISO của tuần với tháng hoặc quý của đồng hồ hệ thống. Dùng ngày tham chiếu của kỳ đang xem, ưu tiên hôm nay khi thuộc kỳ. Thử cả 28/12–04/01, tuần cũ, tháng, quý và năm ở cả hai chiều.

### B3 · TKB và báo cáo học kỳ chọn khác khoảng ngày · Hàm

TKB hoạt động theo tuần 1–53, một môn thứ Hai hằng tuần, không mốc chung hoặc riêng, đang xem năm 2027. Nhãn TKB là 04/01/2027–02/01/2028, 52 tuần.

| Năm học nhập | Khoảng báo cáo học kỳ | Số buổi |
| --- | --- | --- |
| 2026-2027 | 29/12/2025–03/01/2027 | 53 |
| 2027-2028 | 04/01/2027–09/01/2028 | 53, gồm thứ Hai tuần 1 năm sau |

`dateUtils.ts:91–108` dùng năm đang xem và giới hạn số tuần. `periodRangeResolver.ts:166–190` lấy bốn chữ số đầu của năm học và tính cả tuần 53 trong năm ISO chỉ có 52 tuần. Dùng chung một quy tắc chọn mốc và năm cho nhãn, báo cáo và xuất. Giữ riêng trường hợp học kỳ đủ 53 tuần có mốc cụ thể.

### B4 · Đổi B-Learning sang Lý thuyết vẫn có tuần online bị ẩn · Electron

Chọn online tuần 2 và 53, lưu, tải lại để tách khỏi A1. Chuyển môn sang Lý thuyết, ô chọn tuần online biến mất. Lưu được `classType=theory` kèm `onlineWeeks=[2,53]`. Lịch tuần 53 vẫn hiện Online.

`SubjectWeekSettingsSection.tsx:108` ẩn trường, `SubjectInlineEditor.tsx:166` giữ giá trị và `scheduleSync.ts:34–40` vẫn áp dụng. Khi đổi loại, cần cho xem và quyết định giữ hay bỏ các tuần cũ. Phân biệt với ngoại lệ của một buổi. Thử đổi chiều ngược lại, tuần có thực hành, đổi phòng và link riêng.

### B5 · Cảnh báo nghỉ học dùng hai mẫu số · Hàm và mã

Môn có 11 buổi, 2 ngoại lệ nghỉ cá nhân và không đặt `totalSessions`. Báo cáo tính 2/9 = 22% và cảnh báo. Hộp thoại dự kiến lần nghỉ thứ hai theo 2/15 = 13%. Với 10 buổi báo cáo ra 25%, với 15 buổi ra 15%.

`periodAnalytics.ts:204–222` loại buổi nghỉ khỏi mẫu số. `ScheduleOverrideModal.tsx:74–75` dùng mặc định 15. Đề xuất tính theo số buổi phải tham dự, giữ buổi nghỉ cá nhân trong mẫu số, loại buổi trường hủy và quy định rõ buổi bù. Với 11 buổi phải dự thì 2/11 xấp xỉ 18%. Cả hai nơi so ngưỡng 20% trước khi làm tròn và dùng cùng phạm vi học kỳ.

## Nhóm C · Nhắc lịch, dữ liệu biên và quy trình kiểm thử

| Mã | Bằng chứng | Hướng cải thiện và nghiệm thu |
| --- | --- | --- |
| C1 | **Hàm và mã**. Hoãn nhắc 06:45 cho lớp 07:00. Đến 06:50 thay link hoặc chuyển trực tiếp, `canRepeatAlert` vẫn cho nhắc, trong khi hoàn thành thì chặn đúng. `electron/notifications.ts:289–307` sao chép thông báo cũ. | Tạo lại nội dung từ buổi hiện hành hoặc bỏ thông báo đã lỗi thời. Kiểm tra link, phòng, tên, nghỉ, đổi giờ. Chưa mở link ngoài. |
| C2 | **Hàm**. Lớp 00:10 thứ Hai đặt nhắc trước 30 phút. 23:55 Chủ nhật không có nhắc, 00:00 mới có. `notificationScheduler.ts:76–101,130–160` chỉ xét hôm nay. | Xét cả ngày kế khi khoảng nhắc vượt nửa đêm. Thử đổi tuần, năm, giờ yên lặng và chống lặp. |
| C3 | **Hàm**. `parseCustomWeeksString('2abc, 3.5, 54')` cho ra tuần 2 và 3. `scheduleUtils.ts:95–117` đọc tiền tố số. | Báo rõ từng mục sai và phạm vi tuần được phép. Thử tuần 0, 53, 54, khoảng đảo, trùng, tuần lẻ/chẵn và TKB theo ngày dài hơn 53 tuần. |
| C4 | **Hàm, dữ liệu nhập tự tạo**. Hai cặp ID lịch/môn `a-b/c` và `a/b-c` qua xác thực nhưng cùng tạo `task-sch-a-b-c-1-2027`. Đánh dấu buổi đầu rồi đồng bộ lại làm cả hai hoàn thành. | Kiểm tra va chạm trước nhập hoặc dùng khóa không nhập nhằng ở `scheduleSync.ts:120–124`. Bảo toàn liên kết và lịch sử cũ. Chưa thấy trường hợp này với ID do giao diện sinh. |
| C5 | **Mã**. `scripts/desktop-smoke.cjs:47` chỉ tới `release/dailyplan-hoc-ky/win-unpacked` trên Windows, trong khi `electron-builder.json5:6` đặt đầu ra ở `release`. Có thể thử nhầm bản cũ. | Truyền đường dẫn gói vừa build, in đường dẫn và mã phiên bản vào log, dừng nếu thiếu bản mới. |

## Những luồng đã đối chiếu thêm trên giao diện

- Đổi loại việc từ thanh nhập và bảng đều cập nhật đúng lĩnh vực trong JSON mẫu.
- Hộp thoại trực tuyến chặn chuỗi `abc`, lưu link HTTPS hợp lệ theo đúng tuần và hiện Online sau khi tải lại.
- Đổi nền ứng dụng sang `#AB3467` trên giao diện sáng giữ nền thẻ tuần trắng. Chọn trực tiếp ô tên việc nhận đúng “Dòng công việc”. Chưa kiểm tra mọi tổ hợp giao diện đã lưu.
- Hồ sơ trống hiển thị khoảng ngày và nút **Mở lịch tuần**. Bấm nút quay về bảng có 192 ô nhập.
- Q1, Q2, Q3, Q4 tương ứng tháng 1–3, 4–6, 7–9, 10–12 của năm dương lịch. Trường hợp đổi kỳ khi giao năm cần kiểm tra theo B2.

## Kế hoạch triển khai

1. **Bảo vệ dữ liệu trước**. Viết kiểm thử tái hiện A1–A4 trước khi sửa. Bắt đầu từ lưu liên tiếp và giữ nguyên trường dữ liệu. Kiểm tra ghi lỗi, thử lại, nhập bản cũ, đọc lại sau đóng ứng dụng. Không bỏ kiểm tra xung đột thật hoặc xác thực sao lưu.
2. **Đồng nhất các màn hình**. Xử lý B1–B5 theo từng thay đổi nhỏ. Đối chiếu cùng một bộ dữ liệu giữa thanh nhập, bảng tuần, lịch giờ, TKB, báo cáo và iCalendar. Bổ sung ca hồi quy với ngày cố định, không phụ thuộc ngày máy.
3. **Nhắc lịch và dữ liệu biên**. Kiểm tra C1–C4, giữ các phép thử đối chứng. Mở rộng kiểm thử giao diện hẹp, nhãn dài, phím Tab/Enter/Escape, tương phản sáng/tối và tỷ lệ 125–150%.
4. **Trước phát hành**. Sửa C5, chạy lại `npm test`, `npm run build`, `npm run test:desktop -- --extended` và thử đúng gói vừa tạo trên Windows và Ubuntu. Kiểm tra cài mới, nâng cấp với bản sao hồ sơ cũ, đóng/mở, thông báo hệ điều hành, ngủ/thức và khôi phục sau lỗi ghi.

**Giới hạn**. Đã chạy tự động trong Electron trên Windows và xem ảnh chụp giao diện. Chưa chạy Ubuntu thật, bộ cài, thiết bị in, âm thanh/thông báo hệ điều hành thật, dịch vụ họp bên ngoài hay mất điện thực. Không thể suy ra hết lỗi từ một lượt thử hoặc coi kết quả này là xác nhận hồ sơ cá nhân đã sao lưu thành công.
