import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MerchantStatusBadge, NewMerchantBadge, RiskBadge } from "@/components/StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { Merchant } from "@/lib/data";
import { formatCurrency, getInitials } from "@/lib/format";

export type MerchantSummaryCardProps = {
  merchant: Merchant;
};

/**
 * Compact summary of one merchant: identity, status + risk, pending payout and a link to the details page.
 * Shown on the dashboard for the last-viewed merchant.
 */
export function MerchantSummaryCard({ merchant }: MerchantSummaryCardProps) {
  const isNew = merchant.totalVolume === 0;

  return (
    <div className="grid gap-4 rounded-lg border p-4">
      <div className="flex items-center gap-3">
        <Avatar className="size-10">
          <AvatarFallback className="bg-muted text-sm font-medium text-muted-foreground">
            {getInitials(merchant.name)}
          </AvatarFallback>
        </Avatar>
        <div className="grid min-w-0">
          <h3 className="truncate text-sm font-medium">{merchant.name}</h3>
          <span className="font-mono text-xs text-muted-foreground">{merchant.id}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <MerchantStatusBadge status={merchant.status} />
        <RiskBadge risk={merchant.riskRating} />
        {isNew ? <NewMerchantBadge /> : null}
      </div>
      <dl className="flex items-baseline justify-between gap-2 text-sm">
        <dt className="text-muted-foreground">Pending payout</dt>
        <dd className="font-medium tabular-nums">{formatCurrency(merchant.pendingPayout)}</dd>
      </dl>
      <Button asChild variant="outline" className="h-11 md:h-9">
        <Link href={`/merchants/${merchant.id}`}>
          Open merchant
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    </div>
  );
}
