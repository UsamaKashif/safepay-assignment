import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type SectionCardProps = {
  /** Section heading text. Rendered as `headingLevel` (default h2) and labels the `<section>`. */
  title: string;
  /** Decorative lucide icon shown left of the title. */
  icon?: LucideIcon;
  /** Short meta line under/next to the title, e.g. "Derived from settled transactions". */
  description?: React.ReactNode;
  /** Right-aligned header slot: a count, a link, a small button. */
  actions?: React.ReactNode;
  /** Body. Rendered inside the inner white panel. */
  children: React.ReactNode;
  /** Remove inner panel padding (tables that run edge to edge). Default false. */
  flush?: boolean;
  headingLevel?: "h2" | "h3";
  className?: string;
  /** Extra classes for the inner panel. */
  panelClassName?: string;
  id?: string;
};

/**
 * "Tray" section card: a muted outer tray carrying the header (icon + title + actions),
 * with the content in an inset white panel. Concentric radii: outer `rounded-lg` (16px),
 * 6px tray padding, inner panel 10px. Flat (hairline ring, no shadow), per DESIGN.md.
 * Server component.
 */
export function SectionCard({
  title,
  icon: Icon,
  description,
  actions,
  children,
  flush = false,
  headingLevel = "h2",
  className,
  panelClassName,
  id,
}: SectionCardProps) {
  const Heading = headingLevel;
  const headingId = `${id ?? slug(title)}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("flex min-w-0 flex-col rounded-lg bg-muted/70 p-1.5 ring-1 ring-border/60", className)}
    >
      <header className="flex min-h-10 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {Icon ? <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden /> : null}
          <Heading id={headingId} className="truncate text-sm font-medium text-foreground">
            {title}
          </Heading>
          {description ? (
            <span className="hidden truncate text-xs text-muted-foreground sm:inline">· {description}</span>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </header>
      <div
        className={cn(
          "min-w-0 flex-1 rounded-[calc(var(--radius-lg)-6px)] border bg-card",
          flush ? "overflow-hidden" : "p-4",
          panelClassName
        )}
      >
        {children}
      </div>
    </section>
  );
}

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
