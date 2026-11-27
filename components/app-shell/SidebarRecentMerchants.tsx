"use client";

import { usePathname } from "next/navigation";
import { PendingLink } from "@/components/PendingLink";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Merchant } from "@/lib/data";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { sidebarNavItemClassName } from "./SidebarNavStyles";

/** Max rows shown; keeps the sidebar a shortcut list, not a second merchant table. */
export const MAX_RECENT_MERCHANTS = 5;

export type SidebarRecentMerchantsProps = {
  /** Most recent first. */
  merchants: (Pick<Merchant, "id" | "name"> & { status?: Merchant["status"] })[];
  /** False until stored history is read; the empty hint stays hidden so returning users don't see it flash. Default true. */
  hydrated?: boolean;
};

/** Only merchants that need attention get a marker (attention first); healthy rows stay quiet. */
const ATTENTION: Partial<Record<Merchant["status"], { label: string; dot: string; hint: string }>> = {
  watch: { label: "Watchlist", dot: "bg-warning", hint: "this merchant is flagged for elevated risk and being monitored." },
  suspended: { label: "Suspended", dot: "bg-danger", hint: "this merchant's account is suspended and can't process payments." },
};

/** Presentational "Recent merchants" group. In the collapsed icon rail it shows avatars only (name in the tooltip, status as a dot on the avatar). */
export function SidebarRecentMerchants({ merchants, hydrated = true }: SidebarRecentMerchantsProps) {
  const pathname = usePathname();
  const empty = merchants.length === 0;

  return (
    <SidebarGroup role="group" aria-label="Recent merchants">
      <SidebarGroupLabel className="text-xs text-muted-foreground">Recent merchants</SidebarGroupLabel>
      <SidebarGroupContent>
        {empty ? (
          !hydrated ? null : <p className="px-2 py-1.5 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">Merchants you open appear here.</p>
        ) : (
          <SidebarMenu>
            {merchants.slice(0, MAX_RECENT_MERCHANTS).map((merchant) => {
              const href = `/merchants/${merchant.id}`;
              const active = pathname === href;
              const attention = merchant.status ? ATTENTION[merchant.status] : undefined;
              return (
                <SidebarMenuItem key={merchant.id}>
                  <SidebarMenuButton
                    asChild
                    isActive={active}
                    tooltip={merchant.name}
                    className={`h-11 gap-2.5 md:h-9 [&_svg]:size-4 group-data-[collapsible=icon]:p-1! ${sidebarNavItemClassName}`}
                  >
                    <PendingLink href={href} aria-current={active ? "page" : undefined}>
                      <span className="relative shrink-0">
                      <Avatar className="size-6 ring-1 ring-sidebar-border">
                        <AvatarFallback
                          className={cn(
                            "bg-card text-[10px] font-medium",
                            active ? "text-primary" : "text-muted-foreground"
                          )}
                        >
                          {getInitials(merchant.name)}
                        </AvatarFallback>
                      </Avatar>
                      {attention ? (
                        // Icon rail only: the inline dot below is hidden there, so mark the avatar instead.
                        <span
                          aria-hidden
                          className={cn(
                            "absolute -right-0.5 -top-0.5 hidden size-2 rounded-full ring-2 ring-sidebar group-data-[collapsible=icon]:block",
                            attention.dot
                          )}
                        />
                      ) : null}
                      </span>
                      <span className="group-data-[collapsible=icon]:hidden">{merchant.name}</span>
                      {attention ? (
                        <>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span
                                aria-hidden
                                className="relative ml-auto inline-flex size-4 shrink-0 items-center justify-center group-data-[collapsible=icon]:hidden"
                              >
                                <span className={cn("size-2 rounded-full", attention.dot)} />
                              </span>
                            </TooltipTrigger>
                            <TooltipContent side="right" className="max-w-56">
                              <span className="font-medium">{attention.label}</span>: {attention.hint}
                            </TooltipContent>
                          </Tooltip>
                          <span className="sr-only">{attention.label}</span>
                        </>
                      ) : null}
                    </PendingLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        )}
      </SidebarGroupContent>
    </SidebarGroup>
  );
}