# Project Management – Safepay Merchant Snapshot

**Goal:** meet every requirement in the root `README.md`, tracked item by item in `DELIVERABLES.md`. A ticket is done when its acceptance criteria are ticked and the matching `DELIVERABLES.md` lines are ticked too.

## How to work
- Each ticket in `tickets/` is a vertical slice (API → `lib/` helper → UI → test) that can be demoed on its own.
- Pick any ticket whose blockers are all **done**. Set its status to `in-progress`, then `done`.
- Keep the board below in sync with ticket statuses.

## Board

| # | Ticket | Blocked by | Status |
|---|---|---|---|
| 01 | [App shell & foundations](tickets/01-app-shell-and-foundations.md) | – | done |
| 02 | [Dashboard aggregate metrics](tickets/02-dashboard-aggregate-metrics.md) | 01 | ready-for-agent |
| 03 | [Transactions table: filters + pagination](tickets/03-transactions-table.md) | 01 | ready-for-agent |
| 04 | [Merchant details (read)](tickets/04-merchant-details.md) | 01 | ready-for-agent |
| 05 | [Payout schedule optimistic update](tickets/05-payout-schedule-optimistic-update.md) | 04 | ready-for-agent |
| 06 | [Last-viewed merchant shared state](tickets/06-last-viewed-merchant.md) | 04 | ready-for-agent |
| 07 | [Disputes list](tickets/07-disputes-list.md) | 01 | ready-for-agent |
| 08 | [Dispute status optimistic update](tickets/08-dispute-status-optimistic-update.md) | 07 | ready-for-agent |
| 09 | [Accessibility & responsive pass](tickets/09-accessibility-and-responsive.md) | 02–08 | ready-for-agent |
| 10 | [README addendum & submission](tickets/10-readme-addendum-and-submission.md) | 09 (+ any stretch taken) | ready-for-agent |
| 11 | [STRETCH: Dark mode toggle](tickets/11-stretch-dark-mode.md) | 01 | ready-for-agent |
| 12 | [STRETCH: CSV export](tickets/12-stretch-csv-export.md) | 03 | ready-for-agent |
| 13 | [STRETCH: Type-ahead search](tickets/13-stretch-type-ahead-search.md) | 03, 07 | done |

## Dependency graph

```
01 ─┬─ 02 ───────────────┐
    ├─ 03 ─┬─ 12*        │
    │      └─ 13* ◄─ 07  │
    ├─ 04 ─┬─ 05 ────────┼─ 09 ── 10
    │      └─ 06 ────────┤
    ├─ 07 ─── 08 ────────┘
    └─ 11*                         (* = stretch)
```

Once 01 is done, tickets 02, 03, 04 and 07 can run in parallel.

## Requirement coverage

| Requirement (root README) | Ticket(s) |
|---|---|
| Dashboard: aggregate metrics | 02 |
| Dashboard: paginated / filterable transactions | 03 |
| Dashboard: recent merchant lookup card | 06 |
| Merchant: KPIs, risk indicators, recent payouts | 04 |
| Merchant: optimistic payout schedule form (`PATCH /api/merchants/[id]`) | 05 |
| Disputes: list + resolution timestamps | 07 |
| Disputes: inline status change, optimistic | 08 |
| Reusable components (cards, tables, forms) | 01, 05, 08 |
| State management | 01 (React Query), 06 (Zustand) |
| Branding (theme tokens + logos) | 01, 09 |
| Automated test | 02, 03, 05, 08 |
| README addendum | 10 |
| Stretch work clearly marked | 11, 12, 13, 10 |

## Notes / decisions
- The installed Next.js is **14.2.x** (`package.json` has `^14.1.0`), but `CLAUDE.md` mentions `^16`. Code against the installed version (route `params` is a plain object).
- The seeds have no payout history, so ticket 04 derives "recent payouts" from other data. That decision is recorded in ticket 04 and in the README addendum.
- Mutations live in memory per server process. They don't write back to the JSON seeds.
