# DailyPlan V2 · Kế hoạch triển khai kỹ thuật, tối ưu và refactor

31/12/2026 · Mã ứng dụng tại `36f3a33` · Mốc lập kế hoạch trước triển khai.

[Bản rà soát sau triển khai](./2026-12-31-dailyplan-post-implementation-review.md) tổng hợp thay đổi, số đo và những mục còn cần kiểm tra trên thiết bị. Các ô bên dưới giữ nguyên yêu cầu ở thời điểm lập kế hoạch.

[Bản rà soát, vị trí mã và cách tái hiện 01–20](./2026-12-31-dailyplan-audit-and-implementation.md) là đầu vào của kế hoạch. Mã T01–T11 trỏ tới các ca nghiệm thu ở phần 6 của bản đó. Tên hàm và kiểu mới dưới đây mô tả phương án dự kiến khi triển khai.

**Kết quả cần đạt.** Một người có thể nhập việc, chuyển qua lịch giờ, liên kết mục tiêu, hoàn tác, đóng máy rồi mở lại mà vẫn thấy đúng việc, đúng ngày và đúng điểm. Báo cáo, nhắc lịch và tệp xuất phải giải thích được từ chính dữ liệu đó. Khi lưu hỏng, người dùng biết việc nào chưa lưu và vẫn lấy lại được bản tốt gần nhất.

**Đã chốt với người dùng.** Lịch tuần giữ 4×2, thu gọn giờ và nhóm để nhường chỗ cho tên. Mục tiêu năm giữ bảng theo lĩnh vực, cuộn chung và tự giảm số cột. Những quy tắc tính điểm, xử lý dữ liệu cũ và ngưỡng tốc độ bên dưới là đề xuất cần kiểm chứng trên dữ liệu thử.

**Tra nhanh** · [Nguyên nhân và thiết kế](#thiet-ke) · [Chặn lỗi](#chan-loi) · [Ghi và hoàn tác](#du-lieu) · [Nghiệp vụ](#nghiep-vu) · [UI/UX](#giao-dien) · [Refactor](#refactor) · [Tối ưu](#toi-uu) · [Phát hành](#phat-hanh) · [Việc đầu tiên](#bat-dau)

## 1. Lộ trình và ngân sách

| Đợt | Sau khi | Ngày công | Việc phải bàn giao | Nghiệm thu chính |
|---|---|---:|---|---|
| A · Chặn lỗi nghiêm trọng | Đo mốc ban đầu | 5–7 | A1–A5 của bản rà soát. Khởi động an toàn, ghi có kết quả, nhập có đường lùi, khóa thao tác sai đích, dừng vòng lặp | T01, T02, T06, T08, T09 ở các nhánh lỗi |
| B · Thay đổi dữ liệu nhất quán | A | 5–8 | Một lần lưu cho một thao tác, bản nháp, cấp dòng, lặp, hoàn tác, sao lưu định kỳ | T02–T05, mở lại và đối chiếu |
| C · Chuẩn hóa ngày và kết quả | B | 6–9 | Buổi học, kỳ báo cáo, tiến độ, nhắc, in và xuất dùng chung quy tắc | T04–T08, T10 |
| D · Bố cục và điều hướng | A cho CSS, B–C cho hành vi | 4–6 | Năm màn hình, lệnh bàn phím, trạng thái lỗi và thao tác trong cửa sổ nhỏ | T03, T06, T09, T10 |
| R · Refactor phần còn lại | B–D ổn định | 3–5 | Gỡ đường gọi cũ, chốt kiểu IPC, giảm import, CSS và test phụ thuộc cú pháp | T01–T11 liên quan, so sánh trước/sau |
| P · Tối ưu có đo lường | Đo từ đầu, chỉnh sau R | 2–4 | Số lần ghi, thời gian báo cáo, render lúc nghỉ, kích thước tải đầu, số đo lặp lại | T03, T07, T08, T10 và bảng đo mục 8 |
| E · Phát hành cục bộ | A–P hoàn thành theo phạm vi | 3–5 | Kiểm tra desktop, bộ cài, chuyển OS và diễn tập phục hồi | Toàn bộ T01–T11 |

**Tổng 28–44 ngày công** cho một người quen mã nguồn, có hai môi trường sẵn để thử. Ước lượng cũ 16–26 ngày chỉ đủ cho phạm vi gọn hơn. Kế hoạch này tính thêm chuyển đổi dữ liệu, hợp đồng IPC, kiểm thử lỗi giữa chừng, refactor có đối chiếu và phép đo lặp. Đã tính viết test ở từng đợt. Chưa tính chờ thiết bị, đổi công nghệ hay xử lý thủ công từng hồ sơ thiếu dữ liệu. Ước lượng lại sau A bằng thời gian thực của hai luồng lưu và nhập.

- **Mốc 1 sau A, ngày công 5–7.** Có thể dùng bản thử trên hồ sơ sao chép. Lệnh chưa có phạm vi an toàn hiển thị lý do bị khóa.
- **Mốc 2 sau C, cộng dồn 16–24.** Đủ kiểm tra trọn quy trình từ nhập đến xuất. Nếu thiếu thời gian, ưu tiên đạt mốc này và D1–D2. Chỉ rút phần dọn mã ngoài vùng sửa, tách gói hoặc tối ưu chưa chứng minh hiệu quả.
- **Mốc 3 sau D, cộng dồn 20–30.** Chạy tác vụ thực tế trên năm tab ở hai kích thước laptop. Chốt hình ảnh và số liệu trước khi dọn CSS.
- **Mốc 4 sau E.** Bàn giao kết quả đo, danh sách giới hạn trên từng OS, phiên bản ứng dụng và bản dữ liệu có thể khôi phục đi kèm.

<a id="thiet-ke"></a>

## 2. Các nguyên nhân chung và thiết kế đích

| Triệu chứng ở nhiều nơi | Nguyên nhân trực tiếp | Thay đổi tại nguồn | Kết quả quan sát được |
|---|---|---|---|
| UI báo xong nhưng dữ liệu, điểm và lịch sử khác nhau | Hook cập nhật từng phần, lỗi bị nuốt, DB sửa RAM trước đĩa | Lập một tập thay đổi, kiểm tra rồi ghi một lần | Có đúng một kết quả thành công hoặc dữ liệu cũ còn nguyên |
| Sửa sai tuần, nhắc sai ngày, báo cáo trùng giả | Tuần hiện trên màn hình, ngày lưu sẵn và thứ được dùng thay nhau | Lệnh mang đối tượng đích cụ thể, mọi nơi đọc cùng phép quy đổi ngày | Có thể truy từ một cảnh báo về đúng hai việc gốc |
| Dán, kéo, sắp xếp cho vị trí khác nhau | Mỗi đường nhập tự cấp dòng, lưới sửa tạm khi vẽ | Quy tắc cấp dòng và xác định nguồn nằm ở hàm dùng chung | Mở lại không đổi thứ tự, buổi học vẫn được bảo vệ |
| Khó dùng trên laptop, phím chạy hai lần | Công cụ luôn hiện và nhiều lớp nhận sự kiện | Hiện công cụ theo tab, một nơi quyết định lệnh có được chạy | Nội dung đọc được, mỗi phím tác động đúng lớp |
| Để yên vẫn render, tác vụ lớn chậm | Effect tự đổi đầu vào, tính lại theo từng việc, ghi cả JSON nhiều lần | Tách bộ hẹn giờ khỏi giao diện, gom thao tác, chỉ lập chỉ mục khi cần | Có số lần gọi và thời gian đo được cho từng thao tác |

### Ranh giới trách nhiệm

```text
Ô nhập / menu Electron / Ctrl+K / thao tác kéo
    → Xác định tiêu điểm, đối tượng, kỳ và bản nháp
    → Hàm thuần lập thay đổi trước/sau, kiểm tra các liên kết
    → TaskService → preload → ipcHandlers → AppDatabase → tệp JSON
                  ↘ bản web thử nghiệm → localStorage
    → Ghi thành công → cập nhật dữ liệu React, lịch sử và trạng thái lưu
    → Từ dữ liệu đã lưu → lịch, mục tiêu, báo cáo, in, nhắc
    → Ghi thất bại → giữ bản nháp, báo lý do, thử lại trên dữ liệu mới nhất
```

Đây là đường đi của thao tác, không yêu cầu thêm lớp cho từng mũi tên. Giữ React, TypeScript, Vite, Electron, JSON, `TaskService` và bộ test hiện hữu. Hàm xử lý ngày, dòng, dữ liệu nhập và điểm không đọc DOM, `window.api` hay hệ thống tệp. Main kiểm tra lại dữ liệu và quyền thao tác trước khi ghi. Mỗi thay đổi chuyển một đường gọi, kiểm thử xong mới xóa đường cũ.

### Hợp đồng ghi đề xuất cho A và B

```ts
type Change<T> = { before: T | null, after: T | null }
type PlanChange = {
  tasks: Change<GridTask>[]
  categories: Change<Category>[]
  areas: Change<Area>[]
  schedules: Change<Schedule>[]
}
type SaveResult =
  | { ok: true, applied: PlanChange }
  | { ok: false, code: 'INVALID' | 'STALE' | 'READ_ONLY' | 'WRITE_FAILED' }
```

- `before = null` tạo mới, `after = null` xóa. Cấm cả hai rỗng, ID thay đổi giữa hai phía hoặc hai thay đổi cho cùng một ID. Gộp hiệu ứng trước khi gửi. Lệnh không đổi dữ liệu trả về ngay, không ghi hay ghi lịch sử.
- Main so sánh bản trước và kiểm tra cả vị trí đích trên trạng thái hiện hành. Có thay đổi ngoài dự kiến thì trả `STALE`, làm mới phần bị ảnh hưởng và yêu cầu xem lại. Không tự ghi đè bằng ảnh chụp từ lúc mở hộp.
- Main tự xây kết quả đã chuẩn hóa, gồm ID và ngày tạo thực. Hộp thoại hủy là kết quả riêng, không hiện lỗi ghi. Lưu cài đặt đơn lẻ có thể giữ hàm chuyên biệt dùng chung đường ghi an toàn. Khi áp dụng bộ màu thay đổi cả cấu hình và dữ liệu, đưa cả hai vào cùng bản kế tiếp.
- Nếu ứng dụng mất phản hồi sau khi đã ghi, đọc lại và so với bản trước/sau trước khi cho thử lại. Không nhân đôi việc hay tăng điểm lần hai. Bản nháp có ID ổn định trong suốt lần thử.

<a id="chan-loi"></a>

## 3. Đợt A · Chặn mất dữ liệu và lệnh sai đích

### A1 · Vòng lặp khi để yên · 10

- [ ] Trong `useDesktopNotifications.ts`, đặt bộ đếm tại chỗ đăng ký, dọn interval, kiểm tra ngay và gửi IPC trong test. Dùng đồng hồ giả, tắt nhắc, danh sách trống, render lại với cùng đầu vào. Phân biệt số lần thiết lập với số timer còn sống sau khi React dọn effect.
- [ ] Ổn định cấu hình từ `notificationDefaults.ts` theo các giá trị cài đặt thực. Khi lọc không bỏ phần tử nào, trả lại mảng cũ. Tách thay đổi danh sách khỏi vòng đời interval. Callback đọc trạng thái mới nhất, không giữ dữ liệu cũ trong closure. Hủy đăng ký khi đổi môi trường và unmount.
- [ ] Đạt khi sau 60 giây không có vòng tự kích, tắt nhắc không gửi sự kiện thật. Chuyển tab 20 lần rồi đóng còn 0 timer của hook. C4 xử lý quyền phát âm và nhắc lại.

### A2 · Khởi động và ghi an toàn · 01, 16

1. Trong `electron/main.ts` đặt đường dẫn hồ sơ, lấy khóa một phiên trước khi tạo DB, tray và timer. Phiên thứ hai hiện và đưa tiêu điểm về cửa sổ hiện tại. Kiểm tra cả khi đang thu xuống khay.
2. Cho `AppDatabase` nhận đường dẫn thử riêng. Đọc trực tiếp và phân biệt tệp thiếu với lỗi quyền, lỗi JSON, cấu trúc không hợp lệ. Chỉ khởi tạo hồ sơ mới nếu xác định thực sự thiếu tệp và không có dấu vết ghi dở cần phục hồi. Thư mục không mở được phải báo lỗi. Không chuyển sang ghi ở thư mục làm việc để thay thế.
3. Khi lỗi, hiển thị đường dẫn, lý do, **Thử đọc lại**, **Chọn bản sao** và **Mở thư mục**. Chặn các lệnh ghi, đồng bộ lịch tự động, ghi giao diện sau debounce và sao lưu định kỳ ngay tại main. Chỉ cho phép phục hồi có xác nhận và giữ riêng tệp lỗi.
4. Đổi các hàm `save*`, `delete*`, nhập và cấu hình trong `electron/db.ts` sang tạo bản kế tiếp bằng cách sao chép các mảng và đối tượng bị sửa. Ghi tệp tạm riêng cùng thư mục, đồng bộ, đóng, đổi tên, sau đó mới thay `this.data`. Dọn tài nguyên trong `finally`. Không ghi trực tiếp lên bản gốc khi đổi tên thất bại.
5. Giữ thứ tự ghi. Nếu chuyển sang I/O bất đồng bộ ở P, chỉ dựng bản kế tiếp khi đến lượt trong hàng đợi và chờ ghi xong trước khi thoát. Trả lỗi có kiểu qua preload, hiển thị **Đang lưu**, **Đã lưu** hoặc **Chưa lưu · Thử lại**. Lỗi còn hiển thị đến khi xử lý xong.
6. T01 dùng thư mục tạm và thay thế có kiểm soát từng bước đọc, mở, ghi, đồng bộ, đóng, đổi tên. So sánh byte bản gốc, trạng thái RAM và dữ liệu của phiên mở lại. Thử thêm dừng giữa ghi tạm và đổi tên, hai lần lưu nối tiếp và khởi chạy lần hai.

### A3 · Nhập và nâng cấp dữ liệu · 02, 15

Hiện `backupService.ts` và `db.ts` kiểm tra riêng. Khi thiếu `schedules`, nhánh web dùng mảng trống còn desktop có thể giữ lịch hiện tại. Cần một quy tắc được nhìn thấy trước khi thay dữ liệu.

| Đầu vào | Cách xử lý đề xuất | Cách xác minh |
|---|---|---|
| JSON DB nội bộ và bản xuất `2.0` | Tách đọc vỏ tệp và kiểm tra phần dữ liệu chung. Phân biệt tệp nội bộ với bản xuất có `version`, `exportedAt` | Xuất → nhập → xuất lại giống dữ liệu chuẩn sau khi bỏ thời điểm xuất |
| Bản cũ thiếu trường tùy chọn | Áp dụng quy tắc theo phiên bản. Khi thiếu lịch hoặc giao diện, nêu rõ phần dự kiến giữ. Mảng rỗng có chủ ý khác trường bị thiếu | Chuyển đổi hai lần cho cùng kết quả, xác minh lại liên kết nếu giữ lịch cũ |
| Thiếu tên, sai kiểu, ID trùng, ngày vô lý, liên kết bắt buộc bị đứt | Chặn thay thế. Trả danh sách đường dẫn như `tasks[3].title` và nguyên nhân | Không lọc mất dòng rồi báo thành công |
| Dòng trùng, năm ngoại lệ mơ hồ, ngày lưu khác thứ | Liệt kê bản ghi cần đối chiếu, chỉ tự sửa khi suy ra duy nhất và có bản trước thay đổi. Chặn áp dụng nếu còn mơ hồ | Số lượng, ID, điểm, buổi gốc và học bù đối chiếu được |
| Phiên bản mới chưa hỗ trợ hoặc tệp hỏng | Giữ nguyên, báo phiên bản hoặc lỗi đọc, cho chọn tệp khác | Không tạo dữ liệu mẫu, không sửa lịch sử |

- [ ] Tạo hàm thuần nhận `unknown` dùng chung cho main và renderer. Kiểm tra kiểu từng trường, ID duy nhất theo tập, quan hệ lĩnh vực → mục tiêu → việc, lịch → môn → ngoại lệ, giới hạn tuần ISO theo năm, dòng nguyên không âm, cặp giờ tùy trạng thái và `customLeadMinutes`. Giữ giá trị `0`. Tránh dùng chú thích `1..52` và `0..23` làm giới hạn cứng vì có tuần 53 và lưới mở rộng.
- [ ] `App.tsx` và `useAppearanceSettings.ts` hoàn tất hoặc hủy bản nháp có xác nhận trước khi nhập. Tạm ngừng tự lưu, so sánh số lượng trước/sau từng tập, năm, cảnh báo và cài đặt sẽ bị thay. Main giữ dữ liệu đã kiểm tra hoặc xác minh lại nếu tệp đổi giữa lúc xem và chấp nhận.
- [ ] Tạo bản trước nhập riêng, đọc lại kiểm tra rồi mới thay một lần. Nếu đang phục hồi tệp hỏng, bảo toàn bản gốc nguyên byte thay vì xuất dữ liệu mặc định. Nếu ghi thất bại hoặc nhận `false`, giữ giao diện và lịch sử cũ. Sau khi ghi, đọc lại, thay dữ liệu React, đồng bộ giao diện, bỏ lựa chọn và lịch sử cũ, khởi động lại nhắc theo dữ liệu mới.
- [ ] Nếu đã ghi nhưng đọc lại thất bại, khóa các lệnh cũ, ghi rõ “Đã thay tệp, chưa tải lại được”. Cho đọc lại hoặc phục hồi bản trước nhập. Với web, tránh ghi lần lượt nhiều khóa trong luồng thay toàn bộ. Trước khi có phương án lưu nhất quán, khóa thao tác này trên web và giải thích cách dùng bản desktop.
- [ ] T02 thử hủy từng bước, thiếu dung lượng trước sao lưu, sửa tệp giữa hai bước, lỗi sau ghi, bản hợp lệ không có môn, bản thiếu lịch và phục hồi ngược. Chỉ tăng phiên bản định dạng khi thật sự có thay đổi không tương thích.

### A4–A5 · Bảo vệ thao tác trước khi thay luồng · 03–05

| Điểm nhận lệnh | Việc làm ngay | Điều kiện mở đủ chức năng |
|---|---|---|
| `ConfirmDialogModal`, `useElectronMenuBridge`, `useAppKeyboardShortcuts` | Loại bỏ xác nhận Enter toàn cửa sổ. Focus Hủy, để nút nhận Enter/Space, Tab trong hộp, Esc đóng lớp trên cùng rồi trả focus | T09 gồm nhập tiếng Việt, chọn chữ, Delete từ menu, Ctrl+B, Esc hai lớp |
| `BentoAnalyticsDashboard`, `useTaskOperations` | Chặn dời việc khi tuần báo cáo khác tuần đích hoặc lệnh “hôm nay” ngoài ngày thực. Cảnh báo chưa xác định ngày chỉ xem chi tiết | C3 có danh sách ID và ngày chính xác, qua T06 |
| `gridRowKeyDown`, `useTaskClipboard`, `useFormulaBarSync` | Không xóa khi Ctrl+X, không lưu tên rỗng thành lệnh xóa. Hủy lựa chọn sai ngữ cảnh, khóa dán nếu không xác minh được nguồn | B2 có một bản nháp và một nơi xử lý clipboard, qua T03–T04 |

Kết thúc A bằng bộ test hồi quy cho từng lỗi đã tái hiện và chạy build. Mỗi hạn chế tạm thời phải có tên lệnh, lý do và ca mở lại trong bảng trên. Không trả lại đường ghi đè cũ khi cần quay lui.

<a id="du-lieu"></a>

## 4. Đợt B · Một thao tác, một lần ghi, một bước hoàn tác

### B1 · Chuẩn hóa lệnh ghi và điểm · 07, 08, 17

- [ ] Theo dõi một lần đánh dấu từ `useTaskOperations`, `useBatchTaskActions` qua `useTaskManager`, `TaskService` và IPC đến DB. Dùng đánh dấu một việc làm đường chuyển đổi đầu tiên, sau đó chuyển lần lượt dán, kéo nhóm, lặp, xóa, đặt lại tuần, đổi màu và thay lịch.
- [ ] Dùng các hàm thuần trong `batchTaskUtils.ts` để tính thay đổi trước/sau. Tập hợp việc, mục tiêu và liên kết trước khi gọi main. `saveBatchTasks` hiện ghi nhóm việc một lần, có thể giữ cho trường hợp chỉ lưu việc. Lệnh vừa lưu vừa xóa hoặc cập nhật nhiều tập phải cùng đi qua một lần thay tệp.
- [ ] Gom phép tính điểm từ `App.tsx` và các hook. Với mục tiêu số tăng theo việc đã xong, tính đóng góp sau trừ trước theo ID mục tiêu. Hoàn thành tăng một lần, đánh dấu lại không tăng, chuyển việc đã xong từ A sang B trừ A và cộng B. Giữ phần người dùng nhập tay, xét giới hạn theo quy tắc mục tiêu. Mục tiêu cột mốc vẫn có trạng thái riêng.
- [ ] T05 dùng giá trị ban đầu 7, đánh dấu → 8, lưu lại → 8, hoàn tác → 7, làm lại → 8. Mô phỏng lỗi ghi giữa chuỗi. Cả mục tiêu và việc phải dừng ở bước thành công cuối cùng.

### B2 · Nhập, cắt, dán và chọn dòng · 05–07

| Tình huống | Cách thực hiện | Kết quả |
|---|---|---|
| Gõ ở `GridSheetRow` hoặc thanh nhập | Một bản nháp theo ID hoặc tọa độ năm, tuần, thứ, dòng trống. Enter, blur và Ctrl+S gọi cùng hàm chốt, đánh dấu lần chốt đang chờ. Bỏ qua phím xác nhận trong lúc IME ghép chữ | Gõ 20 ký tự rồi Enter ngay chỉ lưu một lần. Esc bỏ nháp. Lỗi ghi giữ chữ |
| Xóa hết tên hoặc đổi tab khi đang gõ | Ô mới rỗng được bỏ qua. Việc cũ rỗng yêu cầu sửa tên hoặc gọi lệnh xóa rõ ràng. Chốt trước khi đổi ngữ cảnh, giữ focus nếu lỗi | Không mất việc khi Ctrl+A rồi gõ lại, thanh nhập không sửa tuần trước |
| Ctrl+C/X/V | Dùng `useTaskClipboard`, bỏ biến toàn cục trên `window`. Khi sửa văn bản dùng clipboard văn bản. Cắt giữ ID, sao chép cấp ID mới và bỏ liên kết chuỗi không phù hợp. Kiểm tra lại nguồn, khóa môn và đích | Cắt rồi Esc, dán cùng ô hay lỗi ghi đều giữ nguồn. Dán thành công mới kết thúc lần cắt |
| Dán nhiều dòng | Đọc toàn khối, chuẩn hóa xuống dòng, dành chỗ trước, thông báo nếu có ô đang dùng. Đề xuất bỏ qua dòng có việc và báo vị trí mới trước khi ghi | Không đè môn hay việc cá nhân. Một lần hoàn tác trả nguyên khối |
| Tạo từ Gantt hoặc lưới | Chọn nhóm cá nhân hợp lệ, không lấy tùy tiện phần tử đầu. Nếu chưa có nhóm hợp lệ, cho chọn hoặc tạo nhóm. Dùng cùng quy tắc khóa theo nguồn và liên kết | Việc cá nhân mới kéo được từ khay. Môn thật đổi qua lịch học |

### B3 · Thứ tự, lặp và lịch sử · 07, 08

1. Xác định khóa vị trí `(year, weekNumber, dayType, rowIndex)`. Giữ chỗ buổi học, bỏ chính các ID đang dời khỏi tập chiếm chỗ, xử lý thứ tự nguồn ổn định. Tái dùng `allocateNextFreeRowIndex`, dành chỗ ngay sau mỗi lần cấp. Dòng 24 trở lên được phép khi lưới mở rộng. Với bản cũ trùng vị trí, xem trước thay đổi trước khi lưu sửa.
2. `DayCell`, `GridSheetTable`, thanh nhập và `GanttDayColumn` gọi cùng phép sắp. Đề xuất việc có giờ trước, sau đó chưa giờ, bằng giờ giữ thứ tự cũ rồi dùng ID để kết quả ổn định. Giữ nguyên dòng môn. Sắp hai lần không sinh thêm lần ghi thứ hai.
3. `recurringTaskService.ts` giữ thuộc tính định dạng và nhắc riêng kể cả `0`. Mỗi bản sao có ID, ngày, dòng, dấu hoàn thành riêng. Khi tắt lặp, mặc định giữ việc đã xong dưới dạng độc lập, liệt kê số bản còn mở dự kiến xóa. Gỡ chuỗi và xóa các bản đã xác nhận trong một lần.
4. Xóa lĩnh vực cần liệt kê mục tiêu con, việc, nhóm chuyển đến hoặc lựa chọn bỏ phân loại hợp lệ. Xóa lịch cần liệt kê buổi, ngoại lệ, trạng thái đã điểm danh. Lưu cả phần phụ thuộc để phục hồi, tránh ghép lại theo tên.
5. `useActionHistory.ts` chỉ nhận kết quả đã ghi. Undo áp dụng nghịch đảo từ mới đến cũ, redo theo thứ tự ban đầu. Khi chọn mục giữa danh sách, nêu số bước sẽ lùi tới đó, kiểm tra toàn bộ chuỗi trên một bản tạm rồi mới ghi. Thao tác mới thành công mới xóa nhánh redo. Không tạo lịch sử mới khi chạy lại lịch sử.
6. Giữ giới hạn 60 mục hiện tại. Phiên bản hóa mục lịch sử mới, chặn phát lại mục cũ không đủ dữ liệu hoặc khác hồ sơ. Nếu `localStorage` đầy sau khi DB đã lưu, thông báo giới hạn hoàn tác và giữ lịch sử phiên trong RAM. T04–T05 kiểm tra A → B → C, lùi hai bước, làm lại hai bước, lùi rồi sửa mới, thử phát lại sau nhập hồ sơ khác.

### B4 · Sao lưu định kỳ · 15

- [ ] Đưa kiểm tra tới hạn vào main sau khi đọc hồ sơ thành công, khi đổi ngày địa phương và khi máy thức. Chống hai lượt cùng ngày chạy đồng thời. Máy tắt nhiều ngày chỉ tạo bản hiện tại khi hoạt động trở lại. Không gắn ngày cũ cho dữ liệu mới.
- [ ] `useFileExport.ts` lấy thư mục hiện hành tại lúc mở hộp. `DataTab` hiển thị đường dẫn do main trả về, lần thành công gần nhất, lỗi và nút thử lại. Phân biệt “Đã lưu thay đổi” với “Chưa sao lưu được”. Web thiếu API không ghi mốc thành công.
- [ ] Trong `ipcHandlers.ts` dùng thư mục con riêng cho bản tự động. Chỉ luân phiên 14 bản có tên, ngày và định dạng thuộc ứng dụng sau khi đọc lại bản mới thành công. Bỏ qua tệp lạ, liên kết và bản trước nhập. T02 thử 16 ngày, hai lần thức cùng ngày, đổi thư mục, thư mục chỉ đọc và phục hồi bản thứ 14.

<a id="nghiep-vu"></a>

## 5. Đợt C · Ngày, lịch học và kết quả giữa các màn hình

### C1 · Một quy tắc ngày và một định danh cho mỗi buổi · 05, 09, 13

- [ ] Trong `dateUtils.ts`, phân biệt năm ISO với năm dương lịch. Với việc đã xếp thứ, dùng năm ISO, tuần, thứ đích để tính lại `dateStr` mỗi lần tạo hoặc chuyển. Ngày chỉ có phần lịch dùng cùng quy tắc địa phương, tránh chuyển qua UTC làm lệch ngày. Hiển thị đủ hai năm cho 28/12/2026–03/01/2027. Nút điều hướng lấy `getISOWeeksInYear`, không áp số tuần ISO cho học kỳ.
- [ ] Với việc gấp, phân biệt có ngày chủ đích và chưa gán ngày. Chuyển vào vùng gấp phải cho biết có giữ ngày hay bỏ. Sửa nhánh `targetDateStr ?? task.dateStr` trong `buildBatchMoveTasks` để giá trị cũ không vô tình quay lại khi chọn bỏ ngày. Không tự gán ngày cho bản cũ mơ hồ.
- [ ] Trong `scheduleSync.ts`, giới hạn lịch theo chế độ ngày hoặc tuần rồi mới xét ngoại lệ. Bước tương thích đầu tiên giữ `Record<number, WeekScheduleOverride[]>` và lọc cả `year`, `weekNumber`, `subjectId` khi đọc, ghi, thay và xóa. Tránh thay cả mảng chứa cùng số tuần ở năm khác. Tính mốc học kỳ riêng của mỗi lịch khi nhiều lịch khác mốc.
- [ ] Ghép buổi bằng ID lịch, môn, tuần ISO và loại buổi. Buổi bù có ID ngoại lệ bền vững, không lấy vị trí mảng. Khi cần thêm ID, gán một lần trong chuyển đổi có sao lưu và giữ ánh xạ ID cũ. Chỉ chuyển dấu tích khi ghép duy nhất. Thay thứ tự hai buổi bù không đổi trạng thái.
- [ ] Dùng cùng hàm tính buổi thực tế cho `useScheduleManager`, `computeActiveTaskDates` và báo cáo. Áp giờ, phòng, loại học cuối cùng trước khi sinh việc. Đổi từ online sang trực tiếp phải bỏ cách mở lớp trực tuyến ở buổi đó. Trong `ScheduleOverrideModal` giữ thứ tự hook nhất quán cả khi chưa chọn môn.
- [ ] T04–T05 thêm tuần 53 sang tuần 1, hai tuần 2 khác năm, hai lịch cùng tên khác ID, hai học kỳ khác mốc, nghỉ trường, nghỉ cá nhân, bù, trực tuyến và đổi phòng. Kiểm tra lại sau sắp xếp, nhân bản và mở lại.

### C2 · Cách đếm và thuật toán trùng giờ · 12, 13

**Quy tắc đề xuất để viết test trước.** Dùng `resolvePeriodRange` và `collectTasksForPeriod` làm đầu vào chung, sau đó tách các tập hiển thị. Giữ nhãn chỉ rõ mẫu số. Khi quyết định nghiệp vụ thay đổi, điều chỉnh một bảng quy tắc và bộ dữ liệu mẫu cùng lúc.

| Bản ghi | Tổng việc / hoàn thành | Thời gian và trùng giờ | Mục tiêu, học tập |
|---|---|---|---|
| Việc cá nhân có ngày | Tính một lần nếu thuộc kỳ, hoàn thành theo dấu tích | Chỉ tính khoảng hợp lệ | Đóng góp theo ID mục tiêu |
| Việc có ngày chưa giờ | Vẫn tính, hiện ở khay chưa giờ | Không suy ra giờ bận | Vẫn theo liên kết |
| Việc gấp chưa ngày | Hiện riêng theo tuần sở hữu, không cộng lặp vào hai tháng giao tuần | Không trùng giờ, không nhắc theo ngày giả | Giữ tiến độ mục tiêu dùng chung, không quy tùy tiện vào năm |
| Buổi học thực hoặc học bù | Mỗi buổi thực một lần | Giờ sau ngoại lệ | Nối theo ID môn và lịch, tránh đếm cả bản sinh và bản đã lưu |
| Buổi trường cho nghỉ | Hiện trạng thái riêng, loại khỏi mẫu số công việc | Không chiếm giờ | Không cộng nghỉ cá nhân |
| Vắng cá nhân | Báo riêng trong chuyên cần, không coi là hoàn thành | Không chiếm giờ cá nhân theo đề xuất | Chỉ ghi vắng một lần, hoàn tác trả số cũ |

1. Tách phép tính trùng khỏi biểu đồ theo thứ ở `productivityAdvisor.ts`. Nhóm theo ngày lịch, chuẩn hóa phút, dùng khoảng nửa mở `[bắt đầu, kết thúc)`. Tách phần qua nửa đêm hợp lệ theo ngày, bỏ khoảng không xác định và nêu lý do. Không coi việc thiếu giờ là trùng.
2. Sắp theo giờ bắt đầu trong ngày. Với từng khoảng, duyệt các khoảng sau đến khi giờ bắt đầu tiếp theo bằng hoặc vượt giờ kết thúc hiện tại. Giữ tất cả cặp lồng nhau. Khóa cặp bằng hai ID đã sắp và ngày, gộp nếu giao diện hiển thị cùng cặp xuyên nửa đêm. Chi phí dự kiến `O(n log n + k)` với `k` là số giao cắt thực được liệt kê.
3. Trả ngày, hai ID và khoảng giao cho báo cáo. Dùng cùng phép tính cho kỳ hiện tại, kỳ so sánh và PDF. Kỳ rỗng hiện “Chưa có dữ liệu” và lối về tuần, bỏ điểm giả. Đổi nhãn chỉ số 45 phút thành thời lượng đã xếp để người đọc biết căn cứ.
4. Ở `scheduleYearlySync.ts` và `AreaTableCard`, tạo ánh xạ ổn định từ môn đến mục tiêu. Không dùng riêng `cat-schedule` để đếm từng môn. `YearlyPlanView` nêu rõ mục tiêu hiện dùng chung, năm và quý lọc phần nào. `WorkloadProgressPanel` nhận cùng tập kỳ, không lệ thuộc số tuần từng mở.
5. T07 cần 0 cặp ở bộ năm gốc, thêm 08:30–09:30 cùng ngày với 08:00–09:00 được 1 cặp. Kiểm tra ba khoảng lồng nhau cho 3 cặp và hai khoảng nối đuôi cho 0. T05 đối chiếu trước/sau mở thêm 5 tuần. Một buổi học, một buổi nghỉ trường, một việc gấp chưa ngày cho 1 buổi thực, 1 buổi nghỉ và 1 việc gấp riêng.

### C3 · Hành động từ báo cáo · 04, 20

`BentoAnalyticsDashboard` chuyển kỳ đã chọn, ngày và ID về hàm điều hướng của `App.tsx`. Chọn xung đột mở đúng tuần, cuộn đến giờ và làm nổi hai việc. “Gắn giờ” mở khay Gantt, chọn đúng việc. Nếu việc vừa bị xóa, báo cần làm mới. Nút chỉ có giá trị thông tin chuyển thành nội dung đọc.

Với lệnh dời, lập danh sách cá nhân còn mở theo tiêu chí giờ và ngày thực, hiển thị ngày nguồn, ngày đích, số việc bỏ qua và lý do. Đọc lại trước khi áp dụng, dừng nếu danh sách đổi. Dời qua Chủ nhật phải cập nhật cả năm, tuần, thứ, ngày và dòng. T06 kiểm tra lịch A, báo cáo B, cảnh báo thứ Tư và một việc đã xong lúc 23 giờ. Dữ liệu A giữ nguyên.

### C4 · Nhắc lịch, âm thanh và khay · 10, 11

- [ ] `electron/notifications.ts` là nơi lên lịch trên desktop. `useDesktopNotifications` nhận sự kiện, chỉ bật bộ kiểm tra dự phòng khi không có bridge. Một sự kiện có ID việc, lần đến hạn, loại nhắc và `soundOwner`. Renderer, overlay và kênh hệ điều hành chỉ phát theo phân công, kể cả lúc đổi focus.
- [ ] Hẹn lại lưu ID và hạn mới. Khi đến hạn đọc lại việc, giờ gốc, ngày, trạng thái đã xong, `customLeadMinutes`, tạm dừng và giờ yên tĩnh. Hủy nhắc cũ nếu điều kiện đã đổi. Phân biệt `undefined` kế thừa với `0` tắt. Khi máy thức, tính lại ngày và chỉ xử lý lần nhắc còn hiệu lực.
- [ ] `QuickBellPopover` cập nhật khi ngày đổi dù danh sách việc không đổi. Tách ẩn thông báo, xóa lịch sử, tắt nhắc riêng và thử âm. T08 chạy cả ba chế độ kênh, cửa sổ đang mở, mất focus, ở khay, ngủ qua nửa đêm. Đếm sự kiện theo ID và nghe thật trên từng OS, tối đa một âm mỗi lần hợp lệ.

### C5 · Xuất và in · 14

| Đường xuất | Thay đổi kỹ thuật | Kiểm tra T10 |
|---|---|---|
| `useFileExport` | Chốt kỳ cùng lúc mở xem trước. Ghi rõ tuần, năm, học kỳ và số bản ghi từng trang. Với “Toàn bộ”, xác định biên từ dữ liệu và lịch có hạn. Lịch không có ngày kết thúc rõ cần chọn khoảng xuất | Chưa mở tuần vẫn xuất đúng buổi. Đổi tab lúc hộp mở không làm đổi kỳ |
| CSV và XLSX | Dùng chung dữ liệu ngày, thứ tự cột và cách biểu diễn thiếu giờ. Phân biệt chuỗi bắt đầu bằng dấu công thức với số. Thử dấu phẩy, xuống dòng, dấu nháy và tiếng Việt | Mở bằng trình bảng tính, tên vẫn là văn bản và số dòng đúng |
| `icsExport.ts` | UID ổn định, dùng giờ địa phương nhất quán. `0` bỏ VALARM, giá trị riêng thay mức mặc định. Đề xuất thiếu giờ kết thúc thì cộng 60 phút, 24:00 thành 00:00 hôm sau. Báo số việc thiếu ngày không đưa vào lịch | Nhập lịch thử, việc lúc 23:30 kết thúc 00:30 ngày sau, việc tắt nhắc không có báo thức |
| `PrintDocumentView` và main | Chỉ dựng khi xem trước hoặc in. Chờ dữ liệu, phông và tín hiệu trang sẵn sàng thay hẹn giờ cố định. Chọn một nơi áp tỉ lệ. Dùng năm được chọn và mục tiêu thật. Dọn trong `finally` cả khi hủy | PDF A3/A4 ngang dọc, tên dài, hàng cuối, số trang, mục tiêu năm khác năm của lịch. In lần hai không giữ lựa chọn cũ ngoài ý muốn |

<a id="giao-dien"></a>

## 6. Đợt D · Bố cục và trải nghiệm

### D1 · Lịch tuần giữ 4×2 · 19

1. Đo lại chiều rộng thực của ô ngày và phần chữ tên với cấu hình mặc định, phông ngoại tuyến và hồ sơ tùy chỉnh. Ở 1050×700 tên chỉ còn 51 px. Trong `grid-matrix-part-3.css`, kiểm tra tác động của nhóm 98 px, hai ô giờ 48 px và ô đánh dấu 28 px cùng padding, nút phụ.
2. Dùng kích thước vùng ngày để chọn bố cục. Thử chế độ gọn khi ô dưới 300 px. Giữ ô đánh dấu dễ bấm, tên nhận phần còn lại, nhóm rút thành ký hiệu có tên truy cập, giờ một khoảng không xuống dòng. Nếu vẫn thiếu chỗ, hiện giờ kết thúc và nhóm đầy đủ ở vùng chi tiết khi chọn. Giữ đầy đủ giá trị và đường chỉnh cả hai giờ bằng phím.
3. Áp vào `GridSheetTable` và `GridSheetRow` đồng bộ cột trên tiêu đề, dòng trống và dòng đã nhập. Nút nhắc, lặp, định dạng hiện khi chọn hoặc focus trong dòng. Không che tên khi di chuột. Giữ cài đặt ẩn cột do người dùng chọn, tránh lưu cấu hình thu gọn tạm vào hồ sơ.
4. Mục tiêu thử ở 1050×700, 100% là vùng chữ tên ≥ 110 px và phân biệt được 4/4 tên mẫu ngay trên lưới. 1366×768 không giảm so với mốc 127 px. Đo chữ thực khi có đủ nhóm, giờ, nhắc và dấu tích. Tên dài có cách xem đủ bằng bàn phím. Nếu chưa đạt, thu phần phụ trước khi cân nhắc thay đổi cỡ chữ.

### D2 · Mục tiêu năm giữ các bảng, một thanh cuộn · 19

- [ ] Trong `YearlyPlanView`, `AreaTableCard` và `yearly-part-1.css` bỏ chiều cao chia đều buộc bảy bảng co vào một màn hình. Dùng một vùng cuộn dọc cho danh sách. Mỗi bảng cao theo nội dung, tiêu đề bộ lọc giữ ở trên nếu còn đủ chỗ. Không để tiêu đề che dòng vừa được focus.
- [ ] Thử `repeat(auto-fit, minmax(min(100%, 420px), 1fr))` cho lưới ngoài. Đo lại theo tổng chiều rộng cột tên, trạng thái, chỉ tiêu và nút thao tác. Giới hạn ba bảng mỗi hàng nếu đọc tốt hơn trên màn hình lớn. Chọn số cột theo vùng khả dụng, không phụ thuộc số bảng đang có.
- [ ] Giữ năm, quý và vị trí lĩnh vực khi quay lại từ tuần. “Đưa vào tuần…” cho chọn ngày đích và xem mục tiêu liên quan. Thử 0, 1, 7 lĩnh vực và một bảng 50 dòng. Khi cuộn tới bảng có dữ liệu, thấy trọn tiêu đề và ít nhất dòng đầu. Tab tới dòng cuối không bị kẹt.

### D3 · Điều hướng và khả năng tiếp cận · 03, 20

| Khu vực | Việc thay đổi | Tác vụ nghiệm thu |
|---|---|---|
| Thanh chung | Giữ 5 tab và Alt+1…5. Tuần và Theo giờ dùng chung mốc. Báo cáo, Mục tiêu và Lịch học có bộ chọn riêng. `ExcelFormattingStrip` chỉ sửa khi có đích hợp lệ | Đổi tab rồi gõ không đụng việc cũ. Quay lại còn vị trí hợp lệ |
| Theo giờ | Tách cập nhật vạch thời gian khỏi effect cuộn. Chỉ tự cuộn khi mở lần đầu, gọi “Bây giờ” hoặc tới một việc. Cung cấp nhập giờ thay cho thao tác kéo | Đọc 3 phút ở 15 giờ không bị kéo về giờ hiện tại. Xếp được việc bằng bàn phím |
| Lịch học | `ScheduleDashboardView` cho lịch duy nhất dùng vùng rộng. Còn một nút thêm lịch. Tách sửa lịch gốc và đổi riêng tuần, đặt mốc tuần 1 cạnh học kỳ | Báo nghỉ một tuần không sửa tuần sau, xem rõ phòng và hình thức |
| Menu và tìm | Lệnh trong `commandPaletteItems`, menu Electron và thanh ứng dụng dùng cùng điều kiện kích hoạt. Đưa sao lưu về Tệp, nhắc về Chuông, giữ đường dẫn chuyển tiếp từ Giao diện | Tìm đúng phạm vi, chọn kết quả đưa focus tới đích. Tới cài đặt chính trong tối đa hai lần mở menu |
| Trống, lỗi và phím | Đặt nhãn theo ngày và dòng, ẩn ô đánh dấu vô nghĩa khi trống, focus rõ. Tab ra khỏi lưới, phím mũi tên di chuyển khi ở chế độ chọn, Esc thoát sửa. Lỗi lưu tồn tại và có thông báo cho trình đọc màn hình | Dùng Tab và Shift+Tab qua 192 cặp ô không buộc duyệt từng cặp. Trạng thái không phụ thuộc riêng vào màu |

**Ma trận T09.** Chạy cả năm tab tại 1050×700 và 1366×768, 100%, sáng và tối. Thử thêm 1920×1080, mức 125%, phông dự phòng và màu cá nhân. Ghi kích thước vùng nội dung thực, tách mức thu phóng ứng dụng khỏi tỉ lệ màn hình OS. Chụp cùng bộ dữ liệu trước/sau, ghi số tên đọc được, số vùng cuộn, vị trí focus, bước hoàn thành và trường hợp bị che. Với 125% ưu tiên truy cập đủ bằng phím và không mất nội dung.

<a id="refactor"></a>

## 7. Đợt R · Refactor theo trách nhiệm và gỡ mã thừa

**Giới hạn.** A–D đã tính phần sửa logic và tách hàm cần thiết để sửa lỗi. R tập trung xóa phần trùng còn lại và chứng minh hành vi giữ nguyên. Làm riêng từng nhóm dưới đây, tránh đổi hàng loạt đường dẫn, đổi thư viện quản lý trạng thái hoặc chia tệp chỉ vì dài.

### R1 · Giảm trách nhiệm của App và các hook

| Khu vực | Chuyển gì, giữ gì | Gỡ gì sau khi đối chiếu |
|---|---|---|
| `src/App.tsx` | Giữ bố cục, trạng thái điều hướng và nối các hook. Đưa tính điểm về hàm thuần ở B1, quy trình nhập về luồng A3, xuất và in về `useFileExport` | `applyNumericGoalDeltas` và `syncNumericGoalsFromTaskDiff` kiểu ghi nối tiếp, timeout in, vòng lặp ghi từng màu |
| `useTaskOperations`, `useBatchTaskActions`, `useActionHistory` | Chia sẻ phép tính thay đổi và đường ghi có kết quả. Hook giữ lựa chọn và phản hồi UI. Lịch sử chỉ đảo kết quả đã lưu | Nhánh tự ghi điểm, tự ghi log trước khi lưu và cách hoàn tác bằng nhiều lệnh rời |
| `taskService.ts`, `recurringTaskService.ts`, `batchTaskUtils.ts` | Tách phép cấp dòng thuần khỏi đọc `window.api`. Hàm lặp trả thay đổi, service chọn nơi lưu. Chuyển từng import đang dùng, giữ tên hàm khi có thể | Các nhánh tự gọi IPC, xóa từng bản lặp, các bản sao khóa lưu trữ khi đã có nơi dùng chung |
| `periodAnalytics.ts` và `scheduleSync.ts` | Gọi trực tiếp hàm đồng bộ lịch thuần khi tính kỳ. Dùng lại `periodRangeResolver.ts`. Đưa ngày, mốc học kỳ và dữ liệu vào tham số | Phụ thuộc ngược từ hàm tính báo cáo sang toàn bộ `TaskService` và các phép lọc cùng kỳ tự viết |
| Lệnh, menu và modal | Dùng chung hàm kiểm tra tiêu điểm và gọi hành động từ phím lẫn menu. `AppModalsHost` nhận props cụ thể | Lệnh trùng, biến clipboard toàn cục, listener không có cleanup và props chuyển tiếp không dùng |

Với mỗi dòng, ghi một ca hành vi trước khi chuyển. Cho hàm cũ và mới chạy trên cùng đầu vào **chỉ trong test**. So khớp ID, thứ tự, ngày, liên kết và số lần ghi. Các lỗi đã xác định dùng kết quả đúng trong T01–T11 làm chuẩn. Tìm hết nơi gọi cũ bằng `rg` rồi mới xóa. Không chạy hai đường ghi song song trên hồ sơ người dùng.

### R2 · Hợp đồng Electron và thao tác tệp · 16

1. Thống kê hàm trong `src/types/global.d.ts`, `electron/preload.ts`, `overlayPreload.ts` và handler thực. Dùng một kiểu API chung tham chiếu bằng `import type`. Khai báo `Window.api?` bằng kiểu này và dùng `satisfies` tại đối tượng preload. Giữ API overlay giới hạn cho thông báo.
2. Chuyển theo nhóm nhập/xuất → dữ liệu → cấu hình → nhắc. Tách kiểu tệp DB nội bộ khỏi `FullDatabaseBackup` có phiên bản. Đầu vào ngoài ứng dụng nhận `unknown`, kiểm tra trước khi dùng. Phân biệt hủy, lỗi và thành công trong kiểu trả về. Sửa cả bên gọi và handler trong cùng bước.
3. Main xác minh cửa sổ và frame gửi phù hợp từng lệnh. Gộp chọn nơi lưu và ghi cho JSON, CSV, XLSX, ICS theo cách xử lý PDF. Main giữ đường dẫn thư mục đã được chọn. Renderer nhận kết quả để hiển thị. Giữ `contextIsolation` và tắt Node trong trang. Kiểm soát mở cửa sổ mới, chỉ chuyển liên kết lớp học hợp lệ sang trình duyệt.
4. Kiểm tra riêng hai preload trong bản đóng gói trước khi đổi chế độ sandbox. Thử dữ liệu sai kiểu, người dùng hủy, tệp chỉ đọc, lớp học hợp lệ, overlay hiện và đóng. Bỏ kênh ghi đường dẫn cũ khi không còn nơi gọi. Nếu preload hỏng, tách riêng thay đổi sandbox để quay lui và giữ kiểm tra đầu vào.

### R3 · Kiểu, import, CSS và kiểm thử · 17

| Mốc đã đếm | Cách dọn | Tiêu chí kết thúc đề xuất |
|---|---|---|
| 56 vị trí `any` trong Electron, trong đó preload chính 30. `global.d.ts` có 11, `backupService.ts` có 10 | Dùng kiểu miền và giá trị trả về thực. Chỉ chuyển sang `unknown` tại nơi đọc dữ liệu chưa biết kiểu, kèm nhánh kiểm tra | 0 `any` trong chữ ký các kênh đã chuyển. Không ép kiểu kép để né kiểm tra |
| 32 vị trí `any` trong drawer, 5 tab nhận `ctx: any`. 384 dòng chẩn đoán thừa ở drawer | Suy kiểu từ `ReturnType<typeof useAppearanceDrawerState>` và props bổ sung thực tế. Dùng `Pick` cho phần mỗi tab đọc. Làm Geometry, Theme rồi các tab còn lại. Bỏ destructuring và import thừa từng tab | 0 `ctx: any` ở năm tab và 0 chẩn đoán biến thừa trong drawer. Hồ sơ màu, cỡ chữ, mật độ và tùy chỉnh từng phần vẫn hoạt động |
| 1.067 dòng chẩn đoán tùy chọn toàn dự án, gồm 575 tại test | Chạy lệnh dưới đây, dọn test theo từng suite rồi các tệp đang sửa. Kiểm tra import có tác dụng phụ trước khi bỏ | Không tăng ở khu vực còn lại. Chỉ bật hai cờ toàn dự án khi đã sạch và build qua |
| 471 lần xuất hiện chuỗi `!important` trong `src/styles` | Phân nhóm quy tắc in, theme, ghi đè cá nhân và bố cục. Gỡ quy tắc lặp cho tuần/năm tại nguồn, dùng biến màu và kích thước sẵn có. Giữ ghi đè có lý do | Không thêm ghi đè để chữa chiều cao. So sánh ảnh D1–D3, theme tùy chỉnh và PDF sau mỗi nhóm |
| 28/186 thân test đọc mã hoặc CSS | Ưu tiên thay kiểm tra chuỗi cho ghi tệp, nhập, ngày và xuất bằng gọi hàm hoặc quan sát kết quả. Giữ test tĩnh cho quy ước cấu hình còn giá trị | Mỗi lỗi P0 có ca làm sai trước sửa và qua sau sửa. Đổi tên biến nội bộ không làm vỡ test hành vi |

```powershell
node node_modules/typescript/bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --pretty false
```

Các số `any` đếm nút `SyntaxKind.AnyKeyword` bằng TypeScript AST trong tệp TS/TSX, gồm khai báo kiểu. Con số CSS là số lần xuất hiện văn bản, có thể gồm chú thích. Đây là chỉ dẫn nơi cần đọc. Ưu tiên xóa nhánh sai và giảm phụ thuộc trước khi giảm số dòng.

<a id="toi-uu"></a>

## 8. Đợt P · Hiệu năng và cách đo trước–sau

### Hai phép thử đã chạy trên mã hiện tại

**Báo cáo năm.** Windows, Node v22.18.0, gọi `buildPeriodAnalyticsReport({periodType: 'year', year: 2026}, rows, [], [])` bằng tsx. Sinh 52 tuần W02–W53, 7 ngày/tuần, mỗi ngày 5 việc 60 phút bắt đầu 08, 10, 12, 14, 16 giờ. Lấy ngày bằng `getDateStrForTask`, lọc năm dương lịch 2026 còn 1.805 việc. Không tính thời gian tạo dữ liệu. Khởi động nóng 2 lượt, đo 10 lượt bằng `performance.now()`.

| Dữ liệu | Kết quả hiện tại | Kết quả cần đạt |
|---|---|---|
| 1.805 việc, không có giao cắt | Cả 10 lượt trả 45.645 cặp giả. Thời gian đã làm tròn và sắp tăng là 232, 232, 232, 233, 233, 235, 236, 238, 242, 247 ms. Trung vị 234 ms | 0 cặp giả, vẫn phát hiện mọi ca thật ở T07. Mục tiêu thử trung vị ≤ 117 ms trên cùng môi trường |

Mốc khoảng 379 ms ở bản rà soát là một lượt riêng. Dùng trung vị của phép lặp để so sánh sau sửa. Hai phép thử đều chạy phần tính toán Node, chưa bao gồm kết xuất React.

**Ghi nhóm.** Dùng `AppDatabase` với `fs` trong bộ nhớ. Tạo 1.000 và 10.000 việc, ID và tên theo số thứ tự, 30 việc mỗi ngày, giờ trống, giữ ngày tạo cố định. Đánh dấu 100 việc cuối trên hai bản đầu vào giống nhau. Cộng `Buffer.byteLength` của chuỗi UTF-8 ở mỗi lần ghi. Mỗi nhánh có đúng 100 việc đã xong.

| Số việc lưu sẵn | 100 lần `saveGridTask` | 1 lần `saveBatchTasks` | Ý nghĩa |
|---:|---:|---:|---|
| 1.000 | 32.341.050 byte | 323.361 byte | Giảm gần 99% lượng JSON gửi ghi trong phép thử |
| 10.000 | 327.173.050 byte | 3.271.681 byte | Tránh 99 lần tạo và gửi toàn bộ tệp |

Đây là so sánh hai API **đều đã có** trên dữ liệu giả. Chưa đo tốc độ ổ đĩa, số lần ghi của từng nút thật hay mức tăng tốc sau triển khai. Bước đầu là đếm tại `saveData` và IPC theo từng thao tác để tìm nơi vẫn gọi lặp.

### Thứ tự tối ưu và điều kiện dừng

| Ưu tiên | Cách đo | Thay đổi nếu cần | Mục tiêu đề xuất |
|---|---|---|---|
| 1. Nghỉ và nhập liệu | Đếm render, đăng ký/dọn timer, IPC trong 60 giây. Gõ 20 ký tự, Enter rồi blur. Đo từ phím tới khung hình kế | Hoàn tất A1/B2. Giữ nháp cục bộ cả ở `CategoryGoalRow`. Chỉ ổn định prop và memo hóa hàng nếu profiler cho thấy render thừa | Không vòng lặp, không ghi khi gõ dở. Một lần ghi lúc chốt. P95 phản hồi gõ dưới 50 ms trên máy chuẩn |
| 2. Dán 100 dòng, kéo nhóm, sắp ngày, đổi màu | Tách thời gian lập thay đổi, IPC, tìm ID, stringify, ghi/đồng bộ, cập nhật UI tại 1.000 và 10.000 việc | Sau gom lệnh, nếu tìm ID còn đáng kể, lập `Map<id,index>` một lần cho lô, cập nhật khi thêm. Dùng `Set` vị trí trống theo ngày thay tạo lại mỗi dòng | Một thao tác một lần thay JSON và tối đa một mục hoàn tác. Không đánh đổi kiểm tra dữ liệu. Không có lần ghi thừa khi kết quả giống cũ |
| 3. Tính báo cáo | T07 và thêm lịch thật giả lập có nhiều buổi bù. Đếm số lần lọc lại toàn bộ danh sách theo tuần | Sửa C2 trước. Nếu còn chậm, nhóm sẵn việc lịch theo năm và tuần cho mỗi lần tính. Chỉ tái sử dụng kết quả khi kỳ, dữ liệu, lịch và mốc học kỳ giữ nguyên | Đạt T07 trước chỉ tiêu thời gian. Đổi lịch hoặc mốc học kỳ phải cập nhật ngay |
| 4. Tải đầu và in | Ghi tệp tải ban đầu, kích thước gzip, thời gian tới ô đầu gõ được và lần mở tính năng đầu tiên | Không dựng cây in khi chưa dùng. Thử `React.lazy` cho in, thiết lập hoặc báo cáo, từng phần một. Kiểm tra import tĩnh khác còn kéo cùng mã hay không | Thử giảm ≥ 15% tổng JS gzip tải đầu so với mốc đo đủ các tệp. Giữ thay đổi khi thời gian tới ô nhập cải thiện và lần mở đầu không gây chờ rõ rệt |
| 5. Rò rỉ và độ trễ main | Chuyển tab, mở/đóng in, overlay và thiết lập 20 vòng. Ghi listener, bộ nhớ sau nghỉ và khoảng trễ vòng sự kiện | Dọn listener và timer trước. Nếu đo được main bị chặn lâu bởi I/O, thử hàng đợi ghi tuần tự ở A2. Đo riêng chi phí JSON trước khi tính đến tác vụ nền | Listener/timer trở về mức ban đầu. Không có cây in sau hủy. Ghi liên tiếp, thoát khi đang lưu rồi mở lại vẫn đủ dữ liệu |

**Bộ đo dùng lại.** Đặt dữ liệu giả trong bộ test, dùng cùng hàm tạo cho so sánh trước/sau. Ghi mã commit, hệ điều hành, CPU, RAM, phiên bản Node/Electron, chế độ build, kích thước cửa sổ và số bản ghi. Đo thời gian desktop trên bản dựng cùng chế độ, dùng profiler riêng để tìm nguyên nhân. Chạy khởi động 2 lượt rồi ít nhất 10 lượt tính báo cáo, 30 thao tác UI cho P95, 5 lần khởi động mới cho trung vị tải đầu. Đo riêng tình huống không có mạng. Dùng thư mục thử, không ghi nội dung cá nhân vào log.

**Quyết định giữ hay bỏ.** Không dùng thời gian tuyệt đối làm test dễ thất bại trên máy khác. Nếu thiếu mốc ban đầu, đo lại commit gốc trước khi kết luận. Nếu số đo dao động, lặp thêm trên cùng máy. Bỏ tối ưu tăng độ phức tạp mà chênh lệch nằm trong độ dao động. Nếu chậm hơn trên 10% ở đường khác qua hai lần đo độc lập, tách phần tối ưu để phân tích lại, giữ bản sửa logic đúng. Gói JS chính 647,64 kB, gzip 183,68 kB là mốc riêng của một tệp, chưa đại diện tổng tải đầu.

<a id="phat-hanh"></a>

## 9. Đợt E · Kiểm thử, đóng gói và quay lui

### Phân bổ test theo nơi chịu trách nhiệm

Viết test ngay trong đợt sửa. Đăng ký suite mới trong `src/tests/runAllTests.ts` theo `testHarness.ts`. Không chỉ tạo tệp `*.test.ts` rồi mặc định runner sẽ tìm thấy. Dùng đồng hồ, thư mục tạm và mock bridge có kiểm soát. Phần cần kiểm tra native ghi riêng kết quả thủ công.

| Ca | Suite ưu tiên trong `src/tests/suites/` | Bằng chứng bổ sung |
|---|---|---|
| T01–T02 | `pdfAndBackupSuite` và suite riêng cho ghi DB nếu cần | So byte trước/sau, bản phục hồi mở lại, đường dẫn và quyền thư mục |
| T03–T04 | `ganttAndRecurringSuite`, `gridAndSecuritySuite`, `dateUtilsSuite` | Nhập IME, kéo nhóm, dán xuyên năm trong cửa sổ thật |
| T05 | `linkagesAndHistorySuite`, `yearlyGoalsSuite`, `scheduleSyncSuite`, `scheduleOverridesSuite` | Danh sách ID, liên kết, điểm trước/sau và sau khởi động lại |
| T06–T07 | `analyticsAndAdvisorSuite`, `dateUtilsSuite` | Danh sách đối tượng thật bị dời, cặp xung đột và thời gian tính |
| T08 | `notificationsSuite` | Khay, âm thanh, mất focus, thức máy, tắt riêng và giờ yên tĩnh trên mỗi OS |
| T09 | `gridAndSecuritySuite`, `themePresetsSuite`, `lmsAndCopySuite`, `stage1RegressionSuite` | Ảnh, số đo vùng chữ, bàn phím, thứ tự focus và trình đọc màn hình |
| T10 | `exportsXlsxIcsSuite`, `pdfAndBackupSuite` | Mở tệp thật bằng ứng dụng bảng tính, lịch và trình xem PDF |
| T11 | Kiểm tra script và chạy trên máy thật | Ghi phiên bản hệ điều hành, bản đóng gói, lần chuyển OS và trạng thái sau thoát |

### E1 · Chuỗi công cụ và hệ điều hành · 16–18

- [ ] `scripts/ensure-platform.cjs` kiểm tra riêng binary Electron, `path.txt`, trình chạy tsx và quyền thực thi theo OS. Sau bước sửa thứ nhất, xác minh lại toàn bộ điều kiện để xử lý trường hợp thiếu đồng thời. Nếu còn lỗi, dừng với mã thoát khác 0 và nêu tệp hỏng. Thử khi hợp lệ, thiếu một phần, thiếu cả hai và không có mạng. Giữ `predev`, `pretest`, `prebuild`.
- [ ] Truy nguồn ba cảnh báo `Unknown input options: platform` bằng cấu hình đã phân giải của Vite, plugin Electron và từng entry main/preload/overlay. Thử một thay đổi mỗi lần trên phiên bản khóa. Cấu hình dự án chưa đặt trực tiếp tùy chọn này. Không che cảnh báo bằng tăng ngưỡng. Nếu cần thay phiên bản plugin, tách commit và kiểm tra lại ba entry.
- [ ] Kiểm tra khởi động ngoại tuyến và phông thay thế trong `index.html`, tên tiếng Việt, overlay và bản in. Thử đường dẫn chứa khoảng trắng, dấu tiếng Việt, thư mục không thể ghi và ổ có ít dung lượng.
- [ ] Windows chạy `npm run dist:dir`, `npm run dist:win` và `npm run dist:portable`, thử khởi động, tray, lưu, nhập, in và thoát. Ubuntu chạy dev, test, build, kiểm tra bản thư mục nếu cấu hình hỗ trợ. Ghi rõ môi trường nào mới thử dev. Lặp Windows → Ubuntu → Windows trong cùng thư mục dự án, không cài thủ công. Dùng bản sao hồ sơ riêng trên từng OS.

### E2 · Quy tắc phát hành và quay lui

| Khi gặp vấn đề | Quyết định và cách quay lui | Cách xác nhận |
|---|---|---|
| Sai dữ liệu, ghi thất bại, lịch sử lệch | Dừng phát hành, ngừng ghi, giữ cả dữ liệu hiện hành và bản trước chuyển đổi. Thử ứng dụng tương thích trên bản sao. Đối chiếu các sửa đổi phát sinh sau mốc sao lưu trước khi phục hồi | Đếm ID, ngày, mục tiêu, dấu tích, ngoại lệ, nhắc và mở lại hai lần |
| Thay đổi định dạng tệp | Ghi phiên bản đọc/ghi và bản ứng dụng đọc được trước khi chạy chuyển đổi. Tránh mở dữ liệu mới bằng bản cũ có thể khởi tạo lại tệp | Nhập bản cũ → xuất bản mới → mở lại → phục hồi bản cũ trên hồ sơ thử |
| UI, CSS, tách gói hoặc IPC lỗi | Hoàn riêng commit gây lỗi. Với IPC, hoàn cả kiểu, preload, handler và bên gọi cùng phiên bản. Giữ chặn P0 | Chạy lại ca tương ứng và build, thử cả hai preload |
| Chưa có môi trường hoặc số đo | Ghi “Chưa kiểm tra”, người phụ trách và điều kiện còn thiếu. Không ghi đạt cho OS chưa thử | Hoàn tất kiểm tra trên đúng OS trước khi công bố hỗ trợ bản đó |

**Điều kiện đóng từng phần.** Có ca tái hiện, kết quả sau sửa, ghi chú ảnh hưởng dữ liệu và cách hoàn lại. Chạy `npm test` và `npm run build`, kiểm tra `git diff --check` và `git diff --cached --name-only`. Chỉ thêm tệp liên quan, loại `node_modules/`, `dist/`, `dist-electron/`, `release/` và hồ sơ thử. Chia commit local theo `fix:`, `refactor:`, `perf:`, `test:` hoặc `docs:`. Không push.

**Điều kiện phát hành.** Không còn P0, các ca T01–T11 của môi trường công bố đã qua, không bỏ sót lỗi mất dữ liệu, sai kỳ hoặc nhắc lặp. Đã thử phục hồi, có kết quả UI cho hai kích thước bắt buộc và nêu rõ các mục tiêu hiệu năng chưa đạt. Các tối ưu không chứng minh được lợi ích có thể bỏ riêng.

<a id="bat-dau"></a>

## 10. Bắt đầu triển khai và ghi nhận kết quả

| Thứ tự | Phần việc đầu tiên | Bằng chứng cần lưu trong nhật ký cục bộ |
|---|---|---|
| 1 | Chạy lại bộ chuẩn, tạo bộ năm T07, hồ sơ tạm và bộ đếm ghi/timer. Đo tải đầu và độ trễ UI đang thiếu | Phiên bản, lệnh, số đo ban đầu và cách dựng lại |
| 2 | Viết test giới hạn số lần cài timer và lỗi mở JSON, ghi tạm, đổi tên | Kết quả tái hiện 10 và 01, bản gốc còn nguyên trong thư mục thử |
| 3 | Sửa A1 độc lập rồi A2 cho đường lưu một việc. Mở rộng lần lượt tới mọi đường ghi trước khi cho dùng hồ sơ sao chép | Hai commit dễ hoàn riêng, kết quả chạy lại T01 và T08 |
| 4 | Dùng đường ghi đã xác minh cho A3, áp dụng A4 và xác nhận mốc A5 | T02, T06, T09, các lệnh còn khóa và ước lượng cập nhật cho B–E |

**Mẫu theo dõi cho mỗi thay đổi**

| Mã và commit | Môi trường, dữ liệu | Trước khi sửa | Kỳ vọng | Kết quả thực và bằng chứng | Quyết định |
|---|---|---|---|---|---|
| C2 · 57fff7a | Windows, Node 22.18.0, T07 | 45.645 cặp giả, trung vị 234 ms | 0 cặp giả, đủ cặp thật, thử ≤ 117 ms | 0 cặp giả, trung vị 43,13 ms ở lượt C2 | Giữ, xem phép đo lại trong bản rà soát |
| D1 · 49c9c70 | 1050×700, tuần 52/2026 | 0/4 tên phân biệt được | 4/4, giữ 4×2 | 4/4 tên mẫu, 111 px hữu dụng ở 1050×700 | Giữ 4×2 |
| D2 · 49c9c70 | 1050×700, 7 lĩnh vực | Vùng nội dung cao 0–7 px | Mọi bảng có dữ liệu đọc được dòng đầu khi cuộn tới | 73–137 px, không cuộn riêng từng bảng | Giữ cuộn chung |

Khi cập nhật, chỉ ghi đạt nếu có kết quả thực tế. Không đưa hồ sơ cá nhân, tệp sao lưu thật hoặc nội dung thông báo riêng vào nhật ký dự án.
