# components/app-shell/

Layout chrome: sidebar + top strip. Composed once from `app/layout.tsx`.

- `AppShell` — client `SidebarProvider` + responsive open defaults (cookie wins).
- `AppSidebar` — server; Safepay logo header (provided SVGs, unmodified), `SidebarNav`, `SidebarRecentMerchantsFromStore`, demo footer, rail. No collapse button and no search here: collapse via the header toggle, the rail or Ctrl/⌘ B.
- `ThemeToggle` — STRETCH: client light/dark flip (`next-themes`), ghost icon button in the header with Sun/Moon and tooltip; lives in `AppHeader` on the right (`ml-auto`).
- `AppHeader` — sticky `h-14` strip (`bg-card`, `border-b`) above `<main>`: `SidebarToggle` (always visible; drawer on mobile; tooltip shows Ctrl/⌘ B), separator, `MerchantSearch` on the left; `ThemeToggle` on the right. **No breadcrumb here**: pages render it as their heading via `PageHeader`'s `trail` prop (merchant page: `Dashboard › {name}`; top-level pages have a single crumb, so just the h1).
- `MerchantSearch` — client ⌘K / Ctrl+K `CommandDialog` (pages + merchants + unknown id + disputes). Disputes are fetched debounced from `/api/disputes?q=`; selecting one goes to `/disputes?q=<id>`, which `DisputesView` reads as `initialQuery`; trigger lives in `AppHeader`, icon-only below `sm`.
- `SidebarNav` / `SidebarRecentMerchants` — client active-route leaves. In the collapsed icon rail the recents stay visible as avatars only (name in the tooltip, watchlist/suspended as a dot on the avatar; the label and empty hint are hidden); links are `PendingLink`s (workspace items swap the icon for a spinner while pending; `aria-current` unchanged); share `sidebarNavItemClassName` from `SidebarNavStyles.ts`.

Do not add page padding or a second `<main>` here.
