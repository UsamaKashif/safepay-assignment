# 06: Last-viewed merchant shared state

**What to build:** After a user opens a merchant, the dashboard's "Recent merchant" card shows that merchant with a link back to it. This persists across navigation and reloads.

**Blocked by:** 04

**Status:** done

- [x] A Zustand store (with `persist`) holds the last-viewed merchant(s)
- [x] The merchant details page writes to the store on view through a small client component; the page itself stays a server component
- [x] The dashboard's "Recent merchant lookup" card reads from the store and shows an empty state when no merchant has been viewed yet
- [x] The card offers a lookup (pick or enter a merchant id) that navigates to `/merchants/[id]`
- [x] No hydration mismatch warnings
- [x] A test for the store or the card
- [x] Matching `DELIVERABLES.md` items ticked (§2 recent merchant card, §5 shared state)
