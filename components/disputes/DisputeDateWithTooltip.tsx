"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { FormattedDate } from "@/components/FormattedDate";
import { formatDateTime } from "@/lib/format";

export function DisputeDateWithTooltip({
  value,
  showNotResolvedSrOnly = false,
}: {
  value: string | null | undefined;
  /** When true, empty value shows sr-only "Not resolved" (Resolved column). */
  showNotResolvedSrOnly?: boolean;
}) {
  if (!value) {
    return (
      <span className="text-sm text-muted-foreground">
        —
        {showNotResolvedSrOnly ? (
          <span className="sr-only">Not resolved</span>
        ) : null}
      </span>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="cursor-default rounded-sm text-sm underline decoration-dotted underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <FormattedDate value={value} variant="date" />
        </span>
      </TooltipTrigger>
      <TooltipContent className="text-xs">
        {formatDateTime(value)}
      </TooltipContent>
    </Tooltip>
  );
}