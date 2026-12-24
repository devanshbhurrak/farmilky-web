import { apiClient } from '@/lib/api-client';
import { normalizePaginated, unwrapData, type PaginatedResult } from '@/lib/utils';
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
  Order,
  OrderDetailResponse,
  OrderStatus,
} from '@/types';

export interface OrderListParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}

export const orderApi = {
  async list(params: OrderListParams = {}, signal?: AbortSignal): Promise<PaginatedResult<Order>> {
    const res = await apiClient.get<ApiPaginatedResponse<Order>>('/api/orders', {
      signal,
      params: {
        page: params.page,
        limit: params.limit,
        status: params.status,
      },
    });
    return normalizePaginated<Order>(res, params.limit ?? 10);
  },

  async getById(orderId: string, signal?: AbortSignal): Promise<OrderDetailResponse> {
    const res = await apiClient.get<ApiSuccessResponse<OrderDetailResponse>>(
      `/api/orders/${encodeURIComponent(orderId)}`,
      { signal },
    );
    return unwrapData<OrderDetailResponse>(res);
  },

  async cancel(orderId: string, reason?: string): Promise<Order> {
    const res = await apiClient.put<ApiSuccessResponse<Order>>(
      `/api/orders/${encodeURIComponent(orderId)}/cancel`,
      reason?.trim() ? { reason: reason.trim() } : {},
    );
    return unwrapData<Order>(res);
  },
};
