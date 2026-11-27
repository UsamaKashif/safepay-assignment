# 09: Accessibility & responsive pass

**What to build:** All three routes work with a keyboard and a screen reader, look right from phone to desktop, and stay consistent with Safepay branding.

**Blocked by:** 02, 03, 04, 05, 06, 07, 08

**Status:** done

- [x] One `h1` per page, a logical heading order, and landmarks (`header`, `nav`, `main`)
- [x] Every form control has a label, icon-only buttons have an `aria-label`, and toasts and status changes are announced
- [x] Visible focus rings, and a full keyboard path through filters, pagination, forms and status selects
- [x] Color contrast meets WCAG AA, and status is never shown by color alone
- [x] The layout works at about 375px: tables scroll or collapse, metric cards stack, and the nav fits
- [x] Theme tokens and logos are used consistently, with no ad-hoc colors left
- [x] `npm run lint` is clean
- [x] Matching `DELIVERABLES.md` items ticked (§6 Branding)
