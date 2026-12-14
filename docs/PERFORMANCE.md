# Performance Report — Economic Insights

## Objective

Measure the effect of two optimizations on the Economic Insights page:

1. **Caching** the World Bank response instead of fetching it on every request.
2. **Server-side pagination** of the annual series instead of sending every year to the browser.

## Environment

| Item        | Value                         |
| ----------- | ----------------------------- |
| Date        | December 14, 2026             |
| OS          | Windows                       |
| PHP         | 8.3.37                        |
| Laravel     | 13.17                         |
| Database    | PostgreSQL 17.6               |
| Cache store | database                      |
| Browser     | N/A — server-side measurement |

## Method

The measurement command is:

```bash
php artisan insights:benchmark
```

It performs the following steps:

1. Deletes the fresh and fallback inflation caches.
2. Times a **cold** `InflationDataService::get()` call. This includes the real World Bank HTTP request and the cache writes.
3. Times a second **warm** call, which reads the 24-hour cache.
4. Serializes the full 66-year series and a 10-year page to JSON and compares their byte sizes.

This isolates the data layer that the page depends on. It does not include browser rendering, Vite asset loading, or Inertia navigation, so it should be treated as a **server-side data retrieval benchmark**, not a full Web Vitals measurement.

## Results

| Measurement                      |      Result |
| -------------------------------- | ----------: |
| Cold request (API + cache write) | 1,350.54 ms |
| Warm request (cache read)        |     3.02 ms |
| Full-series JSON payload         |     2.77 KB |
| 10-year page payload             |     0.42 KB |
| Payload reduction                |       84.9% |

### Interpretation

- Caching removes roughly **99.8%** of the data-retrieval time after the first request (1,350.54 ms → 3.02 ms). The remaining time is a database-cache read.
- Server-side pagination reduces the JSON sent to the browser by **84.9%**. It also caps the number of rows rendered at once at ten.
- The cold number is network-dependent. On a faster connection it will be lower; on a slower one it will be higher. The warm number is much more stable.
- The full series is only 2.77 KB, so the payload win is modest in absolute terms, but it scales if more indicators or years are added and it keeps the React render small.

## Raw output

```text
BudgetWise - Economic Insights benchmark
Cache store: database
Years returned: 66

+-----------------------------------+-------------+
| Measurement                       | Result      |
+-----------------------------------+-------------+
| Cold request (API + cache write)  | 1,350.54 ms |
| Warm request (cache read)         | 3.02 ms     |
| Full-series JSON payload          | 2.77 KB     |
| Paginated JSON payload (10 years) | 0.42 KB     |
| Payload reduction                 | 84.9%       |
+-----------------------------------+-------------+

Cold includes the external HTTP request and is network-dependent. Warm reflects the 24-hour cache used by the insights page.
```

## Before/after summary

| Area                    | Before                     | After                                     |
| ----------------------- | -------------------------- | ----------------------------------------- |
| API calls per page load | 1 external call every time | 1 call per 24 hours                       |
| Data retrieval          | ~1.35 s cold               | ~3 ms warm                                |
| Data sent to React      | All 66 years               | 10 years + pagination metadata            |
| Browser work            | Render every year          | Render 10 rows                            |
| API outage behavior     | Error/empty page           | 30-day fallback, then a clear empty state |

## Reproduce

With PostgreSQL running and the app migrated:

```bash
php artisan insights:benchmark
```

To measure a cold request repeatedly, clear the cache keys first:

```bash
php artisan tinker --execute="Illuminate\Support\Facades\Cache::forget('philippines_inflation_data'); Illuminate\Support\Facades\Cache::forget('philippines_inflation_data_fallback');"
php artisan insights:benchmark
```

## Caveats

- The benchmark uses the real API, so results vary with network conditions.
- The 24-hour TTL is a product decision, not a measured optimum. It is justified by the annual nature of the indicator.
- The app uses server-side pagination, so each page change is a normal Inertia visit. This is intentional: it keeps URLs shareable and tests simple.
