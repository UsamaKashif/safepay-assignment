# styles/

- `theme.ts`: Safepay design tokens (`colors`/`shadows` light, `darkColors`/`darkShadows` dark, shared `radii`). Source of truth for branding.
- `theme-vars.ts` / `global.css`: Tailwind v4 entry and CSS variables derived from those tokens.
- Change the look by editing tokens, not by hardcoding colors in components.
- Tailwind is the only styling approach: no CSS Modules or styled-components.
- Dark mode (STRETCH) is a `.dark` class set by next-themes (`attribute="class"`, default `system`). `darkColors` must keep exactly the same keys as `colors` (tested in `tests/theme-vars.test.ts`). Dark `primary` is light, so text on it is the dark `background` (not `surface`); don't assume white-on-primary.

## Token layers

1. `theme.ts` → `theme-vars.ts` sets shadcn semantic vars (`--background`, `--primary`, `--ring`, `--sidebar-*`, ...) inline on `<html>`.
2. `global.css` `:root` derives from those with `color-mix()`: `--border`, `--input`, and the status tints below.
3. `global.css` `@theme inline` exposes every var as a Tailwind colour (`bg-success-soft`, `text-danger-ink`, `bg-sidebar-accent`, ...).

`--accent` is mapped to the soft primary tint (not `primaryAccent`): shadcn uses it for hover/selected surfaces. `primaryAccent` is only `--ring` / `--sidebar-ring`.

## Status tints (derived in `global.css`)

Raw `success/warning/danger` fail AA as small text on white. Use the raw colour for dots, icons, bar segments; use `*-ink` on `*-soft` for text.

| Pair | Mix | Light | Dark |
|---|---|---|---|
| `foreground` on `background` | | 16.43 | 17.19 |
| `foreground` on `card` | | 17.75 | 15.70 |
| `muted-foreground` on `card` | | 4.97 | 6.89 |
| `muted-foreground` on `background` | | 4.61 | 7.55 |
| `muted-foreground` on `muted` | 92% bg | 3.92 (known gap, pre-existing) | 6.30 |
| `primary-foreground` on `primary` | | 5.80 | 6.24 |
| `primary` on `primary-soft` | 10% | 4.99 | 4.95 |
| `sidebar-foreground` on `sidebar` | 94% bg | 14.58 | 15.12 |
| `success-ink` on `success-soft` (card / page bg) | 55% / 12% | 5.46 / 5.09 | 9.01 / 10.12 |
| `warning-ink` on `warning-soft` (card / page bg) | 50% / 14% | 5.73 / 5.35 | 9.18 / 10.30 |
| `danger-ink` on `danger-soft` (card / page bg) | 60% / 10% | 6.55 / 6.09 | 7.81 / 8.68 |

Computed with a sRGB `color-mix` + WCAG relative luminance script. Earlier versions of this table listed 4.61 for `muted-foreground` on `muted`; that figure is actually on `background`. On the darker `muted` surface (tab track, bars) light mode is 3.92, so avoid small `text-muted-foreground` directly on `bg-muted`.

Ink on the soft tint mixed into the page background (a badge outside a card) is the second number in the status rows. Re-check, in both modes, with a contrast calculator whenever `theme.ts` colours or the mix percentages change; if a pair drops below 4.5:1, raise the ink mix toward `--foreground`, or tune the dark token in `theme.ts` first, or add a `.dark { --x-ink: ... }` override in `global.css`.

## Rules

- No hex/rgb/oklch literals in components, no Tailwind palette colours (`bg-green-100`).
- After any `npx shadcn add`, delete pasted `hsl()`/`oklch()` variables and `.dark` blocks from `global.css` (see `components/ui/AGENTS.md`).
- Font: Inter via `next/font/google` in `app/layout.tsx` (`--font-inter` on `<html>`), referenced by `--font-sans` in `global.css`.
- `::selection` is `bg-primary-soft text-foreground` (set in `@layer base`).
