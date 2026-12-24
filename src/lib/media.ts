import { env } from '@/config/env';

export const PRODUCT_PLACEHOLDER = '/product-placeholder.svg';

/**
 * Resolves product image URLs safely.
 * Raw R2 S3 endpoint URLs (*.r2.cloudflarestorage.com) return 403/400 directly in
 * browsers, so they are proxied through farmilky-engine's public image serve route.
 */
export function getImageUrl(url: string | null | undefined, apiBaseUrl = env.apiBaseUrl): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return PRODUCT_PLACEHOLDER;

  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  if (trimmed.includes('r2.cloudflarestorage.com')) {
    const base = apiBaseUrl.replace(/\/+$/, '');
    return `${base}/api/upload/image/serve?url=${encodeURIComponent(trimmed)}`;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return PRODUCT_PLACEHOLDER;
}
