# FinPulse — AI-Assisted Expense Tracker

**Program 05 — AI-Assisted Software Development Lab (BASDLI507)**

FinPulse is a modern, responsive, local-first personal finance and expense tracking web application built with React, Vite, Recharts, Lucide React, and browser `localStorage`.

---

## Tech Stack

- **Frontend Framework:** React 19 + Vite 6
- **Language:** JavaScript (ES6+)
- **Styling:** Modular CSS3 (`src/styles/global.css`, `dashboard.css`, `components.css`) with navy-blue (`#202B68`, `#354FA5`) and light-blue (`#7195E0`, `#EAF1FF`) financial design tokens
- **Charts & Analytics:** Recharts (`BarChart`, `PieChart`, `AreaChart`)
- **Icons:** Lucide React
- **Persistence:** Browser `localStorage` via a custom `useLocalStorage` hook (`expenseTracker.expenses.v1`, `expenseTracker.categories.v1`)
- **CSV Export:** Native JavaScript `Blob` & `URL.createObjectURL` with RFC 4180 escaping
- **Testing:** Vitest + jsdom

---

## Installation & Running Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173`).

### Other Scripts

```bash
# Run unit tests
npm test

# Watch mode for tests
npm run test:watch

# Build production bundle
npm run build

# Preview production build
npm run preview
```

> **Windows Application Control Note:** On systems where Windows Application Control blocks unsigned native `.node` addons, `package.json` includes an `overrides` entry mapping `rollup` to `@rollup/wasm-node` so `npm install`, `npm run dev`, `npm test`, and `npm run build` execute cleanly without native binary blocks.

---

## Implemented Features

1. **Dashboard Overview (`src/pages/Dashboard.jsx`)**
   - Month & year selector (`MonthSelector.jsx`) syncing summaries and charts.
   - Four dynamic summary cards (`Total Expenses`, `Transactions`, `Average Expense`, `Top Category`) with safe previous-month percentage comparison (zero-division safe).
   - Quick actions bar (`Add Expense`, `Export Month CSV`, `Manage Categories`).
   - 6-month spending trend bar chart (`MonthlyTrendChart.jsx`) and monthly category donut chart + full legend (`CategoryPieChart.jsx`), gracefully supporting zero-spending categories and months.
   - Recent transactions table with clearly tagged sample data and one-click sample removal.

2. **Expense Entry & Validation (`src/components/ExpenseForm.jsx`, `src/utils/validation.js`)**
   - Shared modal form for adding and editing expenses.
   - Validates positive numeric amounts, existing category IDs, valid calendar `YYYY-MM-DD` dates, and optional notes up to 120 characters with live character counter.
   - Duplicate-submission lock, inline error messages, and toast notifications (`Toast.jsx`).

3. **Transactions Management (`src/pages/Transactions.jsx`, `src/components/ExpenseTable.jsx`)**
   - Full transaction table with INR (`₹`) formatting (`src/utils/currency.js`), date formatting, category badges (`CategoryBadge.jsx`), edit, and delete with confirmation dialog (`ConfirmDialog.jsx`).
   - Real-time search (synced with topbar search), category filter, date-range filter (`From`/`To`), and sorting by Date or Amount.
   - Friendly empty states (`EmptyState.jsx`) and filtered/full CSV exports.

4. **Category Management (`src/pages/Categories.jsx`, `src/components/CategoryManager.jsx`)**
   - Create, edit, and delete categories using stable IDs (`cat-...`) and custom color swatches or native color picker.
   - Prevents empty or duplicate names (case- and whitespace-insensitive).
   - Blocks unsafe deletion of in-use categories unless the user selects a target category to reassign all affected expenses.

5. **Analytics (`src/pages/Analytics.jsx`)**
   - Daily spending velocity area chart, 6-month comparison, category breakdown, daily average, peak spending day, and top 5 largest expenses for the selected month.

6. **LocalStorage Persistence & Settings (`src/hooks/useLocalStorage.js`, `src/pages/Settings.jsx`)**
   - Versioned storage keys (`expenseTracker.expenses.v1`, `expenseTracker.categories.v1`) with malformed-JSON recovery and schema sanitization (`src/data/storageSchemas.js`).
   - Settings actions to export backups, remove or load sample data, clear all expenses (with confirmation), and factory reset.

7. **CSV Export (`src/utils/csvExport.js`)**
   - Exports `ID, Date, Amount, Category, Note, Created At` with category names resolved from IDs, UTF-8 BOM, RFC 4180 escaping for commas/quotes/newlines, and automatic object URL revocation.

---

## Project Structure

```text
src/
  components/
    CategoryBadge.jsx
    CategoryManager.jsx
    CategoryPieChart.jsx
    ConfirmDialog.jsx
    EmptyState.jsx
    ExpenseForm.jsx
    ExpenseTable.jsx
    MonthSelector.jsx
    MonthlyTrendChart.jsx
    Navbar.jsx
    Sidebar.jsx
    SummaryCard.jsx
    Toast.jsx
  data/
    defaultCategories.js
    sampleExpenses.js
    storageSchemas.js
  hooks/
    useLocalStorage.js
  pages/
    Analytics.jsx
    Categories.jsx
    Dashboard.jsx
    Settings.jsx
    Transactions.jsx
  styles/
    components.css
    dashboard.css
    global.css
  tests/
    analytics.test.js
    csvExport.test.js
    useLocalStorage.test.js
    utils.test.js
    validation.test.js
  utils/
    analytics.js
    csvExport.js
    currency.js
    dateUtils.js
    validation.js
  App.jsx
  main.jsx
```

---

## Testing & Verification Results

### Automated Unit Tests (`npm test`)
- **Test Files:** 5 passed (`analytics.test.js`, `csvExport.test.js`, `useLocalStorage.test.js`, `utils.test.js`, `validation.test.js`)
- **Tests:** 21 passed (0 failed)
- **Covered Areas:** Expense and category validation, Indian Rupee (`₹`) formatting, calendar date validation & month shifting, monthly summary & zero-division-safe percentage comparisons, 6-month trend continuity, RFC 4180 CSV escaping & category name resolution, and `useLocalStorage` persistence/empty-array retention/corrupt-JSON recovery.

### Production Build (`npm run build`)
- Verified cleanly with Vite (`dist/` bundle generated with separate `charts-vendor` and `icons-vendor` chunks).

### Live Browser End-to-End Verification
Tested against the running Vite dev server (`http://localhost:5173`):
- Dashboard load with zero console errors, dynamic Recharts bar & donut charts, and INR summary cards.
- Add Expense validation rejection (invalid amount `0`) and valid expense addition + edit + confirmation-guarded delete.
- Category creation, editing, and safe expense reassignment when deleting an in-use category.
- Full-page reload persistence verification via `localStorage`.
- Search, category filtering, sorting, and empty state rendering on Transactions.
- Analytics month-selector recalculation and UTF-8 CSV file download (`expenses-all-2026-12-18.csv`).
- Settings clear-data confirmation dialog and responsive layout checks across desktop (`1440x900`), tablet (`768x1024`), and mobile (`390x844`) viewports.
