"use client";

// STRETCH: type-ahead merchant + dispute search (⌘K / Ctrl+K command palette). Not required by the brief.
// Merchants filter client-side from server-provided props; disputes come (debounced) from GET /api/disputes?q=.

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutDashboard, Scale, Search } from "lucide-react";
import { DisputeStatusBadge, MerchantStatusBadge } from "@/components/StatusBadge";
import type { Dispute, Merchant } from "@/lib/data";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

export type MerchantSearchProps = {
  merchants: Pick<Merchant, "id" | "name" | "status">[];
};

const PAGE_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/disputes", label: "Disputes", icon: Scale },
] as const;

/** Global merchant / page search: trigger in the top bar of the main view (icon-only on small screens) + ⌘K / Ctrl+K command dialog. */
export function MerchantSearch({ merchants }: MerchantSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  const toggle = useCallback(() => setOpen((v) => !v), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggle();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  const navigate = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  const trimmed = query.trim();
  const [disputeHits, setDisputeHits] = useState<Dispute[]>([]);

  // Debounced, abortable dispute lookup via the API (never imports the seeds in the client).
  useEffect(() => {
    if (!open || !trimmed) {
      setDisputeHits([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/disputes?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { disputes: Dispute[] };
        setDisputeHits(data.disputes.slice(0, 5));
      } catch {
        /* aborted or offline: keep the merchant results */
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, trimmed]);
  const q = trimmed.toLowerCase();
  const hasMerchantMatch = merchants.some(
    (m) => m.id.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)
  );
  const showUnknownMerchant = trimmed.length > 0 && !hasMerchantMatch;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        aria-label="Search merchants and disputes"
        aria-keyshortcuts="Control+K Meta+K"
        className="h-9 shrink-0 justify-between gap-2 rounded-sm bg-card px-2.5 text-sm font-normal text-muted-foreground shadow-xs hover:bg-card/80 sm:w-72 sm:px-3"
      >
        <span className="flex min-w-0 items-center gap-2">
          <Search className="size-4 shrink-0 opacity-70" aria-hidden />
          <span className="hidden truncate sm:inline">Search merchants, disputes…</span>
        </span>
        <span className="hidden shrink-0 items-center gap-0.5 sm:flex" aria-hidden>
          <Kbd>⌘K</Kbd>
        </span>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search"
        description="Jump to a page, merchant or dispute"
      >
        <CommandInput
          placeholder="Search pages, merchants or disputes…"
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>No matches.</CommandEmpty>
          <CommandGroup heading="Pages">
            {PAGE_ITEMS.map(({ href, label, icon: Icon }) => (
              <CommandItem key={href} value={`${label} ${href}`} onSelect={() => navigate(href)}>
                <Icon aria-hidden />
                <span>{label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Merchants">
            {merchants.map((m) => (
              <CommandItem
                key={m.id}
                value={`${m.name} ${m.id} ${m.status}`}
                onSelect={() => navigate(`/merchants/${m.id}`)}
                className="gap-3"
              >
                <span className="min-w-0 flex-1 truncate font-medium">{m.name}</span>
                <span className="font-mono text-xs text-muted-foreground">{m.id}</span>
                {/* CommandItem greys item svgs and the dialog wrapper sizes them to 20px; keep the badge's own tint and size-3.5. */}
                <MerchantStatusBadge status={m.status} className="ml-auto [&>svg]:size-3.5! [&>svg]:text-inherit!" />
              </CommandItem>
            ))}
          </CommandGroup>
          {disputeHits.length > 0 ? (
            <>
              <CommandSeparator />
              <CommandGroup heading="Disputes">
                {disputeHits.map((d) => (
                  <CommandItem
                    key={d.id}
                    value={`${d.id} ${d.transactionId} ${d.merchantId} ${d.reason} ${d.status}`}
                    onSelect={() => navigate(`/disputes?q=${encodeURIComponent(d.id)}`)}
                    className="gap-3"
                  >
                    <span className="font-mono text-xs">{d.id}</span>
                    <span className="min-w-0 flex-1 truncate">{d.reason}</span>
                    <DisputeStatusBadge status={d.status} className="ml-auto [&>svg]:size-3.5! [&>svg]:text-inherit!" />
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          ) : null}
          {showUnknownMerchant ? (
            <>
              <CommandSeparator />
              <CommandGroup heading="Go to id">
                <CommandItem
                  value={`open merchant ${trimmed}`}
                  onSelect={() => navigate(`/merchants/${trimmed}`)}
                >
                  Open merchant{" "}
                  <span className={cn("font-mono text-xs", "text-muted-foreground")}>{trimmed}</span>
                </CommandItem>
              </CommandGroup>
            </>
          ) : null}
        </CommandList>
      </CommandDialog>
    </>
  );
}