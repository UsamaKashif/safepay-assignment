# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Safepay merchant-success / ops staff (internal). They work on desktop and scan many merchants quickly. Their jobs: judge merchant health, spot risk (watchlist, suspended, failed or manual-review transactions), check payouts, and move disputes through their lifecycle.
- **Secondary:** the take-home reviewer. They judge correctness, structure, state handling, UI/UX polish, accessibility and communication (`docs/evaluation-rubric.md`).

## Product Purpose

Merchant Snapshot is a single internal tool to assess merchant health, track payouts and manage disputes. Success means an ops user can answer "is this merchant OK, and what needs my attention?" within seconds, and can act (change a payout schedule, change a dispute status) without leaving the page.

## Operating Context

- Three routes: Dashboard `/` (aggregate metrics, filterable and paginated transactions, recent-merchant lookup), Merchant details `/merchants/[id]` (KPIs, risk indicators, recent payouts, payout schedule form), and Disputes `/disputes` (list with inline status change and resolution timestamps).
- Desktop first, but mobile must work (responsive, no 2-D scrolling).
- Edits are expected to feel instant: optimistic updates, rollback on error, toast feedback.

## Capabilities and Constraints

- Next.js 14 App Router, React 18, TypeScript strict, Tailwind v4, shadcn/ui (new-york), React Query, Zustand, sonner.
- All data comes from in-memory mock JSON (`mock-api/`) served by `app/api/*` Route Handlers. There is no external backend.
- The seed data is tiny: 4 merchants, 6 transactions, 4 disputes. The UI must not fake depth it doesn't have (no time series, so no charts or sparklines; disputes have no amount).
- Terminology:
  - Merchant `status`: `active | watch | suspended`. Display `watch` as "Watchlist".
  - "New merchant" is derived from zero volume. It is not a stored status.
  - Risk: `low | medium | high`.
  - Payout schedule: `daily | weekly | monthly | manual`.
  - Transaction status: `succeeded | pending | refunded | failed | manual_review`.
  - Dispute status: `new | investigating | won | lost`. `won` and `lost` are resolved.
- Currency is PKR (`Rs 12,400`). Timestamps are UTC ISO strings.

## Brand Commitments

- Safepay tokens in `styles/theme.ts`: primary `#633CFF`, accent `#8E6BFF`, success, warning, danger, surface, background, text, plus radii 8/12/16. Never hardcode colours in components.
- Logos in `public/branding/`: primary (light bg), dark (dark bg), mark (favicon/avatar).

## Evidence on Hand

- The seed JSON in `mock-api/` is the only data. Do not invent merchants, amounts, charts, testimonials or benchmarks.
- Design research is in `project-management/design-research/01–03`.

## Product Principles

1. Attention first: surface what needs action (suspended, watchlist, failed, manual review, open disputes) before what is fine.
2. Honest data: show only what the seed supports, and render edge cases (zero volume, negative growth, resolved disputes) explicitly.
3. Act in place: status and schedule edits happen inline and feel instant, with visible rollback on failure.
4. Familiar over novel: this is an ops tool, so standard fintech patterns build trust faster than invention.

## Accessibility & Inclusion

WCAG 2.1 AA:
- semantic headings and landmarks
- visible keyboard focus
- colour never the only signal (icon + text on every status)
- ≥4.5:1 text contrast
- ≥44px touch targets on mobile
- respect `prefers-reduced-motion`
