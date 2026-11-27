import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Banknote, CalendarClock, TrendingUp, Wallet } from "lucide-react";
import { MetricCard, type CardTrend } from "@/components/Card";
import { TickMeter } from "@/components/Meter";
import {
  MerchantStatusBadge,
  NewMerchantBadge,
  RiskBadge,
} from "@/components/StatusBadge";
import { RecordMerchantView } from "@/components/merchant/RecordMerchantView";
import { CopyButton } from "@/components/merchant/CopyButton";
import { MerchantPayoutScheduleCard } from "@/components/merchant/MerchantPayoutScheduleCard";
import { MerchantRecentPayoutsCard } from "@/components/merchant/MerchantRecentPayoutsCard";
import { MerchantRiskIndicatorsCard } from "@/components/merchant/MerchantRiskIndicatorsCard";
import { MerchantStatusAlert } from "@/components/merchant/MerchantStatusAlerts";
import { getMerchantById, getTransactions } from "@/lib/data";
import { formatCurrency, formatPercent } from "@/lib/format";
import {
  formatScheduleCycle,
  getPayoutsEmptyReason,
  getSucceededTransactionsForMerchant,
  isNewMerchant,
} from "@/lib/merchant";

interface MerchantPageProps {
  params: { id: string };
}

export default function MerchantPage({ params }: MerchantPageProps) {
  const merchant = getMerchantById(params.id);

  if (!merchant) {
    notFound();
  }

  const payouts = getSucceededTransactionsForMerchant(
    merchant.id,
    getTransactions()
  );
  const emptyReason = getPayoutsEmptyReason(merchant);

  const hasVolume = merchant.totalVolume > 0;
  const growthTrend: CardTrend | undefined = !hasVolume
    ? undefined
    : merchant.monthlyGrowth > 0
      ? { direction: "up", label: "Growing", tone: "positive" }
      : merchant.monthlyGrowth < 0
        ? { direction: "down", label: "Declining", tone: "negative" }
        : { direction: "flat", label: "No change" };
  const pendingPercent = hasVolume ? Math.round((merchant.pendingPayout / merchant.totalVolume) * 100) : null;

  return (
    <div className="grid grid-cols-1 gap-6">
      <RecordMerchantView merchantId={merchant.id} />
      <PageHeader
        trail={[{ label: "Dashboard", href: "/" }]}
        title={merchant.name}
        meta={
          <>
            <span className="inline-flex items-center gap-1 font-mono">
              {merchant.id}
              <CopyButton value={merchant.id} label="merchant id" />
            </span>
            <MerchantStatusBadge status={merchant.status} />
            <RiskBadge risk={merchant.riskRating} />
            {isNewMerchant(merchant) ? <NewMerchantBadge /> : null}
            <span className="min-w-0 max-w-full truncate">
              {merchant.contact.owner}
              {" · "}
              <span className="inline-flex items-center gap-1">
                <a
                  href={`mailto:${merchant.contact.email}`}
                  className="truncate text-primary underline-offset-4 hover:underline rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  title={merchant.contact.email}
                >
                  {merchant.contact.email}
                </a>
                <CopyButton value={merchant.contact.email} label="email" />
              </span>
            </span>
          </>
        }
      />

      <MerchantStatusAlert merchant={merchant} />

      <section aria-labelledby="merchant-kpi-heading">
        <h2 id="merchant-kpi-heading" className="sr-only">
          Key metrics
        </h2>
        <div className="grid grid-cols-1 gap-4 @sm/main:grid-cols-2 @4xl/main:grid-cols-4">
        <MetricCard
          headingLevel="h3"
          title="Total volume"
          icon={<Banknote aria-hidden />}
          iconTone="info"
          value={formatCurrency(merchant.totalVolume)}
          helperText={hasVolume ? undefined : "No processed volume yet"}
        />
        <MetricCard
          headingLevel="h3"
          title="Monthly growth"
          icon={<TrendingUp aria-hidden />}
          value={hasVolume ? formatPercent(merchant.monthlyGrowth) : "—"}
          trend={growthTrend}
          trendCaption={hasVolume ? "vs last month" : undefined}
          helperText={hasVolume ? undefined : "No volume to compare"}
        />
        <MetricCard
          headingLevel="h3"
          title="Pending payout"
          icon={<Wallet aria-hidden />}
          value={formatCurrency(merchant.pendingPayout)}
          visual={
            pendingPercent !== null ? (
              <TickMeter
                value={merchant.pendingPayout}
                max={merchant.totalVolume}
                ticks={14}
                label={`Pending is ${pendingPercent}% of volume`}
              />
            ) : undefined
          }
          helperText={pendingPercent !== null ? `${pendingPercent}% of volume` : undefined}
        />
        <MetricCard
          headingLevel="h3"
          title="Payout schedule"
          icon={<CalendarClock aria-hidden />}
          value={formatScheduleCycle(merchant.payoutSchedule)}
        />
      </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <aside className="order-2 flex flex-col gap-4 lg:order-none lg:col-start-3">
          <MerchantRiskIndicatorsCard merchant={merchant} />
          <MerchantPayoutScheduleCard merchant={merchant} />
        </aside>

        <div className="order-3 min-w-0 lg:order-none lg:col-span-2 lg:col-start-1 lg:row-start-1">
          <MerchantRecentPayoutsCard payouts={payouts} emptyReason={emptyReason} />
        </div>
      </div>
    </div>
  );
}