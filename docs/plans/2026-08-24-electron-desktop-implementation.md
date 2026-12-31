# Kế hoạch Triển khai: DailyPlan V2 Electron Desktop Application

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển đổi DailyPlan V2 thành ứng dụng Desktop hoàn chỉnh bằng Electron + SQLite + React 19, tự động mở cửa sổ desktop khi chạy `npm run dev`.

**Architecture:** Electron Main Process (`electron/main.ts`) quản lý cửa sổ Native BrowserWindow và SQLite database cục bộ, giao tiếp với React 19 Renderer qua IPC Context Bridge (`electron/preload.ts`).

**Tech Stack:** Electron, Vite, React 19, TypeScript, vite-plugin-electron, SQLite.

## Global Constraints

- Thư mục gốc: `.`
- Hỗ trợ chạy mượt mà trên Windows (mở cửa sổ Desktop tự động)
- Bảo toàn toàn bộ giao diện 24h Timeline Sheet, Subtasks, Project Sidebar, Weekly Stats đã xây dựng

---

### Task 1: Cài đặt Dependencies cho Electron & Cấu hình Vite / TS

**Files:**
- Modify: `dailyPlan_v2/package.json`
- Modify: `dailyPlan_v2/vite.config.ts`
- Modify: `dailyPlan_v2/tsconfig.json`

**Interfaces:**
- Consumes: None
- Produces: Môi trường Electron + Vite sẵn sàng biên dịch Main/Preload/Renderer.

- [ ] **Step 1: Cài đặt `electron`, `vite-plugin-electron`, `vite-plugin-electron-renderer`**
- [ ] **Step 2: Cập nhật `vite.config.ts` để tích hợp electron plugin**
- [ ] **Step 3: Cập nhật `tsconfig.json` và `package.json`**

---

### Task 2: Xây dựng Main Process, Preload Script & Cửa sổ Desktop

**Files:**
- Create: `dailyPlan_v2/electron/main.ts`
- Create: `dailyPlan_v2/electron/preload.ts`

**Interfaces:**
- Consumes: Electron APIs
- Produces: Khởi tạo BrowserWindow kích thước 1200x800, nạp Vite dev server URL và thiết lập ContextBridge `window.api`.

- [ ] **Step 1: Viết `electron/preload.ts` khai báo `window.api`**
- [ ] **Step 2: Viết `electron/main.ts` khởi tạo cửa sổ Desktop**

---

### Task 3: Xây dựng SQLite Storage & IPC Handlers

**Files:**
- Create: `dailyPlan_v2/electron/db.ts`
- Modify: `dailyPlan_v2/electron/main.ts`

**Interfaces:**
- Consumes: `electron/db.ts`
- Produces: IPC handlers: `getProjects`, `getTasks`, `addTask`, `toggleSubtask`, `addSubtask`.

- [ ] **Step 1: Tạo `electron/db.ts` quản lý dữ liệu SQLite / Local DB bền vững**
- [ ] **Step 2: Đăng ký các IPC channel trong `electron/main.ts`**

---

### Task 4: Cập nhật React Service Layer để kết nối `window.api`

**Files:**
- Modify: `dailyPlan_v2/src/services/taskService.ts`
- Modify: `dailyPlan_v2/src/App.tsx`

**Interfaces:**
- Consumes: `window.api`
- Produces: Async CRUD cho React state từ Electron backend.

- [ ] **Step 1: Cập nhật `taskService.ts` hỗ trợ gọi `window.api`**
- [ ] **Step 2: Cập nhật `App.tsx` xử lý async load/update**

---

### Task 5: Khởi chạy và Kiểm thử Cửa sổ Desktop App

**Files:**
- Run: `npm run dev`

**Interfaces:**
- Consumes: Toàn bộ hệ thống
- Produces: Cửa sổ Desktop App DailyPlan V2 hiển thị trên màn hình máy tính của người dùng.

- [ ] **Step 1: Chạy `npm run dev` và kiểm tra cửa sổ Desktop khởi chạy**
- [ ] **Step 2: Kiểm tra thao tác thêm task, tick subtask, lọc project trên Desktop App**
