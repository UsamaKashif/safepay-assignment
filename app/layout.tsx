import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../styles/global.css";
import { getThemeCss } from "@/styles/theme-vars";
import { Providers } from "./providers";
import { AppHeader } from "@/components/app-shell/AppHeader";
import { AppShell } from "@/components/app-shell/AppShell";
import { AppSidebar } from "@/components/app-shell/AppSidebar";
import { SidebarInset } from "@/components/ui/sidebar";
import { getDisputes, getMerchants } from "@/lib/data";
import { countOpenDisputes } from "@/lib/metrics";

// Defines --font-inter on <html>; styles/global.css wires it into --font-sans.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "Safepay Merchant Snapshot",
  description: "Take-home assignment for Safepay frontend candidates",
  icons: { icon: "/branding/safepay-logo-mark.svg" }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Seed data is tiny and read straight from lib/data on the server (no fetch).
  // The disputes page calls router.refresh() after each status change, which re-renders this layout so the badge stays in sync.
  const openDisputes = countOpenDisputes(getDisputes());
  const merchants = getMerchants();
  const merchantNames = Object.fromEntries(merchants.map((m) => [m.id, m.name]));
  const merchantStatuses = Object.fromEntries(merchants.map((m) => [m.id, m.status]));

  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Static string built from our own tokens (styles/theme.ts): light on :root, dark on .dark. */}
        <style dangerouslySetInnerHTML={{ __html: getThemeCss() }} />
      </head>
      <body>
        <Providers>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            Skip to main content
          </a>
          <AppShell>
            <AppSidebar
              openDisputes={openDisputes}
              merchantNames={merchantNames}
              merchantStatuses={merchantStatuses}
            />
            <SidebarInset className="min-w-0 overflow-clip md:peer-data-[variant=inset]:border md:peer-data-[variant=inset]:shadow-md">
              <AppHeader
                merchants={merchants.map((m) => ({ id: m.id, name: m.name, status: m.status }))}
              />
              <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                <div className="@container/main mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">{children}</div>
              </main>
            </SidebarInset>
          </AppShell>
        </Providers>
      </body>
    </html>
  );
}
