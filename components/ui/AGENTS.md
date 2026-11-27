# components/ui/

shadcn/ui output (new-york style, see `components.json`).

- Generated code: add or update with `npx shadcn@latest add <component>`; avoid hand edits.
- If a tweak is needed, prefer wrapping the primitive in `components/` or adjusting theme tokens over editing here.
- Don't put app/domain logic in this folder.

## After running `shadcn add`

The CLI in this repo has quirks. Check each time:

- It may write `import { cn } from "@/lib/utils"` (an unrelated npm package) → change to `@/lib/utils` and `npm uninstall cn`.
- It may write hooks to a literal `@/hooks/` folder → move to `hooks/` (`@/hooks/*` is mapped in `tsconfig.json`).
- It pastes `hsl()`/`oklch()` colour variables and a `.dark` block into `styles/global.css` → delete them (tokens come from `styles/theme.ts`).
- It prompts before overwriting existing files; answer no (pipe `yes n`) unless you mean to.

## Deliberate edits to generated files (re-apply after a re-generate)

- `card.tsx`: `rounded-lg` + hairline border, no shadow, instead of `rounded-xl shadow-sm`.
- `button.tsx`, `input.tsx`, `select.tsx` (trigger), `sidebar.tsx`: `rounded-md` → `rounded-sm` (controls are 8px; `rounded-md` is 12px in this theme).
- `skeleton.tsx`: `bg-foreground/10` + `motion-reduce:animate-none`.
- `alert.tsx`: `destructive` uses `danger-soft/ink`; added a `warning` variant (`warning-soft/ink`). `Alert` defaults to `role="alert"`; pass `role="status"` for non-urgent notices.
- `sidebar.tsx`: `SidebarInset` renders a `<div>`, not `<main>` (the layout owns the single `<main>`).
- Theme: `--accent` is the soft primary tint (hover/selected surfaces), not the loud `primaryAccent` colour (see `styles/theme-vars.ts`).
- `badge.tsx` and `button.tsx` `destructive`: `text-white` → `text-primary-foreground` (maps to the theme surface colour, so no literal white). The raw `bg-destructive` fill is still ≈3.6:1 with that text; avoid it for small text or restyle with `danger-ink`.
- `dialog.tsx` and `sheet.tsx` overlays: `bg-black/50` → `bg-foreground/50` (theme text colour as the scrim).
- `kbd.tsx`: `cn` import is `@/lib/utils` (CLI may emit `cn` package).
- `tabs.tsx`: radii are concentric on the theme scale (track `rounded-md` 12px, trigger `rounded-sm` 8px, matching the 8px controls); the active trigger uses `bg-card text-primary shadow-sm`. `--muted` is a derived step darker than `--background` (`theme-vars.ts`), so the `TabsList` track is visible against the page.
