"use client";

import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export type ErrorStateProps = {
  title: string;
  description?: string;
  /** Called by the Retry button. Omit to hide the button. */
  onRetry?: () => void;
  className?: string;
};

/** Destructive alert with a Retry button (`role="alert"`). Client component: takes an `onRetry` callback. */
export function ErrorState({ title, description, onRetry, className }: ErrorStateProps) {
  return (
    <Alert variant="destructive" role="alert" className={className}>
      <CircleAlert aria-hidden />
      <AlertTitle className="line-clamp-none">{title}</AlertTitle>
      {description ? <AlertDescription>{description}</AlertDescription> : null}
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="col-start-2 mt-3 h-11 w-full justify-self-start border-danger/40 bg-card text-danger-ink sm:h-9 sm:w-auto"
        >
          Retry
        </Button>
      ) : null}
    </Alert>
  );
}
