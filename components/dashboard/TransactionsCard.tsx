"use client";

import { useEffect, useId, useMemo } from "react";
import { PendingLink } from "@/components/PendingLink";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeftRight, ArrowRight, Download, SearchX, Store, X } from "lucide-react";
import { DateRangePicker, type DateRangeValue } from "@/components/DateRangePicker";
import { DataTable, type Column } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { FormattedDate } from "@/components/FormattedDate";
import { SectionCard } from "@/components/SectionCard";
import { TransactionStatusBadge, transactionStatusMeta } from "@/components/StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SegmentedTabsList, SegmentedTabsTrigger } from "@/components/SegmentedTabs";
import { useTransactions } from "@/hooks/use-transactions";
import type { Merchant, Transaction } from "@/lib/data";
import { formatCurrency, getInitials } from "@/lib/format";
import {
  DEFAULT_PAGE_SIZE,
  TRANSACTION_STATUSES,
  type TransactionPage,
  type TransactionQuery,
  type TransactionStatus,
  readTransactionQuery,
  toTransactionSearchParams,
} from "@/lib/transactions";

export type TransactionsCardProps = {
  merchants: Pick<Merchant, "id" | "name">[];
  initialPage: TransactionPage;
  initialQuery: TransactionQuery;
  hasAnyTransactions: boolean;
};

type StatusFilter = "all" | TransactionStatus;

const ALL = "all";

/** Transactions table with status / merchant / date filters and URL-synced pagination via `/api/transactions`. */
export function TransactionsCard({
  merchants,
  initialPage,
  initialQuery,
  hasAnyTransactions,
}: TransactionsCardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = readTransactionQuery(searchParams);

  const { data, isPending, isError, error, refetch } = useTransactions(query, {
    query: initialQuery,
    data: initialPage,
  });

  const merchantSelectId = useId();

  const merchantNames = useMemo(() => new Map(merchants.map((m) => [m.id, m.name])), [merchants]);

  const status = (query.status ?? ALL) as StatusFilter;
  const merchantId = query.merchantId ?? ALL;
  const from = query.from ?? "";
  const to = query.to ?? "";
  const isDirty = status !== ALL || merchantId !== ALL || from !== "" || to !== "";

  const pageData = data;
  const pageRows = pageData?.transactions ?? [];
  const total = pageData?.total ?? 0;
  const statusCounts = pageData?.statusCounts;
  const page = pageData?.page ?? query.page;
  const pageSize = pageData?.pageSize ?? query.pageSize ?? DEFAULT_PAGE_SIZE;

  const exportQs = useMemo(
    () =>
      toTransactionSearchParams({
        status: query.status,
        merchantId: query.merchantId,
        from: query.from,
        to: query.to,
      }).toString(),
    [query.status, query.merchantId, query.from, query.to],
  );
  const exportHref = exportQs ? `/api/transactions/export?${exportQs}` : "/api/transactions/export";
  // sr-only suffix (not aria-label) so the accessible name still contains the visible "Export CSV" (WCAG 2.5.3).
  const exportCountText = `${total} ${total === 1 ? "transaction" : "transactions"}`;

  function replaceQuery(next: Partial<TransactionQuery>) {
    const merged: TransactionQuery = {
      ...query,
      ...next,
    };
    const params = toTransactionSearchParams(merged);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function changeStatus(value: StatusFilter) {
    replaceQuery({
      status: value === ALL ? undefined : value,
      page: 1,
    });
  }
  function changeMerchant(value: string) {
    replaceQuery({
      merchantId: value === ALL ? undefined : value,
      page: 1,
    });
  }
  function changeRange(range: DateRangeValue) {
    replaceQuery({ from: range.from, to: range.to, page: 1 });
  }
  function reset() {
    router.replace(pathname, { scroll: false });
  }
  function changePage(nextPage: number) {
    replaceQuery({ page: nextPage });
  }

  // A shared or stale link can point past the last page (the API returns no rows with the real total).
  // Jump to the last page instead of showing a misleading empty state.
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const isPastEnd = Boolean(pageData) && total > 0 && pageRows.length === 0 && page > lastPage;
  useEffect(() => {
    if (isPastEnd) replaceQuery({ page: lastPage });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- replaceQuery is recreated each render; react to the condition only
  }, [isPastEnd, lastPage]);

  const columns: Column<Transaction>[] = [
    {
      id: "merchant",
      header: "Merchant",
      cell: (t) => {
        const name = merchantNames.get(t.merchantId) ?? t.merchantId;
        return (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar size="default" className="hidden sm:flex">
              <AvatarFallback className="bg-primary-soft text-xs font-medium text-primary">
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 gap-0.5">
              {/* Tooltip reveals the full name when the cell is too narrow and the link truncates. */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <PendingLink
                      href={`/merchants/${t.merchantId}`}
                      className="truncate rounded-sm font-medium text-foreground underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      {name}
                    </PendingLink>
                  </TooltipTrigger>
                  <TooltipContent side="top">{name}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <FormattedDate value={t.createdAt} className="text-xs text-muted-foreground md:hidden" />
            </div>
          </div>
        );
      },
    },
    {
      id: "amount",
      header: "Amount",
      align: "right",
      cell: (t) => (
        <span className="whitespace-nowrap font-medium">{formatCurrency(t.amount, t.currency)}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (t) => <TransactionStatusBadge status={t.status} />,
    },
    {
      id: "transaction",
      header: "Transaction ID",
      className: "hidden sm:table-cell",
      headerClassName: "hidden sm:table-cell",
      cell: (t) => <span className="font-mono text-xs text-muted-foreground">{t.id}</span>,
    },
    {
      id: "card",
      header: "Card",
      className: "hidden md:table-cell text-muted-foreground",
      headerClassName: "hidden md:table-cell",
      cell: (t) => (
        <span className="whitespace-nowrap">
          {t.cardBrand} <span aria-hidden>••</span>
          <span className="sr-only"> ending in </span>
          {t.cardLast4}
        </span>
      ),
    },
    {
      id: "date",
      header: "Date",
      className: "hidden md:table-cell text-muted-foreground",
      headerClassName: "hidden md:table-cell",
      cell: (t) => <FormattedDate value={t.createdAt} className="whitespace-nowrap" />,
    },
    {
      id: "open",
      header: <span className="sr-only">Open merchant</span>,
      align: "right",
      className: "w-12 pl-0",
      headerClassName: "w-12",
      cell: (t) => (
        <PendingLink
          href={`/merchants/${t.merchantId}`}
          aria-label={`Open ${merchantNames.get(t.merchantId) ?? t.merchantId}, transaction ${t.id}`}
          className="inline-flex size-8 items-center justify-center rounded-sm border bg-card text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ArrowRight className="size-4" aria-hidden />
        </PendingLink>
      ),
    },
  ];

  const merchantLabel =
    // Unknown id (stale bookmark): show it raw so the control matches the (empty) filtered table.
    merchantId === ALL ? "All merchants" : (merchantNames.get(merchantId) ?? merchantId);

  const resultLabel = `${total} ${total === 1 ? "result" : "results"}`;

  return (
    <SectionCard
      title="Transactions"
      icon={ArrowLeftRight}
      flush
      actions={
        <p role="status" className="text-xs tabular-nums text-muted-foreground">
          {resultLabel}
        </p>
      }
    >
      <Tabs
        value={status}
        onValueChange={(value) => changeStatus(value as StatusFilter)}
        className="min-w-0 gap-0 border-b px-4 py-3"
      >
        <SegmentedTabsList aria-label="Filter by status" className="max-w-full justify-start overflow-x-auto">
          {[{ key: ALL, label: "All", count: statusCounts?.all ?? 0 }, ...TRANSACTION_STATUSES.map((key) => ({
            key,
            label: transactionStatusMeta[key].label,
            count: statusCounts?.[key] ?? 0,
          }))].map((tab) => (
            <SegmentedTabsTrigger key={tab.key} value={tab.key}>
              {tab.label} <CountText>{tab.count}</CountText>
            </SegmentedTabsTrigger>
          ))}
        </SegmentedTabsList>
      </Tabs>

      <div className="flex flex-wrap items-center gap-2 border-b bg-muted/30 px-4 py-3">
        <div className="w-full sm:w-52">
          <Label htmlFor={merchantSelectId} className="sr-only">
            Merchant
          </Label>
          <Select value={merchantId} onValueChange={changeMerchant}>
            <SelectTrigger
              id={merchantSelectId}
              className="w-full bg-card data-[size=default]:h-11 md:data-[size=default]:h-9"
            >
              <Store className="size-4 text-muted-foreground" aria-hidden />
              <SelectValue>{merchantLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All merchants</SelectItem>
              {merchants.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DateRangePicker
          label="Date range"
          value={{ from: from || undefined, to: to || undefined }}
          onChange={changeRange}
          className="w-full sm:w-auto sm:min-w-64"
        />

        <div className="sm:ml-auto flex gap-2">
          {isDirty ? (
            <Button type="button" variant="ghost" onClick={reset} className="h-11 md:h-9">
              <X className="size-4" aria-hidden />
              Reset filters
            </Button>
          ) : null}
          {/* STRETCH (ticket 12): CSV export of the filtered set, all pages. */}
          {total > 0 ? (
            <Button variant="outline" asChild className="h-11 md:h-9">
              <a href={exportHref} download>
                <Download className="size-4" aria-hidden />
                Export CSV
                <span className="sr-only"> ({exportCountText})</span>
              </a>
            </Button>
          ) : (
            <Button type="button" variant="outline" disabled className="h-11 md:h-9">
              <Download className="size-4" aria-hidden />
              Export CSV
            </Button>
          )}
        </div>
      </div>

      {isError ? (
          <div className="p-4">
            <ErrorState
              title="Could not load transactions"
              description={error instanceof Error ? error.message : undefined}
              onRetry={() => refetch()}
            />
          </div>
        ) : (
          <DataTable
            caption="Transactions"
            captionVisible={false}
            columns={columns}
            rows={pageRows}
            getRowId={(t) => t.id}
            isLoading={isPending}
            emptyState={
              !hasAnyTransactions ? (
                <EmptyState
                  icon={SearchX}
                  title="No transactions yet"
                  description="Transactions will appear here once merchants start processing payments."
                />
              ) : (
                <EmptyState
                  icon={SearchX}
                  title="No transactions match these filters"
                  description="Try a different status, merchant or date range."
                  action={
                    <Button type="button" variant="outline" onClick={reset} className="h-11 md:h-9">
                      Clear filters
                    </Button>
                  }
                />
              )
            }
            pagination={{ page, pageSize, total, onPageChange: changePage }}
          />
        )}
    </SectionCard>
  );
}

/** Muted count inside a tab trigger. */
function CountText({ children }: { children: number }) {
  return <span className="text-xs font-normal tabular-nums text-muted-foreground">{children}</span>;
}
