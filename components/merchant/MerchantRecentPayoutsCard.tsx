"use client";

import { Banknote } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { DataTable, type Column } from "@/components/DataTable";
import { FormattedDate } from "@/components/FormattedDate";
import { TransactionStatusBadge } from "@/components/StatusBadge";
import { SectionCard } from "@/components/SectionCard";
import type { Transaction } from "@/lib/data";
import type { PayoutsEmptyReason } from "@/lib/merchant";
import { formatCurrency } from "@/lib/format";

const payoutColumns: Column<Transaction>[] = [
  {
    id: "date",
    header: "Date",
    cell: (row) => <FormattedDate value={row.createdAt} variant="date" />,
  },
  {
    id: "reference",
    header: "Reference",
    cell: (row) => <span className="font-mono text-xs">{row.id}</span>,
  },
  {
    id: "amount",
    header: "Amount",
    align: "right",
    cell: (row) => formatCurrency(row.amount, row.currency),
  },
  {
    id: "status",
    header: "Status",
    cell: (row) => <TransactionStatusBadge status={row.status} />,
  },
];

export const PAYOUTS_EMPTY_COPY: Record<
  PayoutsEmptyReason,
  { title: string; description: string }
> = {
  "no-volume": {
    title: "No processed volume yet",
    description:
      "Payouts are derived from settled (succeeded) transactions. Volume must be processed before any payout can appear here.",
  },
  suspended: {
    title: "Payouts paused",
    description:
      "Payouts are derived from settled (succeeded) transactions. While this merchant is suspended, payouts are on hold.",
  },
  "none-settled": {
    title: "No settled transactions yet",
    description:
      "Payouts are derived from settled (succeeded) transactions. None have settled for this merchant yet.",
  },
};

export function MerchantRecentPayoutsCard({
  payouts,
  emptyReason,
}: {
  payouts: Transaction[];
  emptyReason: PayoutsEmptyReason;
}) {
  const empty = PAYOUTS_EMPTY_COPY[emptyReason];

  return (
    <SectionCard title="Recent payouts" icon={Banknote} description="From settled transactions" flush>
      <DataTable
        columns={payoutColumns}
        rows={payouts}
        getRowId={(row) => row.id}
        caption="Recent payouts derived from settled (succeeded) transactions"
        captionVisible={false}
        emptyState={<EmptyState icon={Banknote} title={empty.title} description={empty.description} />}
      />
    </SectionCard>
  );
}
