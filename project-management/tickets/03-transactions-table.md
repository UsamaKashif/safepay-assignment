# 03: Transactions table with filters and pagination

**What to build:** On the dashboard, a user filters transactions by status, merchant and date range and pages through the results. Filters live in the URL, so they survive a refresh.

**Blocked by:** 01

**Status:** done

- [x] `GET /api/transactions` supports `status`, `merchantId`, `from`, `to`, `page` and `pageSize`, and returns rows plus pagination metadata (total, page, pageSize)
- [x] Invalid params (unknown status, bad date, non-numeric page) return `400` with a clear message
- [x] Filtering and paging logic lives in a `lib/` helper
- [x] Filter controls are labelled, keyboard-operable and synced to URL search params
- [x] The table uses DataTable with pagination, loading and empty ("no transactions match") states
- [x] Failed and manual-review transactions are visually distinct (status badges) and link to their merchant
- [x] A route handler test covers a filter, pagination and a 400 case
- [x] Matching `DELIVERABLES.md` items ticked
