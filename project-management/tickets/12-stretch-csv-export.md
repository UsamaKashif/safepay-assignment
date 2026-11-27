# 12: STRETCH – CSV export of filtered transactions

**What to build:** From the transactions table, a user downloads a CSV of exactly the transactions that match the current filters, across all pages.

**Blocked by:** 03

**Status:** done

- [x] The export button respects the active filters and exports every matching row, not just the current page
- [x] The CSV is escaped correctly (commas, quotes) and has a header row and a sensible filename
- [x] A unit test for the CSV serializer
- [x] Marked **STRETCH** in the code and the README addendum
