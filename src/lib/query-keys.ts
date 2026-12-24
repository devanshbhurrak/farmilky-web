import type { InvoiceListParams } from '@/types/invoice';
import type { ProductListParams } from '@/types/product';
import type { PassbookParams } from '@/types/transaction';

/**
 * Centralized hierarchical query key factory.
 * Consistent prefixes make cache invalidation predictable across features.
 */
export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    profile: () => ['auth', 'profile'] as const,
  },
  products: {
    all: ['products'] as const,
    list: (params: ProductListParams = {}) => ['products', 'list', params] as const,
    detail: (id: string) => ['products', 'detail', id] as const,
  },
  cart: {
    all: ['cart'] as const,
    current: () => ['cart', 'current'] as const,
  },
  orders: {
    all: ['orders'] as const,
    list: (params: Record<string, unknown> = {}) => ['orders', 'list', params] as const,
    detail: (id: string) => ['orders', 'detail', id] as const,
  },
  returns: {
    all: ['returns'] as const,
    my: (params: Record<string, unknown> = {}) => ['returns', 'my', params] as const,
  },
  subscriptions: {
    all: ['subscriptions'] as const,
    list: () => ['subscriptions', 'list'] as const,
    detail: (id: string, range?: { startDate?: string; endDate?: string }) =>
      ['subscriptions', 'detail', id, range ?? {}] as const,
  },
  passbook: {
    all: ['passbook'] as const,
    list: (params: PassbookParams = {}) => ['passbook', 'list', params] as const,
  },
  invoices: {
    all: ['invoices'] as const,
    list: (params: InvoiceListParams = {}) => ['invoices', 'list', params] as const,
    detail: (id: string) => ['invoices', 'detail', id] as const,
  },
  complaints: {
    all: ['complaints'] as const,
    list: (params: Record<string, unknown> = {}) => ['complaints', 'list', params] as const,
    detail: (id: string) => ['complaints', 'detail', id] as const,
  },
} as const;
