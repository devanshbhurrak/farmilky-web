import { Link, useNavigate } from 'react-router-dom';
import { CalendarSync, Plus } from 'lucide-react';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { SubscriptionCard } from './subscription-card';
import { useMySubscriptions } from './subscription-hooks';
import { SubscriptionSkeleton } from './subscription-skeleton';

export function SubscriptionListPage() {
  const navigate = useNavigate();
  const { data: subscriptions = [], isLoading, isError, error, refetch } = useMySubscriptions();

  return (
    <section className="app-container max-w-5xl py-10 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Recurring Plans</p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#2e5a38] sm:text-4xl">My Subscriptions</h1>
        </div>
        <Link
          to="/subscriptions/new"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#2e5a38] px-5 text-sm font-semibold text-white hover:bg-[#23472b]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Subscription
        </Link>
      </div>

      {isLoading ? (
        <SubscriptionSkeleton />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Unable to load your subscriptions.'}
          onRetry={() => void refetch()}
        />
      ) : subscriptions.length === 0 ? (
        <EmptyState
          icon={<CalendarSync className="h-6 w-6" aria-hidden="true" />}
          title="No subscriptions yet"
          description="Set up recurring morning or evening deliveries for milk and daily essentials."
          actionLabel="Start a Subscription"
          onAction={() => navigate('/subscriptions/new')}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {subscriptions.map((sub) => (
            <SubscriptionCard key={sub.id} subscription={sub} />
          ))}
        </div>
      )}
    </section>
  );
}
