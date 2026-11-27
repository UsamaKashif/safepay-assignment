import { SectionCard } from "@/components/SectionCard";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeftRight, Store } from "lucide-react";

/** Skeleton shaped like the dashboard: header, four KPI cards, transactions table + merchants rail. */
export default function DashboardLoading() {
  return (
    <div role="status" aria-busy="true" className="grid gap-6">
      <span className="sr-only">Loading dashboard…</span>

      <div className="grid gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-5 w-72 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 @sm/main:grid-cols-2 @4xl/main:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-lg" />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 @5xl/main:grid-cols-[minmax(0,1fr)_20rem] @5xl/main:items-start">
        <SectionCard title="Transactions" icon={ArrowLeftRight} flush>
          <div className="grid gap-3 p-4">
            <Skeleton className="h-11 w-full max-w-md md:h-9" />
            <Skeleton className="h-11 w-full max-w-lg md:h-9" />
          </div>
          <div className="grid gap-px border-t">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-none" />
            ))}
          </div>
        </SectionCard>
        <SectionCard title="Merchants" icon={Store} flush className="order-first @5xl/main:order-none">
          <div className="grid gap-3 p-3">
            <Skeleton className="h-11 w-full md:h-9" />
            <Skeleton className="h-24 w-full" />
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
