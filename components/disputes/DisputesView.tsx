"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { DataTable, type Column } from "@/components/DataTable";
import { DisputeStatusSelect } from "@/components/disputes/DisputeStatusSelect";
import { DisputeDateWithTooltip } from "@/components/disputes/DisputeDateWithTooltip";
import { SectionCard } from "@/components/SectionCard";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Tabs } from "@/components/ui/tabs";
import { SegmentedTabsList, SegmentedTabsTrigger } from "@/components/SegmentedTabs";
import type { Dispute, Merchant } from "@/lib/data";
import {
  countByStatus,
  filterDisputesByTab,
  searchDisputes,
  type DisputeFilterTab,
} from "@/lib/disputes";
import { formatCount } from "@/lib/format";
import {
  useDisputes,
  usePendingDisputeIds,
  useUpdateDisputeStatus,
  type DisputeWithMerchant,
} from "@/hooks/use-disputes";
import { Scale } from "lucide-react";

export type { DisputeWithMerchant };

const TAB_LABELS: Record<DisputeFilterTab, string> = {
  all: "All",
  new: "New",
  investigating: "Investigating",
  won: "Won",
  lost: "Lost",
};

export function DisputesView({
  initialDisputes,
  merchants,
  initialTab = "all",
  initialQuery = "",
}: {
  initialDisputes: DisputeWithMerchant[];
  merchants: Merchant[];
  /** Demo / test seam for the active status filter tab. */
  initialTab?: DisputeFilterTab;
  /** STRETCH: text filter set by the ⌘K search (`/disputes?q=`). */
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  // Re-sync when the palette navigates here again with a different `?q=`.
  useEffect(() => setQuery(initialQuery), [initialQuery]);
  const [tab, setTab] = useState<DisputeFilterTab>(initialTab);
  const [simulateError, setSimulateError] = useState(false);

  const merchantNames = useMemo(
    () => new Map(merchants.map((m) => [m.id, m.name])),
    [merchants]
  );

  const { data: disputes = initialDisputes } = useDisputes(
    initialDisputes,
    merchantNames
  );
  const updateStatus = useUpdateDisputeStatus({ simulateError });

  const searched = useMemo(() => searchDisputes(disputes, query), [disputes, query]);
  const counts = useMemo(() => countByStatus(searched), [searched]);
  const visible = useMemo(
    () => filterDisputesByTab(searched, tab),
    [searched, tab]
  );

  const pendingIds = usePendingDisputeIds();
  const rowPending = (id: string) => pendingIds.has(id);

  const columns: Column<DisputeWithMerchant>[] = [
    {
      id: "id",
      header: "Dispute",
      cell: (row) => (
        <span className="font-mono text-xs">{row.id}</span>
      ),
    },
    {
      id: "transaction",
      header: "Transaction",
      className: "hidden sm:table-cell",
      headerClassName: "hidden sm:table-cell",
      cell: (row) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.transactionId}
        </span>
      ),
    },
    {
      id: "merchant",
      header: "Merchant",
      cell: (row) => (
        <Link
          href={`/merchants/${row.merchantId}`}
          className="font-medium text-primary underline-offset-4 hover:underline rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {row.merchantName}
        </Link>
      ),
    },
    {
      id: "reason",
      header: "Reason",
      className: "hidden md:table-cell",
      headerClassName: "hidden md:table-cell",
      cell: (row) => (
        <span className="block max-w-[14rem] truncate" title={row.reason}>
          {row.reason}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => (
        <DisputeStatusSelect
          disputeId={row.id}
          value={row.status}
          disabled={rowPending(row.id)}
          onValueChange={(next) =>
            updateStatus.mutate({ id: row.id, status: next })
          }
        />
      ),
    },
    {
      id: "opened",
      header: "Opened",
      className: "hidden md:table-cell",
      headerClassName: "hidden md:table-cell",
      cell: (row) => <DisputeDateWithTooltip value={row.openedAt} />,
    },
    {
      id: "resolved",
      header: "Resolved",
      className: "hidden lg:table-cell",
      headerClassName: "hidden lg:table-cell",
      cell: (row) => (
        <DisputeDateWithTooltip
          value={row.resolvedAt}
          showNotResolvedSrOnly
        />
      ),
    },
  ];

  const emptyState =
    visible.length === 0 ? (
      disputes.length === 0 ? (
        <EmptyState
          icon={Scale}
          title="No disputes"
          description="Disputes raised against merchant transactions will appear here."
        />
      ) : (
        <EmptyState
          icon={Scale}
          title={
            query.trim()
              ? `No disputes match "${query.trim()}"`
              : tab === "all"
                ? "No disputes"
                : `No ${TAB_LABELS[tab].toLowerCase()} disputes`
          }
          action={
            tab !== "all" || query.trim() ? (
              <Button
                type="button"
                variant="outline"
                className="h-11 sm:h-9"
                onClick={() => {
                  setTab("all");
                  setQuery("");
                }}
              >
                {query.trim() ? "Clear filters" : "Show all"}
              </Button>
            ) : undefined
          }
        />
      )
    ) : undefined;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        title="Disputes"
        description="Track and resolve payment disputes across merchants."
      />

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as DisputeFilterTab)}
        className="min-w-0"
      >
        <SectionCard
          title="Cases"
          icon={Scale}
          flush
          headingLevel="h2"
          actions={
            <p role="status" className="text-xs tabular-nums text-muted-foreground">
              {formatCount(visible.length)} {visible.length === 1 ? "dispute" : "disputes"}
            </p>
          }
        >
          <div className="grid grid-cols-[minmax(0,1fr)]">
            <div className="min-w-0 border-b px-4 py-3">
              <SegmentedTabsList aria-label="Filter by status" className="max-w-full justify-start overflow-x-auto">
                {(Object.keys(TAB_LABELS) as DisputeFilterTab[]).map((key) => (
                  <SegmentedTabsTrigger key={key} value={key}>
                    {TAB_LABELS[key]}{" "}
                    <span className="text-xs font-normal tabular-nums text-muted-foreground">
                      {counts[key as keyof typeof counts]}
                    </span>
                  </SegmentedTabsTrigger>
                ))}
              </SegmentedTabsList>
            </div>

            {query.trim() ? (
              <div className="flex items-center gap-2 border-b px-4 py-2 text-sm">
                <span className="text-muted-foreground">Search:</span>
                <span className="font-mono text-xs">{query.trim()}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="ml-auto h-8"
                  onClick={() => setQuery("")}
                >
                  Clear search
                </Button>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b bg-muted/30 px-4 py-3">
              <Checkbox
                id="disputes-simulate-error"
                checked={simulateError}
                onCheckedChange={(checked) => setSimulateError(checked === true)}
                aria-describedby="disputes-simulate-error-help"
              />
              <Label
                htmlFor="disputes-simulate-error"
                className="text-sm font-normal"
              >
                Simulate server error
              </Label>
              <p
                id="disputes-simulate-error-help"
                className="text-xs text-muted-foreground"
              >
                While ticked, status changes fail and roll back.
              </p>
            </div>

            <DataTable
              columns={columns}
              rows={visible}
              getRowId={(row) => row.id}
              emptyState={emptyState}
              caption="Disputes table"
              captionVisible={false}
            />
          </div>
        </SectionCard>
      </Tabs>
    </div>
  );
}