import type { Product, ProductVariant } from '@/types';

export function formatProductUnit(product: Product, variant?: ProductVariant): string | undefined {
  if (variant?.sizeValue != null && variant.sizeUnit) {
    return `${variant.sizeValue} ${variant.sizeUnit}`.trim();
  }
  if (variant?.sizeUnit) return variant.sizeUnit.trim();
  if (product.unit) return product.unit.trim();
  if (variant?.label && variant.label.trim().toLowerCase() !== product.name.trim().toLowerCase()) {
    return variant.label.trim();
  }
  return undefined;
}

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
      unit: formatProductUnit(product, defaultVariant),
    };
  }
  return {
    price: Number(product.basePrice ?? 0),
    originalPrice: null,
    unit: product.unit || undefined,
  };
}
