import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { PriceDisplay } from '@/components/data/price-display';
import { QuantityStepper } from '@/components/data/quantity-stepper';
import { formatINR } from '@/lib/currency';
import { getImageUrl, PRODUCT_PLACEHOLDER } from '@/lib/media';
import type { CartItemView } from '@/types';
import { MAX_CART_QUANTITY } from './cart-api';

export interface CartItemRowProps {
  item: CartItemView;
  isBusy?: boolean;
  onQuantityChange: (nextQty: number) => void;
  onRemove: () => void;
}

export function CartItemRow({ item, isBusy = false, onQuantityChange, onRemove }: CartItemRowProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const imageSrc = imgFailed ? PRODUCT_PLACEHOLDER : getImageUrl(item.productImage);
  const isOutOfStock = typeof item.stock === 'number' && item.stock <= 0;
  const maxAllowed =
    typeof item.stock === 'number' && item.stock > 0
      ? Math.min(MAX_CART_QUANTITY, item.stock)
      : MAX_CART_QUANTITY;
  const safeQuantity = Math.max(1, Number(item.quantity) || 1);

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-[#e6dcce] bg-white p-4 shadow-[0_2px_10px_rgba(46,90,56,0.04)] sm:flex-row sm:items-center">
      <Link
        to={`/products/${item.productId}`}
        className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#f1eae0]"
      >
        <img
          src={imageSrc}
          alt={item.productName || 'Product'}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      </Link>

      <div className="min-w-0 flex-1 space-y-1">
        <Link
          to={`/products/${item.productId}`}
          className="font-display text-lg font-semibold text-[#1c241e] hover:text-[#2e5a38]"
        >
          {item.productName || 'Unavailable item'}
        </Link>
        {item.variantLabel && (
          <p className="text-xs font-medium text-[#5f6b63]">Option: {item.variantLabel}</p>
        )}
        {isOutOfStock && (
          <p className="text-xs font-semibold text-[#b91c1c]">Currently out of stock — please remove to continue.</p>
        )}
        <PriceDisplay price={item.unitPrice} originalPrice={item.originalPrice} size="sm" />
      </div>

      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <p className="text-base font-bold text-[#1c241e] tabular-nums">{formatINR(item.lineTotal)}</p>
        <div className="flex items-center gap-2">
          <QuantityStepper
            value={safeQuantity}
            min={1}
            max={maxAllowed}
            step={1}
            disabled={isBusy || isOutOfStock}
            ariaLabel={`Quantity for ${item.productName || 'item'}`}
            onChange={onQuantityChange}
          />
          <button
            type="button"
            onClick={onRemove}
            disabled={isBusy}
            aria-label={`Remove ${item.productName || 'item'} from cart`}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#e6dcce] bg-white text-[#b91c1c] transition-colors hover:bg-[#fef2f2] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
