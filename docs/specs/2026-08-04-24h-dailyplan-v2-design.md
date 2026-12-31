# Design Specification: DailyPlan V2 (24h Sheet & Project Hierarchy)

## 1. Overview
DailyPlan V2 is a desktop productivity application designed for deep daily planning using a 24-hour timeline sheet (00:00 - 23:00), project-task-subtask hierarchy, and weekly progress analytics.

## 2. Core Architecture
- **Tech Stack**: Electron + Vite + React 19 + TypeScript + SQLite (`better-sqlite3`) + Lucide Icons + Recharts
- **Directory Structure**:
  - `src/main/`: Electron main process, IPC handlers, SQLite database setup
  - `src/preload/`: Safe context bridge (`window.api`)
  - `src/renderer/`: React frontend with modern UI, Pastel Theme CSS design tokens, custom hooks, timeline grid, project filter, and weekly analytics dashboard

## 3. Data Schema (SQLite)
- **`projects`**: `id` (TEXT PRIMARY KEY), `name` (TEXT), `color` (TEXT), `icon` (TEXT), `created_at` (TEXT)
- **`tasks`**: `id` (TEXT PRIMARY KEY), `project_id` (TEXT), `title` (TEXT), `start_date` (TEXT), `end_date` (TEXT), `time_slot` (INTEGER 0..23), `status` (TEXT 'pending'|'completed'), `created_at` (TEXT)
- **`subtasks`**: `id` (TEXT PRIMARY KEY), `task_id` (TEXT), `title` (TEXT), `is_completed` (INTEGER 0|1), `order_index` (INTEGER)
- **`routines`**: `id` (TEXT PRIMARY KEY), `title` (TEXT), `time_slot` (INTEGER), `frequency` (TEXT), `active` (INTEGER)

## 4. Key UI Screens & Components
1. **Timeline 24h Screen**:
   - Hourly grid (00:00 to 23:00) with task cards placed in respective slots
   - Inline quick-add task modal / form
   - Checkbox list for subtasks inside task items
   - Start date & end date selection
2. **Weekly Analytics Screen**:
   - Visual charts showing completion rate per day of the week (Mon-Sun)
   - Breakdown of hours & tasks by project
3. **Project Management Sidebar**:
   - Category / Project list with color tags
   - Filter timeline by selected project or view all
