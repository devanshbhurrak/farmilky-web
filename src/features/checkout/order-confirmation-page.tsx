import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '@/components/data/status-badge';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { UUID_REGEX } from '@/features/products/product-api';
import { formatINR } from '@/lib/currency';
import { formatDateIN } from '@/lib/date';
import { useOrderConfirmation } from './checkout-hooks';

export function OrderConfirmationPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const validId = Boolean(orderId && UUID_REGEX.test(orderId));
  const { data, isLoading, isError, error, refetch } = useOrderConfirmation(orderId);

  if (!validId) {
    return (
      <section className="app-container py-16">
        <EmptyState
          title="Order not found"
          description="The order confirmation link appears to be invalid."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="app-container max-w-2xl py-12" aria-busy="true">
        <Skeleton className="mx-auto mb-4 h-12 w-12 rounded-full" />
        <Skeleton className="mx-auto h-8 w-64" />
        <Skeleton className="mt-8 h-56 w-full rounded-2xl" />
      </section>
    );
  }

  if (isError) {
    return (
      <section className="app-container max-w-2xl py-12">
        <ErrorState
          title="Unable to load order details"
          message={error instanceof Error ? error.message : 'Please try again shortly.'}
          onRetry={() => void refetch()}
        />
      </section>
    );
  }

  if (!data?.order) return null;
  const { order, items } = data;
  const addressParts = [
    order.addressStreet,
    order.addressCity,
    order.addressState,
    order.addressPincode,
  ].filter(Boolean);

  return (
    <section className="app-container max-w-2xl py-12 sm:py-16">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#ecfdf3] text-[#166534]">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-bold text-[#2e5a38]">Order Placed!</h1>
        <p className="mt-2 text-sm text-[#5f6b63]">
          Order <span className="font-semibold text-[#1c241e]">{order.orderNumber ?? order.id}</span> has been
          received.
        </p>
      </div>

      <Card className="space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6dcce] pb-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5f6b63]">Order Status</p>
            <StatusBadge status={order.orderStatus} />
          </div>
          <div className="space-y-1 text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5f6b63]">Payment</p>
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>

        <div className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5f6b63]">Delivery</p>
            <p className="mt-1 font-medium text-[#1c241e]">
              {order.deliveryDate ? formatDateIN(order.deliveryDate) : 'To be confirmed'}
              {order.deliverySlot ? ` · ${order.deliverySlot === 'morning' ? 'Morning' : 'Evening'}` : ''}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5f6b63]">Payment Method</p>
            <p className="mt-1 font-medium text-[#1c241e]">
              {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online'}
              {' · '}
              {order.billingMode === 'subscription_ledger' ? 'Account Ledger' : 'Pay at Delivery'}
            </p>
          </div>
          {addressParts.length > 0 && (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5f6b63]">Address</p>
              <p className="mt-1 font-medium text-[#1c241e]">{addressParts.join(', ')}</p>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#e6dcce] pt-4">
            <h2 className="mb-3 text-sm font-semibold text-[#1c241e]">Items</h2>
            <ul className="divide-y divide-[#e6dcce] text-sm">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2">
                  <div>
                    <p className="font-medium text-[#1c241e]">{item.productName ?? 'Item'}</p>
                    <p className="text-xs text-[#5f6b63]">
                      {item.variantLabel ? `${item.variantLabel} · ` : ''}Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-[#1c241e] tabular-nums">
                    {formatINR(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#e6dcce] pt-4">
          <span className="text-base font-semibold text-[#1c241e]">Total</span>
          <span className="text-xl font-bold text-[#2e5a38] tabular-nums">
            {formatINR(order.totalAmount)}
          </span>
        </div>
      </Card>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to={`/my-orders/${encodeURIComponent(order.id)}`}
          className="inline-flex h-11 items-center rounded-xl bg-[#2e5a38] px-5 text-sm font-semibold text-white hover:bg-[#23472b]"
        >
          View Order Details
        </Link>
        <Link
          to="/my-orders"
          className="inline-flex h-11 items-center rounded-xl border border-[#cbbba5] bg-white px-5 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
        >
          My Orders
        </Link>
        <Link
          to="/products"
          className="inline-flex h-11 items-center rounded-xl border border-[#cbbba5] bg-white px-5 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
        >
          Continue Shopping
        </Link>
      </div>
    </section>
  );
}
