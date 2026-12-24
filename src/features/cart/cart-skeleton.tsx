import { Skeleton } from '@/components/ui/skeleton';

export function CartSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-3" aria-busy="true">
      <div className="space-y-4 lg:col-span-2">
        {[1, 2].map((key) => (
          <div key={key} className="flex gap-4 rounded-2xl border border-[#e6dcce] bg-white p-4">
            <Skeleton className="h-20 w-20 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-9 w-32" />
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-[#e6dcce] bg-white p-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="mt-4 h-10 w-full" />
        <Skeleton className="mt-6 h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}
