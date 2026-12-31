# Kế Hoạch Build Ứng Dụng DailyPlan V2 Thành File Thực Thi Windows (.exe)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cấu hình công cụ đóng gói Electron (`electron-builder`), thiết kế Icon nhận diện thương hiệu cho ứng dụng, tối ưu hoá cấu hình production và xuất ra file thực thi Windows `.exe` hoàn chỉnh (gồm bản NSIS Installer và bản Portable chạy ngay).

**Architecture:** Sử dụng `electron-builder` kết hợp với pipeline Vite + `vite-plugin-electron`. Frontend React 19 + TypeScript được biên dịch vào `dist/`, Main Process và Preload Script được biên dịch vào `dist-electron/`, sau đó `electron-builder` đóng gói toàn bộ vào ASAR archive cùng môi trường Electron runtime thành file `.exe` độc lập.

**Tech Stack:** Electron 43.4.1, Electron Builder, Vite 6, React 19, TypeScript, Windows NSIS / Portable Target.

## Global Constraints
- Target OS: Windows 10/11 (x64)
- Runtime Storage: Dữ liệu người dùng lưu trữ an toàn tại `%APPDATA%\DailyPlan_V2_App\dailyplan_v2_grid_data.json`, độc lập và không bị mất khi cập nhật hoặc cài đặt lại bản .exe.
- Output Directory: `release/` (tránh xung đột với thư mục `dist/` của Vite).

---

### Task 1: Cài đặt và cấu hình Electron Builder

**Files:**
- Modify: `package.json`
- Create: `electron-builder.json5`

**Interfaces:**
- Consumes: `dist/index.html`, `dist-electron/main.js`, `dist-electron/preload.js`
- Produces: NPM scripts `npm run dist`, `npm run dist:win`, `npm run dist:portable`, `npm run dist:dir`

- [ ] **Step 1: Cài đặt `electron-builder` vào devDependencies**
  Chạy lệnh: `npm install -D electron-builder`

- [ ] **Step 2: Cập nhật scripts và metadata trong `package.json`**
  Bổ sung các script `dist`, `dist:win`, `dist:portable`, `dist:dir` và các trường `description`, `author`.

- [ ] **Step 3: Tạo file cấu hình `electron-builder.json5`**
  Cấu hình `appId`, `productName`, `directories`, `win`, `nsis`, `portable` và danh sách files đóng gói.

- [ ] **Step 4: Kiểm tra cấu hình và cú pháp**
  Chạy: `npm run build` để đảm bảo không có lỗi biên dịch.

---

### Task 2: Tạo Icon nhận diện thương hiệu ứng dụng (.ico & .png)

**Files:**
- Create: `scripts/generate-icons.js`
- Create: `resources/icon.png`
- Create: `resources/icon.ico`

**Interfaces:**
- Consumes: Node.js standard libraries (`fs`, `path`, bitmap ICO generator)
- Produces: `resources/icon.ico` (cho Windows taskbar & app executable), `resources/icon.png`

- [ ] **Step 1: Viết script `scripts/generate-icons.js` tạo icon DailyPlan V2 chuẩn kích thước**
  Tạo biểu tượng Planner/Calendar 8-Grid hiện đại với tone màu Cyan/Indigo công nghệ cao.

- [ ] **Step 2: Thực thi script tạo icon vào thư mục `resources/`**
  Chạy: `node scripts/generate-icons.js`
  Xác nhận tạo thành công `resources/icon.ico` và `resources/icon.png`.

---

### Task 3: Tối ưu Main Process và Tích hợp Icon vào Cửa Sổ Ứng Dụng

**Files:**
- Modify: `electron/main.ts`

**Interfaces:**
- Consumes: `resources/icon.ico`
- Produces: Native Window với Icon hiển thị trên thanh Taskbar và Titlebar

- [ ] **Step 1: Cập nhật `createWindow()` trong `electron/main.ts`**
  Thêm thuộc tính `icon: path.join(__dirname, '../resources/icon.ico')` (hoặc fallback icon.png).

- [ ] **Step 2: Kiểm tra đường dẫn load file khi đóng gói**
  Đảm bảo `mainWindow.loadFile` và `preload` trỏ chính xác trong cấu trúc ASAR.

- [ ] **Step 3: Biên dịch lại TypeScript và Main process**
  Chạy: `npm run build`

---

### Task 4: Thực hiện đóng gói và Build ra bản `.exe`

**Files:**
- Output: `release/DailyPlan V2 Setup 2.0.0.exe` (Bản Cài Đặt)
- Output: `release/DailyPlan V2 2.0.0.exe` (Bản Portable chạy ngay)

**Interfaces:**
- Consumes: `npm run build` artifacts
- Produces: Các file `.exe` độc lập trong thư mục `release/`

- [ ] **Step 1: Chạy build thử nghiệm Unpacked Directory (`npm run dist:dir`)**
  Chạy: `npm run dist:dir`
  Kiểm tra thư mục `release/win-unpacked/` và file `release/win-unpacked/DailyPlan V2.exe` chạy trơn tru.

- [ ] **Step 2: Đóng gói bản cài đặt NSIS và bản Portable (.exe)**
  Chạy: `npm run dist:win`

- [ ] **Step 3: Xác minh sự tồn tại của file đầu ra trong thư mục `release/`**
  Xác nhận kích thước, chữ ký và tính toàn vẹn của các file thực thi `.exe`.

---

### Task 5: Chạy Test Suite và Xác Thực Toàn Diện

**Files:**
- Run: `src/tests/runAllTests.ts`

**Interfaces:**
- Consumes: TaskService, Gantt Layout, DateUtils
- Produces: 100% Passed Test Cases

- [ ] **Step 1: Chạy test suite logic của ứng dụng**
  Chạy: `npx tsx src/tests/runAllTests.ts` (hoặc `node --loader ts-node/esm ...`)

- [ ] **Step 2: Tổng hợp kết quả và hướng dẫn sử dụng file `.exe` cho người dùng**

---

## Verification Plan

### Automated Tests
- Chạy `npm run build` kiểm tra TypeScript và Vite bundle.
- Chạy `npx tsx src/tests/runAllTests.ts` kiểm tra tính đúng đắn của toàn bộ business logic.

### Manual Verification
- Mở thư mục `release/` kiểm tra các file:
  1. `DailyPlan V2 Setup 2.0.0.exe`: Trình cài đặt tự động với shortcut Desktop và Start Menu.
  2. `DailyPlan V2 2.0.0.exe`: File Portable chạy ngay không cần cài đặt.
- Chạy thử file `.exe` để kiểm tra:
  - Khởi động ứng dụng trong vòng < 2s.
  - Hiển thị đúng giao diện 8-Grid (Nhiệm vụ, Thời khóa biểu, Kế hoạch năm, Gantt).
  - Thêm / Sửa / Xóa dữ liệu và kiểm tra dữ liệu được lưu vĩnh viễn vào `%APPDATA%\DailyPlan_V2_App\dailyplan_v2_grid_data.json`.
