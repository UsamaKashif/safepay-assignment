import type { CSSProperties } from "react";
import { safepayTheme } from "./theme";

type Palette = typeof safepayTheme.colors;

/**
 * Bridges `styles/theme.ts` (the single source of truth for Safepay tokens) to the
 * CSS variables consumed by Tailwind + shadcn/ui (see `styles/global.css`).
 * `getThemeCss()` is injected as a <style> in `app/layout.tsx`: light vars on `:root`,
 * dark vars on `.dark` (STRETCH: dark mode, toggled by next-themes' class strategy).
 * Editing theme.ts re-themes every component.
 *
 * Tokens derived with `color-mix()` (`--*-soft`, `--*-ink`, `--primary-soft`,
 * `--sidebar-accent`, `--border`, `--input`) live in `global.css`, because they depend on these values.
 */
export function getThemeCssVars(
  colors: Palette = safepayTheme.colors,
  shadows: { card: string } = safepayTheme.shadows,
  // Text/icon colour on `--primary`. Light mode: white surface. Dark mode passes the dark background.
  onPrimary: string = colors.surface,
  radii: Record<"sm" | "md" | "lg", string> = safepayTheme.radii
): CSSProperties {
  const vars: Record<string, string> = {
    // shadcn semantic tokens
    "--background": colors.background,
    "--foreground": colors.textPrimary,
    "--card": colors.surface,
    "--card-foreground": colors.textPrimary,
    "--popover": colors.surface,
    "--popover-foreground": colors.textPrimary,
    "--primary": colors.primary,
    "--primary-foreground": onPrimary,
    "--secondary": colors.background,
    "--secondary-foreground": colors.textPrimary,
    // A step darker than --background (same mix family as --sidebar) so muted surfaces (tab track, bars) are visible on the page.
    "--muted": "color-mix(in srgb, var(--background) 92%, var(--foreground))",
    "--muted-foreground": colors.textSecondary,
    // shadcn uses `accent` as the quiet hover/selected surface (ghost + outline buttons,
    // select/command items, skeletons), so it is the soft primary tint, not the loud accent colour.
    "--accent": "var(--primary-soft)",
    "--accent-foreground": colors.textPrimary,
    "--destructive": colors.danger,
    "--ring": colors.primaryAccent,

    // Safepay status colors (not part of the default shadcn set)
    "--success": colors.success,
    "--warning": colors.warning,
    "--danger": colors.danger,

    // shadcn sidebar tokens. `--sidebar-accent` is derived in global.css (primary-soft).
    // Slightly darker than --background so the inset main panel reads as sitting in front of the sidebar.
    "--sidebar": "color-mix(in srgb, var(--background) 94%, var(--foreground))",
    "--sidebar-foreground": colors.textPrimary,
    "--sidebar-primary": colors.primary,
    "--sidebar-primary-foreground": onPrimary,
    "--sidebar-accent-foreground": colors.textPrimary,
    "--sidebar-border": "var(--border)",
    "--sidebar-ring": colors.primaryAccent,

    // radii (shared by both palettes) + shadows
    "--radius-sm": radii.sm,
    "--radius-md": radii.md,
    "--radius-lg": radii.lg,
    "--shadow-card": shadows.card
  };

  return vars as CSSProperties;
}

const toDeclarations = (vars: CSSProperties) =>
  Object.entries(vars)
    .map(([name, value]) => `${name}:${value}`)
    .join(";");

/** CSS text with the light tokens on `:root` and the dark tokens on `.dark` (STRETCH: dark mode). */
export function getThemeCss(theme = safepayTheme): string {
  const light = getThemeCssVars(theme.colors, theme.shadows, theme.colors.surface, theme.radii);
  const dark = getThemeCssVars(theme.darkColors, theme.darkShadows, theme.darkColors.background, theme.radii);
  return `:root{${toDeclarations(light)}}.dark{${toDeclarations(dark)};color-scheme: dark}`;
}
