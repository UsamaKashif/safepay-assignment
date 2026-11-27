import Link from "next/link";
import { ArrowUpRight, Info, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CardContent, CardDescription, Card as ShadcnCard, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type CardTrend = {
  direction: "up" | "down" | "flat";
  label: string;
  tone?: "positive" | "negative" | "neutral";
};

export type CardIconTone = "neutral" | "success" | "warning" | "danger" | "info";

export type CardProps = {
  title: string;
  value: React.ReactNode;
  helperText?: React.ReactNode;
  trend?: CardTrend;
  /** Caption after the trend chip, e.g. "vs last month". */
  trendCaption?: React.ReactNode;
  /** Decorative icon shown in the tile left of the title (pass `aria-hidden`; the tile sizes it). */
  icon?: React.ReactNode;
  /** Tile colour: `neutral` (default) is muted; the rest use the `*-soft` tint with the raw status colour icon. */
  iconTone?: CardIconTone;
  /** Explainer shown in an info tooltip at the top-right of the card. */
  info?: React.ReactNode;
  /** Renders an arrow-up-right link at the top-right (after `info`). */
  href?: string;
  /** Accessible name of the `href` link. Default `Open {title}`. */
  hrefLabel?: string;
  /** Small visual, right-aligned beside the value (e.g. a `SegmentBar`). */
  visual?: React.ReactNode;
  /** Optional full-width slot below the meta row (pinned with it to the card bottom). */
  footer?: React.ReactNode;
  className?: string;
  /** Heading element for the title; default `p` keeps pages in control of the outline. */
  headingLevel?: "p" | "h2" | "h3" | "h4";
};

const iconToneClass: Record<CardIconTone, string> = {
  neutral: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-primary",
};

function defaultToneForDirection(direction: CardTrend["direction"]): NonNullable<CardTrend["tone"]> {
  switch (direction) {
    case "up":
      return "positive";
    case "down":
      return "negative";
    case "flat":
      return "neutral";
  }
}

/** Ink-on-soft chip colours so trend text passes AA. */
function trendChipClass(tone: NonNullable<CardTrend["tone"]>) {
  switch (tone) {
    case "positive":
      return "bg-success-soft text-success-ink";
    case "negative":
      return "bg-danger-soft text-danger-ink";
    case "neutral":
      return "bg-muted text-muted-foreground";
  }
}

const trendSrText: Record<CardTrend["direction"], string> = {
  up: "Up",
  down: "Down",
  flat: "Unchanged",
};

function TrendIcon({ direction }: { direction: CardTrend["direction"] }) {
  const className = "size-3 shrink-0";
  switch (direction) {
    case "up":
      return <TrendingUp className={className} aria-hidden />;
    case "down":
      return <TrendingDown className={className} aria-hidden />;
    case "flat":
      return <Minus className={className} aria-hidden />;
  }
}

const headerButtonClass =
  "relative inline-flex shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * KPI card: icon tile + title + (info, link) → value (+ visual) → trend chip / helper → optional footer.
 * Meta and footer pin to the bottom (`mt-auto`) so grid-stretched cards keep extra space between
 * the value and the bottom cluster, not as a dead band under the last line. Server component.
 */
export function Card({
  title,
  value,
  helperText,
  trend,
  trendCaption,
  icon,
  iconTone = "neutral",
  info,
  href,
  hrefLabel,
  visual,
  footer,
  className,
  headingLevel = "p",
}: CardProps) {
  const TitleTag = headingLevel;
  const trendTone = trend ? (trend.tone ?? defaultToneForDirection(trend.direction)) : undefined;
  const hasMeta = Boolean(trendCaption || helperText);

  return (
    <ShadcnCard className={cn("h-full gap-3 border-border/70 bg-muted/40 py-4", className)}>
      <CardContent className="@container/card flex flex-1 flex-col gap-3 px-4">
        <div className="flex min-h-7 items-center gap-2">
          {icon ? (
            <span
              className={cn(
                "inline-flex shrink-0 items-center justify-center [&_svg]:size-4 [&_svg]:shrink-0",
                iconToneClass[iconTone]
              )}
            >
              {icon}
            </span>
          ) : null}
          <CardTitle className="min-w-0 flex-1 text-sm font-medium text-muted-foreground">
            <TitleTag className="m-0 truncate text-inherit">{title}</TitleTag>
          </CardTitle>
          {info ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={`About ${title}`}
                  className={cn(headerButtonClass, "size-5 after:absolute after:-inset-3.5")}
                >
                  <Info className="size-4" aria-hidden />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-64">{info}</TooltipContent>
            </Tooltip>
          ) : null}
          {href ? (
            <Link
              href={href}
              aria-label={hrefLabel ?? `Open ${title}`}
              className={cn(headerButtonClass, "size-7 border bg-card hover:bg-muted after:absolute after:-inset-2")}
            >
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          ) : null}
        </div>

        <div className="flex flex-col items-start gap-2 @[22rem]/card:flex-row @[22rem]/card:flex-wrap @[22rem]/card:items-center @[22rem]/card:justify-between @[22rem]/card:gap-x-3">
          <div className="min-w-0 text-[1.75rem] leading-none font-semibold tabular-nums tracking-tight">
            {value}
          </div>
          {trend || visual ? (
            <div className="flex shrink-0 items-center gap-3 @[22rem]/card:ml-auto">
              {visual}
              {trend ? (
                <span
                  className={cn(
                    "inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-medium",
                    trendChipClass(trendTone!)
                  )}
                >
                  <TrendIcon direction={trend.direction} />
                  <span className="sr-only">{trendSrText[trend.direction]} </span>
                  <span className="tabular-nums">{trend.label}</span>
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        {hasMeta || footer ? (
          <div className="mt-auto flex flex-col gap-3">
            {hasMeta ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                {trendCaption ? <span>{trendCaption}</span> : null}
                {helperText ? <CardDescription className="min-w-0 text-xs">{helperText}</CardDescription> : null}
              </div>
            ) : null}
            {footer ? <div className="text-sm">{footer}</div> : null}
          </div>
        ) : null}
      </CardContent>
    </ShadcnCard>
  );
}

/** Alias for metric / KPI usage in dashboards. */
export const MetricCard = Card;
