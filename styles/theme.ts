export const safepayTheme = {
  colors: {
    primary: "#633CFF",
    primaryAccent: "#8E6BFF",
    success: "#12B76A",
    warning: "#F79009",
    danger: "#F04438",
    surface: "#FFFFFF",
    background: "#F5F6FA",
    textPrimary: "#101828",
    textSecondary: "#667085"
  },
  shadows: {
    card: "0 12px 32px rgba(16, 24, 40, 0.12)"
  },
  // STRETCH: dark mode. Same keys as `colors`; applied under `.dark` (see styles/theme-vars.ts).
  // Navy-black page, lifted surface, light text; brand/status hues lightened to read on dark.
  // `primary` is light enough that text on it must be dark (see `getThemeCss`).
  darkColors: {
    primary: "#9B80FF",
    primaryAccent: "#B7A3FF",
    success: "#32D583",
    warning: "#FDB022",
    danger: "#F97066",
    surface: "#131A2E",
    background: "#0B1020",
    textPrimary: "#F2F4F8",
    textSecondary: "#9AA4B8"
  },
  // STRETCH: dark mode
  darkShadows: {
    card: "0 12px 32px rgba(0, 0, 0, 0.5)"
  },
  radii: {
    sm: "8px",
    md: "12px",
    lg: "16px"
  }
};
