import { Skeleton } from "@/components/ui/skeleton";

export default function DisputesLoading() {
  return (
    <div className="grid gap-6 motion-reduce:animate-none">
      <div className="grid gap-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton className="h-10 w-full max-w-xl rounded-lg" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-64 w-full rounded-lg" />
    </div>
  );
}