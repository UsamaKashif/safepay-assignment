# 01: App shell & foundations

**What to build:** Every route renders inside a branded Safepay shell (logo, nav to Dashboard and Disputes) with the providers that later tickets rely on. The reusable Card and DataTable primitives are ready to use. This is a prefactor that makes every later slice easier.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Starter syntax errors fixed (disputes route handler, Card), and `app/page.tsx` re-exports the dashboard through the relative `./(dashboard)/page` path
- [x] `@/mock-api/*` resolves in `tsc` / `next build` (tsconfig paths), and `npm run build` passes
- [x] Root layout has a header with the Safepay logo from `public/branding/` (`next/image` or inline SVG), primary nav, and a skip-to-content link
- [x] React Query provider and sonner Toaster mounted once in a client providers component; the layout stays a server component
- [x] Card supports metric/KPI use (title, value, optional helper text or trend), has typed props, and is styled with theme tokens
- [x] DataTable is generic and typed, with header semantics, an empty state, a loading (skeleton) state and optional pagination controls
- [x] No inline `style={{}}` or ad-hoc hex colors left in pages; only Tailwind and theme tokens
- [x] Small RTL test for DataTable (renders rows, shows the empty state)
- [x] Matching `DELIVERABLES.md` items ticked (§1 Tech Requirements, §3 syntax fixes, §4 Card/Table)
