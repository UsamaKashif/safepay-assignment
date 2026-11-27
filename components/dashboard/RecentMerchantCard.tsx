"use client";

import { useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Store } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { PendingLink } from "@/components/PendingLink";
import { SectionCard } from "@/components/SectionCard";
import { MerchantStatusBadge } from "@/components/StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecentMerchantIds, useRecentMerchantsHydrated } from "@/lib/recent-merchants";
import type { Merchant } from "@/lib/data";
import { formatCount, formatCurrency, getInitials } from "@/lib/format";

export type RecentMerchantCardProps = {
  merchants: Merchant[];
};

const rowFocus =
  "outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

/**
 * Merchants directory card (the README's "recent merchant lookup"): filter by name or id over all
 * merchants, with the last-viewed one pinned first. Rows link to `/merchants/[id]`; a typed id that
 * matches nothing gets an "Open merchant <id>" button so unknown ids still reach the not-found page.
 */
export function RecentMerchantCard({ merchants }: RecentMerchantCardProps) {
  const router = useRouter();
  const filterId = useId();
  const [filter, setFilter] = useState("");
  const typed = filter.trim();
  const recentIds = useRecentMerchantIds();
  const hydrated = useRecentMerchantsHydrated();

  // First stored id that still resolves; stale ids (merchant gone from seed data) are skipped.
  const lastViewedId = useMemo(() => {
    const known = new Set(merchants.map((m) => m.id));
    return recentIds.find((id) => known.has(id));
  }, [recentIds, merchants]);

  const ordered = useMemo(() => {
    if (!lastViewedId) return merchants;
    const pinned = merchants.find((m) => m.id === lastViewedId);
    return pinned ? [pinned, ...merchants.filter((m) => m.id !== lastViewedId)] : merchants;
  }, [merchants, lastViewedId]);

  const query = typed.toLowerCase();
  const matches = query
    ? ordered.filter((m) => m.name.toLowerCase().includes(query) || m.id.toLowerCase().includes(query))
    : ordered;

  function openMerchant(id: string) {
    setFilter("");
    router.push(`/merchants/${encodeURIComponent(id)}`);
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (matches.length === 1) openMerchant(matches[0]!.id);
    else if (matches.length === 0 && typed) openMerchant(typed);
  }

  const countLabel = query ? `${matches.length} of ${merchants.length}` : formatCount(merchants.length);

  return (
    <SectionCard
      title="Merchants"
      icon={Store}
      flush
      actions={<span className="text-xs tabular-nums text-muted-foreground">{countLabel}</span>}
    >
      <form role="search" onSubmit={onSubmit} className="border-b p-3">
        <label htmlFor={filterId} className="sr-only">
          Filter merchants by name or ID
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id={filterId}
            type="search"
            autoComplete="off"
            placeholder="Filter by name or ID…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-11 pl-8 md:h-9"
          />
        </div>
      </form>

      <p role="status" className="sr-only">
        {hydrated ? `${matches.length} ${matches.length === 1 ? "merchant" : "merchants"}` : ""}
      </p>

      {!hydrated ? (
        // Placeholder until stored history is read, so the pinned row doesn't jump in after first paint.
        <div className="divide-y" aria-hidden>
          {merchants.map((m) => (
            <div key={m.id} className="flex items-center gap-3 px-3 py-2.5">
              <Skeleton className="size-8 rounded-full" />
              <div className="grid flex-1 gap-1.5">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          ))}
        </div>
      ) : matches.length > 0 ? (
        <ul className="max-h-[26rem] divide-y overflow-y-auto">
          {matches.map((merchant) => {
            const isLastViewed = merchant.id === lastViewedId;
            return (
              <li key={merchant.id}>
                <PendingLink
                  href={`/merchants/${encodeURIComponent(merchant.id)}`}
                  className={`flex items-center gap-3 px-3 py-2.5 ${rowFocus}`}
                >
                  <Avatar>
                    <AvatarFallback className="bg-muted text-xs font-medium text-muted-foreground">
                      {getInitials(merchant.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="grid min-w-0 flex-1 gap-0.5">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-sm font-medium">{merchant.name}</span>
                      {isLastViewed ? <span className="sr-only">Last viewed</span> : null}
                    </span>
                    <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="font-mono">{merchant.id}</span>
                      <span aria-hidden>·</span>
                      <span className="sr-only">Pending payout </span>
                      <span className="truncate tabular-nums">{formatCurrency(merchant.pendingPayout)}</span>
                    </span>
                  </span>
                  <MerchantStatusBadge status={merchant.status} className="shrink-0" />
                </PendingLink>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          icon={Search}
          title="No merchants match"
          description={typed ? "No merchant has that name or ID." : "There are no merchants yet."}
          action={
            typed ? (
              <Button type="button" variant="outline" onClick={() => openMerchant(typed)} className="h-11 md:h-9">
                <ArrowRight aria-hidden />
                <span className="min-w-0 truncate">
                  Open merchant <span className="font-mono text-xs">{typed}</span>
                </span>
              </Button>
            ) : undefined
          }
        />
      )}
    </SectionCard>
  );
}
