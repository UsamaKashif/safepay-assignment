# 02: Dashboard aggregate metrics

**What to build:** Visiting `/` shows headline metrics computed from mock data (total volume, pending payouts, active merchants, plus anything else useful such as open disputes), served through the merchants API.

**Blocked by:** 01

**Status:** done

- [x] `GET /api/merchants` returns the typed merchant list through `lib/data.ts`
- [x] Aggregation lives in a pure, documented helper in `lib/`, not in the page
- [x] Dashboard renders the metrics with the Card component, formatted as currency or counts
- [x] Merchants with zero volume or zero pending payout don't break or skew the numbers; suspended merchants are excluded from "active"
- [x] The dashboard page is a server component; client code appears only where interaction needs it
- [x] Unit test for the aggregation helper passes with `npm test`
- [x] Matching `DELIVERABLES.md` items ticked
