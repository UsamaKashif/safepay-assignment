import { Suspense } from "react";
import { AttentionAlert } from "@/components/dashboard/AttentionAlert";
import { DashboardKpis } from "@/components/dashboard/DashboardKpis";
import { RecentMerchantCard } from "@/components/dashboard/RecentMerchantCard";
import { TransactionsCard } from "@/components/dashboard/TransactionsCard";
import { PageHeader } from "@/components/PageHeader";
import { FormattedDate } from "@/components/FormattedDate";
import { SectionCard } from "@/components/SectionCard";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeftRight } from "lucide-react";
import { getDisputes, getMerchants, getTransactions } from "@/lib/data";
import {
  countMerchantsByStatus,
  countMerchantsWithPendingPayout,
  summarizeMerchants,
  weightedMonthlyGrowth,
} from "@/lib/metrics";
import { queryTransactions, readTransactionQuery } from "@/lib/transactions";

// Dynamic: the transactions filters come from `searchParams`.
export const dynamic = "force-dynamic";

function TransactionsCardFallback() {
  return (
    <SectionCard title="Transactions" icon={ArrowLeftRight} flush>
      <Skeleton className="m-4 h-40 w-[calc(100%-2rem)]" />
    </SectionCard>
  );
}

// Server component: reads seed data through lib/data and passes plain props to the client leaves.
export default function DashboardPage({
  searchParams = {},
}: {
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  const merchants = getMerchants();
  const transactions = getTransactions();
  const disputes = getDisputes();

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value === undefined) continue;
    params.set(key, Array.isArray(value) ? value[0]! : value);
  }
  const initialQuery = readTransactionQuery(params);
  const initialPage = queryTransactions(transactions, initialQuery);

  const statusCounts = countMerchantsByStatus(merchants);
  const manualReview = transactions.filter((t) => t.status === "manual_review").length;
  const merchantOptions = merchants.map(({ id, name, status }) => ({ id, name, status }));
  const suspended = merchants.filter((m) => m.status === "suspended");
  const latestTransactionAt = transactions.reduce<string | null>(
    (latest, t) => (latest === null || t.createdAt > latest ? t.createdAt : latest),
    null
  );

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader
        title="Dashboard"
        description="Portfolio health across all Safepay merchants."
        actions={
          latestTransactionAt ? (
            <p className="text-xs text-muted-foreground">
              Data as of <FormattedDate value={latestTransactionAt} />
            </p>
          ) : undefined
        }
      />

      <AttentionAlert
        manualReview={manualReview}
        suspendedMerchants={statusCounts.suspended}
        suspendedMerchant={suspended.length === 1 ? { id: suspended[0]!.id, name: suspended[0]!.name } : undefined}
      />

      <DashboardKpis
        metrics={summarizeMerchants(merchants, disputes)}
        growth={weightedMonthlyGrowth(merchants)}
        statusCounts={statusCounts}
        merchantsWithPayout={countMerchantsWithPendingPayout(merchants)}
        totalDisputes={disputes.length}
      />

      <div className="grid grid-cols-1 gap-4 @5xl/main:grid-cols-[minmax(0,1fr)_20rem] @5xl/main:items-start">
        <Suspense fallback={<TransactionsCardFallback />}>
          <TransactionsCard
            merchants={merchantOptions}
            initialPage={initialPage}
            initialQuery={initialQuery}
            hasAnyTransactions={transactions.length > 0}
          />
        </Suspense>
        {/* Below @5xl the merchants directory sits above the table; side rail at @5xl and up. */}
        <div className="order-first @5xl/main:order-none">
          <RecentMerchantCard merchants={merchants} />
        </div>
      </div>
    </div>
  );
}
