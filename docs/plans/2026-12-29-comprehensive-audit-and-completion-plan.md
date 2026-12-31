# Báo Cáo Rà Soát Toàn Diện (14 Lỗi) & Kế Hoạch Hoàn Thiện DailyPlan V2 (7 Chặng)

> **Ngày lập:** 2026-12-29  
> **Nhánh Git local:** `feature/v2-spec-standardization` (mốc mã nguồn hiện tại: `b6751f1`)  
> **Phạm vi phiên này:** Chỉ rà soát & lưu kế hoạch để phiên sau xác nhận triển khai — **chưa chỉnh sửa mã nguồn `src/` hoặc `electron/`**.  
> **Quy chuẩn bất biến:** 100% Local Git Only (tuyệt đối không `git push`), Zero External Dependency (Ponytail & Dual-boot Windows/Ubuntu safe), Pass 100% `npm test` và `npm run build` 0 lỗi sau mỗi chặng.

---

## PHẦN I: BÁO CÁO RÀ SOÁT TOÀN DIỆN 14 LỖI KỸ THUẬT & LOGIC TRONG CODEBASE

### A. 10 Lỗi Cốt Lõi Mới Phát Hiện Trong Đợt Rà Soát Mã Nguồn

#### 1. `BUG-01` — Lệch hệ tọa độ Tuần Học Kỳ (`academicWeekNumber`) vs Tuần ISO (`weekNumber`) khi đồng bộ TKB
- **Vị trí:** [taskService.ts](../../src/services/taskService.ts) (dòng 538–540, 575–580, 613–618), `src/hooks/useTaskManager.ts#L10-L12`, [App.tsx](../../src/App.tsx).
- **Nguyên nhân gốc rễ:** `syncSchedulesToWeek` chỉ nhận `weekInfo.weekNumber` (tuần ISO `1..53`), không nhận `academicWeekNumber`. Khi người dùng đặt mốc *Tuần 1 học kỳ* (`customWeek1StartDate`, ví dụ học kỳ bắt đầu ở tuần ISO 36) và cấu hình môn học `startWeek: 1, endWeek: 15`, `onlineWeeks: [3, 6]`, `customWeeks`, hàm đem so sánh `36` với `1..15` khiến môn học bị lọc mất khỏi Ma trận 8 ô và Gantt.
- **Hướng xử lý:** Truyền tùy chọn `academicWeekNumber?: number` (hoặc `customWeek1StartDate`) vào `syncSchedulesToWeek`; dùng tuần học kỳ khi lọc `startWeek / endWeek / frequency / customWeeks / onlineWeeks / practiceWeeks` của TKB theo học kỳ, trong khi vẫn lưu `task.weekNumber` theo tuần ISO để định vị đúng ngày thực tế.

#### 2. `BUG-02` — Đè dòng (`rowIndex` collision) giữa Môn TKB và Công việc thường trên Ma trận 8 Ô
- **Vị trí:** [taskService.ts](../../src/services/taskService.ts) (dòng 654, 699).
- **Nguyên nhân gốc rễ:** Môn TKB được gán `rowIndex: idx` theo chỉ số toàn mảng `schedule.subjects` thay vì theo từng `dayType`. Điều này vừa làm môn đầu tiên của một ngày bị nhảy xuống dòng sâu (ví dụ dòng 5 trong khi dòng 0–4 trống), vừa gây trùng `(dayType, rowIndex)` nếu người dùng đã tạo sẵn công việc thường ở dòng đó trước khi bật TKB (làm việc thường bị che khuất trên lưới 24 dòng).
- **Hướng xử lý:** Phân bổ `rowIndex` của môn TKB mới theo từng ngày (`0, 1, 2...` sắp theo `startTime`), và nếu có công việc thường đang nằm trùng `(dayType, rowIndex)` với môn TKB thì tự động đẩy công việc thường sang `rowIndex` trống kế tiếp trong cùng ngày đó.

#### 3. `BUG-03` — Trộn lẫn hàm `Date` Local (`setDate`) lên mốc `00:00:00Z` UTC & `new Date("YYYY-MM-DD")`
- **Vị trí:** [taskService.ts](../../src/services/taskService.ts) (dòng 585–587, 685–687), [App.tsx](../../src/App.tsx), [dateUtils.ts](../../src/utils/dateUtils.ts).
- **Nguyên nhân gốc rễ:** `wStart` từ `getWeekDateRange` là UTC midnight (`00:00:00Z`), nhưng gọi `d.setDate(d.getDate() + dayIdx)` dùng giờ Local làm lệch `UTCHours`, còn `getWeekOffsetForDate` parse chuỗi ISO theo UTC so với `baseDate` Local gây nguy cơ lệch 1 ngày / 1 tuần ở ranh giới múi giờ.
- **Hướng xử lý:** Chuẩn hóa hoàn toàn sang phép cộng mili-giây UTC `new Date(wStart.getTime() + dayIdx * 86400000)` và `getMondayOfDate(...)` thuần UTC.

#### 4. `BUG-04` — Lỗi gán cứng 52 tuần cho các năm có 53 Tuần ISO (ví dụ năm 2026: ngày `29/12/2026` thuộc Tuần 53/2026)
- **Vị trí:** [BentoAnalyticsDashboard.tsx](../../src/components/analytics/BentoAnalyticsDashboard.tsx), [yearlyHeatmap.ts](../../src/utils/yearlyHeatmap.ts) (dòng 47, 58), [productivityAdvisor.ts](../../src/utils/productivityAdvisor.ts) (`generateComparativeAnalytics`), [dateUtils.ts](../../src/utils/dateUtils.ts).
- **Nguyên nhân gốc rễ:** Năm bắt đầu vào Thứ Năm (hoặc năm nhuận bắt đầu Thứ Tư) có **53 tuần ISO**. Hiện Heatmap gộp dồn Tuần 53 vào ô 52 (không thể click nhảy tới Tuần 53 và không highlight ô tuần hiện tại khi ở Tuần 53), còn `BentoAnalyticsDashboard` khi ở Tuần 1/2027 lại lùi về `prevWeek = 52/2026` (bỏ sót Tuần 53/2026).
- **Hướng xử lý:** Bổ sung hàm chuẩn `getISOWeeksInYear(year): 52 | 53` trong `dateUtils.ts`; dùng số tuần thực tế (`52` hoặc `53`) cho `buildYearlyHeatmapData`, tính `prevWeek` WoW trong `BentoAnalyticsDashboard` & `productivityAdvisor`.

#### 5. `BUG-05` — Lỗi `Redo (Ctrl+Y)` không chạy trên thao tác Xóa/Di chuyển & `Undo` đơn lẻ thiếu phân hệ
- **Vị trí:** [useActionHistory.ts](../../src/hooks/useActionHistory.ts) (dòng 74–94, 168–208) và [App.tsx](../../src/App.tsx) (dòng 330–358, 394, 428, 462).
- **Nguyên nhân gốc rễ:** Khi xóa (`delete`), `App.tsx` chỉ ghi `previousTask` / `previousSchedule` / `previousArea` / `previousCategory`, nhưng `handleRedoSteps` lại kiểm tra `entry.currentTask` / `currentSchedule` / `currentArea` / `currentCategory` (luôn `undefined`) nên `Ctrl+Y` sau khi hoàn tác xóa bị tê liệt. Tương tự, `move` không lưu `currentTask` và trạng thái hoán đổi (swap) nên không Redo được và dễ đè dòng khi Undo. Ngoài ra `handleUndoAction` (nút hoàn tác trên thẻ trong `ActionHistoryDrawer`) chưa xử lý `batch_delete`, `schedule`, `yearly_area`, `yearly_category`.
- **Hướng xử lý:** Lưu đủ cặp `{ previousTasks, currentTasks }` cho `move` (bao gồm cả task bị swap) và các thao tác batch; sửa `handleRedoSteps` dùng `entry.previousTask?.id` (hoặc `currentTask?.id`) khi `actionType === 'delete'`; hợp nhất logic khôi phục giữa `handleUndoAction` và `handleUndoSteps`.

#### 6. `BUG-06` — Lệch số đếm Mục tiêu Định lượng 2 chiều (`currentValue` drift)
- **Vị trí:** [App.tsx](../../src/App.tsx) (dòng 297–309, 727–741).
- **Nguyên nhân gốc rễ:** Trong `handleToggleCompleteSelectedTasks`, tích hoàn thành hàng loạt nhiều việc thuộc cùng 1 `Category` định lượng đọc cùng một closure `cat.currentValue` nên chỉ cộng `+1` thay vì `+K`. Ngoài ra khi xóa việc đã hoàn thành, `Bỏ check` toàn tuần (`resetWeekCheckboxes`) hoặc `Undo/Redo` trạng thái hoàn thành, `currentValue` chưa được đồng bộ lại, và `isChecked` chưa tự bật khi `currentValue >= targetValue`.
- **Hướng xử lý:** Gom nhóm `Map<categoryId, deltaCount>` trước khi cập nhật `Category` 1 lần duy nhất cho mỗi mục tiêu; đồng bộ delta khi xóa việc đã xong, khi `resetWeekCheckboxes` và khi `Undo/Redo` `toggle_complete`.

#### 7. `BUG-07` — Chồng đè dòng (`rowIndex`) và sai tuần khi bấm Chip 1-Click trên Bento BI
- **Vị trí:** [App.tsx](../../src/App.tsx) (`handleDeferLateTasks`, dòng 640–654) và [App.tsx](../../src/App.tsx) (`handleRollForwardUncompletedTasks`, dòng 746–780).
- **Nguyên nhân gốc rễ:** Cả hai hàm chỉ gán `dayType` mới mà giữ nguyên `rowIndex` cũ và `dateStr` cũ, làm nhiều việc từ các ngày khác dồn đè lên cùng 1 `rowIndex` của ngày đích (bị ẩn mất trên lưới 8 ô). Riêng `handleDeferLateTasks` ở Chủ Nhật đẩy nhầm vào ô `'urgent'` thay vì Thứ 2 tuần kế tiếp và gán cứng `'22:30'`.
- **Hướng xử lý:** Dùng bộ cấp phát dòng trống tuần tự tại ngày đích + cập nhật chuẩn `{ dayType, dateStr, weekNumber, year }` và lưu 1 lần qua `saveBatchTasks`.

#### 8. `BUG-08` — Báo nghỉ cá nhân (`absent_personal`) không cập nhật tích lũy `subject.absentCount`
- **Vị trí:** `src/hooks/useScheduleManager.ts#L34-L55`, [ScheduleOverrideModal.tsx](../../src/components/schedule/ScheduleOverrideModal.tsx).
- **Nguyên nhân gốc rễ:** `handleSaveOverride` chỉ ghi `weekScheduleOverrides[weekNumber]` mà không tính lại `absentCount` trên `ScheduleSubject`, khiến bộ đếm số buổi nghỉ cá nhân luôn đứng ở `0` và cảnh báo vắng học ≥ 20% không phản ánh thực tế tích lũy qua các tuần.
- **Hướng xử lý:** Khi lưu `weekScheduleOverrides`, tự động đếm tổng số tuần có `status === 'absent_personal'` cho `subjectId` đó để đồng bộ chính xác `subject.absentCount`.

#### 9. `BUG-09` — Đua bất đồng bộ (`stale closure / localStorage race condition`) khi gọi `forEach(t => handleSaveTask(...))` không `await`
- **Vị trí:** [App.tsx](../../src/App.tsx) (dòng 646, 740, 774, 845 `handleSortActiveDay`).
- **Nguyên nhân gốc rễ:** Gọi song song nhiều `handleSaveTask` trong `forEach` làm nhánh fallback `localStorage` đọc đè mảng cũ và nhánh Electron ghi đĩa lặp nhiều lần không cần thiết.
- **Hướng xử lý:** Bổ sung `handleSaveBatchTasks` trong `useTaskManager.ts` gọi `TaskService.saveBatchTasks(tasksToUpdate)` nguyên tử 1 lần duy nhất cho mọi thao tác cập nhật nhiều task (Sort, Batch Complete, Defer, Roll Forward, Batch Move/Format/Category).

#### 10. `BUG-10` — Xung đột trạng thái ẩn/hiện Thanh công thức giữa `Ctrl+F1` (`compactHeader`) và LMS (`uiVisibility.showFormulaStrip`)
- **Vị trí:** [App.tsx](../../src/App.tsx) (dòng 502–510, 1132) và [themeApplier.ts](../../src/utils/themeApplier.ts).
- **Nguyên nhân gốc rễ:** Hai biến trạng thái độc lập cùng điều khiển việc ẩn `ExcelFormattingStrip`; nếu tắt trong LMS Drawer thì bấm `Ctrl+F1` không mở lại được.
- **Hướng xử lý:** Hợp nhất `toggleCompactHeader` đồng bộ cả `compactHeader` và `uiVisibility.showFormulaStrip` về một nguồn sự thật duy nhất.

---

### B. 4 Lỗi Hệ Thống Thông Báo & System Tray + Thiếu Sót Ghi Đĩa Nguyên Tử (`NFR-02`)

11. **`BUG-N1` — System Tray chưa chặn đóng cửa sổ (`X`) để chạy ngầm:** [main.ts](../../electron/main.ts) (và dòng 671–702) chưa bắt `mainWindow.on('close')` và IPC `window:close` khi `minimizeToTray === true` nên bấm `X` vẫn thoát hẳn ứng dụng (`app.quit()`).
12. **`BUG-N2` — Bỏ lỡ thông báo của ngày hôm nay khi đang mở xem tuần khác hoặc chưa đồng bộ TKB tuần hiện tại:** [App.tsx](../../src/App.tsx) truyền `weekTasks` thay vì task toàn cục + TKB hôm nay; daemon tại [main.ts](../../electron/main.ts) chỉ đọc `db.getAllTasks()` mà chưa phân giải môn TKB hôm nay từ `db.getSchedules()`.
13. **`BUG-N3` — Nút "Dời sang 08:00 mai" trên thẻ giới nghiêm lỗi khi rơi vào Chủ Nhật & gán cứng `22:00/22:30`:** [useDesktopNotifications.ts](../../src/hooks/useDesktopNotifications.ts) không tăng `weekNumber / year` khi chuyển từ Chủ Nhật sang Thứ 2 và bỏ qua `notificationSettings.curfewTime`.
14. **`BUG-N4` — Cảnh báo giới nghiêm bắn sai ngữ cảnh vào ban sáng/trưa & `db.ts` thiếu `fs.fsyncSync`:** [notificationScheduler.ts](../../src/utils/notificationScheduler.ts) dùng điều kiện `(isPastCurfewTime && lateTasks.length > 0) || lateTasks.length > 0` luôn đúng mọi lúc trong ngày; [db.ts](../../electron/db.ts) ghi file tạm `.tmp` rồi `renameSync` nhưng chưa gọi `fs.fsyncSync(fd)` trước khi đổi tên.

---

## PHẦN II: BẢNG TỔNG HỢP CÁC QUYẾT ĐỊNH THIẾT KẾ ĐÃ CHỐT QUA `/GRILL-ME`

| Hạng mục | Quyết định thiết kế & trải nghiệm người dùng đã thống nhất |
| :--- | :--- |
| **1. Phạm vi triển khai** | Hoàn thiện trọn bộ cả **6 cụm tính năng cốt lõi** + vá dứt điểm toàn bộ **14 lỗi** đã rà soát theo lộ trình **7 chặng độc lập** (chưa triển khai phần mở rộng như Snooze, khởi động cùng OS, HTTP LAN server). |
| **2. Thông báo & System Tray** | • Chọn nhanh (`5, 10, 15, 30, 60` phút) hoặc **nhập tự do (`1–180` phút)**.<br>• **3 mốc nhắc độc lập:** trước `startTime`, trước hạn `endTime` (khi chưa xong), và **giới nghiêm kép** (nhắc sớm trước `curfewTime` một khoảng `leadMinutes` + nhắc đúng khi chạm `curfewTime`, không bắn nhầm ban ngày).<br>• Tùy chỉnh **kênh hiển thị** (`both` / `os_only` / `in_app_only`) & **kiểu thẻ** (`full` đầy đủ nút thao tác / `compact` nhỏ gọn im lặng trong trung tâm thông báo OS).<br>• Đóng nút `X` khi bật `minimizeToTray` sẽ ẩn cửa sổ xuống System Tray (bắn 1 thông báo OS nhỏ ở lần ẩn đầu tiên trong phiên). |
| **3. FloatingBatchActionBar** | • Thanh kính mờ **1 hàng siêu gọn** sát đáy; các menu *Chuyển ngày*, *Gán phân loại/mục tiêu*, *Tô màu* mở dạng **drop-up popover** (xổ ngược lên trên).<br>• Khi chuyển nhiều việc sang ngày mới: tự xếp nối tiếp vào các dòng trống (`rowIndex`) đầu tiên của ngày đích, bảo vệ tuyệt đối môn TKB. |
| **4. Kế hoạch năm** | • **Thanh đo Nhịp độ Kép (`Pacing Velocity Index`)** đặt ngay trên thanh đỉnh `YearlyPlanView`.<br>• Nút **`[-]` / `[+]`** tăng giảm nhanh trực tiếp trên dòng mục tiêu định lượng (tự động tích `isChecked` khi đạt đích).<br>• Nhãn Quý tùy chọn (`Cả năm / Q1 / Q2 / Q3 / Q4`) kèm bộ lọc nhanh theo Quý. |
| **5. Lịch Gantt 24h** | • **Giữ mặc định khung 24h đầy đủ (`00:00–24:00`)**; bấm phím **`W`** (hoặc nút toolbar) để thu gọn về **Giờ hoạt động (`06:00–23:00`)**.<br>• Phím `Tab` / `Shift+Tab` duyệt tuần tự khối việc; hover vào thẻ thuộc cụm trùng **≥ 3 việc** bung rộng `min-width: 180px` (`z-index: 50`). |
| **6. Xuất `.xlsx` & `.ics`** | • Viết bằng **100% TypeScript thuần** (OpenXML PKZIP `STORE` cho `.xlsx`; RFC 5545 gồm `VEVENT` + `VTODO` + `VALARM` cho `.ics`), **không cài thêm thư viện npm**.<br>• Hỗ trợ chọn phạm vi xuất: **Tuần đang xem** hoặc **Toàn bộ dữ liệu**. |
| **7. Xuất PDF nâng cao** | • Thêm khổ giấy **`A4` / `A3`**, chế độ co giãn **`Fit All Columns` / `Fit 1 Page` / `Thủ công (100/90/80%)`**.<br>• Bổ sung trang in thứ 5: **Báo cáo Bento BI Vector SVG** (tương thích cả *Màu chuẩn* và *Ink-Saver*). |

---

## PHẦN III: LỘ TRÌNH & ĐẶC TẢ KỸ THUẬT CHI TIẾT 7 CHẶNG TRIỂN KHAI

```mermaid
flowchart LR
    S1["Chặng 1: Vá 10 lỗi nền tảng & fsync DB"] --> S2["Chặng 2: Thông báo đa mốc/đa kênh & Tray"]
    S2 --> S3["Chặng 3: FloatingBatchActionBar 6 nút"]
    S3 --> S4["Chặng 4: Kế hoạch năm Pacing, [-]/[+] & Q1-Q4"]
    S4 --> S5["Chặng 5: Gantt W (06-23h), Tab & Hover >=3"]
    S5 --> S6["Chặng 6: Xuất .xlsx (OpenXML) & .ics (RFC 5545)"]
    S6 --> S7["Chặng 7: PDF Vector A3, Smart Fit & Bento BI"]
```

### Chặng 1: Vá Triệt Để 10 Lỗi Nền Tảng Dữ Liệu, Tuần Kép (Academic & ISO 53 Tuần), Undo/Redo & `fsyncSync` (`BUG-01` → `BUG-10` + `NFR-02`)
- **Mục tiêu:** Ổn định tuyệt đối tầng dữ liệu, thời gian, đồng bộ TKB, Undo/Redo và ghi đĩa nguyên tử trước khi xây thêm tính năng.
- **Kỹ thuật chính:**
  - `dateUtils.ts`: Bổ sung `getISOWeeksInYear(year): 52 | 53`; chuẩn hóa `getWeekOffsetForDate` và các phép cộng ngày sang UTC millisecond arithmetic (`BUG-03`, `BUG-04`).
  - `taskService.ts`: Cập nhật `syncSchedulesToWeek` nhận thêm `academicWeekNumber?: number` để lọc phạm vi/tần suất/B-Learning đúng tuần học kỳ (`BUG-01`); phân bổ `rowIndex` môn TKB theo từng `dayType` sắp theo `startTime` và tự đẩy việc thường bị đè xuống dòng trống kế tiếp (`BUG-02`); sửa `setDate` sang phép cộng UTC (`BUG-03`).
  - `useTaskManager.ts`: Bổ sung `handleSaveBatchTasks` gọi `TaskService.saveBatchTasks` nguyên tử 1 lần duy nhất (`BUG-09`).
  - `useScheduleManager.ts`: Trong `handleSaveOverride`, đếm lại tổng số tuần `status === 'absent_personal'` của môn để cập nhật `subject.absentCount` (`BUG-08`).
  - `useActionHistory.ts` & `App.tsx`: Lưu đủ `{ previousTasks, currentTasks }` cho `move`/batch, sửa `handleRedoSteps` dùng `previousTask?.id` (hoặc `currentTask?.id`) khi `actionType === 'delete'`, hợp nhất logic khôi phục giữa `handleUndoAction` và `handleUndoSteps` (`BUG-05`).
  - `App.tsx`: Gom delta `Map<categoryId, deltaCount>` khi tích hoàn thành hàng loạt & đồng bộ lại khi xóa/bỏ check/Undo/Redo (`BUG-06`); dùng bộ cấp phát dòng trống tuần tự + cập nhật `{ dayType, dateStr, weekNumber, year }` khi bấm chip 1-Click Bento BI (`BUG-07`); hợp nhất `compactHeader` & `uiVisibility.showFormulaStrip` (`BUG-10`); dùng `getISOWeeksInYear` cho `BentoAnalyticsDashboard.tsx`, `yearlyHeatmap.ts` và `productivityAdvisor.ts` (`BUG-04`).
  - `electron/db.ts`: Quy trình ghi đĩa nguyên tử chuẩn NFR-02: `fs.openSync(tempPath, 'w')` → `fs.writeFileSync(fd, payload, 'utf-8')` → `fs.fsyncSync(fd)` → `fs.closeSync(fd)` → `fs.renameSync(tempPath, this.filePath)`.
- **File tác động:** `[MODIFY]` `src/utils/dateUtils.ts`, `src/utils/yearlyHeatmap.ts`, `src/utils/productivityAdvisor.ts`, `src/services/taskService.ts`, `src/hooks/useTaskManager.ts`, `src/hooks/useScheduleManager.ts`, `src/hooks/useActionHistory.ts`, `src/components/analytics/BentoAnalyticsDashboard.tsx`, `src/App.tsx`, `electron/db.ts`.

### Chặng 2: Nâng Cấp Hệ Thống Thông Báo Đa Mốc / Đa Kênh & System Tray Chạy Ngầm (`BUG-N1` → `BUG-N4` + `FR-11`)
- **Mục tiêu:** Đảm bảo nhắc lịch chính xác mọi thời điểm, tùy biến đầy đủ kênh hiển thị/kiểu thẻ và giữ app chạy ngầm khi đóng cửa sổ.
- **Mô hình `NotificationSettings` mở rộng (tương thích ngược 100%):**
  ```typescript
  export type NotificationChannelMode = 'both' | 'os_only' | 'in_app_only';
  export type NotificationCardStyle = 'full' | 'compact';

  export interface NotificationSettings {
    enabled?: boolean;
    leadMinutes?: number;             // 1..180, mặc định 15
    beforeStartEnabled?: boolean;     // mặc định true
    beforeDeadlineEnabled?: boolean;  // mặc định true
    deadlineLeadMinutes?: number;     // 1..180, mặc định 15
    curfewEnabled?: boolean;          // mặc định true
    curfewTime?: string;              // "HH:mm", mặc định "22:30"
    curfewPreAlertEnabled?: boolean;  // mặc định true
    displayChannel?: NotificationChannelMode; // 'both' | 'os_only' | 'in_app_only'
    displayStyle?: NotificationCardStyle;     // 'full' | 'compact'
    silentOs?: boolean;               // true = im lặng trong Action Center OS
    minimizeToTray?: boolean;
  }
  ```
- **Kỹ thuật chính:**
  - `notificationScheduler.ts`: Đánh giá 4 luồng với khóa chống lặp riêng: `${todayISO}:start:${id}`, `${todayISO}:deadline:${id}`, `${todayISO}:curfew-pre`, `${todayISO}:curfew-due`; triệt tiêu hoàn toàn cảnh báo giới nghiêm sai ngữ cảnh ban ngày. Bổ sung helper thuần `computePostponedTaskPatch(task, tomorrowDate)` dùng `getISOWeek(tomorrowDate)` để xử lý chuẩn ranh giới Chủ Nhật / năm mới.
  - `App.tsx` & `electron/main.ts`: Truyền `allTasks` + TKB phân giải cho tuần hôm nay vào `useDesktopNotifications`; daemon 45 giây tự đồng bộ TKB hôm nay từ `db.getSchedules()`.
  - `electron/main.ts`: Thêm cờ `isAppQuitting` (`before-quit`); khi `minimizeToTray && !isAppQuitting`, chặn cả `mainWindow.on('close')` và IPC `window:close` để `mainWindow.hide()` + bắn 1 thông báo OS hướng dẫn ở lần ẩn đầu tiên trong phiên.
  - `FloatingReminderStack.tsx` & `AppearanceDrawer.tsx`: Hỗ trợ giao diện pill `.is-compact`, lọc hiển thị theo `displayChannel`, chọn nhanh / nhập tự do số phút nhắc `1–180`, công tắc từng mốc và công tắc `silentOs`.
- **File tác động:** `[MODIFY]` `src/types/domain.ts`, `src/types/global.d.ts`, `src/utils/notificationScheduler.ts`, `src/hooks/useDesktopNotifications.ts`, `src/components/common/FloatingReminderStack.tsx`, `src/components/excel/AppearanceDrawer.tsx`, `src/hooks/useAppearanceSettings.ts`, `src/App.tsx`, `electron/main.ts`, `electron/preload.ts`.

### Chặng 3: Hoàn Thiện Đủ 6 Hành Động Nguyên Tử Trên `FloatingBatchActionBar` (`FR-09`)
- **Mục tiêu:** Đủ 6 thao tác hàng loạt trên thanh kính mờ 1 hàng sát đáy với menu xổ ngược (**drop-up popover**).
- **6 hành động (lưu nguyên tử qua `handleSaveBatchTasks` + snapshot Undo/Redo trọn lô):**
  1. **Hoàn thành / Bỏ hoàn thành** (đảo thông minh, hỗ trợ cả môn TKB, đồng bộ mục tiêu định lượng theo lô).
  2. **Chuyển sang ngày (`Việc gấp`, `T2` → `CN`)** (tự bỏ qua môn TKB, tự xếp nối tiếp vào các `rowIndex` trống đầu tiên tại ngày đích và cập nhật `dateStr`).
  3. **Gán phân loại / mục tiêu năm** (drop-up nhóm theo `Area` + nút *Bỏ phân loại*).
  4. **Tô màu nền / màu chữ** (drop-up 2 tab dùng Swatches chung + *Mặc định* + `ColorWheelPopover`).
  5. **Lặp lại 7 ngày (`isRecurringDaily`)**.
  6. **Xóa N việc (`Del`) & Bỏ chọn (`Esc`)** (xác nhận nhanh inline `Enter / Esc`, miễn nhiễm môn TKB).
- **File tác động:** `[MODIFY]` `src/components/excel/FloatingBatchActionBar.tsx`, `src/hooks/useActionHistory.ts`, `src/App.tsx`, `src/styles/excel-workspace.css`.

### Chặng 4: Kế Hoạch Năm — `Pacing Velocity`, Nút `[-]`/`[+]` Định Lượng, Quý `Q1–Q4` & Heatmap 52/53 Tuần (`FR-04`)
- **Kỹ thuật chính:**
  - `yearlyHeatmap.ts`: Bổ sung hàm thuần `computeYearlyPacing(categories, tasks, selectedYear, today)` tính $P_{\text{time}}$ và $P_{\text{goal}}$ với 3 ngưỡng theo $\Delta = P_{\text{goal}} - P_{\text{time}}$: `on-track` (`≥ -5%`), `slight-delay` (`-15% .. -5%`), `behind` (`< -15%`). Hỗ trợ hiển thị đủ `52` hoặc `53` ô tuần ISO.
  - `domain.ts`: Thêm `quarter?: 'all' | 'Q1' | 'Q2' | 'Q3' | 'Q4'` vào `Category`.
  - `YearlyPlanView.tsx`: Thanh đo Nhịp độ Kép ngay trên `.yearly-top-navigator-bar` + dải chip lọc nhanh `[Tất cả] [Q1] [Q2] [Q3] [Q4]`.
  - `AreaTableCard.tsx`: Cụm nút `[-]` / `[+]` tăng giảm trực tiếp `currentValue` (clamp `≥ 0`, tự đồng bộ `isChecked` khi `currentValue ≥ targetValue`) + dropdown chọn Quý & pill hiển thị `Q1..Q4`.
- **File tác động:** `[MODIFY]` `src/types/domain.ts`, `src/utils/yearlyHeatmap.ts`, `src/components/yearly/YearlyPlanView.tsx`, `src/components/yearly/AreaTableCard.tsx`, `src/styles/yearly.css`.

### Chặng 5: Lịch Gantt 24h — Phím `W` (`06:00–23:00`), `Tab`/`Shift+Tab` & Hover Cụm Trùng ≥ 3 Việc (`FR-02`)
- **Kỹ thuật chính:**
  - Mặc định `workingHoursOnly = false` (giữ nguyên khung **`00:00–24:00`**). Nhấn phím `W` (ngoài ô input) hoặc nút `[06h–23h (W)]` thu gọn về `06:00–23:00` (`startHour = 6`, `endHour = 23`), quy chiếu đồng nhất gốc `startHour * 60` cho `top`, click tạo việc, drag-drop và `Now Line`; hiển thị pill báo số việc ban đêm nếu có việc ngoài khung khi đang thu gọn.
  - Duyệt tuần tự `Tab` / `Shift+Tab` qua danh sách khối đã gắn giờ sắp theo `(dayIndex, startMinutes, endMinutes, id)` kèm `scrollIntoView`.
  - Gắn class `.is-dense-cluster` khi `ev.totalCols >= 3` và `.is-right-anchored` cho cột sát phải; hover / `focus-visible` nâng `z-index: 50` và bung `min-width: 180px` (cột sát phải bung sang trái).
- **File tác động:** `[MODIFY]` `src/utils/ganttLayout.ts`, `src/components/WeeklyGanttTimelineView.tsx`, `src/styles/gantt.css`, `src/components/common/KeyboardShortcutsModal.tsx`.

### Chặng 6: Động Cơ Xuất `.xlsx` (OpenXML) & `.ics` (RFC 5545) Thuần TypeScript Zero-Dependency (`NFR-04 Tầng 2`)
- **Kỹ thuật chính:**
  - `src/utils/xlsxExport.ts` (**MỚI**): Bộ đóng gói PKZIP `STORE` (`Uint8Array` + bảng `CRC32` thuần) gồm 6 tệp XML chuẩn ECMA-376 (`[Content_Types].xml`, `_rels/.rels`, `xl/workbook.xml`, `xl/_rels/workbook.xml.rels`, `xl/styles.xml`, `xl/worksheets/sheet1.xml`). Có style header in đậm nền `#0284C7` chữ trắng, tô xanh nhạt việc hoàn thành, tô cyan nhạt môn TKB, viền mảnh, `<cols>` auto-fit theo độ dài UTF-8, `<inlineStr>` escape XML an toàn.
  - `src/utils/icsExport.ts` (**MỚI**): Chuẩn RFC 5545 (`\r\n`, gập dòng `75 octets` UTF-8, escape đặc biệt). Việc có giờ & ca TKB → `VEVENT` (có `LOCATION`, `DESCRIPTION`/`URL`, `STATUS`, `VALARM -PT{leadMinutes}M`); việc không giờ / `urgent` → `VTODO` (`DUE;VALUE=DATE`, `STATUS`).
  - Chọn phạm vi xuất: **`Tuần đang xem`** hoặc **`Toàn bộ dữ liệu`**.
  - Thêm kênh IPC `file:saveBinaryFile(filePath, base64Data)` ở Electron và fallback tải `Blob` trên Web. Tích hợp vào `AppearanceDrawer` (Tab Dữ liệu), menu `Tệp` (`ApplicationMenuBar` + Native Menu Electron) và `CommandPaletteModal` (`Ctrl+K`).
- **File tạo mới / tác động:** `[NEW]` `src/utils/xlsxExport.ts`, `[NEW]` `src/utils/icsExport.ts`; `[MODIFY]` `src/hooks/useFileExport.ts`, `electron/main.ts`, `electron/preload.ts`, `src/types/global.d.ts`, `src/components/excel/AppearanceDrawer.tsx`, `src/components/excel/ApplicationMenuBar.tsx`, `src/components/common/CommandPaletteModal.tsx`, `src/App.tsx`.

### Chặng 7: Xuất PDF Vector Nâng Cao — Khổ `A3`, `Fit All Columns / Fit 1 Page` & Trang `Bento BI Vector SVG` (`FR-06`)
- **Kỹ thuật chính:**
  - Mở rộng `MultiScreenPdfOptions` với `pageSize?: 'A4' | 'A3'`, `scalingMode?: 'fit-columns' | 'fit-page' | 'custom'`, `screens.analytics?: boolean`.
  - Đồng bộ kích thước tờ giấy ảo Live Preview (A3 lớn hơn A4 theo $\sqrt{2}$), `@page { size: ... }` động khi in, và truyền `pageSize` xuống `mainWindow.webContents.printToPDF`.
  - Trang in thứ 5 **Báo cáo Bento BI Vector SVG** gọi `analyzeWeeklyProductivity` dựng trực tiếp SVG Donut Focus Score, 4 thẻ KPI, biểu đồ cột đôi Nhịp điệu 7 ngày, thanh phân bổ 7 lĩnh vực, Chronotype 4 ca và nhận định tuần — sắc nét ở cả *Màu chuẩn* và *Tiết kiệm mực (Ink-Saver)*.
- **File tác động:** `[MODIFY]` `src/types/domain.ts`, `src/utils/pdfUtils.ts`, `src/components/excel/MultiScreenPdfModal.tsx`, `src/components/excel/PrintDocumentView.tsx`, `src/styles/print.css`, `electron/main.ts`, `electron/preload.ts`, `src/types/global.d.ts`, `src/App.tsx`.

---

## PHẦN IV: MA TRẬN KIỂM THỬ & TIÊU CHUẨN NGHIỆM THU

1. **Mở rộng Unit Tests trong [runAllTests.ts](../../src/tests/runAllTests.ts)** (từ `110` lên **`145+` tests, Pass 100%**):
   - Kiểm thử cả **10 lỗi nền tảng (`BUG-01` → `BUG-10`)**: đồng bộ TKB theo tuần học kỳ, chống đè `rowIndex`, phép cộng ngày UTC, `getISOWeeksInYear(2026) === 53` & Heatmap 53 tuần, Undo/Redo thao tác Xóa/Di chuyển/Swap/Batch, đồng bộ `currentValue` gom lô theo `Map`, dời việc không đè dòng, tích lũy `absentCount`, ghi batch nguyên tử, hợp nhất `compactHeader` & `showFormulaStrip`.
   - Kiểm thử **Chặng 2 (Thông báo & Tray):** đủ 4 luồng nhắc (`start`, `deadline`, `curfew_pre`, `curfew_due`, 0 bắn nhầm ban ngày), dời việc Chủ Nhật qua tuần mới/năm mới, lọc kênh `both`/`os_only`/`in_app_only` & `compact`.
   - Kiểm thử **Chặng 3–7:** chuyển ngày hàng loạt tìm đúng dòng trống; `Pacing Velocity` 3 ngưỡng + nút `[-]`/`[+]` + lọc `Q1–Q4`; Gantt `06:00–23:00` vs `24h` + `Tab` cycle; chữ ký ZIP `.xlsx` (`PK\x03\x04`) + 6 XML entry + escape tiếng Việt; cú pháp RFC 5545 `.ics` (`VEVENT`/`VTODO`/`VALARM`, CRLF, folding 75 octets); `pdfUtils` khổ `A3`/`A4` & `Smart Scaling`.
2. **Cổng chất lượng bắt buộc sau mỗi chặng:** `npm test` (100% PASS) + `npm run build` (`tsc && vite build` 0 lỗi).
3. **Live QA:** Kiểm tra trực tiếp ở `1366×768` (`0 Console Errors`) và kiểm thử thủ công trên Electron Desktop (System Tray đóng `X`, thông báo OS, xuất mở `.xlsx` bằng Excel/Calc, xuất `.ics`, in PDF `A3` + Bento BI).
4. **Kỷ luật Git:** Commit từng chặng theo Conventional Commits trên **Git Local**, tuyệt đối không `git push`, không stage `node_modules/`, `dist/`, `dist-electron/`, `release/`.
