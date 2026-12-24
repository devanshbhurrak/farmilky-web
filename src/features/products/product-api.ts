import { env } from '@/config/env';
import { apiClient } from '@/lib/api-client';
import { normalizePaginated, unwrapData, type PaginatedResult } from '@/lib/utils';
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
  Product,
  ProductCategory,
  ProductListParams,
} from '@/types';

export const PRODUCT_CATEGORIES: Array<{ value: ProductCategory; label: string }> = [
  { value: 'milk', label: 'Milk' },
  { value: 'ghee', label: 'Ghee' },
  { value: 'paneer', label: 'Paneer' },
  { value: 'curd', label: 'Curd' },
  { value: 'butter', label: 'Butter' },
  { value: 'cheese', label: 'Cheese' },
  { value: 'other', label: 'Other' },
];

export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isProductUuid(value: string | undefined): value is string {
  return Boolean(value && UUID_REGEX.test(value));
}

export const productApi = {
  async list(params: ProductListParams = {}, signal?: AbortSignal): Promise<PaginatedResult<Product>> {
    const res = await apiClient.get<ApiPaginatedResponse<Product>>('/api/products', {
      signal,
      params: {
        slug: params.slug ?? env.tenantSlug,
        category: params.category,
        search: params.search?.trim() || undefined,
        availability: params.availability ?? 'available',
        page: params.page,
        limit: params.limit,
      },
    });
    return normalizePaginated<Product>(res, params.limit ?? 12);
  },

  async getById(id: string, signal?: AbortSignal): Promise<Product> {
    const res = await apiClient.get<ApiSuccessResponse<Product>>(`/api/products/${encodeURIComponent(id)}`, {
      signal,
      params: { slug: env.tenantSlug },
    });
    return unwrapData<Product>(res);
  },
};
