# 11: STRETCH – Dark mode toggle

**What to build:** A user can switch between light and dark mode from the header. The choice persists, and every screen uses the dark theme tokens and the dark logo.

**Blocked by:** 01

**Status:** done

- [x] The toggle uses `next-themes`, is accessible (labelled button, keyboard-operable), and causes no flash on load
- [x] Dark values come from the `styles/theme.ts` tokens, and the dark logo variant is used on dark backgrounds
- [x] Contrast checked in both modes
- [x] Marked **STRETCH** in the code and the README addendum

## Outcome

Done; confirmed working in the browser.

- **Tokens:** `styles/theme.ts` has `darkColors` and `darkShadows`. `styles/theme-vars.ts` `getThemeCss()` emits light vars on `:root` and dark vars on `.dark`, injected as a `<style>` in `app/layout.tsx` (it replaced the inline style on `<html>`, which `.dark` couldn't override).
- **Provider:** `next-themes` with the class strategy, `defaultTheme="system"`, `disableTransitionOnChange`.
- **Toggle:** `components/app-shell/ThemeToggle.tsx`, at the right of `AppHeader`. Labelled "Switch to dark/light theme", keyboard-operable, with a tooltip.
- **Contrast:** every dark text pair is at least 4.5:1 (table in `styles/AGENTS.md`).
- **Tests:** `tests/theme-vars.test.ts`, `tests/theme-toggle.test.tsx`. Full suite: 31 suites, 339 tests passing.
- **Known gaps (in the README):** light-mode `muted-foreground` on `muted` is 3.92:1 (pre-existing), and the collapsed logo mark has a light tile on the dark sidebar.
