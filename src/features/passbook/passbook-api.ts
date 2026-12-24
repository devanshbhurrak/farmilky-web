import { apiClient } from '@/lib/api-client';
import type { PaginatedMeta } from '@/lib/utils';
import type { ApiPaginatedResponse, PassbookParams, Transaction } from '@/types';

export interface PassbookListResult {
  items: Transaction[];
  meta: PaginatedMeta;
}

export const passbookApi = {
  async getMyPassbook(params?: PassbookParams, signal?: AbortSignal): Promise<PassbookListResult> {
    const query: Record<string, string | number | undefined> = {};
    if (params?.page) query.page = params.page;
    if (params?.limit) query.limit = params.limit;
    if (params?.month) query.month = params.month;
    if (params?.year) query.year = params.year;

    const res = await apiClient.get<ApiPaginatedResponse<Transaction>>('/api/payments/my-passbook', {
      params: query,
      signal,
    });
    const items = Array.isArray(res.data) ? res.data : [];
    const meta: PaginatedMeta = res.meta ?? {
      total: items.length,
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      totalPages: 1,
    };
    return { items, meta };
  },
};
