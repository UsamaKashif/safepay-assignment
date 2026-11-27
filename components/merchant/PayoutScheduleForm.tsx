"use client";

import { Loader2 } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { PayoutSchedule } from "@/lib/merchant";
import { PAYOUT_SCHEDULE_OPTIONS } from "@/lib/merchant";
import { cn } from "@/lib/utils";

export type PayoutScheduleFormProps = {
  value: PayoutSchedule;
  onSubmit: (value: PayoutSchedule) => void;
  isSaving?: boolean;
  /** When true, show held-payout helper (form stays editable). */
  isSuspended?: boolean;
  className?: string;
};

export function PayoutScheduleForm({
  value,
  onSubmit,
  isSaving = false,
  isSuspended = false,
  className,
}: PayoutScheduleFormProps) {
  const legendId = useId();
  // Draft only lives until submit; afterwards the form mirrors `value`, so an
  // optimistic write and its rollback show up without any resync effects.
  const [draft, setDraft] = useState<PayoutSchedule | null>(null);
  const selected = draft ?? value;
  const dirty = selected !== value;

  return (
    <form
      className={cn("grid gap-4", className)}
      onSubmit={(e) => {
        e.preventDefault();
        if (!dirty || isSaving) return;
        onSubmit(selected);
        setDraft(null);
      }}
    >
      <fieldset aria-labelledby={legendId}>
        <legend id={legendId} className="sr-only">
          Payout schedule
        </legend>
        <RadioGroup
          value={selected}
          onValueChange={(v) => setDraft(v as PayoutSchedule)}
          disabled={isSaving}
          className="gap-0 divide-y overflow-hidden rounded-sm border"
        >
          {PAYOUT_SCHEDULE_OPTIONS.map((option) => {
            const itemId = `${legendId}-${option.value}`;
            return (
              // The label's ::after covers the row, so the whole row is the click target.
              <div
                key={option.value}
                className={cn(
                  "relative flex min-h-11 items-start gap-3 px-3 py-3 transition-colors",
                  "hover:bg-muted/50 has-data-[state=checked]:bg-primary-soft",
                  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-ring"
                )}
              >
                <RadioGroupItem
                  value={option.value}
                  id={itemId}
                  className="mt-0.5"
                  aria-describedby={`${itemId}-desc`}
                />
                <div className="grid min-w-0 gap-0.5">
                  <Label
                    htmlFor={itemId}
                    className="text-sm font-medium after:absolute after:inset-0 after:content-['']"
                  >
                    {option.label}
                  </Label>
                  <p id={`${itemId}-desc`} className="text-xs text-muted-foreground">
                    {option.description}
                  </p>
                </div>
              </div>
            );
          })}
        </RadioGroup>
      </fieldset>

      {isSuspended ? (
        <p className="text-xs text-muted-foreground">
          Payouts are held while this merchant is suspended.
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={!dirty || isSaving}
        aria-busy={isSaving || undefined}
        className="h-11 sm:h-9"
      >
        {isSaving ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Saving…
          </>
        ) : (
          "Save changes"
        )}
      </Button>
    </form>
  );
}