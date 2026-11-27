import { Banknote, Scale, Store, Wallet } from "lucide-react";
import { MetricCard, type CardTrend } from "@/components/Card";
import { SegmentBar, SegmentLegend, type Segment } from "@/components/Meter";
import { formatCount, formatCurrency, formatPercent } from "@/lib/format";
import type { DashboardMetrics, MerchantStatusCounts } from "@/lib/metrics";

export type DashboardKpisProps = {
  metrics: DashboardMetrics;
  /** Volume-weighted month-over-month growth (ratio). `null` when no merchant has volume. */
  growth: number | null;
  statusCounts: MerchantStatusCounts;
  /** Merchants with a payout waiting (`pendingPayout > 0`). */
  merchantsWithPayout: number;
  /** All disputes (open + resolved). Enables the open-disputes meter and "of N total" line. */
  totalDisputes?: number;
};

function growthTrend(growth: number | null): CardTrend | undefined {
  if (growth === null) return undefined;
  const label = formatPercent(growth);
  // Compare the rounded figure so a "0.0%" label never shows an up/down arrow.
  const rounded = Number(label.replace("%", ""));
  return { direction: rounded > 0 ? "up" : rounded < 0 ? "down" : "flat", label };
}

/**
 * STRETCH (extra responsive polish): container-query grid layout.
 * The four headline KPI cards. Presentational server component: the page computes the figures
 * (see `lib/metrics.ts`) and passes them in. The grid reacts to the `@container/main` wrapper in
 * `app/layout.tsx`, not the viewport, so it adapts to the sidebar being open or collapsed.
 */
export function DashboardKpis({
  metrics,
  growth,
  statusCounts,
  merchantsWithPayout,
  totalDisputes,
}: DashboardKpisProps) {
  const pendingPercent =
    metrics.totalVolume > 0 ? Math.round((metrics.pendingPayouts / metrics.totalVolume) * 100) : null;

  const statusSegments: Segment[] = [
    { key: "active", label: "Active", value: statusCounts.active, tone: "success" },
    { key: "watch", label: "Watchlist", value: statusCounts.watch, tone: "warning" },
    { key: "suspended", label: "Suspended", value: statusCounts.suspended, tone: "danger" },
  ];

  const hasDisputeTotal = typeof totalDisputes === "number" && totalDisputes > 0;

  return (
    <section aria-labelledby="kpi-heading">
      <h2 id="kpi-heading" className="sr-only">
        Key metrics
      </h2>
      <div className="grid grid-cols-1 gap-4 @sm/main:grid-cols-2 @4xl/main:grid-cols-4">
        <MetricCard
          headingLevel="h3"
          title="Total volume"
          value={formatCurrency(metrics.totalVolume)}
          icon={<Banknote aria-hidden />}
          iconTone="info"
          info="Sum of all merchants' processed volume. The trend is each merchant's month-over-month growth, weighted by its total volume; merchants with no volume yet are left out."
          trend={growthTrend(growth)}
          trendCaption="vs last month"
          helperText={`Across ${formatCount(metrics.totalMerchants)} ${metrics.totalMerchants === 1 ? "merchant" : "merchants"}`}
        />
        <MetricCard
          headingLevel="h3"
          title="Pending payouts"
          value={formatCurrency(metrics.pendingPayouts)}
          icon={<Wallet aria-hidden />}
          info="Money collected but not yet paid out to merchants, summed across all merchants."
          helperText={
            <>
              {pendingPercent !== null ? (
                <>
                  <span className="tabular-nums">{pendingPercent}% of volume</span>
                  <span aria-hidden> · </span>
                </>
              ) : null}
              <span>
                Across {formatCount(merchantsWithPayout)} {merchantsWithPayout === 1 ? "merchant" : "merchants"}
              </span>
            </>
          }
        />
        <MetricCard
          headingLevel="h3"
          title="Merchants"
          value={formatCount(metrics.totalMerchants)}
          icon={<Store aria-hidden />}
          info="All merchants, split by account status: active, on the watchlist for elevated risk, or suspended."
          visual={
            <SegmentBar
              segments={statusSegments}
              label={`${statusCounts.active} active, ${statusCounts.watch} on watchlist, ${statusCounts.suspended} suspended of ${metrics.totalMerchants} merchants`}
              showLegend={false}
              className="flex h-6 w-20 items-end"
            />
          }
          helperText={
            <span className="grid gap-1">
              <SegmentLegend segments={statusSegments} compact />
              {metrics.merchantsWithoutVolume > 0 ? (
                <span>{formatCount(metrics.merchantsWithoutVolume)} with no volume yet</span>
              ) : null}
            </span>
          }
        />
        <MetricCard
          headingLevel="h3"
          title="Open disputes"
          value={formatCount(metrics.openDisputes)}
          icon={<Scale aria-hidden />}
          iconTone={metrics.openDisputes > 0 ? "warning" : "neutral"}
          info="Disputes that still need action: status New or Investigating. Resolved disputes are not counted."
          href="/disputes"
          hrefLabel="Review disputes"
          helperText={hasDisputeTotal ? `of ${formatCount(totalDisputes)} total` : undefined}
        />
      </div>
    </section>
  );
}
