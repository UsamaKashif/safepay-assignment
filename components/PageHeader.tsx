import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type PageHeaderProps = {
  /** Rendered as the page's only `<h1>`. */
  title: ReactNode;
  /** Ancestor pages, rendered as muted links before the title so the heading doubles as the breadcrumb ("Dashboard › Title"). */
  trail?: { label: string; href: string }[];
  description?: ReactNode;
  /** Right-aligned on wide screens (buttons, links); wraps under the title on mobile. */
  actions?: ReactNode;
  /** Row under the title: ids, badges, contact details. */
  meta?: ReactNode;
  className?: string;
};

/** Page title block. Server component. Exactly one per page. */
export function PageHeader({ title, trail, description, actions, meta, className }: PageHeaderProps) {
  return (
    <header className={cn("flex flex-wrap items-start justify-between gap-x-6 gap-y-3", className)}>
      <div className="grid min-w-0 gap-1">
        {trail && trail.length > 0 ? (
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-2xl font-semibold tracking-tight">
              {trail.map((crumb) => (
                <li key={crumb.href} className="flex items-center gap-2">
                  <Link
                    href={crumb.href}
                    className="rounded-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {crumb.label}
                  </Link>
                  <ChevronRight className="size-5 text-muted-foreground/60" aria-hidden />
                </li>
              ))}
              <li aria-current="page" className="min-w-0">
                <h1 className="break-words">{title}</h1>
              </li>
            </ol>
          </nav>
        ) : (
          <h1 className="text-2xl font-semibold tracking-tight break-words">{title}</h1>
        )}
        {description ? <p className="max-w-prose text-sm text-muted-foreground">{description}</p> : null}
        {meta ? <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">{meta}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
