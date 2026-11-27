# app/

Next.js 14 App Router routes and the Route Handler "backend".

- Server components by default; add `"use client"` only for hooks/interaction, and push it to the smallest leaf component.
- The dashboard lives ONLY at `app/(dashboard)/page.tsx`. Do NOT add `app/page.tsx` (re-export or otherwise): both would map to `/`, and `next start` then serves `/` from the route-group entry that has no client-reference manifest (`clientModules` undefined, 500). Never import into `(group)` folders via `@/`.
- Routes: `/` (dashboard), `/merchants/[id]`, `/disputes`. Call `notFound()` for unknown merchant ids.
- Mutations live in client components using React Query (see `api/AGENTS.md` for the server side).
- Providers (React Query, next-themes, Toaster) live in `app/providers.tsx` (client) and are mounted once in `layout.tsx`. Don't add providers elsewhere.
- `layout.tsx` owns the app shell (`SidebarProvider` sidebar + header, see `components/AGENTS.md`), the skip link and the single `<main id="main-content">` with an `@container/main` `max-w-7xl` padded wrapper. Pages must NOT render their own `<main>`, padding or max-width; wrap in a `<div>`/`<section>` and use exactly one `<h1>` (`PageHeader`). It also loads Inter via `next/font/google`.
- No inline `style={{}}` or hex colors in pages; use Tailwind + theme token utilities (`bg-muted`, `text-muted-foreground`, `rounded-md`).
- `/` renders dynamically (`(dashboard)/page.tsx` sets `force-dynamic` and reads `searchParams` for the transactions filters). If a build fails with `clientModules` undefined, `rm -rf .next` and rebuild.
- `/disputes` is `force-dynamic` too: statuses change via PATCH, and a prerendered page would serve stale rows and a stale sidebar badge after `router.refresh()`. Any page showing mutable seed data needs the same.
- Server components read seed data straight from `lib/data.ts` (no `fetch("http://localhost:...")`); client components that mutate or refetch go through `app/api/*` with React Query. The dashboard reads seed data on the server and passes props to `components/dashboard/*` client leaves; `TransactionsCard` refetches via `/api/transactions` (`hooks/use-transactions.ts`).
