import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/data/status-badge';
import { Badge } from '@/components/ui/badge';
import { formatINR } from '@/lib/currency';
import { formatDateIN } from '@/lib/date';
import { titleCase } from '@/lib/utils';
import type { Subscription } from '@/types';

export interface SubscriptionCardProps {
  subscription: Subscription;
}

export function SubscriptionCard({ subscription }: SubscriptionCardProps) {
  const slots = Array.isArray(subscription.slots) && subscription.slots.length > 0
    ? subscription.slots
    : subscription.deliverySlot
      ? [{ deliverySlot: subscription.deliverySlot, quantityPerDelivery: subscription.quantityPerDelivery }]
      : [];

  return (
    <article className="rounded-2xl border border-[#e6dcce] bg-white p-5 shadow-[0_2px_10px_rgba(46,90,56,0.04)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#1c241e]">
            {subscription.productName ?? 'Subscription'}
          </h2>
          {subscription.variantLabel && (
            <p className="text-xs font-medium text-[#5f6b63]">{subscription.variantLabel}</p>
          )}
        </div>
        <StatusBadge status={subscription.status} />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <Badge variant="primary">{titleCase(subscription.deliverySchedule)}</Badge>
        {slots.map((slot) => (
          <Badge key={slot.deliverySlot} variant="info">
            {slot.deliverySlot === 'morning' ? 'Morning' : 'Evening'}: {slot.quantityPerDelivery}
          </Badge>
        ))}
      </div>

      {subscription.deliverySchedule === 'custom' && subscription.customDays?.length ? (
        <p className="mt-2 text-xs text-[#5f6b63]">Days: {subscription.customDays.join(', ')}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e6dcce] pt-3 text-sm">
        <span className="text-[#5f6b63]">
          {subscription.nextDeliveryDate
            ? `Next: ${formatDateIN(subscription.nextDeliveryDate)}`
            : subscription.startDate
              ? `Starts: ${formatDateIN(subscription.startDate)}`
              : 'Schedule active'}
        </span>
        <div className="flex items-center gap-3">
          {subscription.totalPricePerDelivery != null && (
            <span className="font-bold text-[#2e5a38] tabular-nums">
              {formatINR(subscription.totalPricePerDelivery)}/delivery
            </span>
          )}
          <Link
            to={`/subscriptions/${subscription.id}`}
            className="text-xs font-semibold text-[#2e5a38] hover:underline"
          >
            Manage →
          </Link>
        </div>
      </div>
    </article>
  );
}
