import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  /** One muted line. May contain inline nodes (e.g. an id in `font-mono`). */
  description?: ReactNode;
  /** Optional call to action, usually a `<Button>`. */
  action?: ReactNode;
  /** Render the title as an `h1` (full-page states such as not-found). Defaults to a `p`. */
  asHeading?: boolean;
  className?: string;
};

/** Centred empty / filtered-empty placeholder. Server component. */
export function EmptyState({ icon: Icon, title, description, action, asHeading, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-1 px-4 py-10 text-center", className)}>
      <Icon className="mb-2 size-8 text-muted-foreground" aria-hidden />
      {asHeading ? (
        <h1 className="text-sm font-medium">{title}</h1>
      ) : (
        <p className="text-sm font-medium">{title}</p>
      )}
      {description ? <p className="max-w-sm text-sm text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
