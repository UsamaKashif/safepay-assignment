import {
  Ban,
  CircleCheck,
  CircleDot,
  CircleX,
  Clock,
  Eye,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import type { Dispute, Merchant, Transaction } from "@/lib/data";
import { cn } from "@/lib/utils";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral" | "outline";

/** Tone → classes. Ink-on-soft pairs are contrast-checked (>= 4.5:1), see styles/AGENTS.md. */
const toneClass: Record<StatusTone, string> = {
  success: "bg-success-soft text-success-ink",
  warning: "bg-warning-soft text-warning-ink",
  danger: "bg-danger-soft text-danger-ink",
  info: "bg-primary-soft text-primary",
  neutral: "bg-muted text-muted-foreground",
  outline: "border border-border text-muted-foreground",
};

export type StatusBadgeProps = {
  tone: StatusTone;
  /** lucide icon component. Rendered `size-3.5` and `aria-hidden`; colour is never the only signal. */
  icon: LucideIcon;
  label: string;
  className?: string;
};

/** Generic status pill: icon + text label on a tone. Prefer the typed domain helpers below. */
export function StatusBadge({ tone, icon: Icon, label, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 text-xs font-medium",
        toneClass[tone],
        className
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      {label}
    </span>
  );
}

type StatusMeta = { tone: StatusTone; label: string; icon: LucideIcon };

export const transactionStatusMeta: Record<Transaction["status"], StatusMeta> = {
  succeeded: { tone: "success", label: "Succeeded", icon: CircleCheck },
  pending: { tone: "neutral", label: "Pending", icon: Clock },
  refunded: { tone: "outline", label: "Refunded", icon: Undo2 },
  failed: { tone: "danger", label: "Failed", icon: CircleX },
  manual_review: { tone: "warning", label: "Manual review", icon: ShieldAlert },
};

export const merchantStatusMeta: Record<Merchant["status"], StatusMeta> = {
  active: { tone: "success", label: "Active", icon: CircleCheck },
  watch: { tone: "warning", label: "Watchlist", icon: Eye },
  suspended: { tone: "danger", label: "Suspended", icon: Ban },
};

export const riskMeta: Record<Merchant["riskRating"], StatusMeta> = {
  low: { tone: "success", label: "Low risk", icon: ShieldCheck },
  medium: { tone: "warning", label: "Medium risk", icon: Shield },
  high: { tone: "danger", label: "High risk", icon: ShieldAlert },
};

export const disputeStatusMeta: Record<Dispute["status"], StatusMeta> = {
  new: { tone: "warning", label: "New", icon: CircleDot },
  investigating: { tone: "info", label: "Investigating", icon: Search },
  won: { tone: "success", label: "Won", icon: CircleCheck },
  lost: { tone: "danger", label: "Lost", icon: CircleX },
};

/** Derived "New" flag for merchants with no processed volume. Shown in addition to the status badge. */
export const newMerchantMeta: StatusMeta = { tone: "info", label: "New", icon: Sparkles };

/** Looks up `value` in `table`; unknown values fall back to a neutral badge with the raw value as label. */
function renderFromTable<K extends string>(
  table: Record<K, StatusMeta>,
  value: string,
  className?: string
) {
  const known = Object.prototype.hasOwnProperty.call(table, value);
  const meta: StatusMeta = known
    ? table[value as K]
    : { tone: "neutral", label: String(value), icon: CircleDot };
  return <StatusBadge {...meta} className={className} />;
}

type DomainBadgeProps<V> = {
  /** Typed to the seed union, but unknown runtime values fall back to a neutral badge. */
  status: V;
  className?: string;
};

export function TransactionStatusBadge({ status, className }: DomainBadgeProps<Transaction["status"]>) {
  return renderFromTable(transactionStatusMeta, status, className);
}

export function MerchantStatusBadge({ status, className }: DomainBadgeProps<Merchant["status"]>) {
  return renderFromTable(merchantStatusMeta, status, className);
}

/** Merchant risk rating (`low | medium | high`). */
export function RiskBadge({ risk, className }: { risk: Merchant["riskRating"]; className?: string }) {
  return renderFromTable(riskMeta, risk, className);
}

export function DisputeStatusBadge({ status, className }: DomainBadgeProps<Dispute["status"]>) {
  return renderFromTable(disputeStatusMeta, status, className);
}

/** The derived "New" badge (merchant has `totalVolume === 0`). Render next to `MerchantStatusBadge`. */
export function NewMerchantBadge({ className }: { className?: string }) {
  return <StatusBadge {...newMerchantMeta} className={className} />;
}
