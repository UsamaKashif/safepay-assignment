import { ShieldCheck } from "lucide-react";
import { SectionCard } from "@/components/SectionCard";
import { MerchantStatusBadge, NewMerchantBadge, RiskBadge } from "@/components/StatusBadge";
import type { Merchant } from "@/lib/data";
import { formatPercent } from "@/lib/format";
import { isNewMerchant } from "@/lib/merchant";
import { cn } from "@/lib/utils";

const rowClass = "flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0";

/** Ink colours (not raw status colours) so the figure passes AA on the panel. */
function growthToneClass(merchant: Merchant) {
  if (merchant.totalVolume === 0 || merchant.monthlyGrowth === 0) return "text-foreground";
  return merchant.monthlyGrowth > 0 ? "text-success-ink" : "text-danger-ink";
}

/** Server-friendly `<dl>`: label left, badge or value right, hairline dividers between rows. */
export function MerchantRiskIndicatorsCard({ merchant }: { merchant: Merchant }) {
  const growthLabel = merchant.totalVolume === 0 ? "—" : formatPercent(merchant.monthlyGrowth);
  const notes = merchant.notes?.trim();

  return (
    <SectionCard title="Risk indicators" icon={ShieldCheck}>
      <dl className="divide-y text-sm">
        {isNewMerchant(merchant) ? (
          <div className={rowClass}>
            <dt className="text-muted-foreground">Merchant profile</dt>
            <dd>
              <NewMerchantBadge className="w-fit" />
            </dd>
          </div>
        ) : null}
        <div className={rowClass}>
          <dt className="text-muted-foreground">Account status</dt>
          <dd>
            <MerchantStatusBadge status={merchant.status} className="w-fit" />
          </dd>
        </div>
        <div className={rowClass}>
          <dt className="text-muted-foreground">Risk rating</dt>
          <dd>
            <RiskBadge risk={merchant.riskRating} className="w-fit" />
          </dd>
        </div>
        <div className={rowClass}>
          <dt className="text-muted-foreground">Volume trend</dt>
          <dd className={cn("font-medium tabular-nums", growthToneClass(merchant))}>{growthLabel}</dd>
        </div>
        <div className="grid gap-1 py-3 last:pb-0">
          <dt className="text-muted-foreground">Notes</dt>
          <dd>{notes ? notes : "—"}</dd>
        </div>
      </dl>
    </SectionCard>
  );
}
