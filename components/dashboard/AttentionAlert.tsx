import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { formatCount } from "@/lib/format";

export type AttentionAlertProps = {
  /** Transactions with status `manual_review`. */
  manualReview: number;
  /** Merchants with status `suspended`. */
  suspendedMerchants: number;
  /** The suspended merchant, when there is exactly one; makes "View" a link to its page. */
  suspendedMerchant?: { id: string; name: string };
};

const linkClass =
  "rounded-sm font-medium underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * One-line warning strip for what needs a human right now, with inline links to act on it.
 * Renders nothing when there is nothing to flag. Server component.
 */
export function AttentionAlert({ manualReview, suspendedMerchants, suspendedMerchant }: AttentionAlertProps) {
  if (manualReview <= 0 && suspendedMerchants <= 0) return null;

  const singleSuspended = suspendedMerchants === 1 ? suspendedMerchant : undefined;

  return (
    // role="status": present on load but not urgent enough to interrupt a screen reader.
    <Alert variant="warning" role="status" className="py-2.5">
      <TriangleAlert aria-hidden />
      <AlertDescription className="flex flex-wrap items-center gap-x-5 gap-y-1">
        {manualReview > 0 ? (
          <span>
            {formatCount(manualReview)} {manualReview === 1 ? "transaction" : "transactions"} in manual review
            <span aria-hidden> · </span>
            <Link href="/?status=manual_review" className={linkClass}>
              Review<span className="sr-only"> manual review transactions</span>
            </Link>
          </span>
        ) : null}
        {suspendedMerchants > 0 ? (
          <span>
            {formatCount(suspendedMerchants)} {suspendedMerchants === 1 ? "merchant" : "merchants"} suspended
            {singleSuspended ? (
              <>
                <span aria-hidden> · </span>
                <Link href={`/merchants/${encodeURIComponent(singleSuspended.id)}`} className={linkClass}>
                  View<span className="sr-only"> {singleSuspended.name}</span>
                </Link>
              </>
            ) : null}
          </span>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
