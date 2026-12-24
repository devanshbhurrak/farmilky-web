import { Skeleton } from '@/components/ui/skeleton';

export function InvoiceSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading invoices">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full rounded-2xl" />
      ))}
    </div>
  );
}
