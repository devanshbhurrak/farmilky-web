import { Link } from 'react-router-dom';
import { StatusBadge } from '@/components/data/status-badge';
import { formatINR } from '@/lib/currency';
import { formatDateIN } from '@/lib/date';
import type { Order } from '@/types';

export interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  return (
    <article className="rounded-2xl border border-[#e6dcce] bg-white p-5 shadow-[0_2px_10px_rgba(46,90,56,0.04)] transition-shadow hover:shadow-[0_10px_24px_rgba(46,90,56,0.09)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#1c241e]">
            {order.orderNumber ?? order.id}
          </h2>
          <p className="mt-0.5 text-xs text-[#5f6b63]">
            {order.createdAt ? `Placed ${formatDateIN(order.createdAt)}` : 'Order placed'}
            {order.deliveryDate ? ` · Delivery ${formatDateIN(order.deliveryDate)}` : ''}
            {order.deliverySlot ? ` (${order.deliverySlot === 'morning' ? 'Morning' : 'Evening'})` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={order.orderStatus} />
          <StatusBadge
            status={order.paymentStatus}
            label={order.paymentStatus === 'pending' && order.paymentMethod === 'COD' ? 'COD Pending' : undefined}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-[#e6dcce] pt-4">
        <p className="text-lg font-bold text-[#2e5a38] tabular-nums">{formatINR(order.totalAmount)}</p>
        <Link
          to={`/my-orders/${encodeURIComponent(order.id)}`}
          className="inline-flex h-9 items-center rounded-xl border border-[#cbbba5] px-3.5 text-xs font-semibold text-[#2e5a38] transition-colors hover:border-[#2e5a38] hover:bg-[#ebf2ec]"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
