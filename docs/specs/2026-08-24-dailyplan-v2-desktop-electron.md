# Thiết kế Kỹ thuật: DailyPlan V2 - Ứng dụng Desktop Electron & SQLite

## 1. Mục tiêu
Chuyển đổi DailyPlan V2 từ web app thuần túy thành ứng dụng Desktop hoàn chỉnh (Native Windows Application), khởi chạy cửa sổ ứng dụng tự động khi chạy lệnh phát triển và lưu trữ dữ liệu bền vững bằng SQLite cục bộ.

## 2. Kiến trúc Ứng dụng (Electron Architecture)

```
┌──────────────────────────────────────────────────────────┐
│                      Renderer Process                    │
│  React 19 + TypeScript + Vite + Lucide Icons + Recharts  │
│  - Timeline 24h Sheet (00:00 - 23:00)                    │
│  - Project Hierarchy & Filter Sidebar                    │
│  - Weekly Analytics Dashboard                            │
└────────────────────────────┬─────────────────────────────┘
                             │  window.api (Context Bridge)
┌────────────────────────────▼─────────────────────────────┐
│                      Preload Script                      │
│  - Safe IPC Invocation (`electron/preload.ts`)           │
└────────────────────────────┬─────────────────────────────┘
                             │  IPC Channels
┌────────────────────────────▼─────────────────────────────┐
│                       Main Process                       │
│  - BrowserWindow Management (`electron/main.ts`)         │
│  - SQLite Database Manager (`electron/db.ts`)            │
│  - Data Storage Path: %APPDATA%/dailyplan_v2/app.db      │
└──────────────────────────────────────────────────────────┘
```

## 3. Database Schema (SQLite)

- **`projects`**:
  - `id` (TEXT PRIMARY KEY)
  - `name` (TEXT NOT NULL)
  - `color` (TEXT NOT NULL)
  - `icon` (TEXT NOT NULL)
  - `created_at` (TEXT NOT NULL)

- **`tasks`**:
  - `id` (TEXT PRIMARY KEY)
  - `project_id` (TEXT NOT NULL, FOREIGN KEY REFERENCES projects(id))
  - `title` (TEXT NOT NULL)
  - `start_date` (TEXT NOT NULL)
  - `end_date` (TEXT NOT NULL)
  - `time_slot` (INTEGER NOT NULL) -- 0 đến 23
  - `status` (TEXT NOT NULL) -- 'pending' | 'completed'
  - `created_at` (TEXT NOT NULL)

- **`subtasks`**:
  - `id` (TEXT PRIMARY KEY)
  - `task_id` (TEXT NOT NULL, FOREIGN KEY REFERENCES tasks(id) ON DELETE CASCADE)
  - `title` (TEXT NOT NULL)
  - `is_completed` (INTEGER NOT NULL DEFAULT 0) -- 0 hoặc 1
  - `order_index` (INTEGER NOT NULL)

## 4. Giao tiếp IPC & API Bridge

Tạo cầu nối `window.api` trong `electron/preload.ts`:
- `getProjects(): Promise<Project[]>`
- `getTasks(): Promise<Task[]>`
- `addTask(task: Omit<Task, 'id' | 'createdAt'>): Promise<Task>`
- `toggleSubtask(taskId: string, subtaskId: string): Promise<Task[]>`
- `addSubtask(taskId: string, title: string): Promise<Task[]>`

## 5. Quy trình Chạy & Đóng gói
- **Dev mode (`npm run dev`)**: Khởi động Vite + Electron window cùng lúc, hỗ trợ HMR (Hot Module Replacement).
- **Build mode (`npm run build`)**: Biên dịch TypeScript renderer + main process bundle.
