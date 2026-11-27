# Safepay Frontend Assignment

Welcome to Safepay’s take-home project. Build a **Merchant Snapshot** tool in Next.js 14 + React/TypeScript that can be completed in about one focused day.

---

## Scenario
Safepay’s merchant success team wants a quick way to assess merchant health, track payouts, and manage disputes. Your app should deliver this overview using modern Next.js patterns.

---

## Tech Requirements
- Next.js 14+ with the App Router
- React + TypeScript
- Styling via Tailwind CSS, CSS Modules, or Styled Components
- Node.js 18+
- At least one automated test (Jest, React Testing Library, or Playwright)
- Use the bundled mock data/API routes; no external backend

---

## Deliverables
1. **Functional App** with the required routes and data interactions
2. **Reusable Components** (cards, tables, forms)
3. **State Management** using Context, Zustand, React Query/SWR, or similar
4. **Branding** that uses provided Safepay theme tokens & logos
5. **README Addendum** (see `docs/submission-template.md`) for setup, assumptions, trade-offs
6. **Automated Test** covering a key API route/hook/component
7. **Clearly marked stretch work** (if attempted)

---

## Data & API
- `mock-api/` supplies JSON seeds for merchants, transactions, and disputes. These include active, watchlist, suspended, and new merchants, plus edge cases like failed/manual-review transactions and resolved disputes.
- Serve data via Next.js Route Handlers (`app/api/*`). Helper utilities are in `lib/data.ts`.
- `public/branding/` contains Safepay SVG assets (primary, dark, and mark variants).

---

## Required Routes
- **Dashboard (`/`)**: Aggregate metrics, paginated/filterable transactions, recent merchant lookup card.
- **Merchant Details (`/merchants/[id]`)**: KPIs, risk indicators, recent payouts, and an optimistic payout schedule form (`PATCH /api/merchants/[id]`).
- **Disputes (`/disputes`)**: Dispute list, inline status changes with optimistic updates, resolution timestamps.

---

## Stretch Ideas (Optional)
- Dark mode toggle using theme tokens
- CSV export for filtered transactions
- Type-ahead search for merchants/disputes
- Responsive polish beyond basics

---

## Evaluation Rubric
Reviewers look at: correctness, code structure, data/state handling, UI/UX polish & accessibility, testing depth, and communication clarity. See `docs/evaluation-rubric.md` for scoring details.

---

## Suggested Timeline
1. 0.5h – Review brief and data
2. 3h – Build core pages + data fetching
3. 1.5h – Implement filters, optimistic flows
4. 1h – Brand styling & responsiveness
5. 1h – Tests, cleanup, documentation

---

## Submission Checklist
- [x] App runs with `npm install` + `npm run dev`
- [x] README addendum completed
- [x] Mock data & utilities present
- [x] Required pages functional
- [x] Tests pass (`npm test` or `npm run test:e2e`)
- [x] Safepay branding assets used
- [x] Stretch work marked clearly (if any)

---

## What to Submit
1. Repo link or zipped project
2. Optional Loom/video (<3 min) covering decisions
3. Notes on validation steps (tests/manual QA)
4. Feedback on the assignment

---

## Local Dev Tips
- Default dev server port is 3000. If in use, run `PORT=3001 npm run dev`.
- The dashboard is `app/(dashboard)/page.tsx` only; there is deliberately no `app/page.tsx` (a second `/` route breaks `next start`). Never import into route-group folders via the `@/` alias.

Good luck—make the Merchant Snapshot shine!

---

## Submission Addendum

### Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # 32 suites, 352 tests
```

### Requirements checklist

Every required item, and where it lives:

| Requirement | Where |
|---|---|
| Dashboard metrics from mock data | `app/(dashboard)/page.tsx`, `lib/metrics.ts`, `components/dashboard/DashboardKpis.tsx` |
| Transactions table: pagination + filters (status, merchant, date range) | `components/dashboard/TransactionsCard.tsx`, `components/DataTable.tsx`, `GET /api/transactions` |
| Recent merchant lookup card (shared state, persists across routes) | `components/dashboard/RecentMerchantCard.tsx`, `lib/recent-merchants.ts` (Zustand + localStorage) |
| Merchant KPIs, risk indicators, recent payouts | `app/merchants/[id]/page.tsx`, `components/merchant/*` |
| Payout schedule: optimistic update, rollback, error toast | `hooks/use-merchant.ts`, `PATCH /api/merchants/[id]` |
| Unknown merchant id | `app/merchants/[id]/not-found.tsx` (API returns 404) |
| Disputes list, inline status change: optimistic update + rollback | `components/disputes/DisputesView.tsx`, `hooks/use-disputes.ts`, `PATCH /api/disputes` |
| Resolution timestamp set on resolve (cleared on reopen) | `lib/disputes.ts` (`applyStatusChange`, shared by API and client) |
| Seed edge cases: watch / suspended / new merchants, failed and manual-review transactions, resolved disputes, zero-volume merchant | Status badges, alerts and empty states across all pages |
| Safepay branding | `styles/theme.ts` → CSS variables (`styles/theme-vars.ts`), logos in the sidebar and favicon via `next/image` |
| Accessibility | Skip link, one `<h1>` per page, labelled sections and controls, visible focus rings, responsive layout |
| Automated tests | `tests/` (API routes, hooks, components, helpers) |

## Architecture Overview

- **Routes:** `/`, `/merchants/[id]` (with `loading` and `not-found`) and `/disputes`. All three pages are **server components** that read data through `lib/data.ts` and pass plain props to small client components.
- **API:** 4 Route Handlers in `app/api/*` are the only backend. They validate input and return 400 or 404 on bad requests.
- **Domain logic** is plain TypeScript in `lib/` (`transactions`, `metrics`, `disputes`, `merchant`, `format`). It is unit-tested and shared by the API and the UI.
- **Server state:** TanStack React Query hooks in `hooks/` (`use-transactions`, `use-merchant`, `use-disputes`).
- **Client state:** one Zustand store (`lib/recent-merchants.ts`) for recently viewed merchants, persisted to localStorage.
- **UI:** shadcn/ui plus a few shared, typed building blocks (`Card`/`MetricCard`, `SectionCard`, a generic `DataTable`, `StatusBadge`, `PageHeader`, `EmptyState`, `ErrorState`) inside one app shell (collapsible sidebar with the Safepay logos).

## Mock Data & API
- All data is served by Route Handlers under `app/api/*` that read the seeds through `lib/data.ts`; mutations are in-memory per server process.
- `GET /api/merchants/[id]` returns `{ merchant }` or 404 `{ error }`.
- Recent payouts: the seeds have no payout history, so the merchant page derives "recent payouts" from the merchant's settled (`succeeded`) transactions, newest first, max 10 (`getSucceededTransactionsForMerchant` in `lib/merchant.ts`). Trade-off: a real payout batches many settled transactions; one row per settled transaction is a stand-in until a payouts endpoint exists.
- Empty states: zero-volume merchants, suspended merchants and merchants with no settled transactions each get their own empty-state message.
- Seed JSON files were **not changed**. Handler features: `GET /api/transactions` filters (`status`, `merchantId`, `from`, `to`, `page`, `pageSize`), `GET /api/transactions/export` (same filters, CSV download of every matching row), `GET /api/disputes?status=`, and a `?simulateError=1` flag on both PATCH routes (see below).

### Triggering the failure paths

- Merchant details page (`/merchants/[id]`): tick "Simulate server error" on the payout schedule card, then save. The PATCH goes to `/api/merchants/[id]?simulateError=1` and returns 500 `{ error: "Simulated server error" }` without changing data. The UI rolls back the optimistic schedule and shows an error toast.
- Disputes page (`/disputes`): tick "Simulate server error" above the table, then change any dispute's status. The PATCH goes to `/api/disputes?simulateError=1` (body `{ id, status }`) and returns 500. The row reverts to its previous status and resolved date, and an error toast names the dispute. Changes keep failing while the box is ticked.
- The 400/404 checks still run first: `PATCH /api/disputes` returns 400 for invalid JSON, a missing `id` or an unknown `status`, and 404 `{ error: "Dispute not found" }` for an unknown id. Example: `curl -X PATCH localhost:3000/api/disputes -H "Content-Type: application/json" -d '{"id":"dsp_601","status":"won"}'`.

## Key Decisions & Trade-offs
- **React Query + Zustand.** React Query handles server data: caching, refetching and the `onMutate` / `onError` / `onSettled` flow for optimistic updates with rollback. Zustand holds the one piece of client-only state (recent merchants). It is tiny, needs no provider and has built-in `persist`. The store keeps only merchant **ids**, so names and statuses always come from fresh server data.
- **Server/client split.** Pages are server components and read `lib/data.ts` directly (no HTTP call to itself), so the first paint already has data. `"use client"` is used only on interactive parts (table filters, forms, selects, the sidebar). Client fetching and mutations go through `app/api/*`.
- **Filters live in the URL.** Transaction filters and the page number are search params, so they survive a reload and can be shared as a link.
- **STRETCH: server-side CSV export.** `GET /api/transactions/export` uses the same filters as `/api/transactions` (status, merchantId, from, to; it ignores page/pageSize) and returns every matching row as a CSV download in one request. The Route Handler reuses `filterTransactions`, so the file always matches the filters across all pages. The dashboard button is a plain link, so no client JS assembles paged API results.
- **Pages that show mutable data are dynamic.** `/` and `/disputes` use `force-dynamic`, so a status change is never hidden behind a stale prerendered page.
- **Payouts derived from settled transactions.** The seeds have no payout data (see Mock Data & API).
- **In-memory mutations.** PATCH changes last until the server restarts; the JSON files are never written.
- **One status rule shared by the API and the client.** `applyStatusChange` sets `resolvedAt` on won/lost and clears it on reopen, so the optimistic row always matches what the server returns.
- **Theme tokens as a `<style>` tag, not an inline style (STRETCH dark mode).** The tokens used to be an inline `style` on `<html>`, which a `.dark` class can't override. `getThemeCss()` now emits light values on `:root` and dark values on `.dark` from `styles/theme.ts`, so both palettes come from one source. The dark primary is a light violet, so text on it uses the dark background colour instead of white.
- **Pending link state via `useTransition`.** Next 14 has no `useLinkStatus` (15.3+), so `components/PendingLink.tsx` wraps `next/link` and runs `router.push` in `startTransition`, exposing `data-pending` / `aria-busy` on the clicked link until the route commits. It is a real anchor, so modified clicks and prefetching still work.
- **Recent merchant card.** The dashboard's recent merchant lookup card became a Merchants directory with the last-viewed merchant pinned first. It no longer duplicates the sidebar's Recent list but still meets the brief's "recent merchant lookup card" requirement.

## Design Decisions

The visual spec lives in `DESIGN.md` (product context in `PRODUCT.md`). The main choices:

- **Operate mode: precision over expression.** This is an ops tool, so the UI is dense, flat and calm. The brand shows up in details (primary purple on active/selected states, the Safepay logos, theme radii) rather than in decoration.
- **One token source.** All colour, radius and shadow come from `styles/theme.ts`, flow through `styles/theme-vars.ts` into `styles/global.css` and are exposed to Tailwind. Components use no hex/rgb literals and no Tailwind palette colours (`bg-green-100`, etc.).
- **Primary is reserved.** `#633CFF` is used only for primary buttons, the active nav item, selected tabs/toggles, links, focus rings and the "investigating" tone. It is never decorative.
- **Accessible status colours.** The raw success/warning/danger colours fail AA contrast as small text on white, so text uses a derived "ink" shade on a "soft" tint (`--success-ink` on `--success-soft`, and so on). The raw colour stays for dots, icons and bar segments.
- **One status vocabulary.** A single `StatusBadge` family covers transactions, merchants, risk and disputes. Every badge has an icon and a text label, so colour is never the only signal. Unknown values fall back to a neutral badge instead of crashing.
- **Flat surfaces, shadows only for floating layers.** Cards and tables use a hairline border and no shadow; shadows are kept for popovers, dialogs and sheets. Radii: cards 16px, inputs/buttons 8px, badges pill-shaped. `SectionCard` (muted tray plus inset white panel) frames transactions, merchants, payouts, risk, schedule and disputes.
- **Real data only in visuals.** `MetricCard` meters (`TickMeter`, `SegmentBar`) show real ratios from the seeds. There are no fake sparklines or invented time series.
- **App shell.** shadcn `Sidebar` (collapsible to an icon rail, Sheet drawer on mobile) with the Safepay logo SVGs used unmodified. The page heading doubles as the breadcrumb (`PageHeader trail`), and the header holds the sidebar toggle, global search and theme toggle. A skip link and `<main id="main-content">` are kept.
- **Merchants directory instead of a lone lookup.** The dashboard's "recent merchant" card is a searchable directory with the last-viewed merchant pinned first, so it complements the sidebar's Recent list rather than repeating it.
- **Typography.** Inter via `next/font`, a fixed type scale, `tabular-nums` for amounts and KPIs, and `font-mono text-xs` for ids. No eyebrows or kickers above headings.
- **Every state is designed.** Skeleton `loading.tsx` files shaped like the final layout, plus empty, filtered-empty, error (`ErrorState`) and not-found states, for each page.
- **Responsive and touch-friendly.** No horizontal page scroll from 320px up. Touch targets are at least 44px below `md`, container-query grids adapt to the available width, and the disputes table becomes a card list on small screens.
- **Motion is minimal.** Only 150–200ms colour/opacity transitions, no entrance animations, and `motion-reduce` is respected on skeletons.
- **Dark mode (STRETCH).** Light and dark palettes both derive from `styles/theme.ts`; see Stretch Work.

## Testing & Verification

Node 22.19.0, npm 10.9.3, Windows.

| Command | Outcome |
|---|---|
| `npm test` | ✅ 32 suites, 352 tests passed |
| `npm run lint` | ✅ No ESLint warnings or errors |
| `npx tsc --noEmit` | ✅ No type errors |
| `npm ci` + `npm run build` (fresh copy, no `node_modules`) | ✅ Compiled; 8 routes, no errors |
| `curl` smoke test of `/`, `/merchants/mrc_001`, `/disputes`, `/api/*` | ✅ 200; bad input → 400, unknown id → 404 |

**What the tests cover** (`tests/`): every API route (status codes and validation, including the STRETCH CSV export route), both optimistic mutations (success, rollback, toasts), the transactions hook, the main components (`DataTable`, `DisputesView`, `PayoutScheduleForm`, `RecentMerchantCard`, the sidebar) and the pure helpers in `lib/` (including the STRETCH CSV serializer). The STRETCH dark mode tokens and toggle are covered by `tests/theme-vars.test.ts` and `tests/theme-toggle.test.tsx`.

**Manual QA checklist** (the reviewer smoke test in `DELIVERABLES.md` §13):
1. `/`: change the filters and pages; the URL updates and survives a reload.
2. Open a merchant, change the payout schedule (it updates instantly), then tick "Simulate server error" and save again (it rolls back and shows a toast).
3. Go back to `/`; the merchant you just viewed is pinned in the Merchants card and the sidebar's Recent list.
4. `/disputes`: set a dispute to Won (a resolved date appears), reopen it (the date clears), then repeat with the simulated error (the row rolls back).
5. Visit `/merchants/nope` to see the not-found page; tab through a page to check the skip link and focus rings; resize to mobile width.
6. STRETCH dark mode: click the sun/moon button in the header (or Tab to it and press Enter). Every page switches to the dark palette and the sidebar shows the dark logo; reload and the choice is kept, with no light flash first.

## Stretch Work (Optional)
- **STRETCH:** Global merchant + dispute search, a ⌘K / Ctrl+K command palette in the header (`components/app-shell/MerchantSearch.tsx`, marked `STRETCH` in code). Merchants filter from server-provided props; disputes are fetched debounced (200 ms, abortable) from `GET /api/disputes?q=` (matches id, transaction, merchant id, reason, status via `searchDisputes` in `lib/disputes.ts`). Picking a dispute opens `/disputes?q=<id>`, which filters the list with a "Clear search" chip. Tests: `tests/api-disputes.test.ts`.
- **STRETCH:** CSV export for filtered transactions. `lib/csv.ts` provides a generic RFC 4180 serializer, `lib/transactions-csv.ts` builds transaction rows and filenames, `lib/transactions.ts` adds `filterTransactions`, and `GET /api/transactions/export` (`app/api/transactions/export/route.ts`) returns every matching row as a CSV download. The dashboard `TransactionsCard` adds an "Export CSV" link next to "Reset filters". Tests: `tests/csv.test.ts`, `tests/api-transactions-export.test.ts`, and new cases in `tests/dashboard-components.test.tsx`.
- **STRETCH:** Extra responsive polish: container-query layouts, a card list in place of the disputes table on small screens, a collapsible sidebar.
- **STRETCH:** Dark mode toggle using theme tokens. `next-themes` persists the choice, defaults to system and uses a class strategy with an inline script to avoid a flash on load; dark values come from `styles/theme.ts` via `styles/theme-vars.ts`, and the sidebar swaps to the dark logo. `components/app-shell/ThemeToggle.tsx` is a labelled, keyboard-operable header button with a tooltip; tests: `tests/theme-vars.test.ts` and `tests/theme-toggle.test.tsx`.

## Known Gaps
- **Light-mode muted contrast:** `muted-foreground` on `muted` is 3.92:1, below 4.5:1; avoid small muted text on `bg-muted`.
- **Dark sidebar mark:** the collapsed sidebar logo mark has a baked-in light tile, so it looks bright on the dark sidebar.
- **Dispute search:** matches on ids, reason and status only, not on merchant name (the palette already finds merchants by name).
- **Merchant not-found status code:** `/merchants/<unknown-id>` shows the not-found page, but in dev the HTTP status is 200 because the `loading` boundary streams first. The API itself returns 404.
- **No persistence:** mutations reset when the server restarts, as the brief intends.
- **No E2E tests:** there is no Playwright suite; coverage is Jest + React Testing Library.

## Feedback
- I did not record the optional Loom; decisions, trade-offs and gaps are written up above.
- A clear, well-scoped brief, and the seed data covers the interesting edge cases.
- The starter had syntax errors in a few files (`app/(dashboard)/page.tsx`, `app/api/disputes/route.ts`, `components/Card.tsx`), which cost some setup time.
- The brief asks for "recent payouts", but the seeds have no payout records, so candidates have to make up their own model. A small `payouts.json` would make submissions easier to compare.
