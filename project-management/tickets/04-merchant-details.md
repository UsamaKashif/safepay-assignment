# 04: Merchant details (read)

**What to build:** Visiting `/merchants/[id]` shows the merchant's KPIs, risk indicators and recent payouts. An unknown id shows a friendly not-found state.

**Blocked by:** 01

**Status:** done

- [x] `GET /api/merchants/[id]` returns the merchant, or `404` for an unknown id
- [x] KPI cards for total volume, monthly growth (negative growth shown clearly), pending payout and payout schedule
- [x] Risk indicators for `watch`, `suspended` and new merchants, plus `riskRating` and notes, using accessible alert styling that doesn't rely on color alone
- [x] A recent payouts list. The seeds have no payout history, so pick a source (e.g. derive it from settled transactions) and record the choice in the README addendum
- [x] Merchants with no volume or no payouts show an empty state
- [x] An unknown id renders a not-found state (`notFound()` or equivalent) with a link back to the dashboard
- [x] Data is read through `lib/data.ts` helpers, not by fetching `localhost` from a server component
- [x] Matching `DELIVERABLES.md` items ticked
