# BẢN KẾ HOẠCH HOÀN CHỈNH DAILYPLAN V2: LIÊN KẾT TOÀN APP, THÔNG BÁO KÉP, TÙY BIẾN THẺ, CHUẨN HÓA NGÔN NGỮ & TÁI CẤU TRÚC MÃ NGUỒN

> Ngày chốt kế hoạch: `2026-12-30` | Nhánh làm việc: `feature/v2-spec-standardization` (HEAD `d6bbac4`, **100% Local Git Only — tuyệt đối không `git push`**)
> Mục tiêu đảm bảo: **0 lỗi biên dịch (`tsc && vite build`), 100% kiểm thử tự động PASS, 0 thuật ngữ kỹ thuật khó hiểu trên giao diện, tách nhỏ toàn bộ file code & CSS lớn tường minh**.

---

## Tổng quan lộ trình 6 chặng

```mermaid
flowchart TD
    S1["Chặng 1: Vá 7 lỗ hổng liên kết chéo toàn app<br/>+ Nút Khôi phục History + Unit Tests + Commit #1"] --> S2["Chặng 2: Hệ thống Thông báo Kép + Tray 2 chiều<br/>+ Tùy biến thông số Thẻ thông báo + Hộp Chuông nhanh<br/>+ Unit Tests + Commit #2"]
    S2 --> S3["Chặng 3: Chuẩn hóa từ ngữ đời thường toàn dự án (12 khu vực)<br/>+ Vá lỗi badge trang in A3 + Test chống từ cấm + Commit #3"]
    S3 --> S4["Chặng 4: Kiểm thử thực tế sớm (Desktop Smoke QA)<br/>trên Electron (npm run dev, 1366×768)"]
    S4 --> S5["Chặng 5: Tái cấu trúc tầng nền<br/>Electron modules, Services, Thư mục Components, 7 Test Suites<br/>+ Build & 100% Test + Commit #4"]
    S5 --> S6["Chặng 6: Tách nhỏ UI lớn & 7 file CSS > 1.000 dòng<br/>App, Drawer, Gantt, Grid, Bento, CSS partials<br/>+ Build & 100% Test + QA hồi quy cuối + Commit #5"]
```

```mermaid
flowchart LR
    DB[(AppDatabase JSON)] --> MainDaemon[Electron Main Daemon<br/>30s tick + Hẹn nhắc lại]
    MainDaemon --> Filter{Chuẩn hóa + Tạm im lặng<br/>Giờ nghỉ + Lọc nguồn}
    Filter -->|channelOs| OS[Thông báo máy tính<br/>Windows AUMID 3 chế độ + Icon]
    Filter -->|channelDesktopOverlay| Overlay[Thẻ nổi ngoài màn hình<br/>4 góc • Màu/Cỡ tùy chỉnh • Không cướp phím]
    Filter -->|channelInApp| Renderer[Thẻ nổi trong app<br/>Gộp gọn • Hover dừng đếm ngược]
    Overlay -->|Đã xong / Dời sáng mai| Renderer
    Overlay -->|Nhắc lại 5p / 10p| MainDaemon
    Overlay -->|Vào phòng học| Browser[Trình duyệt mặc định]
    Tray[Khay hệ thống 2 chiều] <-->|Tạm dừng / Bật nhắc / Xem thử| MainDaemon
    Tray -->|Đồng bộ ngược| Renderer
```

---

## PHẦN I — 13 Chốt Chặn Kỹ Thuật Đã Kiểm Chứng Trước (Đảm Bảo 0 Lỗi Build & 0 Lỗi Test)

| # | Chốt chặn kỹ thuật | Nguyên nhân gốc phát hiện trong mã nguồn | Giải pháp bắt buộc áp dụng |
|---|---|---|---|
| **1** | **Tên file bộ test con** | `tsconfig.json` có `"exclude": ["src/**/*.test.ts"]` — dùng `.test.ts` sẽ mất kiểm tra kiểu TypeScript. | Đặt tên toàn bộ file test con là `src/tests/suites/*Suite.ts` để `npm run build` (`tsc`) kiểm tra strict-type 100%. |
| **2** | **Hiển thị thông báo trên Windows Portable `.exe`** | `electron-builder.json5` xuất cả `nsis` và `portable`. Bản Portable có `app.isPackaged === true` nhưng không có shortcut Start Menu cho ID tùy biến. | Đặt AUMID 3 chế độ: `app.isPackaged && !process.env.PORTABLE_EXECUTABLE_DIR ? 'com.dailyplan.v2' : process.execPath`. |
| **3** | **Nạp giao diện cửa sổ nổi `overlayWindow`** | Electron 43 hạn chế quyền `contextBridge` trên `data:` URL; `electron-builder.json5` đã đóng gói sẵn `"resources/**/*"`. | Tạo file tĩnh `resources/notification-overlay.html` nạp qua `loadFile(path.join(__dirname, '../resources/notification-overlay.html'))`. |
| **4** | **Đối xứng Hoàn tác & Làm lại thao tác Xóa tuần** | `src/hooks/useActionHistory.ts` (`applyRedoEntry`) mới chỉ xử lý `batch_delete`, bỏ sót `actionType === 'clear'`. | Bắt đối xứng `(entry.actionType === 'batch_delete' || entry.actionType === 'clear')` kèm `onSyncCategoryDelta`. |
| **5** | **Tránh lệch kiểu dữ liệu giữa Electron và Renderer** | `electron/db.ts` đang khai báo lặp lại các interface rút gọn của `Category`, `ScheduleSubject`, `GridTask`. | Xóa type trùng lặp trong `electron/db.ts`, import và re-export trực tiếp từ `src/types/domain.ts` (1 nguồn chân lý). |
| **6** | **Cửa sổ nổi trong suốt không chắn click chuột** | Cửa sổ trong suốt giữ khung cố định vẫn chặn click vùng nền bên dưới trên Windows/X11. | Tính động `overlayWindow.setBounds(...)` ôm khít `cardWidth` & số thẻ (`1..maxVisibleCards`), cách mép `edgeOffsetPx`; gọi `hide()` ngay khi hết thẻ và `destroy()` khi đóng app. |
| **7** | **Cấm `<input type="color">` ngoài `ColorWheelPicker.tsx`** | Bài test `runAllTests.ts:3111-3113` quét toàn bộ source và FAIL nếu có bất kỳ `<input type="color">` nào khác. | Mọi bộ chọn màu cho thẻ thông báo bắt buộc tái sử dụng `ColorHexRow` / `ColorWheelPopover`. |
| **8** | **Đồng bộ số lượng vùng tùy chỉnh giao diện (`10 → 11`)** | Bài test `runAllTests.ts:3117-3118` assert cứng `Object.keys(LMS_REGION_CONFIGS).length === 10`. | Khi thêm vùng thứ 11 `notificationCard` (hỗ trợ `F2 → Chọn khối`), cập nhật đồng bộ bài test lên `11` vùng. |
| **9** | **Bảo toàn bất biến nguồn `src/App.tsx`** | `runAllTests.ts:3290` & `3963` kiểm tra `applyNumericGoalDeltas`, `handleSaveBatchTasks` và đúng 3 lần `reportSelection={reportSelection}`. | Giữ truyền `reportSelection={reportSelection}` cho đủ 3 component trong `App.tsx`, và khi tách hooks ở Chặng 6 cập nhật bài test dùng helper `readDirSources('src')` hợp lý. |
| **10** | **Cập nhật bài test đọc nguồn `electron/`** | `runAllTests.ts:3393` & `3705` chỉ đọc `electron/main.ts` — sẽ FAIL khi tách sang `tray.ts`, `notifications.ts`, `ipcHandlers.ts`. | Thêm helper `readDirSources('electron')` trong `src/tests/testHarness.ts` để kiểm tra xuyên suốt thư mục `electron/`. |
| **11** | **Cập nhật bài test đường dẫn Gantt** | `runAllTests.ts:3573` đọc cứng `src/components/WeeklyGanttTimelineView.tsx`. | Khi dời sang `src/components/gantt/`, cập nhật bài test đọc qua `readDirSources('src/components/gantt')`. |
| **12** | **Helper `readCssBundle(entryCssPath)` cho CSS `@import`** | `runAllTests.ts:3577` & `3941` kiểm tra chuỗi CSS (`min-width: 180px`, `min-height: 0;`) trực tiếp trong `gantt.css` và `yearly.css`. | Tạo helper tự nối nội dung mọi `@import './...'` khi đọc file CSS gốc để test luôn kiểm chứng đúng CSS thực tế sau khi tách file > 1.000 dòng. |
| **13** | **Bảo toàn tab 5 chu kỳ Báo cáo** | `runAllTests.ts:3952` đọc cứng `src/components/analytics/BentoAnalyticsDashboard.tsx`. | Khi tách `BentoPeriodToolbar.tsx`, cập nhật bài test dùng `readDirSources('src/components/analytics')`. |

---

## PHẦN II — Bộ Tiêu Chuẩn Kỹ Thuật & Quy Chuẩn Ngôn Ngữ Toàn Dự Án

### 2.1. Tiêu chuẩn kỹ thuật bắt buộc
1. **Giới hạn kích thước module**: Điều phối gốc (`electron/main.ts`, `src/App.tsx`, `AppearanceDrawer.tsx`) **≤ 450 dòng**; Component/Tab/Modal **≤ 500 dòng**; Hook/Service/Util **≤ 320 dòng**; CSS Partial & Test Suite **≤ 700 dòng**.
2. **Không thêm thư viện mới (Zero-Dependency)**: `package.json` giữ đúng 3 dependencies (`lucide-react`, `react`, `react-dom`). Chuông báo dùng WebAudio API có sẵn; Cửa sổ nổi dùng `BrowserWindow` của Electron.
3. **Giao diện, Độ phân giải & Khả năng đọc**: Không tràn ngang hay cắt nút ở **`1366×768`** (`minWidth: 1050, minHeight: 700`); đồng bộ cả **7 bộ màu Sáng/Tối + màu tự chọn**; độ rõ chữ đạt **WCAG AA ≥ 4.5:1**; tách biệt hoàn toàn khỏi luồng in PDF (`<PrintDocumentView />`).
4. **Bảo mật & Đa nền tảng (Windows / Ubuntu)**: Mọi `BrowserWindow` giữ `nodeIntegration: false`, `contextIsolation: true`; chỉ mở link khớp `/^(https?:\/\/|mailto:)/i`; hủy sạch `setInterval`, timer hẹn nhắc lại, `overlayWindow.destroy()`, `appTray.destroy()` khi thoát app.
5. **Quản lý mã nguồn (Local Git Only — `AGENTS.md`)**: Sau mỗi chặng bắt buộc `npm run build` exit `0` + `npm test` 100% PASS + `git status` không dính `node_modules/`, `dist/`, `dist-electron/`, `release/` + commit cục bộ Conventional Commits (**tuyệt đối không `git push`**).

### 2.2. Quy chuẩn ngôn ngữ đời thường toàn dự án (0 thuật ngữ kỹ thuật)

| Nhóm thuật ngữ cũ (Loại bỏ) | Cách gọi thống nhất toàn ứng dụng |
|---|---|
| `Lưới 8 ô` / `Ma trận 8 ô` / `Weekly Grid` | **Lịch tuần** |
| `Gantt Timeline` / `Tiến độ giờ` / `Time-blocking` | **Lịch theo giờ** |
| `Schedule Matrix` / `Thời khóa biểu học kỳ` | **Thời khóa biểu** |
| `Yearly Plan` / `Mục tiêu` | **Mục tiêu năm** |
| `Bento BI Analytics` / `Trung tâm Phân tích Bento BI` | **Báo cáo tiến độ** |
| `Cài đặt LMS` / `LMS Customizer` / `(LMS-06..13)` | **Tùy chỉnh giao diện** *(xóa mọi mã nội bộ)* |
| `Thanh công thức Excel` / `công thức` | **Thanh định dạng & nhập nhanh** |
| `AppID / AUMID / OS Toast` | **Lưu vào thông báo máy tính** *(ẩn AppID)* |
| `Desktop Overlay / Always-on-Top` | **Hiện thẻ nổi trên màn hình** |
| `System Tray / minimizeToTray` | **Vẫn chạy ngầm khi bấm đóng ✕** |
| `DND` / `Snooze` / `Curfew` / `endTime` | **Tạm dừng làm phiền** / **Nhắc lại 5p** / **Nhắc nghỉ ngơi tối** / **Trước khi hết giờ** |
| `Clear all` / `Bỏ check` / `Lặp 7d` / `Reset` | **Xóa tuần** / **Bỏ đánh dấu** / **Lặp cả tuần** / **Đặt lại** |
| `Profile` / `Preset` / `Opacity` / `Radius` / `Blur` | **Bộ giao diện** / **Mẫu màu** / **Độ đậm nền** / **Bo góc** / **Độ mờ kính** |
| `Tương phản WCAG` / `Fit Columns` / `Ink-Saver` | **Độ rõ chữ** / **Vừa chiều ngang trang** / **Tiết kiệm mực** |

---

## PHẦN III — Đặc Tả Chi Tiết 6 Chặng Thực Thi

### CHẶNG 1: Vá Trọn Bộ 7 Lỗ Hổng Liên Kết Chéo Toàn Ứng Dụng

1. **TKB ⇄ Bộ nhắc lịch (`electron/db.ts`, `src/services/scheduleSync.ts`, `electron/main.ts`)**:
   - Hợp nhất kiểu từ `src/types/domain.ts` vào `electron/db.ts`.
   - Trích hàm thuần `syncSchedulesToWeek(...)` và `computeActiveTaskDates(...)` sang `src/services/scheduleSync.ts` (re-export lại trong `src/services/taskService.ts`).
   - Xóa hàm tự lặp `resolveDaemonTasksForToday` trong `electron/main.ts`, dùng chung `syncSchedulesToWeek` → đồng bộ 100% học bù (`makeup`), phòng thực hành xen kẽ (`practiceWeeks`), chuyển Online/Offline và ca nghỉ (`isSuspendedInstance`).
   - `computeActiveTaskDates` lọc đúng `startWeek`/`endWeek`, `frequency` (`even`/`odd`/`custom`), loại bỏ ngày báo nghỉ và cộng ngày học bù `makeup`.
2. **Đổi giờ / Hoàn thành / Xóa việc ⇄ Thông báo đang hiện (`src/utils/notificationScheduler.ts`, `src/hooks/useDesktopNotifications.ts`)**:
   - Gắn mốc giờ vào khóa chống lặp (`${todayISO}:start:${task.id}@${task.startTime}` và `${todayISO}:deadline:${task.id}@${task.endTime}`) để khi đổi giờ trên Lịch tuần / kéo trên Lịch theo giờ sẽ tự nhắc lại đúng giờ mới.
   - Khi tick hoàn thành, xóa việc hoặc đánh dấu nghỉ trên bảng → tự động ẩn thẻ nhắc tương ứng (cả trong app lẫn cửa sổ nổi ngoài màn hình).
3. **Mục tiêu định lượng Năm ⇄ Sửa đơn / Hàng loạt / Thanh nhập nhanh / Xóa tuần / Hoàn tác (`src/App.tsx`, `src/hooks/useActionHistory.ts`, `src/components/common/ActionHistoryDrawer.tsx`)**:
   - `handleSaveTaskWithHistory`: dùng `syncNumericGoalsFromTaskDiff(prev ? [prev] : [], [task])` xử lý đủ cả trường hợp **đổi nhóm mục tiêu cho việc đã hoàn thành**.
   - `handleBatchAssignCategory`: gọi `syncNumericGoalsFromTaskDiff(previousTasks, currentTasks)`.
   - Thanh định dạng & nhập nhanh (`handleToggleActiveTaskFormat`, `handleUpdateActiveCellTitle`, `handleUpdateActiveTaskMeta`): chặn sửa meta cho môn TKB và đi qua `handleSaveTaskWithHistory`.
   - `handleClearWeekTasksSynced`: trừ ngược mục tiêu năm + ghi `logAction({ actionType: 'clear', previousTasks, currentTasks: [] })`.
   - `useActionHistory.ts`: sửa `applyRedoEntry` hỗ trợ đối xứng `actionType === 'clear'`.
   - `ActionHistoryDrawer.tsx`: sửa điều kiện hiển thị nút **Khôi phục bước này** (hiện tại dòng 225 bỏ sót `previousTasks`, `previousSchedule`, `previousArea`, `previousCategory`, nên các thao tác xóa hàng loạt / xóa tuần / sửa TKB / mục tiêu năm không hiện nút khôi phục!).
   - `handleSaveOverrideWithHistory`: ghi lại thay đổi ngoại lệ TKB tuần để `Ctrl+Z` hoàn tác được.
4. **Thống nhất Dời việc muộn tối (`src/App.tsx`, `src/hooks/useDesktopNotifications.ts`)**:
   - Hợp nhất `handleDeferLateTasks` (Báo cáo) và `handlePostponeCurfewTasks` (Thẻ nhắc) dùng chung `computePostponedTaskPatch` (xếp nối tiếp `08:00`, `09:00`, `10:00` không đè nhau, an toàn biên Chủ Nhật → Thứ 2 / chuyển năm, luôn ghi lịch sử hoàn tác).
5. **Bảo toàn cài đặt thông báo khi đổi bộ màu / đặt lại giao diện (`src/hooks/useAppearanceSettings.ts`)**:
   - Cả `resetSettings()` và `applyProfile()` đều giữ nguyên `prev.notificationSettings`.
6. **Đồng bộ ngay khi nạp file sao lưu JSON (`src/App.tsx`)**:
   - `handleImportBackup`: gọi `handleClearHistory()` xóa lịch sử cũ tránh hoàn tác nhầm, cập nhật `appearanceSettings` và buộc Main Process nạp lại cài đặt nhắc lịch + khay hệ thống.
7. **Đầu ra & Cổng kiểm chứng Chặng 1**: ≥ 7 unit tests mới (bao gồm học bù, đổi giờ nhắc lại, đổi nhóm việc đã xong, Undo/Redo `clear`, bảo toàn cài đặt thông báo, chấm lịch mini-calendar, dời việc muộn qua cuối tuần) → `npm run build` exit `0` + `npm test` PASS 100% → **Commit cục bộ #1**: `fix: unify cross-feature linkages across schedule, goals, curfew, history and notifications`.

---

### CHẶNG 2: Hệ Thống Thông Báo Kép, Khay Hệ Thống 2 Chiều, UX 2 Tầng & Bộ Tùy Biến Thẻ Thông Báo

#### 2.1. Hợp đồng dữ liệu mới trong `src/types/domain.ts`

```ts
export type NotificationPosition = 'bottom-right' | 'top-right' | 'bottom-left' | 'top-left';
export type NotificationSoundMode =
  | 'gentle_chime'
  | 'crystal_ping'
  | 'clear_bell'
  | 'custom_file'
  | 'os_default'
  | 'silent';
export type NotificationPresetMode = 'balanced' | 'focus' | 'strict' | 'custom';

export interface NotificationCardAppearance {
  colorMode?: 'theme' | 'custom';       // Mặc định: 'theme' (tự ăn khớp 7 bộ màu app)
  bgColor?: string;                     // Màu nền thẻ khi chọn 'custom'
  textColor?: string;                   // Màu chữ chính
  borderColor?: string;                 // Màu viền thẻ
  accentColors?: {                      // Màu dải nhấn riêng cho 4 loại nhắc
    classAlert?: string;                // Mặc định: '#06b6d4' (Lịch học)
    taskReminder?: string;              // Mặc định: theo accent theme (Việc cá nhân)
    deadlineReminder?: string;          // Mặc định: '#ef4444' (Sắp hết giờ)
    curfew?: string;                    // Mặc định: '#f59e0b' (Nghỉ ngơi tối)
  };
  widthPx?: number;                     // 300..460, mặc định: 376
  fontSizePx?: number;                  // 11..16, mặc định: 13
  borderRadiusPx?: number;              // 4..24, mặc định: 12
  opacityPercent?: number;              // 75..100, mặc định: 98
  backdropBlurPx?: number;              // 0..20, mặc định: 10
  showCountdownBar?: boolean;           // Hiện thanh đếm ngược tự ẩn ở đáy thẻ (mặc định: true)
  maxVisibleCards?: 1 | 2 | 3 | 4;      // Số thẻ hiện cùng lúc (mặc định: 2)
  edgeOffsetPx?: number;                // Khoảng cách từ mép màn hình 8..40 (mặc định: 16)
}

export interface NotificationSettings {
  enabled?: boolean;
  presetMode?: NotificationPresetMode;  // 'balanced' | 'focus' | 'strict' | 'custom'
  dndEnabled?: boolean;
  dndUntilMs?: number;                  // Mốc thời gian tự bật lại (30p/1h/2h/hết hôm nay)
  quietHoursEnabled?: boolean;
  quietHoursStart?: string;             // Mặc định: '23:00'
  quietHoursEnd?: string;               // Mặc định: '07:00'

  channelInApp?: boolean;
  channelOs?: boolean;
  channelDesktopOverlay?: boolean;
  displayChannel?: NotificationChannelMode; // Tương thích ngược

  position?: NotificationPosition;      // 4 góc màn hình
  displayStyle?: NotificationCardStyle; // 'full' | 'compact'
  autoDismissSeconds?: number;          // 0 (giữ đến khi tự tắt) | 5 | 10 | 15 | 30
  soundMode?: NotificationSoundMode;    // 'gentle_chime' | 'crystal_ping' | 'clear_bell' | 'custom_file' | 'os_default' | 'silent'
  soundVolume?: number;                 // 0..100 (mặc định: 70)
  customSoundName?: string;             // Tên tệp hiển thị (vd: "chuong_hoc_bai.mp3")
  customSoundFile?: string;             // Tên tệp lưu trong userData/sounds/ (luôn qua path.basename chống path traversal)
  silentOs?: boolean;                   // Tương thích ngược

  notifyScheduleEnabled?: boolean;
  notifyPersonalTasksEnabled?: boolean;
  beforeStartEnabled?: boolean;
  leadMinutes?: number;                 // Việc cá nhân: 1..180 (mặc định: 15)
  scheduleLeadMinutes?: number;         // Lịch học trên trường: 1..180 (mặc định: 30)
  atStartEnabled?: boolean;             // Nhắc thêm 1 lần đúng lúc bắt đầu (0 phút — diffStart === 0, khóa `:at-start:`)
  beforeDeadlineEnabled?: boolean;
  deadlineLeadMinutes?: number;         // Trước khi hết giờ: 1..180 (mặc định: 15)
  curfewEnabled?: boolean;
  curfewTime?: string;                  // Giờ nghỉ ngơi tối, mặc định: '22:30'
  curfewPreAlertEnabled?: boolean;
  curfewPreLeadMinutes?: number;        // Báo sớm trước giờ nghỉ tối: 1..180 (mặc định: 30)
  snoozeEnabled?: boolean;              // Bật/tắt nút "Nhắc lại" trên thẻ (mặc định: true)
  snoozeDefaultMinutes?: number;        // Mức mặc định nút chia đôi [Nhắc lại 5p ▾]: 5 | 10 | 15 | 30 (mặc định: 5)
  minimizeToTray?: boolean;

  cardAppearance?: NotificationCardAppearance; // Thông số tùy biến hiển thị thẻ
}

// Bổ sung tùy chọn ghi đè thời gian nhắc trên từng công việc quan trọng (GridTask):
// customLeadMinutes?: number;          // 1..180 — ưu tiên dùng thay cho leadMinutes/scheduleLeadMinutes chung
```

#### 2.2. Các module tạo mới & nâng cấp
1. **`src/utils/notificationScheduler.ts` & `[NEW] src/utils/notificationSound.ts`**:
   - `normalizeNotificationSettings(raw?)`: chuẩn hóa đầy đủ mặc định (bao gồm `cardAppearance`, kẹp biên an toàn `widthPx: 300..460`, `fontSizePx: 11..16`, `borderRadiusPx: 4..24`, `opacityPercent: 75..100`, `backdropBlurPx: 0..20`, `maxVisibleCards: 1..4`, `edgeOffsetPx: 8..40`, `scheduleLeadMinutes: 1..180`, `curfewPreLeadMinutes: 1..180`, `soundVolume: 0..100`, `snoozeEnabled`, `snoozeDefaultMinutes`, `sanitizeCustomSoundFile`, tương thích cấu hình cũ `displayChannel`/`silentOs`). Giữ nguyên `clampLeadMinutes(0) === 15` để bảo toàn bất biến test cũ `runAllTests.ts:3360`; mốc `0 phút` (đúng giờ bắt đầu) được xử lý riêng bằng cờ `atStartEnabled` và khóa `${todayISO}:at-start:${task.id}@${task.startTime}`.
   - `evaluateUpcomingAlerts`: ưu tiên `task.customLeadMinutes` nếu có; nếu không, dùng `scheduleLeadMinutes` cho ca học TKB và `leadMinutes` cho việc cá nhân; hỗ trợ `curfewPreLeadMinutes` độc lập với `leadMinutes`.
   - `applyNotificationPreset(mode, current)`: trả về cấu hình cho 3 chế độ 1-chạm (*Chuẩn hằng ngày*, *Nhẹ nhàng tập trung*, *Không bỏ lỡ*).
   - `isDndActive(cfg, nowMs)` & `isWithinQuietHours(now, start, end)` (xử lý cả khung qua đêm `23:00–07:00`).
   - `notificationSound.ts`: phát đủ **3 âm chuông WebAudio có sẵn** (`gentle_chime`, `crystal_ping`, `clear_bell`) + phát tệp riêng `custom_file` qua `HTMLAudioElement` với đúng `volume = clamp(soundVolume, 0, 100) / 100`. Có hẹn giờ tự **fade-out êm sau tối đa `8 giây`**, hàm **`stopNotificationSound()`** cho nút **`⏹ Dừng`**, và tự động fallback sang `gentle_chime` nếu tệp riêng bị thiếu/lỗi. Khi `soundMode !== 'os_default'`, luôn truyền `silent: true` vào OS Native Toast để không kêu chồng 2 tiếng.
2. **`[NEW] electron/overlayWindow.ts`, `[NEW] resources/notification-overlay.html`, `[NEW] electron/notifications.ts`, `[NEW] electron/tray.ts`**:
   - **Hợp đồng IPC cho Âm báo riêng (`electron/notifications.ts`, `electron/preload.ts`, `src/types/global.d.ts`)**:
     - `notification:pickCustomSound()` → `dialog.showOpenDialog` lọc `['mp3', 'wav', 'ogg', 'm4a']`, kiểm tra dung lượng `≤ 8 MB`, sao chép an toàn vào `path.join(app.getPath('userData'), 'sounds', storedFileName)` (xóa tệp custom cũ để không rác ổ đĩa), trả về `{ canceled, customSoundName?, customSoundFile?, error? }`.
     - `notification:removeCustomSound(customSoundFile?)` → xóa tệp trong `userData/sounds/`.
     - `notification:getCustomSoundDataUrl(customSoundFile)` → qua `path.basename(customSoundFile)`, đọc tệp thành `data:audio/<mime>;base64,...` phục vụ phát âm báo ở cả Renderer lẫn `overlayWindow`.
   - **Nút chia đôi gọn `[ Nhắc lại 5p ▾ ]` trên `FloatingReminderStack.tsx` & `resources/notification-overlay.html`**: bấm phần chữ để hoãn nhanh theo `snoozeDefaultMinutes`; bấm mũi tên `▾` để xổ menu chọn `5p / 10p / 15p / 30p` (trên `overlayWindow` menu xổ gọn lên trên thẻ để không bị cắt khung); nếu `snoozeEnabled === false` thì ẩn nút Nhắc lại.
   - Sửa OS Toast Windows 3 chế độ (`dev`, `Portable.exe`, `NSIS`), truyền `icon`, lắng nghe `show`/`failed`/`click`, hydrate cấu hình từ DB ngay khi khởi động trước daemon 30s.
   - `OverlayWindowManager`: `focusable: false`, `skipTaskbar: true`, `alwaysOnTop('screen-saver')`, `showInactive()`, nhận đầy đủ `cardAppearance` & `palette` để vẽ thẻ nổi ngoài màn hình **y hệt thẻ trong ứng dụng** (màu nền/chữ/viền, 4 màu nhấn, bo góc, cỡ chữ, độ đậm nền, kính mờ, thanh đếm ngược Hover-to-Pause, gộp gọn khi vượt `maxVisibleCards`). Tự co giãn `setBounds(...)` theo `widthPx`, `maxVisibleCards`, `edgeOffsetPx`, tự `hide()` khi hết thẻ và `destroy()` khi đóng app.
   - `TrayManager`: menu chuột phải đồng bộ 2 chiều (*Mở DailyPlan V2*, *Nhắc lịch & Tùy chỉnh...*, `[✓] Bật nhắc lịch`, `[ ] Tạm dừng làm phiền`, *Xem thử thông báo ngay*, *Chuyển nhanh màn hình ▸*, *Thoát hoàn toàn*).
   - Bộ hẹn giờ **Nhắc lại 5p / 10p** nằm trong Main Process (vẫn kêu khi app ẩn dưới khay hệ thống).
3. **`[NEW] src/components/notifications/QuickBellPopover.tsx`, `[NEW] src/components/notifications/NotificationCenterModal.tsx`, `[NEW] src/styles/notifications.css`**:
   - Nút Chuông `28×28px` trên `HeaderBar.tsx` (badge số việc chờ / icon cam khi tạm im lặng).
   - **Tầng 1 — Hộp chuông nhanh (`QuickBellPopover`)**: thanh *Tạm dừng làm phiền* (`30 phút / 1 giờ / 2 giờ / Hết hôm nay` tự bật lại), mục *Sắp tới hôm nay*, *Vừa nhắc gần đây* (nút `✓ Xong` / `Nhắc lại 5p`), nút *Tùy chỉnh thẻ & cách nhắc...*.
   - **Tầng 2 — Bảng tùy chỉnh chi tiết (`NotificationCenterModal`, 3 tab gọn rõ)**:
     - Tab **Cách nhắc lịch**: 3 chế độ gợi ý 1-chạm, chọn 4 góc trên hình màn hình thu nhỏ, công tắc câu chữ đời thường (*Hiện thẻ nổi trên màn hình*, *Lưu vào thông báo máy tính*, *Vẫn chạy ngầm khi bấm đóng ✕*), **khu vực Âm báo đầy đủ** (3 chuông tích hợp *Chuông êm dịu / Pha lê gọn / Chuông rõ ràng* + nút *Tải âm báo từ máy...* `.mp3/.wav/.ogg/.m4a` kèm nút *Gỡ tệp* + *Âm mặc định máy tính* + *Im lặng* + **thanh kéo Âm lượng `0%–100%`** + nút **`▶ Nghe thử / ⏹ Dừng`**), nguồn (*Lịch học / Việc cá nhân*), **thời gian nhắc linh hoạt** (tách riêng phút báo trước cho *Việc cá nhân* `5/10/15/30/60p` hoặc tự nhập `1–180p` và *Lịch học* `10/15/30/45/60p` hoặc tự nhập `1–180p`, công tắc *Nhắc thêm đúng lúc bắt đầu 0 phút*, *Trước khi hết giờ*, *Nhắc nghỉ ngơi tối + số phút báo sớm*, bật/tắt & đặt mức mặc định cho nút chia đôi **`[ Nhắc lại 5p ▾ ]`**, thời gian tự đóng `5s/10s/15s/30s/Giữ nguyên`), giờ nghỉ tự động, nút *Xem thử ngay*. *(Ngoài ra hỗ trợ đặt `customLeadMinutes` riêng trên từng công việc quan trọng.)*
     - Tab **Màu sắc & cỡ thẻ**: *Theo giao diện app / Tự chọn màu riêng* (dùng `ColorHexRow` + `ColorWheelPopover`, có cảnh báo **Độ rõ chữ** + nút tự cân màu chữ dễ đọc), 4 màu dải nhấn theo loại nhắc, thanh kéo **Độ rộng / Cỡ chữ / Bo góc / Độ đậm nền / Độ mờ kính / Khoảng cách mép**, công tắc **Hiện thanh đếm ngược**, chọn **Số thẻ tối đa cùng lúc (1–4)**, **Kiểu thẻ (Đầy đủ / Thu gọn)**, **Khung Xem Trước Trực Tiếp** & nút *Đặt lại mặc định*.
     - Tab **Lịch sử nhắc**: danh sách tối đa 20 mục gần nhất trong phiên kèm thao tác nhanh & *Xóa lịch sử*.
   - Đăng ký vùng thứ 11 **`notificationCard`** (`Thẻ thông báo`) vào `src/utils/lmsCapabilities.ts` (đồng bộ `F2 → Chọn khối`).
   - Rút gọn mục thông báo cũ trong `AppearanceDrawer.tsx` thành thẻ tóm tắt + nút mở nhanh.
4. **Đầu ra & Cổng kiểm chứng Chặng 2**: ≥ 17 unit tests mới (migration cũ, kẹp biên `cardAppearance`, `dndUntilMs`, `isWithinQuietHours`, `applyNotificationPreset`, lọc nguồn, `scheduleLeadMinutes`, `atStartEnabled` tại `diffStart === 0` mà vẫn giữ `clampLeadMinutes(0) === 15`, `curfewPreLeadMinutes`, `task.customLeadMinutes`, kẹp biên `soundVolume (0..100)`, `snoozeEnabled`/`snoozeDefaultMinutes`, chống path traversal `sanitizeCustomSoundFile`, fallback âm thanh khi thiếu file, đủ 11 vùng LMS, 0 `<input type="color">` ngoài `ColorWheelPicker.tsx`) → `npm run build` exit `0` + `npm test` PASS 100% → **Commit cục bộ #2**: `feat: add dual notifications, custom audio alerts, split snooze button, two-way tray and customizable cards`.

---

### CHẶNG 3: Chuẩn Hóa Từ Ngữ Đời Thường Toàn Dự Án (12 Khu Vực) & Vá Lỗi Hiển Thị PDF

Rà soát & cập nhật toàn bộ chuỗi văn bản hiển thị thân thiện với người dùng phổ thông (không đụng vào logic nghiệp vụ hay tên biến nội bộ):

| # | File | Chuỗi cũ khó hiểu / pha tạp | Chuỗi mới tự nhiên, dễ hiểu |
|---|---|---|---|
| **1** | `SpecialUrgentHeader.tsx` | `"Bỏ check"`, `"Clear all"`, `"Chắc chắn?"` | `"Bỏ đánh dấu"`, `"Xóa tuần"`, `"Xác nhận xóa?"` |
| **2** | `FloatingBatchActionBar.tsx` | `"Lặp 7d"`, `"Esc"` | `"Lặp cả tuần"`, `"Bỏ chọn"` |
| **3** | `ActionHistoryDrawer.tsx` | `"Thêm & Check"`, `"Hoàn tác sự kiện này"` | `"Thêm & Hoàn thành"`, `"Khôi phục bước này"` |
| **4** | `MultiScreenPdfModal.tsx` & `PrintDocumentView.tsx` | `"PDF Vector 1-Click"`, `"Bento BI (Vector SVG)"`, `"×√2"`, `"Fit Columns"`, `"Fit 1 Page"`, `"Hộp thoại In OS"`, `"FOCUS SCORE (VECTOR SVG)"`, `"Deep Work"`, **lỗi dòng 323 ghi cứng `Trang A4`** | `"Xuất PDF chất lượng cao"`, `"Báo cáo tổng hợp (biểu đồ sắc nét)"`, `"(Cỡ lớn)"`, `"Vừa chiều ngang"`, `"Vừa 1 trang"`, `"Mở hộp thoại in máy tính"`, `"ĐIỂM TẬP TRUNG"`, `"Làm việc sâu"`, **sửa thành `{selectedCount} trang {activePageSize}`** |
| **5** | `AppearanceDrawer.tsx`, `LmsElementPopover.tsx`, `lmsCapabilities.ts` | `"Cài đặt LMS"`, `"(LMS-06)".."(LMS-13)"`, `"(MenuBar)"`, `"(HeaderBar)"`, `"(Opacity)"`, `"(Radius)"`, `"(Blur)"`, `"(HARMONIC)"`, `"(BATCH IMPORTER)"`, `"Tương phản WCAG"`, `"Reset"` | `"Tùy chỉnh giao diện"`, xóa mọi mã `(LMS-xx)` & từ tiếng Anh trong ngoặc, `"Độ rõ chữ"`, `"Bộ màu hài hòa"`, `"Dán nhiều mã màu"`, `"Đặt lại"` |
| **6** | `HeaderBar.tsx`, `ApplicationMenuBar.tsx`, `electron/main.ts` | `"Bento BI Analytics"`, `"Lịch sử"`, `"Chế độ Tùy biến (LMS Customizer)"` | Đồng bộ tên 5 màn hình (**Lịch tuần**, **Lịch theo giờ**, **Thời khóa biểu**, **Mục tiêu năm**, **Báo cáo tiến độ**), `"Tùy chỉnh giao diện"` |
| **7** | `BentoAnalyticsDashboard.tsx`, `productivityAdvisor.ts` | `"WEEKLY VELOCITY"`, `"Deep Work"`, `"WoW"`, `"Top"` | `"NHỊP ĐỘ 7 NGÀY"`, `"Tập trung sâu"`, `"so với tuần trước"`, `"Cao nhất"` |
| **8** | `WeekAnchorModal.tsx`, `YearlyPlanView.tsx` | `"Hệ quy chiếu kép"`, `"chuẩn ISO"`, `"52W"`, `"Q1..Q4"`, `"vs"` | `"Tùy chọn đếm tuần học kỳ & tuần năm"`, `"theo năm dương lịch"`, `"Tuần năm"`, `"Quý 1..Quý 4"`, `"·"` |
| **9** | `CommandPaletteModal.tsx`, `KeyboardShortcutsModal.tsx` | `"ngoài SQLite"`, `"OpenXML"`, `"VEVENT + VALARM / RFC 5545"`, `"Zero-Scroll 3-Row Dashboard"`, `"Command Palette"`, `"Action History"`, `"vào DB"`, `t.dayType.toUpperCase()` (`"MON"`, `"URGENT"`) | Câu tiếng Việt tự nhiên (*"lưu an toàn trên máy tính"*, *"tương thích Excel"*, *"nhập vào Google Calendar / Outlook"*, *"tìm nhanh & mở lệnh"*, *"nhật ký thao tác"*, hiển thị `"Thứ Hai"`, `"Việc gấp"`) |
| **10** | `ExcelFormattingStrip.tsx` | `"Nhập công việc hoặc công thức..."`, `"(Strikethrough)"`, `"(Font Color)"`, `"(Fill Color)"` | `"Nhập nội dung công việc... (Nhấn Enter để lưu)"`, `"Gạch ngang chữ"`, `"Màu chữ"`, `"Màu nền ô"` |

- **Đầu ra & Cổng kiểm chứng Chặng 3**: Thêm bài test quét tự động khẳng định không còn chuỗi cấm (`LMS-06`, `LMS-07`, `LMS-08`, `LMS-11`, `LMS-13`, `Clear all`, `Fit Columns`, `ngoài SQLite`, `RFC 5545`, `WEEKLY VELOCITY`, `Cài đặt LMS`) trong các file UI hiển thị → `npm run build` exit `0` + `npm test` PASS 100% → **Commit cục bộ #3**: `polish: replace technical jargon with clear Vietnamese copy across all views and fix A3 page badge`.

---

### CHẶNG 4: Kiểm Thử Thực Tế Sớm Trên Electron Desktop (Smoke QA)

- Khởi chạy `npm run dev` trên cửa sổ Electron Desktop thực tế (`1366×768`) để kiểm tra tận mắt:
  - Hộp chuông nhanh + Tạm dừng làm phiền có hẹn giờ + Bảng tùy chỉnh 3 tab (đặc biệt **Màu sắc & cỡ thẻ** đồng bộ trực tiếp cả trong app & ngoài màn hình).
  - Thông báo máy tính (Action Center có icon) + Thẻ nổi ngoài màn hình (4 góc, không cướp tiêu điểm bàn phím, rê chuột dừng thanh đếm ngược, bấm *Đã xong* / *Nhắc lại 5p* khi đang ẩn khay hệ thống).
  - Menu chuột phải khay hệ thống 2 chiều.
  - Câu chữ mới dễ hiểu trên cả 5 màn hình, hộp thoại in PDF (sửa đúng nhãn `trang A3`), `Ctrl+K`, `F1`, `F2`.
  - Xuất `.xlsx` / `.ics` / PDF A3 trang 5 (cả màu chuẩn & tiết kiệm mực) và cuộn trang Mục tiêu năm.

---

### CHẶNG 5: Tái Cấu Trúc Tầng Nền — Electron, Services, Thư Mục Components & 7 Test Suites

*(Thuần tái cấu trúc — bảo toàn 100% hành vi đã vượt qua Smoke QA Chặng 4.)*

```text
electron/
├── main.ts                 (Vòng đời app & cửa sổ chính ~150 dòng)
├── db.ts                   (Lưu trữ JSON atomic + fsyncSync, dùng types từ domain.ts)
├── preload.ts              (ContextBridge IPC)
├── menu.ts                 (Menu ứng dụng native)
├── tray.ts                 (Khay hệ thống + Menu chuột phải 2 chiều)
├── notifications.ts        (Daemon 30s + Thông báo máy tính + Nhắc lại + Diagnostics)
├── overlayWindow.ts        (Cửa sổ thẻ nổi ngoài màn hình đồng bộ style)
└── ipcHandlers.ts          (Đăng ký gọn các IPC handlers theo nhóm)

src/
├── services/
│   ├── scheduleSync.ts     (syncSchedulesToWeek, computeActiveTaskDates — SSOT)
│   ├── backupService.ts    (validateBackupSchema, exportFullBackup, importFullBackup)
│   └── taskService.ts      (CRUD + lặp ngày + re-export tương thích ngược)
├── components/
│   ├── layout/             (HeaderBar, ApplicationMenuBar, ExcelFormattingStrip)
│   ├── weekly/             (UrgentBox, DayCell, DayHeaderStats, SpecialUrgentHeader, GridSheetTable)
│   ├── gantt/              (WeeklyGanttTimelineView)
│   ├── notifications/      (QuickBellPopover, NotificationCenterModal, FloatingReminderStack)
│   ├── schedule/           (giữ nguyên)
│   ├── yearly/             (giữ nguyên)
│   ├── analytics/          (BentoAnalyticsDashboard)
│   ├── excel/              (AppearanceDrawer, ColorWheelPicker, MultiScreenPdfModal, PrintDocumentView, ...)
│   └── common/             (Toast, CommandPaletteModal, ActionHistoryDrawer, ConfirmDialogModal, ...)
└── tests/
    ├── testHarness.ts      (test, asyncTest, readDirSources, readCssBundle, summary)
    ├── suites/
    │   ├── dateAndScheduleSuite.ts
    │   ├── tasksAndGridSuite.ts
    │   ├── yearlyAndGoalSyncSuite.ts
    │   ├── analyticsAndAdvisorSuite.ts
    │   ├── exportsPdfAndBackupSuite.ts
    │   ├── themeAndLmsSuite.ts
    │   └── notificationsAndLinkagesSuite.ts
    └── runAllTests.ts      (~55 dòng — entry point chạy đủ 7 suite)
```

- **Đầu ra & Cổng kiểm chứng Chặng 5**: `npm run build` exit `0` + `npm test` PASS 100% toàn bộ suites (toàn bộ `*Suite.ts` được `tsc` kiểm tra kiểu) → **Commit cục bộ #4**: `refactor: organize electron modules, services, component directories and typed test suites`.

---

### CHẶNG 6: Tách Nhỏ Toàn Bộ UI Lớn & 7 File CSS > 1.000 Dòng + QA Hồi Quy Cuối

1. **`src/App.tsx` (1.920 → ~420 dòng)**: tách 4 hooks `useTaskOperations.ts`, `useBatchTaskActions.ts`, `useFormulaBarSync.ts`, `useElectronMenuBridge.ts`.
2. **`AppearanceDrawer.tsx` (1.855 → ~260 dòng)**: tách `drawer/{ColorHexRow.tsx, drawerConstants.ts, ThemeTab.tsx, GeometryTab.tsx, ElementsTab.tsx, TypographyTab.tsx, DataTab.tsx}`.
3. **`WeeklyGanttTimelineView.tsx` (1.680 → ~420 dòng)**: tách `useGanttInteractions.ts`, `GanttEventBlock.tsx`, `GanttBacklogTray.tsx`, `GanttTaskModal.tsx`.
4. **`GridSheetTable.tsx` (1.421 → ~380 dòng)**: tách `GridRowActionsMenu.tsx`, `GridSheetRow.tsx`.
5. **`BentoAnalyticsDashboard.tsx` (904 → ~200 dòng)**: tách `BentoPeriodToolbar.tsx`, `BentoKpiAndCharts.tsx`, `BentoAdvisorAndSummary.tsx`.
6. **Chia nhỏ 7 file CSS > 1.000 dòng (giữ file gốc làm barrel `@import` đúng 100% thứ tự cascade)**:
   - `styles/schedule/{dashboard-cards, matrix-grid, inline-editor-modals}.css`
   - `styles/appearance/{drawer-shell, palette-and-sliders, inspector-and-profiles}.css`
   - `styles/gantt/{timeline-canvas, event-blocks-and-tray, modals-and-responsive}.css`
   - `styles/excel/{formatting-strip, batch-bar-and-pickers}.css`
   - `styles/yearly/{area-cards-table, heatmap-and-workload}.css`
   - `styles/grid-matrix/{matrix-cells, sheet-rows-and-menus}.css`
   - `styles/header/{top-bar-and-tabs, week-navigator-and-actions}.css`
7. **Đầu ra & Cổng kiểm chứng Chặng 6**: Không còn file `.ts`/`.tsx` nào > ~500 dòng hay `.css` > ~750 dòng; `npm run build` exit `0` + `npm test` PASS 100%; QA hồi quy cuối trên Electron Desktop (`1366×768`); cập nhật `docs/sessions/2026-12-31-handoff.md` → **Commit cục bộ #5**: `refactor: split large UI components, App hooks and CSS partials`.

---

## PHẦN IV — Ma Trận Kiểm Thử Thực Tế (Desktop QA Matrix) & Tiêu Chí Hoàn Thành

| Hạng mục QA trên Electron (`1366×768`) | Thao tác kiểm thử | Kết quả bắt buộc đạt |
|---|---|---|
| **1. Thông báo máy tính** | Bấm 🔔 → *Tùy chỉnh* → *Xem thử thông báo ngay* | Hiện thông báo trong Windows Action Center có icon DailyPlan; bấm mở lại app. |
| **2. Thẻ nổi ngoài màn hình & Tùy biến thông số** | Đổi màu nền/chữ/4 màu nhấn, kéo độ rộng/bo góc/cỡ chữ/độ đậm nền, chọn 4 góc; mở đè Chrome/VS Code | Thẻ đổi màu & kích thước trực tiếp cả trong app lẫn ngoài màn hình; không cướp phím; rê chuột dừng đếm ngược; tự ẩn & không chắn click. |
| **3. Tương tác chéo, Âm báo riêng & Khay hệ thống** | Bật chạy ngầm khi bấm `✕`; tải tệp `.mp3`/`.wav` riêng, kéo âm lượng & bấm *Nghe thử / Dừng*; bấm *✓ Đã xong* hoặc mở nút chia đôi **`[ Nhắc lại 5p ▾ ]`** từ thẻ nổi; chuột phải khay bật *Tạm dừng làm phiền* | Tệp âm báo phát đúng âm lượng và tự ngắt sau 8s (không kêu chồng tiếng Windows); cập nhật đồng bộ Lịch tuần + Mục tiêu năm + Báo cáo tiến độ + Nhật ký hoàn tác (`Ctrl+H`); icon chuông đổi trạng thái tức thì. |
| **4. Ngôn ngữ đời thường toàn app** | Rà nhanh cả 5 màn hình, thanh trên, hộp thoại PDF, `Ctrl+K`, `F1`, `F2` | 100% câu chữ tự nhiên, không còn mã `LMS-xx`, `Clear all`, `Fit Columns`, `RFC 5545`, `ngoài SQLite`; badge PDF hiện đúng `trang A3`. |
| **5. Mục tiêu năm, Báo cáo 5 chu kỳ & Xuất file** | Cuộn cột phải `Alt+4`; chuyển đủ 5 chu kỳ `Alt+5`; xuất `.xlsx`, `.ics`, PDF `A3` (màu chuẩn & tiết kiệm mực) | Cuộn mượt, biểu đồ cân đối ở `1366×768`, file xuất chuẩn & không lọt UI thông báo vào bản in. |
| **6. Build, Test & Git Local** | `npm run build && npm test && git status && git log -n 6` | Build `0` lỗi, `100%` test PASS, giữ nguyên 3 runtime dependencies, working tree sạch, đủ 5 commit cục bộ trên `feature/v2-spec-standardization`, **không `git push`**. |
