export interface AppEnv {
  apiBaseUrl: string;
  tenantSlug: string;
  isProd: boolean;
}

/**
 * Resolves the API base URL safely for both local dev and Cloudflare Workers prod.
 * In production, a localhost value is neutralized to '' so requests stay same-origin
 * through the Worker Service Binding proxy (/api/* and /pay/upi).
 */
export function resolveApiBaseUrl(raw: string | undefined, isProd: boolean): string {
  const trimmed = (raw ?? '').trim().replace(/\/+$/, '');
  if (isProd) {
    if (!trimmed || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(trimmed)) {
      return '';
    }
    return trimmed;
  }
  return trimmed || 'http://localhost:4000';
}

export function resolveTenantSlug(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim().toLowerCase();
  return trimmed || 'farmilky';
}

export const env: AppEnv = {
  apiBaseUrl: resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL, import.meta.env.PROD),
  tenantSlug: resolveTenantSlug(import.meta.env.VITE_TENANT_SLUG),
  isProd: import.meta.env.PROD,
};
