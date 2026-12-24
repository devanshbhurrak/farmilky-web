import { Skeleton } from '@/components/ui/skeleton';

export function SubscriptionSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2" aria-busy="true">
      {[1, 2].map((key) => (
        <div key={key} className="rounded-2xl border border-[#e6dcce] bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-12 w-full" />
        </div>
      ))}
    </div>
  );
}
