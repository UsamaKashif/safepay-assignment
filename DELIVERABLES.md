# Deliverables – Safepay Merchant Snapshot

Working checklist derived from `README.md`, `docs/evaluation-rubric.md`, `docs/reviewer-checklist.md`, `docs/submission-template.md` and `tests/README.md`. Tick items as they are completed.

---

## 1. Tech Requirements
- [x] Next.js 14+ with the App Router
- [x] React + TypeScript (typed components, props, API responses)
- [x] Styling via Tailwind CSS, CSS Modules, or Styled Components (pick one)
- [x] Node.js 18+
- [x] At least one automated test (Jest, React Testing Library, or Playwright)
- [x] Uses bundled `mock-api/` data and `app/api/*` Route Handlers only (no external backend)

---

## 2. Required Routes

### Dashboard `/`
- [x] Aggregate metrics (e.g. total volume, pending payout, active merchants) computed from mock data
- [x] Transactions table with **pagination**
- [x] Transactions **filters** (e.g. status, merchant, date range)
- [x] Recent merchant lookup card (backed by shared state, persists across routes)
- [x] `/` served by `app/(dashboard)/page.tsx` (no duplicate `app/page.tsx`: it broke `next start`; deviation from the starter note)
- [x] Edge cases handled: failed / manual-review transactions, merchants with no volume

### Merchant Details `/merchants/[id]`
- [x] KPIs for the merchant
- [x] Risk indicators (watchlist / suspended / new merchants)
- [x] Recent payouts list
- [x] Payout schedule form using **optimistic update** via `PATCH /api/merchants/[id]`
- [x] Error handling + rollback if the PATCH fails
- [x] Not-found / invalid id state

### Disputes `/disputes`
- [x] Dispute list
- [x] Inline status change with **optimistic update**
- [x] Resolution timestamps shown (set when resolved)
- [x] Error handling + rollback
- [x] Resolved disputes handled correctly

---

## 3. API & Data
- [x] Route Handlers in `app/api/*` (merchants, transactions, disputes, `PATCH /api/merchants/[id]`)
- [x] Use / extend helpers in `lib/data.ts`
- [x] Input validation and sensible status codes on API routes
- [x] Any seed data or handler changes documented in the addendum
- [x] Fix pre-existing syntax errors in the starter (`app/(dashboard)/page.tsx` – done, `app/api/disputes/route.ts`, `components/Card.tsx`)

---

## 4. Reusable Components
- [x] Card (metric / KPI)
- [x] Table (generic, with pagination, empty and loading states)
- [x] Forms (payout schedule, dispute status select)
- [x] Typed props, no duplicated markup across pages

---

## 5. State Management
- [x] Context, Zustand, React Query/SWR, or similar (pick one, justify it)
- [x] Server vs client component split is deliberate
- [x] Optimistic updates with rollback
- [x] Shared state (e.g. last viewed merchant) persists across routes

---

## 6. Branding
- [x] Safepay theme tokens applied (colors, typography, spacing)
- [x] Logos from `public/branding/` used (primary, dark, mark variants)
- [x] Responsive layout (mobile considered)
- [x] Accessibility: semantic headings, aria attributes, keyboard focus, color contrast

---

## 7. Automated Tests
- [x] At least one meaningful test covering a key API route, hook, or component
- [x] Tests live in `tests/` (RTL/Jest) or `tests/e2e` (Playwright)
- [x] `npm test` (or `npm run test:e2e`) passes
- [x] `package.json` scripts updated if extra suites added (n/a: no extra suites)

---

## 8. Stretch Work (optional – mark clearly as **STRETCH** in code/README)
- [x] Dark mode toggle using theme tokens (**STRETCH**)
- [x] CSV export for filtered transactions (**STRETCH**)
- [x] Type-ahead search for merchants/disputes (⌘K palette, disputes via `/api/disputes?q=`)
- [x] Responsive polish beyond basics

---

## 9. README Addendum (copy `docs/submission-template.md` into `README.md`)
- [x] **Architecture Overview** – routes, components, state
- [x] **Mock Data & API** – changes made to seeds/handlers
- [x] **Key Decisions & Trade-offs** – routing, caching, state library and why
- [x] **Testing & Verification** – commands run (`npm test`, `npm run lint`, manual QA) and outcomes
- [x] **Stretch Work** – what was attempted
- [x] **Known Gaps** – unfinished items / polish for later
- [x] **Feedback** – feedback on the assignment

---

## 10. Submission Checklist (from README)
- [x] App runs with `npm install` + `npm run dev`
- [x] README addendum completed
- [x] Mock data & utilities present
- [x] Required pages functional
- [x] Tests pass (`npm test` or `npm run test:e2e`)
- [x] Safepay branding assets used
- [x] Stretch work marked clearly (if any)

---

## 11. What to Submit
1. [x] Repo link or zipped project (exclude `node_modules`, `.next`)
2. [ ] Optional Loom/video (<3 min) covering decisions (skipped; the README addendum covers decisions)
3. [x] Notes on validation steps (tests / manual QA)
4. [x] Feedback on the assignment

---

## 12. Evaluation Rubric Self-Check (0–3 each)
| Area | What reviewers look for |
|---|---|
| Core Functionality | Metrics from mock data; table filter/pagination; merchant KPIs + payout flow; dispute status updates |
| Code Quality | Idiomatic Next.js 14 structure; reusable typed components; cohesive, documented API/data utilities |
| State & Data | Right use of server/client components and data lib; optimistic updates with rollback; shared state across routes |
| UI/UX & A11y | Consistent branding; responsive; headings, aria, keyboard focus |
| Testing & Tooling | Tests on critical flows; documented verification; CI/local scripts |
| Communication | Clear incremental commits; README explains assumptions, trade-offs, gaps; optional video |

## 13. Reviewer Smoke Test (what they will do)
1. `npm install` then `npm run dev` boots cleanly
2. Visit `/`, `/merchants/[id]`, `/disputes`
3. Exercise mock API routes in `app/api/*`
4. Inspect state management implementation
5. Run `npm test` and confirm a meaningful test exists
6. Check accessibility, responsiveness, Safepay theme alignment
7. Read README and commit messages

---

## Suggested Timeline (~7h)
| Step | Time |
|---|---|
| Review brief and data | 0.5h |
| Core pages + data fetching | 3h |
| Filters, optimistic flows | 1.5h |
| Brand styling & responsiveness | 1h |
| Tests, cleanup, documentation | 1h |

## Local Dev Tips
- Port in use: `PORT=3001 npm run dev`
- Re-export `(dashboard)` page with a relative path, not an alias.
