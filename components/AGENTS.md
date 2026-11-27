# components/

Reusable, typed UI.

- `Card.tsx`, `Meter.tsx`, `DataTable.tsx`: generic primitives. Keep them generic (typed props/generics), no merchant-specific logic inside.
- `StatusBadge.tsx`, `PageHeader.tsx`, `EmptyState.tsx`, `ErrorState.tsx`, `FormattedDate.tsx`: shared building blocks every page uses (see below). Use them; don't re-style status pills or empty states per page.
- `PendingLink.tsx`: client `next/link` wrapper for internal nav links. Plain left-click runs `router.push` in `useTransition` (Next 14 has no `useLinkStatus`) and sets `data-pending` + `aria-busy` on the anchor until the route commits; modifier/middle clicks, non-`_self` targets, `defaultPrevented` and same-URL clicks fall through to Link. Props: `Link`'s, with a string `href` and `children` as nodes or `({ pending }) => nodes`. Default style dims after 150ms (no flash on instant navs); `PendingSpinner` (Loader2, `motion-reduce:animate-none`) is for swapping an icon. Use it for internal links that change route; keep plain `Link` for same-page/query links.
- `app-shell/`: sidebar + header + breadcrumb used once by `app/layout.tsx`.
- `dashboard/`: leaves of the `/` page (KPIs, transactions table, merchant lookup); see `dashboard/AGENTS.md`.
- `ui/`: shadcn/ui generated components. Add via `npx shadcn@latest add <name>`; edit sparingly (see `ui/AGENTS.md`).
- Use a shadcn primitive first; write a custom one only if none fits.
- Compose classes with `cn()` from `@/lib/utils`. Colors come from theme tokens, never ad-hoc hex values or Tailwind palette colours (`bg-green-100`, `text-gray-500`).
- Accessibility: semantic elements, aria attributes, visible keyboard focus, `size-3.5 aria-hidden` on decorative icons.
- Components are server components unless they need hooks/interaction.
- Ids (`mrc_001`, `txn_1003`) are `font-mono text-xs`; numeric cells/KPIs are `tabular-nums`.

## Status vocabulary (`StatusBadge.tsx`)

One component for every status on every page. Icon + label + tone, so colour is never the only signal.

- `StatusBadge({ tone, icon, label, className? })`: `tone` is `"success" | "warning" | "danger" | "info" | "neutral" | "outline"`, `icon` a lucide component (not an element).
- `TransactionStatusBadge({ status, className? })`, `MerchantStatusBadge({ status, className? })`, `DisputeStatusBadge({ status, className? })`, `RiskBadge({ risk, className? })`, `NewMerchantBadge({ className? })`. Show `NewMerchantBadge` **in addition to** the status badge when `totalVolume === 0`.
- Exported lookup tables (`transactionStatusMeta`, `merchantStatusMeta`, `riskMeta`, `disputeStatusMeta`, `newMerchantMeta`, each `{ tone, label, icon }`) for building e.g. select items that render the same pill.
- Unknown values fall back to neutral with the raw value as label; never crash.
- Seed JSON types are widened to `string` by TypeScript, so the `status` props accept any string at compile time. The tables are the source of truth for valid values.
- Ink-on-soft pairs (`bg-success-soft text-success-ink`, ...) are the only way to render status text. Raw `text-success`/`text-danger` fail AA on white; use them for dots, icons and bar segments only.

## `PageHeader` / `EmptyState` / `ErrorState`

- `PageHeader({ title, trail?, description?, actions?, meta?, className? })`: the page's single `<h1>`. `trail` (`{label, href}[]` of ancestor pages) renders a `nav aria-label="Breadcrumb"` of muted links before the title, which sits in the `aria-current="page"` item, so the heading doubles as the breadcrumb. `meta` is a wrapped row under the title (ids, badges, contact). Server component.
- `EmptyState({ icon, title, description?, action?, className? })`: centred; `icon` is a lucide component, `action` a node (usually a `Button`). Also works as `DataTable`'s `emptyState`. Server component.
- `ErrorState({ title, description?, onRetry?, className? })`: `Alert variant="destructive"` with `role="alert"` and a Retry button (hidden without `onRetry`). Client component.
- `FormattedDate({ value, variant?: "date" | "datetime", className? })`: `<time dateTime>` around `formatDate`/`formatDateTime` (UTC). Em dash (no `<time>`) for missing values.

## `Card` / `MetricCard` (`Card.tsx`)

Server component. KPI/metric card on `@/components/ui/card` (tinted `bg-muted/40`, hairline border, no shadow, `rounded-lg`, `py-4 gap-3`, `px-4`).

- **Anatomy:** header row (plain `size-4` icon + muted title, then the `info` tooltip, then the `href` arrow-up-right link) → value row (`text-[1.75rem]` value on the left; the `visual` and the trend chip are right-aligned on the same row and wrap under the value when narrow) → a bottom cluster (`mt-auto`) of the meta row (`trendCaption` and/or `helperText`) then `footer`. Extra height from a grid stretch sits between the value and that cluster, so cards stay equal height without a blank band under the last line.
- **Props:** `title`, `value` (`React.ReactNode`), optional `helperText`, `trend` (`direction`, `label`, optional `tone`), `trendCaption` ("vs last month"), `icon` (pass a bare lucide element with `aria-hidden`; the tile sizes it to `size-4`), `iconTone` (`neutral` default, `success`, `warning`, `danger`, `info`: tints the icon with the raw status colour, no tile), `info` (needs a `TooltipProvider` ancestor), `href` + `hrefLabel` (link name defaults to `Open {title}`), `visual`, `footer`, `className`, `headingLevel` (`"p"` | `"h2"` | `"h3"` | `"h4"`, default `"p"`).
- Trend is a chip (`bg-*-soft text-*-ink`, arrow `size-3`, sr-only "Up"/"Down"/"Unchanged"). Keep titles self-explanatory and skip filler `helperText`; put definitions in `info`.
- **Exports:** `Card`, `MetricCard` (alias), `CardProps`, `CardTrend`, `CardIconTone`.

## `Meter` (`Meter.tsx`)

Server components for ratios from real data. The seed has no history, so no sparklines or fake time series.

- `TickMeter({ value, max, ticks = 20, tone = "info", label })`: a row of `w-1 h-6` bars, `round(value / max * ticks)` filled (a non-zero value always lights at least one; `max <= 0` renders all empty). `role="meter"` with `aria-valuemin/max/now` and `aria-label`. Not used on the dashboard KPI cards any more (the ratio bars read as unlabelled decoration); kept as a tested building block.
- `SegmentBar({ segments: { key, label, value, tone }[], label, showLegend = true, compact?, legendExtra? })`: proportional bar (`role="img"`, `aria-label` = `label`, zero segments skipped) plus a text legend carrying the same data. Segment widths are the one legitimate inline `style`. `compact` tightens the legend to one line (count then label); `legendExtra` appends a middot item (e.g. "1 with no volume yet"). Pass `showLegend={false}` to use the bar in a KPI `visual` slot.
- `SegmentLegend({ segments, extra?, compact? })`: the legend on its own, for a KPI meta row when the bar is in `visual`.
- `tone`: `info` (primary), `success`, `warning`, `danger`, `neutral`. Raw status colours here are for fills only, never text.

## `DateRangePicker` (`DateRangePicker.tsx`)

Client. shadcn `Popover` + `Calendar mode="range"` behind an outline `Button`. Controlled: `value` / `onChange` use `{ from?, to? }` as `YYYY-MM-DD` strings (parsed at local midnight, so no UTC day shift). Props: `label` (button aria-label), `placeholder`, `className`. Shows "Clear dates" when a range is set.

## `DataTable` (`DataTable.tsx`)

Client component (`"use client"`) because pagination passes `onPageChange` callbacks from client parents.

- **`Column<T>`:** `id`, `header`, `cell(row)`, optional `align`, `className` (body cells), `headerClassName` (repeat responsive hiding like `hidden md:table-cell` on both), not tied to `keyof T`.
- **Props:** `columns`, `rows`, `getRowId(row)` (required), optional `caption`, `captionVisible`, `isLoading`, `loadingRowCount`, `emptyState` (default `"No results."`; pass an `EmptyState`), `pagination` (`page`, `pageSize`, `total`, `onPageChange`), `className`.
- Header `h-10 bg-muted/50 text-xs font-medium text-muted-foreground`; rows `h-12 hover:bg-muted/50`; right-aligned columns get `tabular-nums`.
- Pager: "Showing a–b of N", "Page X of Y", numbered page buttons from `sm` up (first, last, window around current, `…` gaps; `aria-label` "Page N", `aria-current="page"`), Previous/Next with chevrons (`h-11 sm:h-9`, side-by-side full width on mobile). Buttons keep `aria-label` "Previous page"/"Next page".
- Loading sets `aria-busy` on the table and renders skeleton rows; empty rows render a single full-width cell.

## App shell (`app-shell/`)

`app/layout.tsx` composes: `AppShell` (client, owns `SidebarProvider` open state) → `AppSidebar` (server) + `SidebarInset` → `AppHeader` (sticky strip: toggle + search) → `<main id="main-content">` → `@container/main` wrapper (`max-w-7xl`, `p-4 sm:p-6 lg:p-8`) → page. Pages render inside that wrapper: **no `<main>`, no own padding or max-width**.

- `AppSidebar({ openDisputes, merchantNames, merchantStatuses })`: Safepay logo header (provided `safepay-logo-primary.svg`, unmodified; unmodified mark in icon rail), no collapse button (collapse via the `AppHeader` toggle, the rail or Ctrl/⌘ B); search lives in `AppHeader` (`MerchantSearch`, ⌘K / Ctrl+K `CommandDialog`), `SidebarNav` (Workspace group; raised white active pill; disputes count `bg-danger-soft`), `SidebarRecentMerchantsFromStore` → `SidebarRecentMerchants` (empty line when no recents), footer "Demo data · in-memory", rail.
- Sidebar open state: open ≥1024px, icon rail 768–1023px (unless the user's saved choice cookie says otherwise), Sheet drawer <768px.
- `SidebarProvider` also provides the `TooltipProvider`, so `Tooltip` works anywhere under the layout without its own provider.
- **Breadcrumb:** there is no breadcrumb in the header strip. `PageHeader`'s `trail` prop makes the page heading the breadcrumb; the merchant page passes `[{ label: "Dashboard", href: "/" }]` before the merchant name, so no name map is needed. `merchantNames` in the layout now only feeds the sidebar's recent list.
- `getCrumbs(pathname, merchantNames)` (exported from `AppBreadcrumb.tsx`) is the pure route → trail mapping, covered by tests.
