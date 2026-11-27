# CLAUDE.md

Safepay **Merchant Snapshot** take-home: a Next.js App Router + React/TypeScript app for assessing merchant health, tracking payouts and managing disputes. Specs live in `README.md`, `DELIVERABLES.md` (working checklist) and `docs/`.

@AGENTS.md

> This project targets **Next.js 14** (App Router). Read the relevant guide in `node_modules/next/dist/docs/` (if present) before writing routing, data-fetching, caching or config code, and stick to Next 14 APIs. Heed deprecation notices.

## Subfolder AGENTS.md files

Subfolders carry their own `AGENTS.md` to guide agents (and double as documentation for humans). Before working in a folder, read its `AGENTS.md` if present; when adding or changing conventions in a folder, update that folder's `AGENTS.md` in the same change. Keep each one short, specific to that folder, and don't repeat what this file or the root `AGENTS.md` already says.

## UI & design rules

- **Use shadcn/ui components** (`components/ui`, add via `npx shadcn@latest add <component>`) when building any UI. Only write a custom component when no shadcn primitive fits.
- **Use the `/impeccable:impeccable` skill for all design work** (layout, styling, polish, critique).
- **For big design decisions** (new page layouts, dashboards, tables, navigation, key flows), look up references on **Mobbin** (Mobbin MCP: `search_screens`, `search_flows`, `search_sections`) before deciding. This is a web app, so search the web platform.

## Commands

```bash
npm install
npm run dev     # http://localhost:3000 (PORT=3001 npm run dev if busy)
npm run build
npm run lint
npm test        # Jest + React Testing Library (jsdom)
```

## Stack

- Next.js 14 App Router, React 18, TypeScript (strict), Node 18+
- Tailwind CSS v4 (`@tailwindcss/postcss`) + shadcn/ui (new-york, `components.json`; CSS entry `styles/global.css`), `lucide-react`, `class-variance-authority`, `tailwind-merge`/`clsx`, `sonner` (toasts), `next-themes`
- State/data: `@tanstack/react-query` (server data + optimistic updates), `zustand` (client state, e.g. last-viewed merchant)
- Tests: Jest + `@testing-library/react`, config in `jest.config.js` / `jest.setup.ts`
- Pick ONE styling approach (Tailwind). Don't add CSS Modules or Styled Components.

## Folder structure

```
app/
  layout.tsx                  Root layout (providers, branding, theme)
  (dashboard)/page.tsx        Dashboard  `/` (NO app/page.tsx: a duplicate "/" route breaks `next start`)
  merchants/[id]/page.tsx     Merchant details  `/merchants/[id]`
  disputes/page.tsx           Disputes  `/disputes`
  api/                        Route Handlers (the only "backend")
    merchants/route.ts            GET list
    merchants/[id]/route.ts       GET one, PATCH (payout schedule)
    transactions/route.ts         GET (filter + paginate)
    disputes/route.ts             GET, PATCH (status change)
components/
  Card.tsx, DataTable.tsx     Reusable primitives (keep generic + typed)
  ui/                         shadcn/ui components (generated; edit sparingly)
lib/
  data.ts                     Typed accessors over mock JSON (getMerchants/getTransactions/getDisputes)
  utils.ts                    `cn()` helper (shadcn alias `@/lib/utils`)
mock-api/                     JSON seeds: merchants, transactions, disputes. Source of truth, no external backend
styles/
  theme.ts                    Safepay theme tokens (colors, shadows, radii)
  global.css                  Tailwind entry + CSS variables derived from theme tokens
public/branding/              Safepay SVGs: primary (light bg), dark (dark bg), mark (favicon/avatar)
tests/                        Jest tests (Playwright E2E, if added, goes in tests/e2e)
docs/                         Assignment docs: rubric, reviewer checklist, submission template
learning/                     Personal notes; not part of the app
```

Import aliases (see `tsconfig.json`, `components.json`): `@/components/*`, `@/lib/*`, `@/styles/*`. Jest maps `@/*` to the repo root.

## Import rules

- **Folders with parentheses (route groups like `(dashboard)`) must be imported with a relative path, never an `@/` alias.** Next.js can't resolve alias imports into them. Don't add an `app/page.tsx` re-export; `/` is served by `(dashboard)/page.tsx` alone.
- Everywhere else, prefer the `@/` aliases (`@/components/*`, `@/lib/*`, `@/styles/*`) over deep `../../` paths.
- Import seed data only through `lib/data.ts` (`getMerchants`, etc.), never directly from `mock-api/*.json` in components or pages.
- Known gap: `lib/data.ts` imports `@/mock-api/*`, which `tsconfig.json` `paths` doesn't map (Jest does). If `tsc`/build complains, add `"@/mock-api/*": ["mock-api/*"]` to `paths`.

## Required by the README (do not skip)

**Routes**
- `/` Dashboard: aggregate metrics, paginated + filterable transactions, recent-merchant lookup card.
- `/merchants/[id]`: KPIs, risk indicators, recent payouts, payout schedule form with **optimistic update** via `PATCH /api/merchants/[id]` (with error handling + rollback; handle not-found id).
- `/disputes`: dispute list, inline status change with **optimistic update**, resolution timestamps (set on resolve), rollback on error.

**Data**
- Serve all data through Route Handlers in `app/api/*`; use helpers in `lib/data.ts`. No external backend.
- Handle seed edge cases: active / watchlist / suspended / new merchants, failed and manual-review transactions, resolved disputes, merchants with no volume.

**Quality bar** (from `docs/evaluation-rubric.md`)
- Reusable, typed components (cards, tables, forms); idiomatic Next.js structure.
- Right server/client split: server components by default, `"use client"` only where hooks/interaction are needed.
- Shared state (e.g. last-viewed merchant) persists across routes.
- Brand with `styles/theme.ts` tokens and the `public/branding/` logos (use `next/image` or inline SVG). Don't hardcode ad-hoc colors.
- Accessibility: semantic headings, aria attributes, keyboard focus, responsive layout.
- At least one automated test (API route, hook or component) that passes with `npm test`.
- Stretch work (dark mode, CSV export, type-ahead search, extra responsive polish) must be **clearly marked** as stretch in the README addendum.

**Submission**
- README addendum following `docs/submission-template.md`: Architecture Overview, Mock Data & API, Key Decisions & Trade-offs, Testing & Verification (commands + outcomes), Stretch Work, Known Gaps, Feedback.
- Tick items off in `DELIVERABLES.md` as they are completed.

## Conventions

- TypeScript strict; derive types from the seed data via `lib/data.ts` (`Merchant`, `Transaction`, `Dispute`) rather than redefining them.
- Mutations: React Query `useMutation` with `onMutate` (snapshot + optimistic write), `onError` (rollback + `sonner` toast), `onSettled` (invalidate).
- Use `cn()` for conditional class names; prefer shadcn/ui primitives in `components/ui` before writing new ones.
- Keep route handlers thin: validate input, call `lib/` helpers, return typed JSON with correct status codes (400/404 for bad input / missing id).
- Mock data is in-memory per server process; mutations don't write back to the JSON files.
