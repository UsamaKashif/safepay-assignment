# 07: Disputes list

**What to build:** Visiting `/disputes` shows every dispute with its merchant, reason, status chip and opened date, plus the resolution timestamp for resolved disputes.

**Blocked by:** 01

**Status:** done

- [x] `GET /api/disputes` returns typed disputes through `lib/data.ts`, with an optional `status` filter that returns `400` for an unknown status
- [x] The list is rendered with DataTable, with status chips for `new`, `investigating`, `won` and `lost`
- [x] Opened and resolved (`resolvedAt`) timestamps are shown in a readable format inside `<time>` elements
- [x] Resolved disputes (won / lost) display correctly, and the merchant name links to the merchant page
- [x] Empty and loading states
- [x] Matching `DELIVERABLES.md` items ticked
