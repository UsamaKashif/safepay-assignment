import type { StatusTone } from "@/components/StatusBadge";

/** Matches StatusBadge tone classes for Select triggers (pill, no nested Badge). */
export const disputeSelectToneClass: Record<StatusTone, string> = {
  success: "bg-success-soft text-success-ink border-success-soft",
  warning: "bg-warning-soft text-warning-ink border-warning-soft",
  danger: "bg-danger-soft text-danger-ink border-danger-soft",
  info: "bg-primary-soft text-primary border-primary-soft",
  neutral: "bg-muted text-muted-foreground border-border",
  outline: "border border-border text-muted-foreground",
};