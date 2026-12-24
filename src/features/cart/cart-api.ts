import { apiClient } from '@/lib/api-client';
import { unwrapData } from '@/lib/utils';
import type { AddCartItemPayload, ApiSuccessResponse, CartView, UpdateCartItemPayload } from '@/types';

export const MAX_CART_QUANTITY = 100;

export const cartApi = {
  async get(signal?: AbortSignal): Promise<CartView> {
    const res = await apiClient.get<ApiSuccessResponse<CartView>>('/api/cart', { signal });
    return unwrapData<CartView>(res);
  },

  async addItem(payload: AddCartItemPayload): Promise<CartView> {
    const body: AddCartItemPayload = {
      productId: payload.productId,
      quantity: Math.min(MAX_CART_QUANTITY, Math.max(1, Math.trunc(payload.quantity))),
    };
    if (payload.variantId) body.variantId = payload.variantId;
    const res = await apiClient.post<ApiSuccessResponse<CartView>>('/api/cart/add', body);
    return unwrapData<CartView>(res);
  },

  async updateItem(payload: UpdateCartItemPayload): Promise<CartView> {
    const body: UpdateCartItemPayload = {
      productId: payload.productId,
      quantity: Math.min(MAX_CART_QUANTITY, Math.max(1, Math.trunc(payload.quantity))),
    };
    if (payload.variantId) body.variantId = payload.variantId;
    const res = await apiClient.put<ApiSuccessResponse<CartView>>('/api/cart/update', body);
    return unwrapData<CartView>(res);
  },

  async removeItem(productId: string, variantId?: string | null): Promise<CartView> {
    const res = await apiClient.delete<ApiSuccessResponse<CartView>>(
      `/api/cart/remove/${encodeURIComponent(productId)}`,
      { params: variantId ? { variantId } : undefined },
    );
    return unwrapData<CartView>(res);
  },

  async clear(): Promise<CartView> {
    const res = await apiClient.delete<ApiSuccessResponse<CartView>>('/api/cart/clear');
    return unwrapData<CartView>(res);
  },
};
