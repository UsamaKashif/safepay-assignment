import type { ReactNode } from "react";
import { Ban, Eye, Sparkles } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Merchant } from "@/lib/data";
import { isNewMerchant } from "@/lib/merchant";

export function MerchantStatusAlert({ merchant }: { merchant: Merchant }) {
  const alerts: ReactNode[] = [];

  if (merchant.status === "watch") {
    alerts.push(
      <Alert key="watch" variant="warning">
        <Eye aria-hidden />
        <AlertTitle>Merchant on watchlist</AlertTitle>
        <AlertDescription>
          <p>
            This merchant is under enhanced monitoring because of elevated risk
            signals. Review recent transactions before changing payout settings.
          </p>
          {merchant.notes ? <p>{merchant.notes}</p> : null}
        </AlertDescription>
      </Alert>
    );
  }

  if (merchant.status === "suspended") {
    alerts.push(
      <Alert key="suspended" variant="destructive">
        <Ban aria-hidden />
        <AlertTitle>Merchant suspended</AlertTitle>
        <AlertDescription>
          <p>
            Processing and payouts are paused until Safepay completes a compliance
            review.
          </p>
          {merchant.notes ? <p>{merchant.notes}</p> : null}
        </AlertDescription>
      </Alert>
    );
  }

  if (isNewMerchant(merchant)) {
    alerts.push(
      <Alert key="new" variant="default" role="status">
        <Sparkles aria-hidden />
        <AlertTitle>New merchant</AlertTitle>
        <AlertDescription>
          <p>
            This merchant has not processed any volume yet. Payouts and growth
            metrics appear after the first successful transactions.
          </p>
          {merchant.notes ? <p>{merchant.notes}</p> : null}
        </AlertDescription>
      </Alert>
    );
  }

  if (alerts.length === 0) return null;

  return <div className="grid gap-4">{alerts}</div>;
}