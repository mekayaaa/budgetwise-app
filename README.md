# BudgetWise

BudgetWise is a full-stack single-page application that helps users **track spending, plan budgets, monitor savings goals, and understand how inflation affects their money**. It was built for the IT 110 final project using Laravel, React, Inertia.js, and PostgreSQL.

The public-data story is simple: national inflation is not an abstract statistic. It is the reason a household budget buys less this year than it did last year. BudgetWise connects World Bank inflation data to the user's own transactions, budgets, and savings.

---

## Tech stack

| Layer       | Technology                                          |
| ----------- | --------------------------------------------------- |
| Backend     | Laravel 13, PHP 8.3                                 |
| Database    | PostgreSQL 17                                       |
| Frontend    | React 19, TypeScript, Inertia.js 3                  |
| Styling     | Tailwind CSS 4, shadcn/ui, Radix UI                 |
| Auth        | Laravel Fortify (email verification, 2FA, passkeys) |
| HTTP client | Laravel `Http` facade                               |
| Testing     | PHPUnit 12, Laravel feature tests                   |
| Build tool  | Vite+                                               |

---

## Core features

- **Authentication** — registration, login, email verification, password reset, password confirmation, two-factor authentication, and passkeys.
- **Transactions** — create, read, update, delete income and expense records, with pagination and category validation.
- **Budgets** — monthly category budgets with live spent/remaining calculations.
- **Savings goals** — goals, target dates, contributions, and progress tracking.
- **Economic insights** — World Bank inflation data presented as a three-section narrative.
- **API-linked notes** — users create private notes attached to a specific World Bank data year. Full CRUD, scoped to the authenticated user.

---

## Public API integration

**API:** [World Bank Open Data](https://api.worldbank.org/v2/country/PHL/indicator/FP.CPI.TOTL.ZG)

**Indicator:** `FP.CPI.TOTL.ZG` — consumer price inflation, annual %, Philippines.

**Why this API?**

1. It is authoritative, free, and requires no API key.
2. It returns a clean JSON annual time series, which gives us enough history for a narrative rather than a single statistic.
3. Inflation is directly connected to budgeting: it changes what a peso can buy.
4. The dataset is stable enough to cache aggressively, which lets the project demonstrate a real caching and fallback strategy.

### Narrative theme

The insights page tells the story in three ordered sections:

1. **The Value of Money** — what inflation means and what the latest rate implies.
2. **The Changing Economy** — a historical bar chart of Philippine annual inflation.
3. **Your Money Through Time** — an interactive calculator showing the future cost of today's amount using the latest rate.

A fourth, interactive companion section, **Your Notes on the Data**, lets users connect the national data to their own experience. Notes are the user-generated content required by the project, and each note is linked to a specific API year.

### API-linked CRUD

The notes table stores:

- `user_id` — ownership and authorization boundary.
- `year` — the World Bank data point the note belongs to.
- `inflation_rate` — a server-side snapshot of the API value, so the note still shows the rate it was written against.
- `note` — user-written text.

The server resolves and validates the year against the live/cached API data, so users cannot attach notes to fabricated years. A user can only see, edit, or delete their own notes. The unique `(user_id, year)` constraint allows one note per data point per user.

---

## Caching and fallback

| Layer          | Duration | Purpose                                              |
| -------------- | -------- | ---------------------------------------------------- |
| Fresh cache    | 24 hours | Avoid hitting the World Bank API on every page load. |
| Fallback cache | 30 days  | Keep the page usable during API outages.             |

**Why 24 hours?** The indicator is an annual series. It does not change minute to minute, so a one-day cache is effectively fresh while removing almost all external requests. A longer cache would also be acceptable, but 24 hours keeps the app responsive to annual revisions.

**Why a 30-day fallback?** If the API is slow or unavailable, users should still see the last known series instead of an empty page. After both caches are cold, the page renders a clear "data unavailable" state instead of crashing.

The fetch/cache logic lives in `app/Services/InflationDataService.php`, so the insights page and the notes validation share the same data source.

---

## Performance

Measured with `php artisan insights:benchmark` on December 14, 2026 (Windows, PHP 8.3.37, PostgreSQL 17.6, database cache):

| Measurement    | Before optimization          | After optimization        |
| -------------- | ---------------------------- | ------------------------- |
| Data retrieval | 1,350.54 ms cold API request | 3.02 ms warm cache read   |
| JSON payload   | 2.77 KB (all 66 years)       | 0.42 KB (10-year page)    |
| Reduction      | —                            | **84.9% smaller payload** |

The insights page now paginates the API series at **10 years per page** on the server and sends only the current page plus pagination metadata. Previously the entire series was serialized to the browser. See [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md) for the full methodology and raw output.

---

## Project requirement mapping

| Requirement                          | Status | Implementation                             |
| ------------------------------------ | ------ | ------------------------------------------ |
| Laravel + React + Inertia.js         | Done   | Laravel 13, React 19, Inertia 3            |
| PostgreSQL                           | Done   | `.env.example` and GitHub Actions service  |
| UI library                           | Done   | Tailwind CSS 4 + shadcn/ui                 |
| Public API integration               | Done   | World Bank CPI (`FP.CPI.TOTL.ZG`)          |
| API choice justification             | Done   | This README, "Public API integration"      |
| Cache with stated duration           | Done   | 24-hour fresh cache, 30-day fallback       |
| Fallback when API fails              | Done   | `InflationDataService` + empty state       |
| Pagination or lazy loading           | Done   | 10 years per page, server-side             |
| Narrative theme, 3+ ordered sections | Done   | Sections 1–3 on Economic Insights          |
| Full CRUD linked to API data         | Done   | `inflation_notes` CRUD                     |
| Authentication                       | Done   | Fortify, verification, 2FA, passkeys       |
| Responsive design and interactivity  | Done   | Tailwind breakpoints, dialogs, calculators |
| Performance report                   | Done   | `docs/PERFORMANCE.md`                      |
| QA documentation                     | Done   | `docs/QA-CHECKLIST.md`                     |

---

## Setup

### Requirements

- PHP 8.3+
- Composer
- Node.js 22+ and npm (or pnpm)
- PostgreSQL 14+

### Installation

```bash
composer install
cp .env.example .env        # Windows: copy .env.example .env
php artisan key:generate
```

Create the PostgreSQL database named in `.env`:

```sql
CREATE DATABASE budgetwise;
```

Then migrate and build:

```bash
php artisan migrate --seed
npm install
npm run dev
```

Visit `http://localhost:8000`, register an account, and verify your email (the local mailer writes to `storage/logs/laravel.log`).

For a production-style asset build:

```bash
npm run build
php artisan serve
```

### Environment notes

- `.env.example` is configured for PostgreSQL on `127.0.0.1:5432` with database `budgetwise`.
- Update `DB_USERNAME` and `DB_PASSWORD` to match your local PostgreSQL installation.
- The test suite uses in-memory SQLite by default (see `phpunit.xml`) so it can run without touching the development database.
- If your PHP build does not include `pdo_sqlite`, run the tests against a PostgreSQL test database instead:

```powershell
$env:DB_CONNECTION='pgsql'
$env:DB_HOST='127.0.0.1'
$env:DB_PORT='5432'
$env:DB_DATABASE='budgetwise_test'
$env:DB_USERNAME='postgres'
$env:DB_PASSWORD='your-password'
php artisan test
```

---

## Testing and quality checks

```bash
php artisan test        # 57 feature/unit tests
npm run types:check     # TypeScript
npm run check           # format, lint, and type checks
php vendor/bin/pint     # PHP formatting
```

API tests use `Http::fake()`, so they do not depend on the real World Bank service. They cover:

- successful API rendering;
- 24-hour caching (one HTTP request across two page loads);
- fallback data when the API fails;
- the empty state when no data is available;
- server-side pagination;
- notes create/read/update/delete;
- duplicate-year and invalid-year validation;
- ownership checks for update and delete.

Generate the performance numbers any time with:

```bash
php artisan insights:benchmark
```

---

## Project structure

```text
app/
  Console/Commands/BenchmarkInflationInsights.php  # performance measurement
  Http/Controllers/EconomicInsightController.php   # API page + pagination
  Http/Controllers/InflationNoteController.php     # API-linked CRUD
  Models/InflationNote.php
  Services/InflationDataService.php                # fetch, cache, fallback
database/migrations/
  2026_12_14_000001_create_inflation_notes_table.php
resources/js/pages/
  economic-insights/index.tsx                      # narrative, pagination, notes UI
tests/Feature/
  EconomicInsightsTest.php
  InflationNoteTest.php
docs/
  PERFORMANCE.md
  QA-CHECKLIST.md
```

---

## Group roles

Replace the names with your group members before submission.

| Role                         | Member | Responsibilities                                           |
| ---------------------------- | ------ | ---------------------------------------------------------- |
| Project Lead / QA Lead       | _Name_ | Coordination, testing, responsive checks, final validation |
| Technical Lead (Backend)     | _Name_ | Laravel, PostgreSQL, API integration, caching, auth        |
| Technical Lead (Frontend)    | _Name_ | React/Inertia, components, pagination, interactivity       |
| Documentation & Styling Lead | _Name_ | Report, README, UI consistency, responsive styling         |

---

## Demo flow

1. Register a new account and verify the email.
2. Show the dashboard summary, budgets, and recent transactions.
3. Add, edit, and delete a transaction.
4. Open **Economic Insights** and walk through sections 1–3.
5. Paginate the historical chart.
6. Add a note to a year, edit it, then delete it.
7. Show the fallback behavior by stopping the API request or using the test suite.

## Known limitations

- World Bank annual values may be revised; notes store the rate as a snapshot at the time they were written.
- National CPI is not a household-specific inflation measure, and the calculator is explicitly illustrative.
- The page uses server-side pagination rather than infinite scroll; this keeps the payload small and the behavior testable.
