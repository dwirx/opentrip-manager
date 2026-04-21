# UI Alignment Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make the Open Trip Finance interface cleaner, better aligned, and more consistent across desktop and mobile without changing finance behavior.

**Architecture:** Keep the existing Vite + React + TypeScript app and improve the presentation layer with small shared UI helpers. Reuse Tailwind, shadcn/Radix primitives, lucide icons, and existing finance/storage helpers.

**Tech Stack:** React 18, TypeScript, React Router, Tailwind CSS v3, shadcn/Radix UI, lucide-react, Vitest.

---

### Task 1: Guard the Redesign With Focused UI Tests

**Files:**
- Create: `src/test/presentation.test.tsx`
- Modify: `src/components/Layout.tsx`
- Create: `src/components/presentation.tsx`

**Steps:**
1. Add tests for a shared `PageHeader`, `MetricTile`, and `EmptyState` component.
2. Add a smoke test for `Layout` to require a stable `max-w-7xl` app shell and segmented navigation.
3. Run `rtk npm run test -- src/test/presentation.test.tsx` and confirm the tests fail before implementation.

### Task 2: Add Shared Presentation Components

**Files:**
- Create: `src/components/presentation.tsx`

**Steps:**
1. Implement `PageHeader` for consistent page titles, descriptions, and optional actions.
2. Implement `MetricTile` for aligned dashboard numbers with `tabular-nums`.
3. Implement `EmptyState` for compact empty states with optional action content.
4. Keep components presentational only; do not add app state or business logic.

### Task 3: Refine Global Layout and Tokens

**Files:**
- Modify: `src/components/Layout.tsx`
- Modify: `src/index.css`

**Steps:**
1. Replace broad gradient shell with subtle app background and stable `max-w-7xl` containers.
2. Improve sticky header spacing, brand block, nav segmentation, and mobile overflow behavior.
3. Add global smoothing, `tabular-nums`, and refined shadow/surface tokens.

### Task 4: Align Calendar, Trip Editor, Summary, and Backup Pages

**Files:**
- Modify: `src/pages/CalendarPage.tsx`
- Modify: `src/pages/TripEditor.tsx`
- Modify: `src/pages/MonthlySummary.tsx`
- Modify: `src/pages/BackupPage.tsx`

**Steps:**
1. Use `PageHeader`, `MetricTile`, and `EmptyState` where they reduce duplication.
2. Improve page grids, card padding, table alignment, and mobile form rows.
3. Preserve all existing route, storage, calculation, export, import, and delete behavior.

### Task 5: Verify

**Commands:**
- `rtk npm run test`
- `rtk npm run lint`
- `rtk npm run build`

**Manual checks:**
- `/` calendar aligns on desktop and mobile without horizontal scroll.
- `/trip/baru` can add/remove incomes, expenses, and participants.
- `/ringkasan` table is readable and numbers align.
- `/backup` import/export and danger controls remain clear.
