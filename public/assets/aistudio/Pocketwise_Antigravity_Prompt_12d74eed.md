# POCKETWISE: Antigravity Build Prompt

**Project:** Pocketwise, Smart Expense and Budget Tracker (FinTech / Personal Finance)
**Level:** P1000 AI-Powered Web Development Capstone, phased AI-powered development
**Currency:** Nigerian Naira (₦) | **Font:** Plus Jakarta Sans | **Brand colour:** #8B5CF6
**Design direction:** Premium Minimal FinTech
**Submission deadline:** December 23, 2026

---

## 0. HOW TO WORK IN ANTIGRAVITY

- Act as a senior frontend developer, product designer, UI/UX engineer and software architect.
- Read this whole file before writing code. Save it in the workspace as `docs/PRD.md` and treat it as the source of truth.
- Open the attached moodboard (`Pocketwise_Moodborad.png`) and use it as the design direction (Section 2).
- For each phase, produce an implementation plan and task list first.
- Verify each phase in the browser: check the console, test both themes and mobile widths, and attach screenshots to your walkthrough.
- Never claim something is tested unless you actually tested it.
- **Stop after each phase and wait for my approval.**

---

## 1. THE BRIEF

Build a fully functional, visually polished, responsive personal finance web app that feels like a professionally designed fintech SaaS dashboard, not a basic academic project.

**Description:** Pocketwise helps individuals track income, monitor expenses, manage monthly budgets and understand spending habits from one dashboard, where every transaction instantly updates their financial picture.

**Problem:** difficulty tracking daily expenses, poor visibility of available balance, forgotten transactions, category overspending, no structured monthly budgets, trouble spotting spending patterns, reliance on manual calculation.

**Vision:** make personal finance simpler, clearer and more accessible through an intuitive digital experience.
**Mission:** build financial awareness through transaction tracking, budgeting and visual insights.
**Tagline:** Take control of your money.

**Audience:** students, young professionals, freelancers, remote workers, entrepreneurs managing personal finances, anyone improving spending habits.

**Goals:** track income, record expenses, monitor balance, organise transactions, manage monthly budgets, understand spending patterns, review history, make informed decisions.

**Your responsibilities:** understand requirements, set a consistent design system, build a premium dashboard, implement functional finance features, write clean reusable code, build responsive layouts, manage data with localStorage, test everything, keep light and dark themes consistent, and make it ready for submission and deployment.

---

## 2. DESIGN DIRECTION (FROM THE MOODBOARD)

Take the quality and structure of the references. Do not clone any one of them, and do not copy their brand colours.

**Borrow**
- Layered surfaces: background, card and nested surface clearly separated, with 1px low-contrast borders rather than heavy shadows.
- Compact KPI cards: small muted label, icon in a tinted rounded square, large tabular figure.
- A clear hierarchy, with Total Balance as the most prominent card (a restrained violet tint or soft glow on this card only).
- A wide main chart (about two-thirds) beside a doughnut with a centre total and a clean legend.
- Calm transaction tables: muted column headers, generous row height, thin dividers, category icon, small pill badges, right-aligned amounts, hover state.
- A quiet sidebar with a soft violet active state.
- A focused Add Transaction modal with a segmented Income/Expense control, grouped fields and a dimmed backdrop.
- Charts with thin lines, soft violet area fills, faint gridlines and styled tooltips.

**Theme treatment**
- Most references are dark. Give dark mode that depth using the dark tokens below.
- Light mode is still the default and must look equally premium: white cards on #F8F7FC, fine borders, violet used sparingly.

**Seen in references but NOT allowed here**
- Search bar in the header, notification bells, avatars or profile menus.
- AI assistant or AI alerts, upgrade cards, export/report buttons, send/request actions, bank accounts or cards.
- Fake percentage changes, sparklines without real data, sample figures shown as real.
- Logout, or navigation items with no working page.

---

## 3. SCOPE AND PRIORITIES

The dashboard is the focus and opens by default at the homepage.

**Priority 1 (before submission):** responsive dashboard; navigation; total income, total expenses, available balance and monthly spending; add income and expense; form validation; categories; history; delete with confirmation; automatic recalculation; localStorage persistence; light and dark mode with saved preference; responsive desktop, tablet and mobile; empty states; success and error feedback; documentation; deployment readiness.

**Priority 2 (after essentials work):** monthly budgets, progress indicators, warning states, spending breakdown chart, income vs expense chart, monthly trend, search, filters, analytics.

**Priority 3 (do NOT build unless I approve):** landing page, login, registration, authentication, backend, database, bank integration, automated recommendations, cloud sync, multi-user accounts, notifications, report export. Landing page and auth may come after the dashboard if time remains.

**Capstone required features:** (1) dashboard with total income, expenses and balance; (2) forms to add income and expenses; (3) positive-amount validation; (4) categories such as food, transport, education, utilities; (5) history with amounts, categories, dates; (6) delete; (7) automatic totals; (8) responsive; (9) empty-state messages.
**Bonus:** localStorage, charts, budget limits, filters. Essentials always come first.

---

## 4. TECH STACK AND CONSTRAINTS

HTML5, CSS3, Bootstrap 5 with custom CSS, vanilla JavaScript, LocalStorage, Chart.js (for charts), Bootstrap Icons, Google Fonts (Plus Jakarta Sans), Git, GitHub, GitHub Pages.

No React, Angular, Vue, TypeScript, backend, database, API keys, paid services, unnecessary dependencies, build tools or package installs. It must work as a static site, run from a local server or VS Code extension, and use GitHub Pages-compatible relative paths.

## 5. PROJECT STRUCTURE

```text
pocketwise/
├── index.html            (main dashboard)
├── pages/                transactions.html, budgets.html, analytics.html
├── assets/               images/, icons/, logo/
├── css/                  variables.css, themes.css, style.css, dashboard.css, components.css, responsive.css
├── js/                   app.js, storage.js, transactions.js, dashboard.js, budgets.js, analytics.js, theme.js
├── README.md
└── .gitignore
```

Create pages only when their features are implemented; no empty or unnecessary files. Organise CSS by responsibility, keep JS reusable, never duplicate financial calculations. Inspect any existing structure first. You may simplify this structure to move faster.

---

## 6. BRAND AND DESIGN SYSTEM

**Personality:** modern, trustworthy, intelligent, calm, professional, approachable, premium, minimal, reliable.
**Visuals:** clean surfaces, generous whitespace, refined type, subtle borders, consistent cards, clear financial hierarchy, balanced violet accents, professional icons, restrained shadows, smooth interactions. Customise Bootstrap so it never looks like a template.

**Logo:** simple violet mark with a clean Pocketwise wordmark. May combine a wallet, a stylised P, a growth motif or a geometric pocket. Minimal, recognisable, scalable, works on light and dark, suits sidebar and favicon. No complicated illustrations or crypto symbols.

### Typography
`font-family: 'Plus Jakarta Sans', sans-serif;` loaded from Google Fonts with a system fallback.
Weights: 400 body; 500 navigation and labels; 600 buttons and card titles; 700 headings and figures; 800 selected display headings.

| Element | Size | Weight |
|---|---|---|
| Page heading | 28–32px | 700 |
| Section heading | 20–24px | 700 |
| Card heading | 16–18px | 600 |
| Financial figures | 26–32px | 700 |
| Body | 14–16px | 400 |
| Navigation | 14–15px | 500 |
| Labels | 13–14px | 500 |
| Captions | 12px | 400 |
| Buttons | 14–16px | 600 |

Clear hierarchy, comfortable line height, tabular numerals for money, no tiny text, no bold everywhere, readable in both themes.

### Colour
Violet #8B5CF6 (intelligence, confidence, modern fintech): primary buttons, active nav, selected tabs and controls, focus, links, interactive elements, chart highlights, brand.

Scale 50–900: #F5F3FF, #EDE9FE, #DDD6FE, #C4B5FD, #A78BFA, #8B5CF6, #7C3AED, #6D28D9, #5B21B6, #4C1D95. Use darker shades where contrast needs it.

| Token | Light | Dark |
|---|---|---|
| Primary | #8B5CF6 | #8B5CF6 |
| Primary hover | #7C3AED | #A78BFA |
| Background | #F8F7FC | #0B0D14 |
| Surface | #FFFFFF | #151822 |
| Secondary surface | #F1EDFA | #1D2130 |
| Primary text | #171525 | #F5F3FF |
| Secondary text | #666376 | #A3A0B5 |
| Muted text | #777487 | #8C899E |
| Border | #E9E5F0 | #292D3A |
| Success | #16A36A | #34D399 |
| Danger | #DC4C64 | #FB7185 |
| Warning | #E5A000 | #FBBF24 |
| Success bg | #E8F8F0 | #12352D |
| Danger bg | #FDECEF | #3B1D29 |
| Warning bg | #FFF6DB | #3B301A |

Green = income/positive; red = expense, destructive, exceeded; amber = warning. Neutrals dominate. Never rely on colour alone. Meet accessible contrast.

### Tokens (CSS variables)
- Spacing: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px (Space 1, 2, 3, 4, 5, 6, 8, 10, 12, 16).
- Radius: small controls 8; buttons and inputs 10; cards 16; panels and modals 20; badges 999px; avatars 50%.
- Shadows: subtle only; cards rely on borders and surface contrast.
- Icons: small 16; nav and action 20; summary 24; empty state 40–48px.
- Transitions: 150–250ms on buttons, nav, theme, dropdowns, modals, interactive cards. Respect reduced motion.

### Themes
- Light is default. Visible sun/moon toggle in the header with an accessible label.
- CSS custom properties, one interface, no duplicated HTML.
- Save in localStorage, restore on load, apply before first paint to avoid flashing.
- Use `data-theme` or Bootstrap's `data-bs-theme`; pick one and keep Bootstrap and custom styles in sync.
- Theme everything: background, sidebar, header, cards, tables, buttons, forms, inputs, dropdowns, modals, charts, tooltips, badges, empty states, budget cards, progress bars, mobile nav, confirmation dialogs.

---

## 7. LAYOUT AND NAVIGATION

**Sections:** Dashboard Overview (homepage), Transactions, Budgets, Analytics, and Preferences only if a separate settings screen is needed. Show only working items; if budgets or analytics aren't finished, remove their links.

**Desktop:** persistent sidebar, top header, main area with summary cards, charts (if built), recent transactions, budget overview (if built). Spacious, balanced, good use of width, no oversized cards.

**Sidebar:** logo and wordmark; Overview, Transactions, Budgets, Analytics; bottom area for theme/settings or subtle version info if useful. No logout. Sticky or fixed, 240–260px, clean surface, subtle right border, aligned icons, rounded items, comfortable targets. Active item: violet tint, violet text and icon, medium/semibold, visible in both themes.

**Mobile nav:** offcanvas or collapsible menu with a visible button, closable, closes after navigation, keyboard accessible, no horizontal overflow.

**Header:** title "Dashboard Overview"; text "Here's a summary of your financial activity."; dynamic current date via JS (e.g. Tuesday, December 22, 2026, never hardcoded); theme toggle; violet "Add Transaction" button with plus icon that opens the form. Clean, aligned, mobile-adapted. No unnecessary search, notifications or profile controls.

**Content order:** (1) header; (2) four summary cards; (3) if built, Income vs Expenses chart (about two-thirds) and Spending by Category (the rest); (4) recent transactions; (5) budget overview if built. No empty placeholder panels.

---

## 8. SUMMARY CARDS AND CALCULATIONS

| Card | Formula | Icon | Accent |
|---|---|---|---|
| Total Balance | income − expenses (may be negative) | Wallet | Violet |
| Total Income | sum of income | Arrow down-left | Green |
| Total Expenses | sum of expenses | Arrow up-right | Red |
| Monthly Spending | expenses in the current month and year only | Calendar | Amber |

Each card: icon, label, prominent amount, optional supporting text. Layout: four in a row on desktop, two on tablet, one or two on mobile.

- Format with `Intl.NumberFormat` in NGN: ₦0.00, ₦25,000.00, ₦150,000.00, ₦1,250,000.00.
- Never show NaN or undefined. No hardcoded values, invented percentages or fake trends.
- Calculate from stored transactions; empty lists return zero; use integer kobo internally where practical.
- Centralise calculation functions (including Category Spending = expenses matching category and period). Income is never an expense, or vice versa.
- Handle invalid stored records safely, use local calendar dates, avoid UTC errors on date-only values, recalculate after every change.

---

## 9. TRANSACTIONS (MOST IMPORTANT FEATURE)

Types: Income and Expense. "Add Transaction" opens an accessible modal styled like the dashboard.

**Fields**
- Type (required): segmented control, radios or clear selector.
- Title (required): e.g. Monthly Salary, Grocery Shopping, Freelance Payment, Internet Subscription.
- Amount (required): positive, ₦ indicator, up to 2 decimals; reject zero, negative, invalid, non-finite.
- Category (required): depends on type.
- Date (required): defaults to today (local), editable.
- Description (optional): short note.

**Actions:** Cancel and Save Transaction (Cancel and Update Transaction if editing is supported).

**Behaviour:** validate first; keep values on failure; prevent duplicate submits; on success save to localStorage, close, reset, update dashboard immediately, show a success message. Close with X and Escape; restore focus to the trigger.

**Validation:** type, title (no whitespace-only), amount > 0, category and date required; description optional. Messages: "Enter a transaction title." "Enter an amount greater than zero." "Select a transaction category." "Choose a transaction date." "Please enter a valid amount." Show errors beside fields, highlight them, keep valid input, clear on correction, focus the first invalid field, make accessible to screen readers.

**Income categories:** Salary, Freelance, Business, Investment, Gift, Allowance, Refund, Other.
**Expense categories:** Food, Transport, Housing, Utilities, Education, Healthcare, Shopping, Entertainment, Subscriptions, Personal Care, Other.
Changing type updates options and clears an incompatible selection. Consistent labels, few colours.
**Icons** (Bootstrap Icons or another consistent lightweight set): Food utensils; Transport car; Housing house; Utilities lightning; Education graduation cap; Healthcare heart pulse; Shopping bag; Entertainment film; Subscriptions repeat; Salary briefcase; Freelance laptop; Business building; Investment trending up; Gift gift.

**Data model**

```javascript
{ id: "unique-transaction-id", title: "Monthly Salary", amount: 250000, type: "income",
  category: "Salary", date: "2026-12-01", description: "December salary",
  createdAt: "2026-12-01T10:30:00.000Z" }
```

Unique ID (`crypto.randomUUID` with fallback), never array positions; consistent type; YYYY-MM-DD dates; numeric amounts; optional string description; createdAt as sort tiebreaker; validate stored data; render user text with `textContent` or equivalent.

**History**
- Dashboard: about five most recent, with title, category, date, type, amount, icon. "View All Transactions" if the full page exists; otherwise provide a working way to see full history on the dashboard.
- Full history columns: Transaction, Category, Date, Type, Amount, Action.
- +₦150,000.00 green for income, -₦12,500.00 red for expenses, with text labels.
- Newest first (date, then createdAt).
- Mobile: responsive table or cards, amounts visible, readable dates and categories, accessible actions, no overflow.
- Search (if built): title, category, description; never changes stored data.
- Filters (if built): All, Income, Expenses, Category, Month, with reset and a no-results state.

**Delete**
- Trash icon or action menu per row.
- Dialog title "Delete Transaction?", message "Are you sure you want to delete this transaction? This action cannot be undone.", buttons Cancel and a destructive "Delete Transaction".
- On confirm: remove, update storage, recalculate totals, history, recent list, budgets and charts, show success. On cancel: change nothing.

---

## 10. BUDGETS (PRIORITY 2)

Monthly category limits. "Create Budget" form: category, limit, month, year. Category required, limit > 0, month and year required, one budget per category per month, no duplicates, allow updating where practical.

Card: category, limit, spent, remaining, percentage, progress bar, status.
Spent = expenses matching category, month and year. Remaining = limit − spent. Used = spent / limit × 100.

| Used | Status | Colour |
|---|---|---|
| Below 75% | On Track | Green |
| 75% to below 100% | Approaching Limit | Amber |
| 100% | Limit Reached | Red |
| Above 100% | Exceeded | Red |

Cap the bar at 100% but show the real percentage. Recalculate and save on every expense add or delete. Users can create, view, edit and delete (with confirmation); deleting a budget keeps its transactions.

```javascript
{ id: "unique-budget-id", category: "Food", limit: 50000, month: 12, year: 2026 }
```

Empty state: "No budgets yet" / "Create your first monthly budget to start monitoring your spending." / **Create Budget**

## 11. ANALYTICS (PRIORITY 2)

Build after transactions and calculations work. Goal: show how money is earned and spent.
- Income vs Expenses bar chart: real data, clear labels, ₦ tooltips.
- Spending by Category doughnut: expenses only, names, amounts, percentages where useful, accessible palette, readable legend.
- Monthly trend (line or bar): recent months, real dates, chronological, include zero months.
- Summary where appropriate: income, expenses, net for period, top spending category.
- Periods (local calendar): This Month, Last Month, Last 3 Months, This Year, All Time.
- Chart.js: responsive; update or destroy instances to avoid duplicates; theme-aware labels and grid; accessible text summaries; handle empty data; no fabricated or misleading figures.

Empty state: "No financial insights yet" / "Add transactions to start seeing your spending patterns and financial insights." / **Add Transaction**

---

## 12. STORAGE AND STATE

Keys: `pocketwise_transactions`, `pocketwise_budgets`, `pocketwise_theme`, `pocketwise_version`.
Reusable functions to load/save transactions, budgets and theme, validate stored data and handle errors. Save after every create, edit and delete; restore on load; handle missing values, malformed JSON and storage failures gracefully; never silently lose or needlessly overwrite valid data.

**New user:** zero income, expenses, balance and monthly spending; no transactions or budgets; light theme; meaningful empty states.

**Optional demo data:** only via an explicit "Load Demo Data" action; labelled as sample; confirm first; never replace existing records; no duplicates; removable without deleting the user's own; totals calculated, not hardcoded.

**Document the limits:** data stays in this browser, no sync, clearing storage may remove it, no bank connection, not suitable for banking credentials, this is a frontend demonstration.

```javascript
const appState = { transactions: [], budgets: [], theme: "light",
  filters: { type: "all", category: "all", period: "all" } };
```

Load from storage; one source of truth for transactions; derive totals (don't store them unless necessary); update UI after changes; persist after successful operations; keep filters separate from records; stay consistent across pages.

---

## 13. COMPONENTS AND FEEDBACK

**Empty states** (icon, title, short description, meaningful action, balanced spacing, no oversized art; never blank tables or broken charts):
- "No transactions yet": "Start tracking your finances by adding your first income or expense." + Add Transaction
- "No income recorded": "Add an income transaction to start tracking money coming in."
- "No expenses recorded": "Add an expense to start monitoring your spending."
- "No budgets yet": "Set a monthly spending limit to stay on top of your expenses."
- "No insights available": "Your financial insights will appear as you add transactions."

**Feedback:** lightweight toasts or inline messages, non-blocking, announced accessibly, success/warning/error colours, important ones dismissible, custom UI rather than `alert()`.
- Success: "Transaction added successfully." "Transaction deleted successfully." "Budget created successfully." "Budget updated successfully." "Theme preference saved."
- Error: "Please enter a valid amount." "Unable to save your changes." "A budget already exists for this category and month." "Please complete all required fields."

**Buttons**
- Primary (Add/Save Transaction, Create Budget, Save Changes): violet, accessible text, medium/semibold, rounded, clear hover and focus.
- Secondary (Cancel, filters): surface, subtle border, primary text.
- Destructive (delete): red with a clear label.
- Icon (theme, close, menu, delete, edit): accessible label, hover, visible focus, comfortable target.

**Forms** (text, number, select, date, textarea, radios, segmented, errors): labels above (never placeholder only), consistent heights, subtle borders, rounded, visible focus, helpful placeholders, spacing, both themes, clear required markers, mobile friendly.

**Modals:** header, title, close, content, footer actions; centred on desktop, fit and scroll on mobile; block background; keyboard support; focus trap; Escape; restore focus; both themes. Bootstrap's modal may be customised; no competing modal systems.

---

## 14. RESPONSIVE AND ACCESSIBILITY

- **Desktop 1200px+:** persistent sidebar, four cards, multi-column charts, full table.
- **Laptop 992–1199px:** adapt cards and chart proportions, no overflow.
- **Tablet 768–991px:** collapsible sidebar, two-column cards, responsive charts and table.
- **Mobile under 768px:** mobile nav, compact header, stacked sections, readable list, full-width forms, accessible modals, comfortable touch targets.
- Test at 1440, 1280, 1024, 768, 390, 375 and 320px. Adapt layouts; don't just shrink.

**Accessibility:** semantic HTML, heading hierarchy, linked labels, named icon buttons, keyboard navigation, visible focus, WCAG AA contrast, status not by colour alone, accessible modals, meaningful button labels, appropriate ARIA, announced messages, reduced motion, chart text alternatives, readable sizes.

---

## 15. JAVASCRIPT AND SECURITY

| Module | Responsibilities |
|---|---|
| app | initialise, load data, shared components, listeners, page setup |
| storage | read, write, validate, handle errors |
| transactions | create, validate, delete, filter, sort, render history, update state |
| dashboard | summaries, cards, recent list, content updates, empty states |
| budgets | create, validate, edit, delete, spending, progress |
| analytics | aggregate, datasets, render, period filters, updates |
| theme | load, apply, toggle, save, update charts |

Descriptive names, sensible const/let, few globals, no duplicated logic, focused functions, event listeners (no inline JS), comments only where useful, safe handling of missing DOM elements, no unsafe `innerHTML` with user data, no unnecessary abstraction.

**Security:** never collect bank passwords, card numbers or banking credentials; no real account integration; no sensitive auth data; no `eval` or executing user code; safe text rendering; validate stored data; never send financial records to external services or APIs; HTTPS resources; state clearly that data is local.

---

## 16. USER FLOWS

1. **First visit:** light dashboard, zero cards, empty state → Add Transaction → choose type → fill fields → validate → save → totals and recent list update → persisted.
2. **Returning:** theme and transactions restored, totals recalculated, history shown, budgets and analytics restored if built.
3. **Delete:** select → Delete → confirm → removed, storage updated, totals, charts and budgets recalculated, success message.
4. **Theme:** toggle → all components and chart colours update → saved → survives refresh.
5. **Budget:** Budgets → Create → category, limit, month, year → validate → save → spending calculated → progress shown.

---

## 17. TESTING

**Transactions:** income and expense add; zero, negative and invalid rejected; required fields; categories follow type; history and sorting; cancel delete keeps data; confirm removes the right record.

**Calculation test (testing only, never hardcode):** Income: Salary ₦250,000, Freelance ₦50,000. Expenses: Food ₦30,000, Transport ₦15,000, Utilities ₦20,000.
- Expected: income ₦300,000, expenses ₦65,000, balance ₦235,000, monthly spending ₦65,000 (if all this month).
- After deleting Food: income ₦300,000, expenses ₦35,000, balance ₦265,000.

**Persistence:** add, refresh, still there; delete, refresh, still gone; switch theme, refresh, still set.
**Budgets (if built):** valid, invalid, duplicate, matching spend, remaining, warning, exceeded, updates.
**Analytics (if built):** real data, updates on add and delete, filters, empty sets, theme changes.
**Responsive:** all breakpoints, sidebar, modals, forms, readability, no horizontal overflow.
**Technical:** no broken navigation, missing assets, console errors, NaN/undefined, dead buttons, duplicate listeners, duplicate submissions or broken GitHub Pages paths.

---

## 18. PHASES

Essentials first. Don't over-polish before core functionality works.

| Phase | Work | Deliverable |
|---|---|---|
| 1. Setup and design system | inspect directory and files, structure, Bootstrap, font, icons, CSS variables, light/dark tokens, type, spacing, button/card/form styles, dashboard foundation | clean structure and reusable system |
| 2. Dashboard UI | sidebar, header, brand, theme toggle, Add button, four cards, recent section, empty states, responsive nav and layout | polished responsive dashboard, no fake figures |
| 3. Transaction management | modal, type, title, amount, category, date, description, validation, objects, IDs, save, success feedback | users add income and expenses |
| 4. Calculations and history | four totals, recent and full history, sorting, delete and confirmation, recalculation, currency format | working tracker |
| 5. Persistence | storage functions, save, restore, persist deletes, empty/invalid data, errors, refresh check, consistent state (integrate early, during Phase 3) | persistent app |
| 6. Themes | toggle, variables, save/restore, style all components, forms, modals, history, contrast, test mobile and desktop (tokens from Phase 1) | complete dual theme |
| 7. Budgets (secondary) | interface, form, validation, duplicates, spending, progress, warnings, edit, delete, persist | working budgets |
| 8. Analytics (secondary) | Chart.js, three charts, period filters, data binding, themes, empty sets, update tests | dynamic analytics |
| 9. Testing and refinement | test essentials, validation, calculations, delete, storage, theme, responsive, keyboard, empty states, buttons; fix console errors; refine spacing and type | submission-ready app |
| 10. Docs and deployment | README, objectives, features, stack, structure, run steps, storage, limits, repo, GitHub Pages check, deploy, test live | documented, deployed capstone |

---

## 19. README, GIT AND DEPLOYMENT

**README:** title "Pocketwise: Smart Expense and Budget Tracker"; overview and problems solved; implemented features only; stack (HTML5, CSS3, Bootstrap 5, vanilla JS, LocalStorage, Chart.js if used, Bootstrap Icons, Plus Jakarta Sans); actual structure; installation (clone, open, run local server, access dashboard); usage (add income and expenses, history, delete, themes, budgets and analytics if built); data persistence; limitations (local data, no backend, no bank integration, no sync, clearing storage removes records); future improvements (landing page, auth, backend, database, cloud sync, reports, export, multi-user); author section left for me.

**Git:** descriptive messages, commit completed phases, no temp files or secrets, suitable .gitignore, organised repo. Suggested commits:
- Initial Pocketwise project setup
- Add dashboard layout and design system
- Implement transaction management
- Add financial calculations and localStorage
- Implement light and dark themes
- Add monthly budget management
- Implement financial analytics
- Complete testing and documentation

**GitHub Pages:** relative paths, index.html as homepage, no server dependencies, no absolute paths that break in subdirectories, verify CDNs, test navigation and localStorage on the live origin.

---

## 20. ACCEPTANCE CHECKLIST

- **Dashboard:** default homepage; branding; working sidebar; current date; four calculated totals; recent transactions; meaningful empty states.
- **Transactions:** add income; add expense; categories; date; amount and required validation; history; delete confirmation and delete; automatic totals; success feedback.
- **Persistence:** saves; restores; deletions stick; errors handled; no unexpected overwrites.
- **Design:** Plus Jakarta Sans; consistent violet; light and dark work and persist; consistent buttons, forms, cards, icons.
- **Responsive:** desktop, laptop, tablet, mobile, mobile nav, forms fit, no overflow.
- **If time permits:** budgets, progress, warnings, search, filters, category chart, income vs expense chart, trend, period filters.
- **Submission:** no broken links, major console errors, dead buttons or hardcoded totals; README done; repo organised; Pages deployment works; final app tested.

---

## 21. QUALITY BAR AND RULES

**Feel:** professional, minimal, elegant, spacious, organised, modern, intuitive, trustworthy.
**Avoid:** generic Bootstrap, excess gradients, shadows or rounding, oversized headings, crowding, random colours, inconsistent icons, purposeless decoration, fake statistics, needless animation, dead controls, needless pages, placeholder content.
Sidebar, header, cards, forms, history, budgets, charts, modals, buttons, empty states and both themes must feel like one system.

1. Inspect before editing; preserve working code.
2. Essentials before secondary features; no landing page or auth.
3. Every button works; every figure comes from real app data.
4. One phase at a time.
5. Test each phase, check the console, fix issues.
6. After each phase report: what was built, files created and modified, how it works, tests performed, remaining issues, next phase.
7. Wait for my approval; never run all phases automatically.
8. No overengineering.
9. No unrelated colours, fonts or patterns.
10. Deadline first: if time is short, finish testing, documentation and deployment before optional features.

**Final product:** premium dashboard, responsive sidebar and header, four dynamic cards, income and expense management, categories, validation, history, deletion, automatic calculations, persistence, saved light/dark themes, responsive layouts, empty states, feedback, budgets and analytics if time permits, clean code, documentation and deployment readiness. It should show strong JavaScript, DOM, event handling, responsive design, calculation and storage skills.

---

## FIRST INSTRUCTION: BEGIN PHASE 1

Before writing code:
1. Read this entire specification and review the moodboard.
2. Inspect the working directory and say whether this is new or existing.
3. Report the structure and the files to preserve.
4. Explain the proposed structure and technical considerations.
5. Begin Phase 1: establish the design system and configure the technologies.
6. Test the foundation and explain all changes.
7. **Stop and wait for my approval before Phase 2.**

No landing page, login, registration, authentication, backend or database. The dashboard is the default homepage. Budgets and analytics come only after the essentials are complete.
