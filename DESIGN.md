# Design – Safepay Merchant Snapshot

Binding visual spec for the UI pass. It is a synthesis of `project-management/design-research/01-dashboard-shell.md`, `02-merchant-details.md` and `03-disputes.md`. Read those for references and rationale; **this file wins where they disagree**. Product truth is in `PRODUCT.md`.

Mode: **Operate.** This is an ops tool, so precision and restraint matter more than expression. Brand lives in the details: the primary purple on active and selected states, Safepay logos, and theme.ts radii and shadow.

## UI pass 2 overrides (cards + sidebar)

Wins over §0–§7 where they differ. Source: `project-management/ui-pass-2-plan.md`; colour, radius and shadow still come from `styles/theme.ts`.

- **Sidebar (D3):** header shows the provided Safepay logo SVG exactly as supplied (primary wordmark; mark in the icon rail), with no wrapper card, added text, radius, ring or shadow; active item is a raised white pill (`bg-card shadow-xs ring-1 ring-sidebar-border text-foreground`, icon `text-primary`), not `bg-sidebar-accent text-primary`; collapse is an icon button in the header; footer is the muted "Demo data · in-memory" line.
- **MetricCard (D4):** icon tile + title + arrow-up-right `href` link (or info tooltip), big value + right-aligned `visual` slot, trend chip + muted `trendCaption`, optional footer. Keeps existing props; adds `iconTone`, `href`, `visual`, `trendCaption`.
- **Meter (D5):** `TickMeter` for pending-vs-volume and open-vs-all disputes, `SegmentBar` for merchant statuses; real data only, no fake sparklines or time series. Total volume has no meter.
- **SectionCard:** muted outer tray + inset white panel (`components/SectionCard.tsx`); header in the tray, content in the panel. Use for transactions, merchants, payouts, risk, schedule and disputes.
- **Dashboard merchant card (D1):** the "Recent merchant" card becomes a Merchants directory (filter by name/id, all merchants, status badge + pending payout); last-viewed merchant pinned first with a "Last viewed" tag. The sidebar keeps its Recent quick-jump list.

## 0. Scope of this pass

**UI only.** Build the shell, the shared components, and each page's layout with all its states, rendered from seed data read on the server through `lib/data.ts`.

**Do NOT** build any of these. Each belongs to a later ticket:
- React Query mutations, optimistic updates, PATCH calls
- URL-synced filters or API filtering/pagination
- the Zustand last-viewed store
- stretch features: dark mode, CSV, ⌘K

Interactive controls (status select, radio group, filters, pagination) must be fully built, accessible and **controlled** through props (`value` / `onValueChange` / `onSubmit`). A page may hold demo `useState` so the controls visibly work. Mark each such seam with `// TODO(ticket-NN): wire to …`.

## 1. Tokens (theme.ts is the only source)

All colour, radius and shadow come from `styles/theme.ts`, through `styles/theme-vars.ts` into `styles/global.css`. **No hex, rgb or oklch literals in components, and no Tailwind palette colours** (`bg-green-100`, `text-gray-500`, etc.).

- **Surfaces:** page `bg-background` (`#F5F6FA`). Cards, sidebar and popovers use `bg-card` (`surface`). Text uses `text-foreground` / `text-muted-foreground`.
- **Radii:** cards `rounded-lg` (16px), inputs/buttons/selects `rounded-sm` (8px), badges `rounded-md` (12px pill feel at small height) or `rounded-full`. Don't use `rounded-xl` (20px) anywhere.
- **Shadow:** keep the theme's look. Cards and tables are flat: a hairline `border`, no shadow. Reserve shadows for floating layers (popover, dialog, sheet).
- **Primary** (`#633CFF`) is reserved for:
  - primary buttons
  - the active nav item
  - selected tab/toggle
  - links
  - focus rings (`ring`, which is primaryAccent)
  - the "investigating"/info tone

  Never use it for decoration.

### 1.1 Derived tokens to add (in `global.css`, derived from theme vars, like `--border`)

The raw success, warning and danger colours fail AA contrast as small text on white. Keep the raw colour for dots, icons and bar segments. For text, use an "ink" shade on a "soft" tint:

```css
:root {
  --success-soft: color-mix(in srgb, var(--success) 12%, var(--card));
  --success-ink:  color-mix(in srgb, var(--success) 55%, var(--foreground));
  --warning-soft: color-mix(in srgb, var(--warning) 14%, var(--card));
  --warning-ink:  color-mix(in srgb, var(--warning) 50%, var(--foreground));
  --danger-soft:  color-mix(in srgb, var(--danger) 10%, var(--card));
  --danger-ink:   color-mix(in srgb, var(--danger) 60%, var(--foreground));
  --primary-soft: color-mix(in srgb, var(--primary) 10%, var(--card));
  --sidebar-accent: var(--primary-soft);
}
```

Expose each one in `@theme inline` as `--color-success-soft`, `--color-success-ink`, and so on.

**Sidebar tokens.** shadcn's sidebar needs `--sidebar`, `--sidebar-foreground`, `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border` and `--sidebar-ring`.
- Map them from theme tokens in `theme-vars.ts`, except `--sidebar-accent`, which is derived above.
- Add the matching `--color-sidebar-*` lines to `@theme inline`.
- **After any `npx shadcn add`, delete any `oklch(...)` defaults the CLI pastes into `global.css`.**

Verify every ink/soft pair is ≥4.5:1 with a contrast checker. If one fails, raise the ink mix percentage toward `--foreground`.

### 1.2 Browser surfaces

- `::selection` → `bg-primary-soft` / `text-foreground`.
- Numeric cells and KPI values use `tabular-nums`.
- Ids (`mrc_001`, `txn_1003`, `dsp_601`) use `font-mono text-xs` (it's data, not a costume).
- Focus: `focus-visible:ring-2 ring-ring ring-offset-2` on every interactive element.

### 1.3 Type

Inter (already named in `--font-sans`). **Load it with `next/font/google`** in `app/layout.tsx` and wire it to the `--font-sans` variable. It isn't loaded today.

Fixed scale:

| Use | Classes |
|---|---|
| Page h1 | `text-2xl font-semibold tracking-tight` |
| Section h2 | `text-base font-semibold` |
| Card titles | `text-sm font-medium` |
| Body / table | `text-sm` |
| Meta | `text-xs text-muted-foreground` |
| KPI value | `text-2xl font-semibold tabular-nums tracking-tight` |

No eyebrows or kickers above headings.

## 2. Status vocabulary (one component, every page)

`components/StatusBadge.tsx` exports a generic `StatusBadge({ tone, icon, label })` plus typed domain helpers: `TransactionStatusBadge`, `MerchantStatusBadge`, `RiskBadge`, `DisputeStatusBadge`.

Every badge renders: icon (lucide, `size-3.5`, `aria-hidden`), text label, `text-xs font-medium`, `px-2 h-6`, `inline-flex gap-1`. Colour is never the only signal.

Tone classes:

| Tone | Classes |
|---|---|
| success | `bg-success-soft text-success-ink` |
| warning | `bg-warning-soft text-warning-ink` |
| danger | `bg-danger-soft text-danger-ink` |
| info | `bg-primary-soft text-primary` |
| neutral | `bg-muted text-muted-foreground` |
| outline | `border border-border text-muted-foreground` |

| Domain | Value → tone · label · icon |
|---|---|
| Transaction | succeeded → success · Succeeded · CircleCheck; pending → neutral · Pending · Clock; refunded → outline · Refunded · Undo2; failed → danger · Failed · CircleX; manual_review → warning · Manual review · ShieldAlert |
| Merchant | active → success · Active · CircleCheck; watch → warning · Watchlist · Eye; suspended → danger · Suspended · Ban; *derived* new (totalVolume 0) → info · New · Sparkles (shown **in addition** to status) |
| Risk | low → success · Low risk · ShieldCheck; medium → warning · Medium risk · Shield; high → danger · High risk · ShieldAlert |
| Dispute | new → warning · New · CircleDot; investigating → info · Investigating · Search; won → success · Won · CircleCheck; lost → danger · Lost · CircleX |

Unknown values fall back to neutral with the raw value as the label. Never crash.

**Don't** add coloured left-border row accents. Badges carry the signal.

## 3. Shell

shadcn `SidebarProvider` + `Sidebar collapsible="icon"` + `SidebarInset`. This replaces `SiteHeader`/`MainNav`; delete them once nothing imports them.

UI pass 2 overrides this section: see "UI pass 2 overrides (cards + sidebar)" above for the workspace-card header, footer line and active-item styling (the sidebar collapse button was later removed; the top strip stays with the sidebar toggle and the global search on the left; the breadcrumb moved out of it into the page heading via `PageHeader trail`, see `components/app-shell/AGENTS.md`).

```
┌───────────────┬───────────────────────────────────────────────┐
│ [logo]        │ [☰] │ Dashboard / Merchants / Aurora Fashions  │ h-14 header, bg-card, border-b
│               ├───────────────────────────────────────────────┤
│ Dashboard  ◉  │                                               │
│ Disputes   2  │   <main id="main-content">  max-w-7xl         │
│               │   p-4 sm:p-6 lg:p-8, @container/main          │
│ Recent        │                                               │
│  AF Aurora…   │                                               │
│ Demo data ·…  │                                               │
└───────────────┴───────────────────────────────────────────────┘
```

- **Sidebar header:** `safepay-logo-primary.svg` used unmodified, linking to `/`; `safepay-logo-mark.svg` unmodified in the icon rail. Footer line: see override above. No sidebar collapse button: use the header toggle, the rail or Ctrl/⌘ B.
- **Workspace menu:**
  - Dashboard (`LayoutDashboard`) and Disputes (`Scale`). The Disputes item has a `SidebarMenuBadge` showing the open-dispute count, computed on the server from `lib/data`.
  - The active item uses `isActive` + `aria-current="page"`; raised white pill styling is defined in the UI pass 2 override above, not `bg-sidebar-accent text-primary`.
  - Merchant pages highlight Dashboard.
- **Recent group:**
  - Label "Recent merchants", `aria-label="Recent merchants"`.
  - It's a presentational `SidebarRecentMerchants({ merchants })` showing an initials `Avatar`, the name, and a link to `/merchants/[id]`. Empty-state line and avatar treatment: see override above.
  - For this pass, pass `[]`. Add `// TODO(ticket-06): feed from last-viewed store`.
- **Footer:** `SidebarRail` plus the compact muted "Demo data · in-memory" line; collapse lives in the header (see override above).
- **Header:** `SidebarTrigger` (`aria-label="Toggle sidebar"`), vertical `Separator`, then the global search (`MerchantSearch`), left-aligned. The breadcrumb is not in the header: the page heading is the breadcrumb (`PageHeader` `trail` prop): `Dashboard`; `Disputes`; `Dashboard › {merchant name}`.
- **Responsive:**
  - ≥1024px: sidebar open.
  - 768–1023px: icon rail by default.
  - <768px: Sheet drawer, which shadcn handles.
  - Menu items `h-11` inside the Sheet.
- **Keep the existing skip link.** `<main id="main-content" tabIndex={-1}>`.
- Keep `export const dynamic = "force-dynamic"` in the dashboard page.

## 4. Shared components (`components/`)

| Component | Notes |
|---|---|
| `PageHeader({ title, description?, actions?, meta? })` | h1 + muted description; actions right-aligned; wraps on mobile. |
| `MetricCard` (refresh existing `Card.tsx`) | Keep the API. Look: `border rounded-lg` (flat, no shadow), no `border-b` divider between header and body. Order: label (+ icon, right) → value → trend (`TrendingUp/Down/Minus`, success/danger/muted **ink** colours, with sr-only "up"/"down") → helper. Optional `footer` slot for a link. |
| `StatusBadge` family | §2. |
| `EmptyState({ icon, title, description, action? })` | Centred in its container: icon `size-8 text-muted-foreground`, `text-sm font-medium` title, one muted line, optional `Button`. Used for filtered-empty, no payouts, no recent merchant. |
| `ErrorState({ title, description, onRetry })` | shadcn `Alert variant="destructive"` + Retry button, `role="alert"`. |
| `DataTable` (extend, keep generic) | Header `h-10 text-xs font-medium text-muted-foreground`; rows `h-12`, `hover:bg-muted/50`. Support `Column.className` responsive hiding (`hidden md:table-cell`), which already works. Add a "Page X of Y" label. Prev/Next `h-11 sm:h-9`, full width on mobile. |
| `lib/format.ts` additions | `formatPercent(0.12)` → `+12.0%` (signed; `—` for null); `formatDate(iso)` / `formatDateTime(iso)` with **`timeZone: "UTC"`** (prevents a hydration mismatch), `en-GB` medium date; wrap in `<time dateTime>`. Unit tests in `tests/`. |

## 5. Pages

Each page: a server component that reads seed data via `lib/data.ts` and passes typed props to client leaves only where interaction exists.

### 5.1 Dashboard `/`

```
PageHeader: Dashboard — Portfolio health across all Safepay merchants.
[Alert (warning tone, only if any): "1 transaction in manual review · 1 merchant suspended"]
KPI grid  @container: grid-cols-1 @sm:grid-cols-2 @4xl:grid-cols-4
  Total volume  Rs 259,000  ▲ +1.0% (volume-weighted MoM, tooltip explains)
  Pending payouts  Rs 15,600  "Across N merchants"
  Merchants  4   segmented bar (bg-success / bg-warning / bg-danger, role="img" + aria-label)
                 legend: ● Active 2 ● Watchlist 1 ● Suspended 1 · "1 with no volume yet"
  Open disputes  2   footer link "Review disputes →"
Body grid: @5xl:grid-cols-[minmax(0,1fr)_20rem]  (rail is order-first below that width)
  Card "Transactions"  h2
    toolbar: ToggleGroup(type=single, aria-label="Filter by status"): All · Succeeded · Pending · Failed · Manual review · Refunded
             (overflow-x-auto on mobile, items h-9 / h-11 mobile, counts in muted text)
             Merchant <Label>+<Select>   From/To <Label>+<Input type=date>   [Reset] ghost button when dirty
    <p role="status">6 results</p>
    DataTable: Transaction (id mono + muted date on mobile) | Merchant (link) | Card (Visa ••2219, hidden md) | Date (hidden md) | Amount (right, tabular) | Status (badge)
    filtered-empty → EmptyState(SearchX, "No transactions match these filters", [Clear filters])
    pagination pageSize 5
  Card "Recent merchant"  h2
    combobox: Popover + Command "Find a merchant…" (search name/id, status badge per row, select → router.push)
    below: EmptyState "No merchant viewed yet" (TODO ticket-06 for last-viewed mini card: Avatar, name, id, status+risk, pending payout, [Open merchant →])
```

Build the last-viewed mini card as a presentational component now (`MerchantSummaryCard({ merchant })`) so ticket 06 only has to feed it. Show it in the empty position with the first seed merchant **only in a Storybook-like test**, not on the page.

Filtering in this pass: client-side `useState` over the seed rows passed in as props. `// TODO(ticket-03): URL params + /api/transactions`.

### 5.2 Merchant details `/merchants/[id]`

```
PageHeader: h1 {name}   meta: mrc_001 (mono) [copy icon button, aria-label="Copy merchant id", sonner toast]
            badges: MerchantStatusBadge + RiskBadge (+ New)   contact: owner · mailto email (truncate + title)
[Alert when watch (warning) / suspended (destructive): plain-language reason; include `notes` if present]
KPI grid 3: Total volume ("No processed volume yet" when 0) · Monthly growth (trend; "—" + "No volume to compare" when volume 0) · Pending payout ("Paid out on a {schedule} cycle")
grid lg:grid-cols-3 gap-4
  Card "Recent payouts" lg:col-span-2  — DataTable: Date | Reference (mono) | Amount (right) | Status badge
       derived: succeeded transactions for this merchant, newest first, max 10; caption "Derived from settled transactions"
       empty → EmptyState(Banknote, "No payouts yet", "Payouts appear once this merchant processes volume.")
  right column stack:
    Card "Risk indicators" — <dl> rows: Account status / Risk rating / Volume trend / Notes, each label + badge or text + one-line explanation
    Card "Payout schedule" — <form> <fieldset><legend> RadioGroup: Daily · Weekly · Monthly · Manual (each with one-line description), items h-11 on mobile
       [Save changes] primary, disabled until dirty, shows Loader2 + aria-busy when `isSaving` prop true
       Suspended merchant: helper text "Payouts are held while this merchant is suspended." (form still editable)
       // TODO(ticket-05): optimistic PATCH
Mobile order: header → alert → KPIs → risk → schedule → payouts.
```

Not-found: `app/merchants/[id]/not-found.tsx` + `notFound()` when the id is unknown. Show `EmptyState`(FileQuestion, "Merchant not found", "No merchant matches {id}" with the id in mono, [Back to dashboard]) inside the normal shell. Replace the current localhost fetch with `lib/data.ts`.

### 5.3 Disputes `/disputes`

```
PageHeader: Disputes — Track and resolve payment disputes across merchants.
Tabs (shadcn, as filter): All 4 · New 1 · Investigating 1 · Won 1 · Lost 1  (counts from full set; TabsList overflow-x-auto)
<p role="status">4 disputes</p>
desktop (hidden md:block): DataTable
  Dispute (mono) | Transaction (mono, muted) | Merchant (name link → /merchants/id) | Reason (truncate + title) | Status | Opened | Resolved
  Status cell = DisputeStatusSelect: shadcn Select whose TRIGGER is styled as the tone pill (+ ChevronDown), aria-label="Change status for dispute dsp_601"; items show the badge + helper ("Sets resolved date" for won/lost)
  Opened/Resolved: <time> formatDate; Tooltip with full UTC datetime; Resolved empty → "—" + sr-only "Not resolved"
mobile (md:hidden): <ul> of Cards — row1: id + status select; row2: reason (font-medium); row3: txn · merchant; row4: Opened … · Resolved …
filtered-empty → EmptyState("No {status} disputes", [Show all])
```

The status change uses local state in this pass: setting won/lost stamps `resolvedAt = now`, and reopening clears it. `// TODO(ticket-08): optimistic useMutation + rollback + toast`.

## 6. States checklist (every page)

- Loading: skeletons shaped like the final layout (`app/**/loading.tsx` where useful), with `motion-reduce:animate-none`.
- Empty, filtered-empty, and error (`ErrorState`).
- Hover, focus-visible and disabled on every control.
- 320 / 390 / 768 / 1024 / 1280px: no horizontal page scroll. A table may scroll inside its card.
- Touch targets ≥44px under `md`.
- Motion: 150–200ms colour/opacity transitions only. No entrance animations.

## 7. shadcn components to add (one command, run once by the foundations agent)

```bash
npx shadcn@latest add sidebar breadcrumb toggle-group tabs alert tooltip separator avatar label radio-group popover command
```

Then clean the `oklch` defaults (§1.1).
