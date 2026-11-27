import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";

export default function MerchantNotFound() {
  return (
    <EmptyState
      asHeading
      icon={FileQuestion}
      title="Merchant not found"
      description="No merchant matches the id in this URL. Check the link or pick a merchant from the dashboard."
      action={
        <Button asChild className="h-11 sm:h-9">
          <Link href="/">Back to dashboard</Link>
        </Button>
      }
    />
  );
}