"use client";

import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { SectionCard } from "@/components/SectionCard";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { Merchant } from "@/lib/data";
import { PayoutScheduleForm } from "@/components/merchant/PayoutScheduleForm";
import {
  useMerchant,
  useUpdatePayoutSchedule,
} from "@/hooks/use-merchant";

export function MerchantPayoutScheduleCard({ merchant }: { merchant: Merchant }) {
  const [simulateError, setSimulateError] = useState(false);
  const { data } = useMerchant(merchant.id, merchant);
  const update = useUpdatePayoutSchedule(merchant.id, { simulateError });

  const isSuspended = merchant.status === "suspended";
  const schedule = data?.payoutSchedule ?? merchant.payoutSchedule;

  return (
    <SectionCard title="Payout schedule" icon={CalendarClock}>
      <PayoutScheduleForm
        value={schedule}
        isSuspended={isSuspended}
        isSaving={update.isPending}
        onSubmit={(next) => update.mutate(next)}
      />
      <div className="mt-4 grid gap-1 border-t pt-4">
        <div className="flex items-center gap-2">
          <Checkbox
            id="payout-simulate-error"
            checked={simulateError}
            onCheckedChange={(checked) => setSimulateError(checked === true)}
            aria-describedby="payout-simulate-error-help"
          />
          <Label
            htmlFor="payout-simulate-error"
            className="text-xs font-normal text-muted-foreground"
          >
            Simulate server error
          </Label>
        </div>
        <p id="payout-simulate-error-help" className="text-xs text-muted-foreground">
          Demo: the next save fails so you can see the rollback.
        </p>
      </div>
    </SectionCard>
  );
}
