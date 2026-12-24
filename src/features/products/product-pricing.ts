import type { Product } from '@/types';

export function getDisplayPricing(product: Product) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const defaultVariant = variants.find((v) => v.isDefault) ?? variants[0];
  if (defaultVariant) {
    const base = Number(defaultVariant.price);
    const discounted = defaultVariant.discountedPrice != null ? Number(defaultVariant.discountedPrice) : null;
    const hasDiscount = discounted !== null && Number.isFinite(discounted) && discounted < base;
    return {
      price: hasDiscount ? discounted : base,
      originalPrice: hasDiscount ? base : null,
      unit: defaultVariant.label || defaultVariant.sizeUnit || product.unit || undefined,
    };
  }
  return {
    price: Number(product.basePrice ?? 0),
    originalPrice: null,
    unit: product.unit || undefined,
  };
}
