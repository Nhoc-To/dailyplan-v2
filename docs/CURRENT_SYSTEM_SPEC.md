# BẢN ĐẶC TẢ HIỆN TRẠNG HỆ THỐNG THỰC TẾ (AS-IS SPECIFICATION)
> **Hệ thống:** DailyPlan V2 (v2.0.0 Desktop Electron) | **Cập nhật:** 2026-12-18  
> **Nguyên tắc:** 100% As-Is, kiểm chứng trực tiếp từ mã nguồn thực tế (`npm test` **102/102** pass, `npm run build` 0 lỗi).

---

## 1. TỔNG QUAN TECH STACK & CÂY THƯ MỤC THỰC TẾ

### 1.1. Bảng cấu hình Tech Stack (`package.json`)
- **Desktop Runtime:** Electron `^43.4.1`, Node.js v22+.
- **Frontend Core:** React `^19.0.0`, React DOM `^19.0.0`, TypeScript `^5.7.2`.
- **Bundler:** Vite `^6.0.5`, `vite-plugin-electron` `^1.1.1`, `vite-plugin-electron-renderer` `^1.0.0`.
- **Thư viện UI/Biểu đồ:** Lucide React `^1.8.0` + Pure SVG Charts / Donut / 52-Week Heatmap (không phụ thuộc `recharts`).
- **Kiểm thử tự động:** Custom runner `npx tsx src/tests/runAllTests.ts` (100% pass).
- **Đồng bộ đa nền tảng:** `scripts/ensure-platform.cjs` tự động hóa chuyển đổi binary Windows/Linux (`predev`, `prebuild`, `pretest`).

### 1.2. Cây thư mục mã nguồn thực tế
```
dailyPlan_v2/
├── electron/                         # Electron Main Process & Native Database
│   ├── main.ts                       # BrowserWindow, Application Menu, IPC, Notification Daemon + Tray, Vector PDF
│   ├── preload.ts                    # ContextBridge phơi bày window.api ra Renderer
│   └── db.ts                         # AppDatabase lưu trữ Atomic JSON + AppearanceSettings (%APPDATA%/DailyPlan_V2_App)
├── scripts/                          # ensure-platform.cjs (auto-switch OS), generate-icons.js
├── src/
│   ├── components/
│   │   ├── analytics/                # BentoAnalyticsDashboard.tsx (Zero-Scroll 3-Row Bento BI + Chronotype + Copy Brief)
│   │   ├── common/                   # ActionHistoryDrawer, AppErrorBoundary, CommandPaletteModal, ConfirmDialogModal, FloatingReminderStack, KeyboardShortcutsModal, OfficeColorPaletteDropdown, Toast
│   │   ├── excel/                    # AppearanceDrawer (5 tabs + Profiles + Element Styler), ApplicationMenuBar, BorderPickerDropdown, ExcelFormattingStrip, FloatingBatchActionBar, LmsElementPopover, MultiScreenPdfModal, PrintDocumentView
│   │   ├── schedule/                 # ScheduleDashboardView, ScheduleMatrixTable, SubjectBox, SubjectInlineEditor, WeekAnchorModal, ScheduleOverrideModal, ScheduleCard, ScheduleCreateModal, ScheduleDetailModal
│   │   ├── yearly/                   # YearlyPlanView, AreaTableCard, WorkloadProgressPanel (52-Week Heatmap, SVG 12-Month Chart, Semester Workload)
│   │   └── DayCell.tsx, DayHeaderStats.tsx, GridSheetTable.tsx, HeaderBar.tsx, SpecialUrgentHeader.tsx, UrgentBox.tsx, WeeklyGanttTimelineView.tsx
│   ├── hooks/                        # useActionHistory, useAppearanceSettings, useAppKeyboardShortcuts, useDesktopNotifications, useFileExport, useScheduleManager, useTaskClipboard, useTaskManager, useWeekNavigation, useYearlyManager
│   ├── services/taskService.ts       # Dịch vụ dữ liệu kép (Electron IPC <-> localStorage fallback) & Backup JSON/Appearance
│   ├── styles/                       # CSS Variables, Themes & Bố cục phân hệ (14 files CSS chuẩn biến :root)
│   ├── types/                        # domain.ts (Schema nghiệp vụ), global.d.ts (Window.api)
│   └── utils/                        # colorUtils, csvExport, dateUtils, defaults, ganttLayout, notificationScheduler, pdfUtils, productivityAdvisor, scheduleUtils, scheduleYearlySync, themeApplier, urlUtils, yearlyHeatmap
```

---

## 2. KIẾN TRÚC DỮ LIỆU, SCHEMA & BẢNG KÊNH IPC / STORAGE

### 2.1. Thực thể dữ liệu cốt lõi (`src/types/domain.ts`)
- **`DayType`:** `'urgent' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'`.
- **`Area` & `Category`:** Hỗ trợ Lĩnh vực cuộc sống + Mục tiêu năm (`goalType: 'milestone' | 'numeric'`, `targetValue`, `currentValue`, `unit`), cấu hình 2 chiều và nút đẩy sang tuần hiện tại.
- **`Schedule` & `ScheduleSubject`:** Ma trận 8 cột × 3 ca, cấu hình giờ Tiết 1 (`firstPeriodStartTime`) & thời lượng tiết (`lessonDurationMins`), ngoại lệ tuần (`weekScheduleOverrides`), xen kẽ LT/TH/Online/B-Learning.
- **`GridTask`:** Nhiệm vụ 8-Grid & Gantt, bảo toàn cờ miễn nhiễm TKB (`isFromSchedule`).
- **`AppearanceSettings`:** Đầy đủ tham số LMS, `savedProfiles`, `uiVisibility`, `dayAccentColors`, `notificationSettings`, `customElementStyles` cho 10 vùng UI (`menuBar`, `headerBar`, `formulaStrip`, `card`, `urgentBox`, `dayHeader`, `taskRow`, `gantt`, `schedule`, `bento`).
- **`MultiScreenPdfOptions`:** Hỗ trợ `screens`, `orientation`, `marginMode ('narrow' | 'normal' | 'wide')`, `printScale (100 | 90 | 80)`, `inkSaver`, `includeStats`, `includeTimestamp`.

### 2.2. Kênh Electron IPC chính (`electron/preload.ts` & `electron/main.ts`)
- **Database CRUD:** `db:getAreas`, `saveArea`, `deleteArea`, `getCategories`, `saveCategory`, `deleteCategory`, `getAllTasks`, `getWeekTasks`, `saveGridTask`, `saveBatchTasks`, `deleteGridTask`, `deleteBatchTasks`, `deleteRecurringGroup`, `resetWeekCheckboxes`, `clearWeekTasks`, `moveGridTask`, `getSchedules`, `saveSchedule`, `deleteSchedule`.
- **Appearance & Auto-Backup:** `db:getAppearanceSettings`, `db:saveAppearanceSettings`, `db:getFullBackup`, `db:importFullBackup`, `backup:writeDailySnapshot` (lưu xoay vòng tối đa 14 ngày).
- **Files & Vector PDF:** `dialog:showSaveDialog`, `dialog:showOpenDialog`, `file:saveCustomFile`, `pdf:exportVector` (`printToPDF` với `margins` & `scale`).
- **Notifications Daemon & Tray:** `notification:showNative`, `notification:updateConfig` (kèm System Tray tùy chọn), `notification:alert`.
- **Window & Menu:** `window:minimize`, `window:maximize`, `window:close`, `window:isMaximized`, `window:maximized-changed`, `menu:trigger`, `menu:navigate`, `app:openExternal`.

---

## 3. HIỆN TRẠNG 4 MẢNG ĐÃ HOÀN THIỆN

| Hạng mục chức năng | Trạng thái | Ghi chú thực tế |
| :--- | :---: | :--- |
| **LMS Visual Customizer (10 vùng, 70 thuộc tính CSS)** | `[ĐÃ HOÀN THÀNH]` | 5 tabs + Element Styler + In-Context Popover + Saved Profiles + Hold-to-Compare + Copy `:root` CSS + 2-Step Safe Reset + Electron DB persistence. |
| **Hệ thống Office Palette & Export (CSV / Save As)** | `[ĐÃ HOÀN THÀNH]` | Bảng màu Office 10×5 + No Fill + Hex; Save As (`Ctrl+Shift+S`), Export CSV UTF-8 BOM từ MenuBar / Command Palette / Drawer, Auto-backup 14 ngày. |
| **TKB ⟷ Kế hoạch Năm & Heatmap 52 tuần** | `[ĐÃ HOÀN THÀNH]` | Đồng bộ Học kỳ/Môn học sang Lĩnh vực/Danh mục, tải học tập tuần, Heatmap 52 tuần 1-click nhảy tuần, mục tiêu định lượng 2 chiều & đẩy sang tuần. |
| **Bento BI, Phím tắt & Notification Daemon + PDF Engine** | `[ĐÃ HOÀN THÀNH]` | Chronotype 4 buổi + Copy tóm tắt; phím tắt `F1`/`?`, `F2`, `Alt+0..5`, `Ctrl+B/I/U`, `Ctrl+P`, `Ctrl+S`/`Ctrl+Shift+S`; PDF Vector + Margin/Scale + `Từng trang \| Tất cả trang`; Daemon + Tray. |
