import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";

export type MeterTone = "info" | "success" | "warning" | "danger" | "neutral";

/** Raw status colours are fine on non-text fills (bars, dots); text uses the ink shades elsewhere. */
const fillClass: Record<MeterTone, string> = {
  info: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  neutral: "bg-muted-foreground/40",
};

export type TickMeterProps = {
  value: number;
  max: number;
  /** Number of bars. Default 20. */
  ticks?: number;
  tone?: MeterTone;
  /** Accessible name, e.g. "Pending is 6% of volume". */
  label: string;
  className?: string;
};

/**
 * Row of thin bars, filled in proportion to `value / max`. Real ratios only (no history in the seed).
 * A non-zero value always lights at least one bar; `max <= 0` renders all bars empty. Server component.
 */
export function TickMeter({ value, max, ticks = 20, tone = "info", label, className }: TickMeterProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 0;
  const safeValue = Number.isFinite(value) && value > 0 ? value : 0;
  const ratio = safeMax > 0 ? Math.min(safeValue / safeMax, 1) : 0;
  const filled = safeValue > 0 && safeMax > 0 ? Math.max(1, Math.round(ratio * ticks)) : 0;

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={Math.min(safeValue, safeMax)}
      className={cn("flex h-6 items-end gap-0.5", className)}
    >
      {Array.from({ length: ticks }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={cn("h-6 w-1 shrink-0 rounded-full", i < filled ? fillClass[tone] : "bg-muted")}
        />
      ))}
    </div>
  );
}

export type Segment = {
  key: string;
  label: string;
  value: number;
  tone: MeterTone;
};

export type SegmentLegendProps = {
  segments: Segment[];
  /** Appended to the legend row after a middot, e.g. "1 with no volume yet". */
  extra?: React.ReactNode;
  /** Tighter one-line legend: count then label, smaller gaps. */
  compact?: boolean;
  className?: string;
};

/**
 * Text legend for a `SegmentBar` so the data is not colour-only. Used under the bar by default,
 * or on its own in a KPI meta row when the bar sits in the card `visual` slot.
 */
export function SegmentLegend({ segments, extra, compact = false, className }: SegmentLegendProps) {
  return (
    <ul
      className={cn(
        "flex flex-wrap items-center text-xs text-muted-foreground",
        compact ? "gap-x-2 gap-y-0.5" : "gap-x-3 gap-y-1",
        className
      )}
    >
      {segments.map(({ key, label: segmentLabel, value, tone }) => (
        <li
          key={key}
          className={cn("inline-flex items-center whitespace-nowrap", compact ? "gap-1" : "gap-1.5")}
        >
          <span className={cn("size-2 shrink-0 rounded-full", fillClass[tone])} aria-hidden />
          {compact ? (
            <>
              <span className="font-medium tabular-nums text-foreground">{formatCount(value)}</span>
              {segmentLabel}
            </>
          ) : (
            <>
              {segmentLabel}
              <span className="font-medium tabular-nums text-foreground">{formatCount(value)}</span>
            </>
          )}
        </li>
      ))}
      {extra ? (
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden>·</span>
          {extra}
        </li>
      ) : null}
    </ul>
  );
}

export type SegmentBarProps = {
  segments: Segment[];
  /** Accessible summary of the whole bar, e.g. "2 active, 1 on watchlist of 4 merchants". */
  label: string;
  /** Text legend under the bar carrying the same data. Default true. */
  showLegend?: boolean;
  /** Forwarded to `SegmentLegend` when the legend is shown. */
  legendExtra?: React.ReactNode;
  /** Tighter bar-to-legend gap and compact legend. */
  compact?: boolean;
  className?: string;
};

/**
 * Segmented proportional bar (`role="img"`) plus a text legend so the data is not colour-only.
 * Segment widths are runtime counts, hence the one inline `style`. Server component.
 */
export function SegmentBar({
  segments,
  label,
  showLegend = true,
  legendExtra,
  compact = false,
  className,
}: SegmentBarProps) {
  return (
    <div className={cn(showLegend ? (compact ? "grid gap-1.5" : "grid gap-2") : undefined, className)}>
      <div role="img" aria-label={label} className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
        {segments.map(({ key, value, tone }) =>
          value > 0 ? (
            <span key={key} className={cn("h-full rounded-full", fillClass[tone])} style={{ flexGrow: value }} />
          ) : null
        )}
      </div>
      {showLegend ? <SegmentLegend segments={segments} extra={legendExtra} compact={compact} /> : null}
    </div>
  );
}
