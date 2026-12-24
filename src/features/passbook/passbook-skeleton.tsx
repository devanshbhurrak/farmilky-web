import { Skeleton } from '@/components/ui/skeleton';

export function PassbookSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading passbook transactions">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-2xl" />
      ))}
    </div>
  );
}
