import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { PriceDisplay } from '@/components/data/price-display';
import { StatusBadge } from '@/components/data/status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/auth-context';
import { useAddToCart } from '@/features/cart/cart-hooks';
import { ApiError } from '@/lib/api-client';
import { getImageUrl, PRODUCT_PLACEHOLDER } from '@/lib/media';
import { titleCase } from '@/lib/utils';
import type { Product } from '@/types';
import { getDisplayPricing } from './product-pricing';

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const addToCart = useAddToCart();
  const pricing = getDisplayPricing(product);
  const imageSrc = imgFailed ? PRODUCT_PLACEHOLDER : getImageUrl(product.imageUrl);
  const available = product.isAvailable === true;
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const defaultVariant = variants.find((v) => v.isDefault) ?? variants[0];

  async function handleAddToCart() {
    if (!isAuthenticated) {
      navigate(`/login?from=${encodeURIComponent(`/products/${product.id}`)}`);
      return;
    }
    try {
      await addToCart.mutateAsync({
        productId: product.id,
        variantId: defaultVariant?.id,
        quantity: 1,
      });
      toast.success(`${product.name} added to cart`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Unable to add item to cart.');
    }
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e6dcce] bg-white shadow-[0_2px_12px_rgba(46,90,56,0.06)] transition-shadow duration-200 hover:shadow-[0_12px_32px_rgba(46,90,56,0.12)]">
      <Link to={`/products/${product.id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#f1eae0]">
        <img
          src={imageSrc}
          alt={product.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {!available && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#1c241e]/55">
            <StatusBadge status="unavailable" label="Currently Unavailable" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="primary">{titleCase(product.category)}</Badge>
          {Array.isArray(product.variants) && product.variants.length > 1 && (
            <span className="text-xs font-medium text-[#5f6b63]">{product.variants.length} options</span>
          )}
        </div>

        <h3 className="font-display text-lg font-semibold leading-snug text-[#1c241e]">
          <Link to={`/products/${product.id}`} className="hover:text-[#2e5a38]">
            {product.name}
          </Link>
        </h3>

        {product.description && (
          <p className="line-clamp-2 text-sm text-[#5f6b63]">{product.description}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <PriceDisplay
            price={pricing.price}
            originalPrice={pricing.originalPrice}
            unit={pricing.unit}
            size="md"
          />
          <Button
            size="sm"
            variant={available ? 'primary' : 'outline'}
            disabled={!available}
            isLoading={addToCart.isPending}
            onClick={() => void handleAddToCart()}
          >
            {available ? 'Add' : 'Unavailable'}
          </Button>
        </div>
      </div>
    </article>
  );
}
