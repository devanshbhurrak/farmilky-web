import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { StatusBadge } from '@/components/data/status-badge';
import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { UUID_REGEX } from '@/features/products/product-api';
import { ApiError } from '@/lib/api-client';
import { formatINR } from '@/lib/currency';
import { formatDateIN, formatDateTimeIN } from '@/lib/date';
import { useCancelOrder, useOrderDetail } from './order-hooks';
import { OrderItems } from './order-items';
import { useMyReturns } from './return-hooks';
import { ReturnRequestDialog } from './return-request-dialog';

const RETURN_WINDOW_MS = 24 * 60 * 60 * 1000;

export function OrderDetailPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const validId = Boolean(orderId && UUID_REGEX.test(orderId));
  const { data, isLoading, isError, error, refetch } = useOrderDetail(orderId);
  const { data: returnsData } = useMyReturns();
  const cancelOrder = useCancelOrder();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [nowMs] = useState(() => Date.now());

  if (!validId) {
    return (
      <section className="app-container max-w-3xl py-16">
        <EmptyState
          title="Order not found"
          description="The order link appears to be invalid."
          actionLabel="Back to My Orders"
          onAction={() => navigate('/my-orders')}
        />
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="app-container max-w-3xl py-12" aria-busy="true">
        <Skeleton className="mb-6 h-5 w-32" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </section>
    );
  }

  if (isError) {
    const status = error instanceof ApiError ? error.status : 0;
    if (status === 404 || status === 403) {
      return (
        <section className="app-container max-w-3xl py-16">
          <EmptyState
            title={status === 403 ? 'Access denied' : 'Order not found'}
            description={
              status === 403
                ? 'You do not have permission to view this order.'
                : 'This order could not be found.'
            }
            actionLabel="Back to My Orders"
            onAction={() => navigate('/my-orders')}
          />
        </section>
      );
    }
    return (
      <section className="app-container max-w-3xl py-16">
        <ErrorState
          message={error instanceof Error ? error.message : 'Unable to load order details.'}
          onRetry={() => void refetch()}
        />
      </section>
    );
  }

  if (!data?.order) return null;
  const { order, items, attempts } = data;
  const existingReturn = returnsData?.items.find((ret) => ret.orderId === order.id);

  const canCancel = order.orderStatus === 'placed' || order.orderStatus === 'confirmed';
  const deliveredAtMs = order.deliveredAt ? new Date(order.deliveredAt).getTime() : NaN;
  const withinReturnWindow =
    order.orderStatus === 'delivered' &&
    Number.isFinite(deliveredAtMs) &&
    nowMs - deliveredAtMs <= RETURN_WINDOW_MS;
  const canRequestReturn = withinReturnWindow && !existingReturn && items.length > 0;

  const addressParts = [
    order.addressStreet,
    order.addressCity,
    order.addressState,
    order.addressPincode,
  ].filter(Boolean);

  async function handleConfirmCancel() {
    try {
      await cancelOrder.mutateAsync({ orderId: order.id });
      setCancelOpen(false);
      toast.success('Order cancelled.');
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to cancel order.');
    }
  }

  return (
    <section className="app-container max-w-3xl py-10 sm:py-12">
      <Link
        to="/my-orders"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2e5a38] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to my orders
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#2e5a38]">
            {order.orderNumber ?? order.id}
          </h1>
          <p className="mt-1 text-sm text-[#5f6b63]">
            {order.createdAt ? `Placed ${formatDateTimeIN(order.createdAt)}` : 'Order details'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={order.orderStatus} />
          <StatusBadge
            status={order.paymentStatus}
            label={order.paymentStatus === 'pending' && order.paymentMethod === 'COD' ? 'COD Pending' : undefined}
          />
        </div>
      </div>

      <Card className="space-y-6 p-6">
        <div className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5f6b63]">Delivery</p>
            <p className="mt-1 font-medium text-[#1c241e]">
              {order.deliveryDate ? formatDateIN(order.deliveryDate) : 'To be confirmed'}
              {order.deliverySlot ? ` · ${order.deliverySlot === 'morning' ? 'Morning' : 'Evening'}` : ''}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#5f6b63]">Payment &amp; Billing</p>
            <p className="mt-1 font-medium text-[#1c241e]">
              {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Online'}
              {' · '}
              {order.billingMode === 'subscription_ledger' ? 'Account Ledger' : 'Pay at Delivery'}
            </p>
          </div>
          {addressParts.length > 0 && (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5f6b63]">Delivery Address</p>
              <p className="mt-1 font-medium text-[#1c241e]">{addressParts.join(', ')}</p>
            </div>
          )}
        </div>

        <div className="border-t border-[#e6dcce] pt-4">
          <h2 className="mb-2 text-sm font-semibold text-[#1c241e]">Items</h2>
          <OrderItems items={items} />
        </div>

        <div className="flex items-center justify-between border-t border-[#e6dcce] pt-4">
          <span className="text-base font-semibold text-[#1c241e]">
            {order.paymentStatus === 'paid' ? 'Total Paid' : 'Order Total'}
          </span>
          <span className="text-xl font-bold text-[#2e5a38] tabular-nums">
            {formatINR(order.totalAmount)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-[#e6dcce] pt-4">
          {canCancel && (
            <Button variant="danger" onClick={() => setCancelOpen(true)}>
              Cancel Order
            </Button>
          )}
          {canRequestReturn && (
            <Button variant="outline" onClick={() => setReturnOpen(true)}>
              Request Return
            </Button>
          )}
          <Link
            to={`/complaints?relatedTo=order&referenceId=${encodeURIComponent(order.id)}`}
            className="inline-flex h-11 items-center rounded-xl border border-[#cbbba5] bg-white px-5 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
          >
            Raise Complaint
          </Link>
        </div>
      </Card>

      {existingReturn && (
        <Card className="mt-6 space-y-2 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#1c241e]">Return Request</h2>
            <StatusBadge status={existingReturn.status} />
          </div>
          <p className="text-sm text-[#4a554e]">Reason: {existingReturn.reason}</p>
          {existingReturn.adminNotes && (
            <p className="text-xs text-[#5f6b63]">Team note: {existingReturn.adminNotes}</p>
          )}
          <p className="text-xs text-[#5f6b63]">
            Return requests are reviewed by our team. Refunds or account adjustments are applied only after approval.
          </p>
        </Card>
      )}

      {attempts.length > 0 && (
        <Card className="mt-6 p-5">
          <h2 className="font-display mb-3 text-lg font-semibold text-[#1c241e]">Delivery Attempts</h2>
          <ul className="space-y-2 text-sm">
            {attempts.map((attempt) => (
              <li key={attempt.id} className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={attempt.status} />
                <span className="text-xs text-[#5f6b63]">
                  {attempt.attemptedAt ? formatDateTimeIN(attempt.attemptedAt) : ''}
                  {attempt.reason ? ` · ${attempt.reason}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => void handleConfirmCancel()}
        title="Cancel this order?"
        description="Your order will be cancelled if it has not yet been dispatched."
        confirmLabel="Cancel Order"
        destructive
        isLoading={cancelOrder.isPending}
      />

      <ReturnRequestDialog
        open={returnOpen}
        onClose={() => setReturnOpen(false)}
        orderId={order.id}
        items={items}
      />
    </section>
  );
}
