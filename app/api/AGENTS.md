# app/api/

Route Handlers; the only backend. No external services.

- Keep handlers thin: validate input, call helpers in `lib/data.ts`, return typed JSON.
- Status codes: 400 for bad input, 404 for missing id, 200/2xx otherwise.
- `GET` merchants (list/one), transactions (filter + paginate), disputes; `PATCH` merchant payout schedule and dispute status.
- `GET /api/transactions` params: `status`, `merchantId`, `from`, `to` (YYYY-MM-DD), `page`, `pageSize` (default 5, max 100). Bad values return 400 `{ error }`; a page past the end is 200 with `transactions: []`. Logic lives in `lib/transactions.ts`.
- **STRETCH:** `GET /api/transactions/export` takes the same filters, ignores `page`/`pageSize`, and returns every matching row as `text/csv; charset=utf-8` (UTF-8 BOM, `Content-Disposition: attachment; filename="safepay-transactions[-…].csv"`, `Cache-Control: no-store`). Bad filters → 400 `{ error }`. Logic in `lib/transactions-csv.ts` + `filterTransactions`.
- `GET /api/disputes` optional `status` (`new | investigating | won | lost`, case-sensitive; empty = all). Any other value → 400 `{ error: "status must be one of: new, investigating, won, lost" }`. Guard is `isDisputeStatus` in `lib/disputes.ts`.
- `PATCH /api/merchants/[id]` body `{ payoutSchedule }` → 200 `{ merchant }` (`MerchantResponse`). Check order: 404 `{ error: "Merchant not found" }` (unknown id) → 400 `{ error: "Invalid JSON body" }` (malformed / non-object) → 400 `{ error: "payoutSchedule must be one of: daily, weekly, monthly, manual" }` → 500 test hook. Error bodies are typed `ApiError`.
- **Failure hook:** add `?simulateError=1` to a merchant PATCH to get 500 `{ error: "Simulated server error" }` without mutating (only after the 404/400 checks pass). Use it to demo optimistic-update rollback.
- `PATCH /api/disputes` body `{ id, status }` → 200 `{ dispute }` (`DisputeResponse`). Check order: 400 `{ error: "Invalid JSON body" }` (malformed / non-object) → 400 `{ error: "id is required" }` (missing / empty / non-string) → 400 `{ error: "status must be one of: new, investigating, won, lost" }` (case-sensitive) → 404 `{ error: "Dispute not found" }` → 500 test hook. Logic is `updateDisputeStatus` in `lib/disputes.ts`; won/lost stamp `resolvedAt` (re-resolving restamps), anything else clears it.
- **Failure hook:** `?simulateError=1` on a dispute PATCH → 500 `{ error: "Simulated server error" }` without mutating (only after the 400/404 checks pass). Use it to demo the disputes rollback.
- `ApiError` and `readJsonObject(request)` (JSON-object body or `null`) live in `lib/api.ts`; the merchant route re-exports `ApiError`.
- Tests that PATCH disputes mutate the shared in-memory seed: snapshot in `beforeEach`, restore in `afterEach`.
- Setting a dispute to resolved sets a resolution timestamp; reopening clears it.
- Mutations are in-memory per server process; never write back to `mock-api/*.json`.
- Make failures easy to trigger/test, since the UI relies on them for optimistic-update rollback.
