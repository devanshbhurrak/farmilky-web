import { formatINR } from '@/lib/currency';
import type { OrderItem } from '@/types';

export interface OrderItemsProps {
  items: OrderItem[];
}

export function OrderItems({ items }: OrderItemsProps) {
  if (!items.length) {
    return <p className="text-sm text-[#5f6b63]">No item details available.</p>;
  }

  return (
    <ul className="divide-y divide-[#e6dcce] text-sm">
      {items.map((item) => (
        <li key={item.id} className="flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="truncate font-semibold text-[#1c241e]">{item.productName ?? 'Item'}</p>
            <p className="text-xs text-[#5f6b63]">
              {item.variantLabel ? `${item.variantLabel} · ` : ''}
              {formatINR(item.unitPrice)} × {item.quantity}
            </p>
          </div>
          <span className="shrink-0 font-semibold text-[#1c241e] tabular-nums">
            {formatINR(item.lineTotal)}
          </span>
        </li>
      ))}
    </ul>
  );
}
