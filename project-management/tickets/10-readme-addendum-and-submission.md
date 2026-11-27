# 10: README addendum & submission

**What to build:** A reviewer can clone, run and assess the project from the README alone, and every item on the submission checklist is met.

**Blocked by:** 09 (and any stretch tickets taken on: 11, 12, 13)

**Status:** done (smoke-test walkthrough and zip left to the author)

- [ ] The README addendum follows `docs/submission-template.md`: Architecture Overview, Mock Data & API, Key Decisions & Trade-offs, Testing & Verification (commands and outcomes), Stretch Work, Known Gaps, Feedback
- [ ] Decisions are documented: the React Query + Zustand choice, the server/client split, the payouts data source and the in-memory mutations
- [ ] Stretch work is clearly labelled **STRETCH** in the README and in the code
- [ ] A fresh `npm install && npm run dev` boots cleanly, and `npm test`, `npm run lint` and `npm run build` pass, with the outcomes recorded
- [ ] The reviewer smoke test (`DELIVERABLES.md` §13) has been walked through manually
- [ ] All applicable `DELIVERABLES.md` items are ticked, and the zip or repo excludes `node_modules` and `.next`
