"use client";

import { useMemo } from "react";
import type { Merchant } from "@/lib/data";
import { useRecentMerchantIds, useRecentMerchantsHydrated } from "@/lib/recent-merchants";
import { SidebarRecentMerchants } from "./SidebarRecentMerchants";

export type SidebarRecentMerchantsFromStoreProps = {
  merchantNames: Record<string, string>;
  /** Optional merchant id → status, used for the watchlist/suspended marker. */
  merchantStatuses?: Record<string, Merchant["status"]>;
};

/** Resolves persisted recent-merchant ids against server-provided names and renders the sidebar group. */
export function SidebarRecentMerchantsFromStore({
  merchantNames,
  merchantStatuses,
}: SidebarRecentMerchantsFromStoreProps) {
  const recentIds = useRecentMerchantIds();
  const hydrated = useRecentMerchantsHydrated();

  const merchants = useMemo(
    () =>
      recentIds
        .map((id) => {
          const name = merchantNames[id];
          return name ? { id, name, status: merchantStatuses?.[id] } : null;
        })
        .filter((m): m is NonNullable<typeof m> => m !== null),
    [recentIds, merchantNames, merchantStatuses]
  );

  return <SidebarRecentMerchants merchants={merchants} hydrated={hydrated} />;
}