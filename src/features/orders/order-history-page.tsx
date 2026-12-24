import { useNavigate, useSearchParams } from 'react-router-dom';
import { Package } from 'lucide-react';
import { Pagination } from '@/components/data/pagination';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { cn } from '@/lib/utils';
import type { OrderStatus } from '@/types';
import { OrderCard } from './order-card';
import { useMyOrders } from './order-hooks';
import { OrderSkeleton } from './order-skeleton';

const STATUS_TABS: Array<{ value: '' | OrderStatus; label: string }> = [
  { value: '', label: 'All' },
  { value: 'placed', label: 'Placed' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const VALID_STATUSES = new Set<string>(['placed', 'confirmed', 'delivered', 'cancelled']);

export function OrderHistoryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawStatus = searchParams.get('status') ?? '';
  const status = VALID_STATUSES.has(rawStatus) ? (rawStatus as OrderStatus) : undefined;
  const parsedPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const { data, isLoading, isError, error, refetch } = useMyOrders({ page, limit: 10, status });
  const orders = data?.items ?? [];

  function setStatusFilter(nextStatus: '' | OrderStatus) {
    const next = new URLSearchParams(searchParams);
    if (nextStatus) next.set('status', nextStatus);
    else next.delete('status');
    next.delete('page');
    setSearchParams(next);
  }

  function handlePageChange(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    if (nextPage > 1) next.set('page', String(nextPage));
    else next.delete('page');
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  return (
    <section className="app-container max-w-4xl py-10 sm:py-12">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">Account</p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#2e5a38] sm:text-4xl">My Orders</h1>
      </div>

      <div role="group" aria-label="Filter orders by status" className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => {
          const active = (status ?? '') === tab.value;
          return (
            <button
              key={tab.label}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                'inline-flex h-9 shrink-0 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-colors',
                active
                  ? 'border-[#2e5a38] bg-[#2e5a38] text-white'
                  : 'border-[#e6dcce] bg-white text-[#4a554e] hover:border-[#2e5a38] hover:text-[#2e5a38]',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <OrderSkeleton />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Unable to load your orders.'}
          onRetry={() => void refetch()}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" aria-hidden="true" />}
          title={status ? `No ${status} orders` : 'No orders yet'}
          description={
            status
              ? 'Try selecting a different status filter.'
              : 'When you place an order, it will appear here.'
          }
          actionLabel={status ? 'Show All Orders' : 'Browse Products'}
          onAction={() => (status ? setStatusFilter('') : navigate('/products'))}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}

      {data && data.meta.totalPages > 1 && (
        <div className="mt-8">
          <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onPageChange={handlePageChange} />
        </div>
      )}
    </section>
  );
}
