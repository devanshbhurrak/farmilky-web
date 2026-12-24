import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { StatusBadge } from '@/components/data/status-badge';
import { ErrorState } from '@/components/feedback/error-state';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs } from '@/components/ui/tabs';
import { ApiError } from '@/lib/api-client';
import { formatINR } from '@/lib/currency';
import { formatDateIN } from '@/lib/date';
import { titleCase } from '@/lib/utils';
import { SubscriptionDeliveryHistory } from './subscription-delivery-history';
import { useSubscriptionDetail } from './subscription-hooks';
import { SubscriptionLifecycleControls } from './subscription-lifecycle-controls';
import { SubscriptionSkipPanel } from './subscription-skip-panel';

export function SubscriptionDetailPage() {
  const { subscriptionId } = useParams<{ subscriptionId: string }>();
  const [activeTab, setActiveTab] = useState('upcoming');
  const { data: subscription, isLoading, isError, error, refetch } = useSubscriptionDetail(subscriptionId);

  if (isLoading) {
    return (
      <section className="app-container max-w-4xl space-y-4 py-10 sm:py-12">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-36 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </section>
    );
  }

  if (isError || !subscription) {
    const status = error instanceof ApiError ? error.status : undefined;
    const message =
      status === 403
        ? 'You do not have permission to view this subscription.'
        : status === 404 || !subscription
          ? 'Subscription not found.'
          : error instanceof Error
            ? error.message
            : 'Unable to load subscription details.';

    return (
      <section className="app-container max-w-4xl py-10 sm:py-12">
        <Link
          to="/subscriptions"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2e5a38] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to subscriptions
        </Link>
        <ErrorState
          message={message}
          onRetry={status === 403 || status === 404 ? undefined : () => void refetch()}
        />
      </section>
    );
  }

  const slots = Array.isArray(subscription.slots) && subscription.slots.length > 0
    ? subscription.slots
    : subscription.deliverySlot
      ? [{ deliverySlot: subscription.deliverySlot, quantityPerDelivery: subscription.quantityPerDelivery }]
      : [];

  return (
    <section className="app-container max-w-4xl py-10 sm:py-12">
      <Link
        to="/subscriptions"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2e5a38] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to subscriptions
      </Link>

      <Card className="mb-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Subscription Details</p>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#1c241e] sm:text-3xl">
              {subscription.productName ?? 'Subscription'}
            </h1>
            {subscription.variantLabel && (
              <p className="mt-0.5 text-sm text-[#5f6b63]">{subscription.variantLabel}</p>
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

        <dl className="mt-5 grid gap-3 border-t border-[#e6dcce] pt-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-[#5f6b63]">Next delivery</dt>
            <dd className="font-semibold text-[#1c241e]">
              {subscription.nextDeliveryDate ? formatDateIN(subscription.nextDeliveryDate) : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#5f6b63]">Price per delivery</dt>
            <dd className="font-semibold text-[#2e5a38] tabular-nums">
              {subscription.totalPricePerDelivery != null
                ? formatINR(subscription.totalPricePerDelivery)
                : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#5f6b63]">Account pending</dt>
            <dd className="font-semibold text-[#1c241e] tabular-nums">
              {formatINR(subscription.pendingAmount ?? 0)}
            </dd>
          </div>
        </dl>

        <div className="mt-4 border-t border-[#e6dcce] pt-4">
          <Link
            to={`/complaints?relatedTo=subscription&referenceId=${encodeURIComponent(subscription.id)}`}
            className="inline-flex h-9 items-center rounded-lg border border-[#cbbba5] bg-white px-3.5 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
          >
            Report an Issue
          </Link>
        </div>
      </Card>

      <Tabs
        value={activeTab}
        onChange={setActiveTab}
        ariaLabel="Subscription sections"
        items={[
          {
            value: 'upcoming',
            label: 'Upcoming 14 Days',
            content: <SubscriptionSkipPanel subscription={subscription} />,
          },
          {
            value: 'history',
            label: 'Delivery History',
            content: <SubscriptionDeliveryHistory deliveries={subscription.deliveries ?? []} />,
          },
          {
            value: 'manage',
            label: 'Vacation & Status',
            content: <SubscriptionLifecycleControls subscription={subscription} />,
          },
        ]}
      />
    </section>
  );
}
