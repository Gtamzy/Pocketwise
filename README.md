# Pocketwise: Smart Expense and Budget Tracker

Take control of your money. Pocketwise is a responsive personal finance dashboard built for tracking Nigerian Naira (₦) income, expenses, monthly budgets, and spending habits from one calm, minimal interface.

## Implemented Features

- **Dashboard Overview:** Live KPI summary cards (Total Balance, Total Income, Total Expenses, Monthly Spending), Income vs Expenses chart, Spending by Category doughnut with center total, Recent Transactions, and Monthly Budget Overview.
- **Transactions Management:** Add, edit, and delete income and expense transactions with positive-amount validation, category filtering tied to transaction type, local calendar dates, optional notes, and confirmation dialogs before deletion.
- **Search & Filters:** Search by title, category, or note; filter by type (All, Income, Expenses), category, and month with instant recalculation and reset control.
- **Monthly Budgets:** Create, edit, and delete monthly category spending limits with duplicate prevention, capped visual progress bars, real percentages, and status indicators (`On Track`, `Approaching Limit`, `Limit Reached`, `Exceeded`).
- **Analytics:** Period selector (`This Month`, `Last Month`, `Last 3 Months`, `This Year`, `All Time`), summary metrics, Income vs Expenses bar chart, Spending by Category doughnut, and Monthly Cashflow Trend line chart powered by Chart.js.
- **Dual Theme System:** Light mode (default) and Dark mode with saved preference applied before first paint to prevent flashing.
- **Optional Sample Data:** Explicit "Load Sample Data" and "Remove Sample Data" actions with confirmation. Sample entries are flagged so removing them never deletes your own records.

## Data Persistence & Calculations

All records are stored locally in your browser using `localStorage`:
- `pocketwise_transactions`
- `pocketwise_budgets`
- `pocketwise_theme`
- `pocketwise_version`

All monetary calculations use integer kobo internally and format values with `Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' })`. Date-only values (`YYYY-MM-DD`) are parsed in the local calendar timezone to avoid UTC drift.

## Limitations

- Data stays solely in this browser (`localStorage`); clearing browser storage removes saved records.
- No backend, user accounts, cloud sync, or bank account connections.
- Intended as a client-side personal finance tool—never enter banking passwords or card numbers.

## Project Structure

- `docs/PRD.md` — Original product specification
- `src/types/finance.ts` — Shared TypeScript interfaces
- `src/lib/` — Categories, Naira/date formatting, `localStorage` persistence, and centralized calculations
- `src/components/` — Logo, sidebar, header, KPI cards, transaction table, budget card, modals, Chart.js wrappers, empty states, toasts
- `src/views/` — Overview, Transactions, Budgets, and Analytics views

## Author

Built with React, TypeScript, Tailwind CSS, Chart.js, Lucide Icons, and Plus Jakarta Sans.
