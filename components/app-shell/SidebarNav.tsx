"use client";

import { usePathname } from "next/navigation";
import { LayoutDashboard, Scale } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { PendingLink, PendingSpinner } from "@/components/PendingLink";
import { sidebarNavItemClassName } from "./SidebarNavStyles";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard; badge?: number };

/** Dashboard is active on `/` and on every `/merchants/*` page (merchants live under the dashboard). */
function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/merchants");
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Workspace menu. Client leaf: only needed for the active-route state. */
export function SidebarNav({ openDisputes }: { openDisputes: number }) {
  const pathname = usePathname();
  const items: NavItem[] = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/disputes", label: "Disputes", icon: Scale, badge: openDisputes },
  ];

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-xs text-muted-foreground">Workspace</SidebarGroupLabel>
      <SidebarGroupContent>
        <nav aria-label="Workspace">
        <SidebarMenu>
          {items.map(({ href, label, icon: Icon, badge }) => {
            const active = isActive(pathname, href);
            return (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  asChild
                  isActive={active}
                  tooltip={label}
                  className={`h-11 gap-2.5 md:h-9 [&_svg]:size-4 ${sidebarNavItemClassName}`}
                >
                  <PendingLink href={href} aria-current={active ? "page" : undefined}>
                    {({ pending }) => (
                      <>
                        {pending ? <PendingSpinner /> : <Icon aria-hidden />}
                        <span>{label}</span>
                      </>
                    )}
                  </PendingLink>
                </SidebarMenuButton>
                {badge ? (
                  <SidebarMenuBadge className="h-5 min-w-5 rounded-md bg-danger-soft px-1.5 tabular-nums text-danger-ink peer-hover/menu-button:text-danger-ink peer-data-[active=true]/menu-button:text-danger-ink">
                    <span aria-hidden>{badge}</span>
                    <span className="sr-only">{badge} open disputes</span>
                  </SidebarMenuBadge>
                ) : null}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
        </nav>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}