import Image from "next/image";
import Link from "next/link";
import { Database } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import type { Merchant } from "@/lib/data";
import { SidebarNav } from "./SidebarNav";
import { SidebarRecentMerchantsFromStore } from "./SidebarRecentMerchantsFromStore";

export type AppSidebarProps = {
  /** Open (new + investigating) disputes, computed on the server. Badge is hidden when 0. */
  openDisputes: number;
  /** Merchant id → display name, from server seed data, for resolving persisted recent ids. */
  merchantNames: Record<string, string>;
  /** Merchant id → status, for the attention marker on recent merchants. */
  merchantStatuses?: Record<string, Merchant["status"]>;
};

/**
 * Application sidebar: Safepay logo (primary wordmark; mark in the icon rail), nav groups, recent merchants. Collapse via the rail or Ctrl/⌘ B (search lives in the top bar).
 * Server component; interactive leaves are client components.
 */
export function AppSidebar({
  openDisputes,
  merchantNames,
  merchantStatuses,
}: AppSidebarProps) {
  return (
    // STRETCH: extra responsive polish, collapsible icon-rail sidebar.
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="border-b border-sidebar-border p-2">
        {/* Brand files are used exactly as provided: no extra radius, ring, shadow, recolouring or added text. */}
        <Link
          href="/"
          aria-label="Safepay Merchant Snapshot, go to dashboard"
          className="flex rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar group-data-[collapsible=icon]:justify-center"
        >
          <Image
            src="/branding/safepay-logo-primary.svg"
            alt=""
            width={240}
            height={72}
            priority
            className="h-12 w-auto group-data-[collapsible=icon]:hidden dark:hidden"
          />
          <Image
            src="/branding/safepay-logo-dark.svg"
            alt=""
            width={240}
            height={72}
            priority
            className="hidden h-12 w-auto dark:block group-data-[collapsible=icon]:!hidden"
          />
          <Image
            src="/branding/safepay-logo-mark.svg"
            alt=""
            width={96}
            height={96}
            priority
            className="hidden size-8 group-data-[collapsible=icon]:block"
          />
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarNav openDisputes={openDisputes} />
        <SidebarRecentMerchantsFromStore
          merchantNames={merchantNames}
          merchantStatuses={merchantStatuses}
        />
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border group-data-[collapsible=icon]:hidden">
        <p className="flex items-center gap-2 px-2 py-2 text-xs text-muted-foreground">
          <Database className="size-3.5 shrink-0" aria-hidden />
          Demo data · in-memory
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}