"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DisputeStatusBadge,
  disputeStatusMeta,
  type StatusTone,
} from "@/components/StatusBadge";
import type { Dispute } from "@/lib/data";
import { DISPUTE_STATUSES, isResolved } from "@/lib/disputes";
import { cn } from "@/lib/utils";
import { disputeSelectToneClass } from "@/components/disputes/dispute-select-styles";

function DisputeSelectTriggerContent({ status }: { status: Dispute["status"] }) {
  const meta = disputeStatusMeta[status] ?? {
    tone: "neutral" as StatusTone,
    label: status,
    icon: disputeStatusMeta.new.icon,
  };
  const Icon = meta.icon;
  return (
  <>
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span className="text-xs font-medium">{meta.label}</span>
    </>
  );
}

export type DisputeStatusSelectProps = {
  disputeId: string;
  value: Dispute["status"];
  onValueChange: (value: Dispute["status"]) => void;
  className?: string;
  disabled?: boolean;
};

export function DisputeStatusSelect({
  disputeId,
  value,
  onValueChange,
  className,
  disabled,
}: DisputeStatusSelectProps) {
  const meta = disputeStatusMeta[value];
  const toneClass = disputeSelectToneClass[meta.tone];

  return (
    <Select
      value={value}
      onValueChange={(v) => onValueChange(v as Dispute["status"])}
      disabled={disabled}
    >
      <SelectTrigger
        size="sm"
        aria-label={`Change status for dispute ${disputeId}`}
        className={cn(
          "h-6 gap-1 rounded-md border px-2 py-0 shadow-none focus-visible:ring-2 focus-visible:ring-ring [&>svg]:text-current",
          toneClass,
          className
        )}
      >
        <SelectValue className="inline-flex items-center gap-1">
          <DisputeSelectTriggerContent status={value} />
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="start">
        {DISPUTE_STATUSES.map((status) => (
          <SelectItem key={status} value={status} className="py-2">
            <div className="flex flex-col gap-0.5">
              <DisputeStatusBadge status={status} />
              {isResolved(status) ? (
                <span className="text-xs text-muted-foreground">
                  Sets resolved date
                </span>
              ) : null}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}