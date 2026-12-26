import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { PriceDisplay } from '@/components/data/price-display';
import { QuantityStepper } from '@/components/data/quantity-stepper';
import { StatusBadge } from '@/components/data/status-badge';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/features/auth/auth-context';
import { MAX_CART_QUANTITY } from '@/features/cart/cart-api';
import { useAddToCart } from '@/features/cart/cart-hooks';
import { ApiError } from '@/lib/api-client';
import { getImageUrl, PRODUCT_PLACEHOLDER } from '@/lib/media';
import { DEFAULT_OG_IMAGE, SITE_URL, usePageSeo } from '@/lib/seo';
import { cn, titleCase } from '@/lib/utils';
import type { ProductVariant } from '@/types';
import { isProductUuid } from './product-api';
import { useProduct } from './product-hooks';
import { formatProductUnit } from './product-pricing';

export function ProductDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const validId = isProductUuid(productId);
  const { isAuthenticated } = useAuth();
  const { data: product, isLoading, isError, error, refetch } = useProduct(productId);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);
  const addToCart = useAddToCart();

  const seoVariants: ProductVariant[] = product && Array.isArray(product.variants) ? product.variants : [];
  const seoVariant =
    seoVariants.find((v) => v.id === selectedVariantId) ?? seoVariants.find((v) => v.isDefault) ?? seoVariants[0];
  const seoBasePrice = product ? (seoVariant ? Number(seoVariant.price) : Number(product.basePrice ?? 0)) : 0;
  const seoDiscounted =
    seoVariant?.discountedPrice != null ? Number(seoVariant.discountedPrice) : null;
  const seoPrice =
    seoDiscounted !== null && Number.isFinite(seoDiscounted) && seoDiscounted < seoBasePrice
      ? seoDiscounted
      : seoBasePrice;
  const seoAvailable = Boolean(
    product && product.isAvailable === true && (seoVariant ? seoVariant.isAvailable !== false : true),
  );
  const seoRawImage = product?.imageUrl ? getImageUrl(product.imageUrl) : '';
  const seoImage = seoRawImage.startsWith('http')
    ? seoRawImage
    : seoRawImage
      ? `${SITE_URL}${seoRawImage.startsWith('/') ? seoRawImage : `/${seoRawImage}`}`
      : DEFAULT_OG_IMAGE;
  const seoDescription = product?.description?.trim()
    ? product.description.trim().slice(0, 155)
    : product
      ? `Order fresh ${product.name} online from Farmilky.`
      : 'Browse fresh milk and dairy products from Farmilky.';
  const isMissingProduct = !validId || (isError && error instanceof ApiError && error.status === 404);

  usePageSeo({
    title: product
      ? product.name
      : isMissingProduct
        ? 'Product Not Found'
        : 'Product Details',
    description: seoDescription,
    path: product ? `/products/${product.id}` : undefined,
    noindex: isMissingProduct || isError,
    image: product ? seoImage : DEFAULT_OG_IMAGE,
    type: product ? 'product' : 'website',
    jsonLd: product
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description: seoDescription,
            image: seoImage,
            category: titleCase(product.category),
            offers: {
              '@type': 'Offer',
              url: `${SITE_URL}/products/${product.id}`,
              priceCurrency: 'INR',
              price: Number.isFinite(seoPrice) ? seoPrice : 0,
              availability: seoAvailable
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: `${SITE_URL}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Products',
                item: `${SITE_URL}/products`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: product.name,
                item: `${SITE_URL}/products/${product.id}`,
              },
            ],
          },
        ]
      : undefined,
  });

  if (!validId) {
    return (
      <section className="app-container py-16">
        <EmptyState
          title="Product not found"
          description="The product link appears to be invalid."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="app-container py-10" aria-busy="true">
        <Skeleton className="mb-6 h-5 w-32" />
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-40" />
          </div>
        </div>
      </section>
    );
  }

  if (isError) {
    const isNotFound = error instanceof ApiError && error.status === 404;
    if (isNotFound) {
      return (
        <section className="app-container py-16">
          <EmptyState
            title="Product not found"
            description="This product may no longer be available."
          />
          <div className="mt-4 text-center">
            <Link to="/products" className="text-sm font-semibold text-[#2e5a38] underline-offset-4 hover:underline">
              Back to all products
            </Link>
          </div>
        </section>
      );
    }
    return (
      <section className="app-container py-16">
        <ErrorState
          message={error instanceof Error ? error.message : undefined}
          onRetry={() => void refetch()}
        />
      </section>
    );
  }

  if (!product) return null;

  const variants: ProductVariant[] = Array.isArray(product.variants) ? product.variants : [];
  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants.find((v) => v.isDefault) ?? variants[0];

  const basePrice = activeVariant ? Number(activeVariant.price) : Number(product.basePrice ?? 0);
  const discountedPrice =
    activeVariant?.discountedPrice != null ? Number(activeVariant.discountedPrice) : null;
  const hasDiscount = discountedPrice !== null && Number.isFinite(discountedPrice) && discountedPrice < basePrice;

  const available =
    product.isAvailable === true && (activeVariant ? activeVariant.isAvailable !== false : true);
  const stockCount = activeVariant?.stock ?? undefined;
  const maxQuantity =
    stockCount === undefined
      ? MAX_CART_QUANTITY
      : stockCount > 0
        ? Math.max(1, Math.min(MAX_CART_QUANTITY, Math.floor(stockCount)))
        : 1;
  const imageSrc = imgFailed ? PRODUCT_PLACEHOLDER : getImageUrl(product.imageUrl);

  function handleVariantSelect(variant: ProductVariant) {
    setSelectedVariantId(variant.id);
    if (variant.stock != null) {
      const nextMax =
        variant.stock > 0
          ? Math.max(1, Math.min(MAX_CART_QUANTITY, Math.floor(variant.stock)))
          : 1;
      setQuantity((current) => Math.min(current, nextMax));
    }
  }

  return (
    <section className="app-container py-10 sm:py-12">
      <Link
        to="/products"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2e5a38] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to products
      </Link>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="relative overflow-hidden rounded-3xl border border-[#e6dcce] bg-white shadow-[0_8px_28px_rgba(46,90,56,0.06)]">
          <img
            src={imageSrc}
            alt={product.name}
            loading="eager"
            fetchPriority="high"
            onError={() => setImgFailed(true)}
            className="aspect-[4/3] h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
          />
          {!available && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#1c241e]/55">
              <StatusBadge status="unavailable" label="Currently Unavailable" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">{titleCase(product.category)}</Badge>
            <StatusBadge
              status={available ? 'available' : 'unavailable'}
              label={available ? 'Available' : 'Unavailable'}
            />
            {product.fatContent != null && (
              <Badge variant="neutral">Fat: {product.fatContent}%</Badge>
            )}
          </div>

          <h1 className="font-display text-3xl font-bold text-[#1c241e] sm:text-4xl">{product.name}</h1>

          {product.description && (
            <p className="text-base leading-relaxed text-[#4a554e]">{product.description}</p>
          )}

          <div className="rounded-2xl border border-[#e6dcce] bg-white p-5">
            <PriceDisplay
              price={hasDiscount ? discountedPrice : basePrice}
              originalPrice={hasDiscount ? basePrice : null}
              unit={formatProductUnit(product, activeVariant)}
              size="lg"
            />
            {stockCount !== undefined && (
              <p className="mt-2 text-xs font-medium text-[#5f6b63]">
                {stockCount > 0 ? `${stockCount} currently in stock` : 'Out of stock'}
              </p>
            )}
            {isAuthenticated && (
              <p className="mt-2 text-xs text-[#2e5a38]">
                Any customer-specific pricing on your account applies at cart and subscription checkout.
              </p>
            )}
          </div>

          {variants.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#1c241e]">Select option</p>
              <div role="group" aria-label="Product options" className="flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const selected = activeVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleVariantSelect(variant)}
                      className={cn(
                        'inline-flex h-10 cursor-pointer items-center rounded-xl border px-4 text-sm font-semibold transition-colors',
                        selected
                          ? 'border-[#2e5a38] bg-[#ebf2ec] text-[#2e5a38]'
                          : 'border-[#cbbba5] bg-white text-[#4a554e] hover:border-[#2e5a38]',
                      )}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={quantity}
              min={1}
              max={maxQuantity}
              step={1}
              disabled={!available || addToCart.isPending}
              ariaLabel="Quantity to add"
              onChange={setQuantity}
            />
            <Button
              size="lg"
              disabled={
                !available ||
                (stockCount !== undefined && stockCount <= 0) ||
                addToCart.isPending
              }
              isLoading={addToCart.isPending}
              onClick={async () => {
                if (!isAuthenticated) {
                  navigate(`/login?from=${encodeURIComponent(`/products/${product.id}`)}`);
                  return;
                }
                try {
                  await addToCart.mutateAsync({
                    productId: product.id,
                    variantId: activeVariant?.id,
                    quantity: Math.min(quantity, maxQuantity),
                  });
                  toast.success(`${product.name} added to cart`);
                } catch (err) {
                  toast.error(err instanceof ApiError ? err.message : 'Unable to add item to cart.');
                }
              }}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Add to Cart
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
