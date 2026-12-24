import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatINR } from '@/lib/currency';
import type { CartView } from '@/types';

export interface CheckoutSummaryProps {
  cart: CartView;
  isSubmitting: boolean;
}

export function CheckoutSummary({ cart, isSubmitting }: CheckoutSummaryProps) {
  const hasOutOfStock = cart.items.some((item) => typeof item.stock === 'number' && item.stock <= 0);

  return (
    <Card className="sticky top-24 space-y-5 p-6">
      <h2 className="font-display text-xl font-semibold text-[#1c241e]">Order Summary</h2>

      <ul className="divide-y divide-[#e6dcce] text-sm">
        {cart.items.map((item) => (
          <li
            key={`${item.productId}-${item.variantId ?? 'default'}`}
            className="flex items-start justify-between gap-3 py-2.5"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#1c241e]">{item.productName}</p>
              <p className="text-xs text-[#5f6b63]">
                {item.variantLabel ? `${item.variantLabel} · ` : ''}Qty {item.quantity}
              </p>
            </div>
            <span className="shrink-0 font-semibold text-[#1c241e] tabular-nums">
              {formatINR(item.lineTotal)}
            </span>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between border-t border-[#e6dcce] pt-4">
        <span className="text-base font-semibold text-[#1c241e]">Total</span>
        <span className="text-xl font-bold text-[#2e5a38] tabular-nums">
          {formatINR(cart.cartTotal)}
        </span>
      </div>

      <p className="text-xs text-[#5f6b63]">
        Final availability and pricing are verified by the server when you place your order.
      </p>

      {hasOutOfStock && (
        <p role="alert" className="text-xs font-semibold text-[#b91c1c]">
          One or more items in your cart are out of stock. Please return to your cart to remove them.
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={hasOutOfStock} isLoading={isSubmitting}>
        Place Order
      </Button>
    </Card>
  );
}
