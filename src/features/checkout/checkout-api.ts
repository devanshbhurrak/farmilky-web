import { apiClient } from '@/lib/api-client';
import { unwrapData } from '@/lib/utils';
import type {
  ApiSuccessResponse,
  OrderDetailResponse,
  PlaceOrderPayload,
  PlaceOrderResponse,
} from '@/types';

export const checkoutApi = {
  async placeOrder(payload: PlaceOrderPayload): Promise<PlaceOrderResponse> {
    const res = await apiClient.post<ApiSuccessResponse<PlaceOrderResponse>>('/api/orders', payload, {
      idempotent: true,
    });
    return unwrapData<PlaceOrderResponse>(res);
  },

  async getOrderById(orderId: string, signal?: AbortSignal): Promise<OrderDetailResponse> {
    const res = await apiClient.get<ApiSuccessResponse<OrderDetailResponse>>(
      `/api/orders/${encodeURIComponent(orderId)}`,
      { signal },
    );
    return unwrapData<OrderDetailResponse>(res);
  },
};
