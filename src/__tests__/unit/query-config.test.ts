import { describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api-client';
import { createQueryClient, shouldRetryQuery } from '@/lib/query-client';
import { queryKeys } from '@/lib/query-keys';

describe('query-client defaults & retry policy', () => {
  it('configures expected cache defaults', () => {
    const client = createQueryClient();
    const defaults = client.getDefaultOptions();
    expect(defaults.queries?.staleTime).toBe(60_000);
    expect(defaults.queries?.gcTime).toBe(10 * 60_000);
    expect(defaults.queries?.refetchOnWindowFocus).toBe(false);
    expect(defaults.mutations?.retry).toBe(false);
  });

  it('skips retries for client/validation/timeout errors and caps at 2', () => {
    expect(shouldRetryQuery(0, new ApiError({ status: 401, message: 'unauth' }))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError({ status: 404, message: 'missing' }))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError({ status: 422, message: 'invalid' }))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError({ status: 0, message: 'timeout', isTimeout: true }))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError({ status: 0, message: 'cancelled', isNetworkError: false }))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError({ status: 503, message: 'down' }))).toBe(true);
    expect(shouldRetryQuery(2, new ApiError({ status: 503, message: 'down' }))).toBe(false);
  });
});

describe('queryKeys consistency', () => {
  it('produces stable hierarchical prefixes', () => {
    expect(queryKeys.products.detail('p1')).toEqual(['products', 'detail', 'p1']);
    expect(queryKeys.orders.detail('o1')).toEqual(['orders', 'detail', 'o1']);
    expect(queryKeys.subscriptions.detail('s1', { startDate: '2026-12-01' })).toEqual([
      'subscriptions',
      'detail',
      's1',
      { startDate: '2026-12-01' },
    ]);
    expect(queryKeys.invoices.list({ year: 2026, page: 1 })).toEqual([
      'invoices',
      'list',
      { year: 2026, page: 1 },
    ]);
  });
});
