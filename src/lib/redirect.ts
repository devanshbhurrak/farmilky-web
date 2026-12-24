/**
 * Validates post-login redirect targets to prevent open-redirect vulnerabilities.
 * Only relative internal paths starting with a single '/' are accepted.
 */
export function getSafeRedirectPath(raw: unknown, fallback = '/'): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  if (/[\r\n]/.test(trimmed)) return fallback;
  try {
    const parsed = new URL(trimmed, 'http://local.invalid');
    if (parsed.origin !== 'http://local.invalid') return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
