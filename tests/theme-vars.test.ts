import { safepayTheme } from "@/styles/theme";
import { getThemeCss } from "@/styles/theme-vars";

// STRETCH: dark mode
describe("getThemeCss", () => {
  const css = getThemeCss();
  const rootBlock = css.slice(css.indexOf(":root{"), css.indexOf(".dark{"));
  const darkBlock = css.slice(css.indexOf(".dark{"));

  it("emits light tokens in :root", () => {
    expect(css).toContain(":root{");
    expect(rootBlock).toContain("--background:#F5F6FA");
    expect(rootBlock).toContain("--foreground:#101828");
    expect(rootBlock).not.toContain("color-scheme");
  });

  it("emits dark tokens in .dark with color-scheme: dark", () => {
    expect(css).toContain(".dark{");
    expect(darkBlock).toContain(`--background:${safepayTheme.darkColors.background}`);
    expect(darkBlock).toContain(`--foreground:${safepayTheme.darkColors.textPrimary}`);
    expect(darkBlock).toContain("color-scheme: dark");
    expect(darkBlock).not.toContain("#F5F6FA");
  });

  it("shares radii and uses the dark card shadow in .dark", () => {
    expect(rootBlock).toContain("--radius-md:12px");
    expect(darkBlock).toContain("--radius-md:12px");
    expect(darkBlock).toContain(`--shadow-card:${safepayTheme.darkShadows.card}`);
  });

  it("dark palette has exactly the same keys as the light palette", () => {
    expect(Object.keys(safepayTheme.darkColors).sort()).toEqual(Object.keys(safepayTheme.colors).sort());
  });
});
