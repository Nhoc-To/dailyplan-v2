# DailyPlan V2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a functional MVP of DailyPlan V2 in `dailyPlan_v2` with a 24-hour timeline sheet, project-task-subtask hierarchy, and weekly progress analytics dashboard.

**Architecture:** A clean React 19 + TypeScript + Vite web/desktop application with SQLite domain models, custom hooks (`useTimeline`, `useProjects`, `useWeeklyStats`), and a modern Pastel CSS theme.

**Tech Stack:** React 19, Vite, TypeScript, Lucide Icons, Recharts, CSS Variables (Pastel Theme).

## Global Constraints

- Root folder: `.`
- Code structure: Clean presenter components + custom hooks
- UI Design: Vibrant, modern Pastel aesthetics with 60fps Optimistic UI updates

---

### Task 1: Project Scaffolding & Design Tokens

**Files:**
- Create: `dailyPlan_v2/package.json`
- Create: `dailyPlan_v2/vite.config.ts`
- Create: `dailyPlan_v2/tsconfig.json`
- Create: `dailyPlan_v2/index.html`
- Create: `dailyPlan_v2/src/index.css`
- Create: `dailyPlan_v2/src/main.tsx`

**Interfaces:**
- Consumes: None
- Produces: Base Vite + React project setup with Pastel CSS variables.

- [ ] **Step 1: Create package.json and config files**
- [ ] **Step 2: Create index.css with Pastel & Dark mode design tokens**
- [ ] **Step 3: Verify setup with build check**

---

### Task 2: Data Models & Service Layer (Projects, Tasks 24h, Subtasks)

**Files:**
- Create: `dailyPlan_v2/src/types/domain.ts`
- Create: `dailyPlan_v2/src/services/mockData.ts`
- Create: `dailyPlan_v2/src/services/taskService.ts`

**Interfaces:**
- Consumes: `domain.ts`
- Produces: `Task`, `Project`, `SubTask` interfaces and service CRUD methods with local storage persistence.

- [ ] **Step 1: Create domain interfaces**
- [ ] **Step 2: Create task service with local storage & seed data**

---

### Task 3: 24-Hour Timeline Sheet & Subtasks UI Component

**Files:**
- Create: `dailyPlan_v2/src/components/Timeline24h.tsx`
- Create: `dailyPlan_v2/src/components/TaskModal.tsx`
- Create: `dailyPlan_v2/src/components/SubtaskList.tsx`

**Interfaces:**
- Consumes: `taskService.ts`, `domain.ts`
- Produces: Interactive 24-hour timeline sheet (00:00-23:00) with subtask checkboxes and task creation form.

- [ ] **Step 1: Create SubtaskList component with checkboxes**
- [ ] **Step 2: Create Timeline24h hourly grid view**
- [ ] **Step 3: Create TaskModal for inline creation with start/end date & time slot**

---

### Task 4: Project Filter Sidebar & Weekly Analytics Dashboard

**Files:**
- Create: `dailyPlan_v2/src/components/ProjectSidebar.tsx`
- Create: `dailyPlan_v2/src/components/WeeklyStats.tsx`

**Interfaces:**
- Consumes: `domain.ts`, `taskService.ts`
- Produces: Sidebar for project filtering and weekly completion rate analytics chart.

- [ ] **Step 1: Create ProjectSidebar component**
- [ ] **Step 2: Create WeeklyStats chart component**

---

### Task 5: App Integration & Full MVP Assembly

**Files:**
- Modify: `dailyPlan_v2/src/App.tsx`

**Interfaces:**
- Consumes: `Timeline24h`, `ProjectSidebar`, `WeeklyStats`
- Produces: Complete working DailyPlan V2 MVP UI application.

- [ ] **Step 1: Assemble layout with sidebar, header, timeline, and stats views**
- [ ] **Step 2: Verify full workflow**
