import { CalendarX2 } from 'lucide-react';
import { StatusBadge } from '@/components/data/status-badge';
import { EmptyState } from '@/components/feedback/empty-state';
import { formatINR } from '@/lib/currency';
import { formatDateIN } from '@/lib/date';
import { titleCase } from '@/lib/utils';
import type { SubscriptionDelivery } from '@/types';

export interface SubscriptionDeliveryHistoryProps {
  deliveries: SubscriptionDelivery[];
}

export function SubscriptionDeliveryHistory({ deliveries }: SubscriptionDeliveryHistoryProps) {
  if (!Array.isArray(deliveries) || deliveries.length === 0) {
    return (
      <EmptyState
        icon={<CalendarX2 className="h-6 w-6" aria-hidden="true" />}
        title="No deliveries recorded yet"
        description="Your completed, skipped, and upcoming delivery logs will appear here."
      />
    );
  }

  return (
    <div className="space-y-3">
      {deliveries.map((entry) => (
        <div
          key={entry.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6dcce] bg-white p-4"
        >
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#1c241e]">{formatDateIN(entry.deliveryDate)}</p>
            <p className="text-xs text-[#5f6b63]">
              {entry.deliverySlot ? `${titleCase(entry.deliverySlot)} slot` : 'Scheduled delivery'}
              {entry.quantityDelivered != null ? ` · Delivered: ${entry.quantityDelivered}` : ''}
            </p>
            {entry.reason && <p className="text-xs text-[#5f6b63]">Reason: {entry.reason}</p>}
          </div>
          <div className="flex items-center gap-3">
            {entry.amount != null && (
              <span className="text-sm font-bold text-[#2e5a38] tabular-nums">
                {formatINR(entry.amount)}
              </span>
            )}
            <StatusBadge status={entry.status} />
          </div>
        </div>
      ))}
    </div>
  );
}
