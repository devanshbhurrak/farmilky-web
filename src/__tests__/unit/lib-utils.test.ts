import { describe, expect, it } from 'vitest';
import { addDaysIST, formatDateIN, isPastIST, toISTDateString } from '@/lib/date';
import { describeBalance, formatINR } from '@/lib/currency';
import { getImageUrl, PRODUCT_PLACEHOLDER } from '@/lib/media';
import { getSafeRedirectPath } from '@/lib/redirect';
import { normalizePaginated, titleCase, unwrapData } from '@/lib/utils';

describe('date utilities (IST-safe)', () => {
  it('converts UTC timestamps near midnight to the correct IST calendar day', () => {
    // 2026-12-22T19:00:00Z is 2026-12-23 00:30 IST (UTC+5:30).
    expect(toISTDateString('2026-12-22T19:00:00Z')).toBe('2026-12-23');
    // 2026-12-22T18:29:00Z is 2026-12-22 23:59 IST.
    expect(toISTDateString('2026-12-22T18:29:00Z')).toBe('2026-12-22');
  });

  it('adds days to YYYY-MM-DD without UTC drift', () => {
    expect(addDaysIST('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysIST('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('compares past IST dates accurately', () => {
    expect(isPastIST('2026-12-21', '2026-12-22')).toBe(true);
    expect(isPastIST('2026-12-22', '2026-12-22')).toBe(false);
    expect(isPastIST('2026-12-23', '2026-12-22')).toBe(false);
  });

  it('formats dates cleanly in en-IN', () => {
    expect(formatDateIN('2026-12-22')).toContain('2026');
    expect(formatDateIN(null)).toBe('—');
  });
});

describe('currency and balance utilities', () => {
  it('formats INR amounts with 2 decimals', () => {
    expect(formatINR(120)).toContain('120.00');
    expect(formatINR('bad')).toContain('0.00');
  });

  it('describes due, advance, and settled balances according to engine convention', () => {
    expect(describeBalance(250.5)).toMatchObject({ kind: 'due', label: 'Amount Due', rawAmount: 250.5 });
    expect(describeBalance(-150)).toMatchObject({ kind: 'advance', label: 'Advance Credit', rawAmount: -150 });
    expect(describeBalance(0)).toMatchObject({ kind: 'settled', label: 'All Settled', rawAmount: 0 });
  });
});

describe('media utilities', () => {
  it('falls back to local placeholder for empty or invalid URLs', () => {
    expect(getImageUrl('')).toBe(PRODUCT_PLACEHOLDER);
    expect(getImageUrl(null)).toBe(PRODUCT_PLACEHOLDER);
    expect(getImageUrl('javascript:alert(1)')).toBe(PRODUCT_PLACEHOLDER);
  });

  it('proxies raw R2 S3 URLs through the engine image serve endpoint', () => {
    const raw = 'https://acct.r2.cloudflarestorage.com/farmilky-products/milk.jpg';
    expect(getImageUrl(raw, 'https://api.farmilky.com')).toBe(
      `https://api.farmilky.com/api/upload/image/serve?url=${encodeURIComponent(raw)}`,
    );
    expect(getImageUrl(raw, '')).toBe(`/api/upload/image/serve?url=${encodeURIComponent(raw)}`);
  });
});

describe('redirect security utility', () => {
  it('allows safe internal relative paths', () => {
    expect(getSafeRedirectPath('/checkout?step=2')).toBe('/checkout?step=2');
    expect(getSafeRedirectPath('/orders/123#items')).toBe('/orders/123#items');
  });

  it('rejects open-redirect payloads', () => {
    expect(getSafeRedirectPath('//evil.com')).toBe('/');
    expect(getSafeRedirectPath('https://evil.com')).toBe('/');
    expect(getSafeRedirectPath('/\\evil.com')).toBe('/');
    expect(getSafeRedirectPath('javascript:alert(1)')).toBe('/');
    expect(getSafeRedirectPath('/ok\r\nSet-Cookie: x=1')).toBe('/');
  });
});

describe('shared utils', () => {
  it('formats title case and unwraps API envelopes', () => {
    expect(titleCase('partially_paid')).toBe('Partially Paid');
    expect(unwrapData({ success: true, data: { id: '1' } })).toEqual({ id: '1' });
    expect(normalizePaginated({ success: true, data: [{ id: '1' }], meta: { total: 5, page: 1, limit: 2, totalPages: 3 } })).toEqual({
      items: [{ id: '1' }],
      meta: { total: 5, page: 1, limit: 2, totalPages: 3 },
    });
  });
});
