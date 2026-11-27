# 13: STRETCH – Type-ahead search for merchants and disputes

**What to build:** A user types part of a merchant name or a dispute reason or id and gets live suggestions that jump to the merchant or filter the disputes list.

**Blocked by:** 03, 07

**Status:** done

- [x] A debounced search input with accessible combobox semantics (`role="combobox"`, a listbox, arrow-key navigation, Enter / Escape)
- [x] Search is served through an API query param or a `lib/` helper, not by importing the seeds in the client
- [x] An empty-results state
- [x] Marked **STRETCH** in the code and the README addendum
