"use client";

import { useEffect, useState, type ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";

const SIDEBAR_COOKIE = "sidebar_state"; // written by shadcn's SidebarProvider on every user toggle
const TABLET_QUERY = "(min-width: 768px) and (max-width: 1023px)";

function readSidebarCookie(): boolean | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${SIDEBAR_COOKIE}=(true|false)`));
  return match ? match[1] === "true" : null;
}

/**
 * Client wrapper around shadcn's `SidebarProvider`. Owns the open state so we can apply the responsive default:
 * open >= 1024px, icon rail at 768-1023px, Sheet drawer below 768px (handled by shadcn).
 * A saved user choice (cookie) wins over the tablet default. Server HTML renders open, then this settles on mount.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const saved = readSidebarCookie();
    if (saved !== null) setOpen(saved);
    else if (window.matchMedia(TABLET_QUERY).matches) setOpen(false);
  }, []);

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      {children}
    </SidebarProvider>
  );
}
