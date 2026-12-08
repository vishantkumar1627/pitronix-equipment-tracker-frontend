# Pitronix Equipment Tracker — Frontend

A modern, responsive, accessible enterprise Equipment Tracker application built with React (JavaScript) and Vite for the Pitronix Junior Frontend Developer assignment. It provides full CRUD equipment inventory management, dynamic KPI and visual analytics, combined search/filtering/sorting/pagination, functional Reports (with CSV export) and Settings pages, Notification Center & Activity Timeline, and persistent browser `localStorage` storage without a backend server.

---

## Features

- **Interactive Dashboard & KPI Overview**: Live calculation of **Total Equipment**, **Active Equipment**, **Under Maintenance**, and **Inactive Equipment**; clicking any card filters the directory view directly.
- **Live Analytics & Automation (`DashboardInsights`)**:
  - Interactive SVG **Status Distribution** donut chart and clickable **Category Breakdown** bars (`Electrical`, `Mechanical`, `Other`).
  - **Maintenance Queue** listing assets under maintenance with 1-click **Mark Active**.
  - Tabbed **Activity Timeline** and **Recently Added** feed persisted in `localStorage`.
  - Automated **Notification Bell** alerts when equipment moves to `Under Maintenance` or `Inactive` (cleared automatically when resolved or deleted).
- **Equipment Directory Table & Detail Drawer**:
  - Search by **Equipment Name** and **Serial Number** (via header global search `/` or table toolbar search).
  - Simultaneous **Status** and **Category** filtering, column sorting (`Equipment ID`, `Name`, `Serial Number`, `Category`, `Status`, `Location`, `Created Date`), and configurable pagination (`5 / 10 / 25` rows per page).
  - Inline Quick Status dropdown and `More` row action menu (rendered via React Portal to avoid overflow clipping).
  - Slide-over **Equipment Detail Drawer** for inspecting specs and updating status directly.
  - Responsive stacked card layout on mobile viewports (`< 768px`).
- **Add / Edit Equipment Modals & Validation**:
  - Visible labels, input icons, live character counter (`0/100`), immediate field-level validation, and unsaved-changes discard confirmation.
  - Immutable `Equipment ID` and `Created Date` preserved on edit; case-insensitive duplicate serial check excludes the edited record.
- **Delete Confirmation & Undo**: Accessible `alertdialog` modal with **Cancel** / **Delete Equipment** actions, plus an **Undo** button on the deletion toast.
- **Reports & CSV Export (`ReportsPage`)**: Live status, category, and facility location breakdowns with RFC-4180 CSV export hardened against spreadsheet formula injection (`=`, `+`, `-`, `@`, leading whitespace/control characters).
- **Workspace Settings (`SettingsPage`)**: Persistent **Light / Dark Mode**, default sidebar collapsed/expanded preference, table density (`Comfortable` / `Compact`), default rows per page, notification toggles, CSV backup, **Restore Sample Data**, and **Clear All Equipment** (with confirmation).
- **Distinct Empty & Recovery States**: Separate UI states for empty inventory, filtered zero-matches, optional demo-dataset clearing, and corrupted `localStorage` recovery (**Download Raw Backup** & **Reset Storage**).
- **Accessibility**: Semantic landmarks, skip link, keyboard-dismissible modals/drawers (`Escape`), `aria-invalid`/`aria-describedby` error messaging, `prefers-reduced-motion` support, and icon + text status pills.

---

## Technologies & Languages Used

- **Language**: JavaScript (ES Modules, JSX — no TypeScript)
- **UI Library**: React `19.0.0` (`react`, `react-dom`, React Hooks)
- **Icons**: `lucide-react`
- **Build Tool**: Vite `6.x` (`@vitejs/plugin-react`)
- **Markup & Styling**: HTML5 & CSS3 (light/dark CSS design tokens in `src/styles/index.css`)
- **Persistence**: Browser `localStorage`
- **Testing**: Vitest `3.x`, React Testing Library (`@testing-library/react`), `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`

---

## Prerequisites & Installation

- **Minimum Node.js**: `>= 20.19.0` (required by Vite 6 and Vitest 3)
- **Tested Environment**: Node.js `v24.15.0` and npm `11.12.1`

```bash
git clone https://github.com/vishantkumar1627/pitronix-equipment-tracker-frontend.git
cd pitronix-equipment-tracker-frontend
npm install
```

---

## Commands

### Start Local Development Server

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Run Automated Tests

```bash
npm test
```

Interactive watch mode:

```bash
npm run test:watch
```

### Build & Preview Production Bundle

```bash
npm run build
npm run preview
```

---

## Project Folder Structure

```text
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
├── README.md
└── src/
    ├── components/
    │   ├── common/
    │   │   ├── DeleteConfirmation.jsx
    │   │   ├── EmptyState.jsx
    │   │   └── Toast.jsx
    │   ├── dashboard/
    │   │   ├── DashboardInsights.jsx
    │   │   └── DashboardStats.jsx
    │   ├── equipment/
    │   │   ├── EquipmentDrawer.jsx
    │   │   ├── EquipmentForm.jsx
    │   │   ├── EquipmentTable.jsx
    │   │   └── SearchFilterBar.jsx
    │   └── layout/
    │       ├── Header.jsx
    │       └── Sidebar.jsx
    ├── hooks/
    │   ├── useActivityAndAlerts.js
    │   ├── useEquipment.js
    │   ├── useSettings.js
    │   └── useTheme.js
    ├── pages/
    │   ├── DashboardPage.jsx
    │   ├── ReportsPage.jsx
    │   └── SettingsPage.jsx
    ├── services/
    │   ├── equipmentStorage.js
    │   └── preferencesStorage.js
    ├── styles/
    │   └── index.css
    ├── utils/
    │   ├── constants.js
    │   ├── exportCsv.js
    │   ├── formatters.js
    │   ├── storage.js
    │   ├── utils.test.js
    │   └── validation.js
    ├── App.jsx
    ├── App.test.jsx
    ├── main.jsx
    └── setupTests.js
```

---

## Architecture & Implementation Decisions

- **Layered Separation of Concerns**:
  - `src/services/`: Centralizes all browser `localStorage` access (`equipmentStorage.js` and `preferencesStorage.js`), keeping storage logic completely out of UI components.
  - `src/utils/`: Pure functions for validation (`validation.js`), CSV escaping/export (`exportCsv.js`), date formatting (`formatters.js`), and constants (`constants.js`).
  - `src/hooks/`: State synchronization, derived `useMemo` analytics, cross-tab `storage` listener, and preference persistence (`useEquipment.js`, `useTheme.js`, `useSettings.js`, `useActivityAndAlerts.js`).
  - `src/pages/` & `src/components/`: Reusable domain components grouped into `layout/`, `dashboard/`, `equipment/`, and `common/`.
- **Stale-Closure Safe Undo (`equipmentRef`)**: `useEquipment` keeps a `useRef` synchronized with state so the **Undo** action inside a deletion toast reads the post-deletion array instead of flagging the restored record's serial number as a duplicate.
- **Portaled Table Menus (`createPortal`)**: Table status and overflow menus portal into `document.body` using `getBoundingClientRect()` coordinates so `.table-responsive` horizontal scrolling never clips menus.
- **CSV Formula Injection Protection**: `escapeCsvCell()` in `src/utils/exportCsv.js` neutralizes leading `=`, `+`, `-`, `@` (including preceding whitespace/control characters) and leading `\t`/`\r` with a `'` prefix before applying RFC-4180 quoting.

---

## `localStorage` & Data Persistence

- **Equipment Records (`pitronix_equipment_tracker_v1`)**:
  - `loadEquipmentRecords()` seeds optional initial sample records (`SAMPLE_EQUIPMENT`) **only** when the key does not exist (`null`). Clearing or deleting all records stores `'[]'` and never resets user data back to samples.
  - `createEquipmentRecord`, `updateEquipmentRecord`, and `deleteEquipmentRecord` read the latest authoritative `localStorage` records, handle missing/already-deleted records gracefully, catch `SecurityError` and `QuotaExceededError`, and update React state only when persistence succeeds (never showing a success toast if saving fails).
  - **Corrupted Storage Recovery**: Invalid JSON or record shapes are never silently overwritten. The app enters recovery mode with **Download Raw Backup** and **Reset Storage**, preserving raw data in `pitronix_equipment_tracker_corrupted_backup_v1` before resetting.
  - **Cross-Tab Sync**: `useEquipment` listens to `window` `storage` events to keep multiple tabs synchronized.
- **Preferences & Feeds (Separate Keys)**:
  - `pitronix_theme_v1`, `pitronix_sidebar_collapsed_v1`, `pitronix_settings_v1`, `pitronix_activity_log_v1`, and `pitronix_alerts_v1` are managed via `preferencesStorage.js` without affecting equipment records.

---

## Application Limitations

- **Frontend-Only Architecture**: No backend server, cloud database, or user authentication; all data is scoped to the current browser profile on the local device.
- **Browser Storage Quota**: Subject to standard browser `localStorage` limits (~5 MB per origin) and private-browsing storage restrictions.
- **Sequential IDs**: New IDs (`EQ-1006`, `EQ-1007`, ...) derive from `max(EQ-<n>) + 1` of active records rather than server-issued UUIDs.

---

## AI Tools Usage Disclosure

An AI coding assistant was used during development to help scaffold initial boilerplate, structure the layered `services/` / `hooks/` / `pages/` / `components/` architecture, draft CSS design tokens and responsive rules, write unit/integration tests, and draft documentation. All application logic, edge-case handling (storage failures, corrupted JSON backup, CSV formula injection protection), and UI interactions were audited and verified locally via `npm test` (`28/28` passing tests), `npm run build`, and headless Chrome testing across desktop, tablet, and mobile viewports.
