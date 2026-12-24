import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatINR } from '@/lib/currency';

export interface CartSummaryProps {
  itemCount: number;
  cartTotal: number;
  isClearing?: boolean;
  onRequestClear: () => void;
}

export function CartSummary({ itemCount, cartTotal, isClearing = false, onRequestClear }: CartSummaryProps) {
  return (
    <Card className="sticky top-24 space-y-5 p-6">
      <h2 className="font-display text-xl font-semibold text-[#1c241e]">Order Summary</h2>

      <div className="space-y-2 border-b border-[#e6dcce] pb-4 text-sm">
        <div className="flex items-center justify-between text-[#4a554e]">
          <span>Items ({itemCount})</span>
          <span className="font-semibold text-[#1c241e] tabular-nums">{formatINR(cartTotal)}</span>
        </div>
        <p className="text-xs text-[#5f6b63]">
          Prices and totals are calculated by the server using your account pricing where applicable.
        </p>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-base font-semibold text-[#1c241e]">Total</span>
        <span className="text-xl font-bold text-[#2e5a38] tabular-nums">{formatINR(cartTotal)}</span>
      </div>

      <Link
        to="/checkout"
        className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#2e5a38] text-sm font-semibold text-white transition-colors hover:bg-[#23472b]"
      >
        Proceed to Checkout
      </Link>

      <Button variant="ghost" size="sm" className="w-full text-[#b91c1c] hover:bg-[#fef2f2]" onClick={onRequestClear} isLoading={isClearing}>
        Clear Cart
      </Button>
    </Card>
  );
}
