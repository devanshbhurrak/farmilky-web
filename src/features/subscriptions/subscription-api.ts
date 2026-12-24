import { apiClient } from '@/lib/api-client';
import { unwrapData } from '@/lib/utils';
import type {
  ApiSuccessResponse,
  CreateSubscriptionPayload,
  PauseSubscriptionPayload,
  SkipDatePayload,
  Subscription,
  SubscriptionDetail,
  VacationPayload,
} from '@/types';

export const subscriptionApi = {
  async list(signal?: AbortSignal): Promise<Subscription[]> {
    const res = await apiClient.get<ApiSuccessResponse<Subscription[]>>('/api/subscriptions', { signal });
    const data = unwrapData<Subscription[]>(res);
    return Array.isArray(data) ? data : [];
  },

  async getById(
    id: string,
    filters?: { startDate?: string; endDate?: string },
    signal?: AbortSignal,
  ): Promise<SubscriptionDetail> {
    const res = await apiClient.get<ApiSuccessResponse<SubscriptionDetail>>(
      `/api/subscriptions/${encodeURIComponent(id)}`,
      { params: filters, signal },
    );
    return unwrapData<SubscriptionDetail>(res);
  },

  async create(payload: CreateSubscriptionPayload): Promise<Subscription> {
    const res = await apiClient.post<ApiSuccessResponse<Subscription>>('/api/subscriptions', payload, {
      idempotent: true,
    });
    return unwrapData<Subscription>(res);
  },

  async pause(id: string, payload: PauseSubscriptionPayload = {}): Promise<Subscription> {
    const res = await apiClient.put<ApiSuccessResponse<Subscription>>(
      `/api/subscriptions/${encodeURIComponent(id)}/pause`,
      payload,
    );
    return unwrapData<Subscription>(res);
  },

  async resume(id: string): Promise<Subscription> {
    const res = await apiClient.put<ApiSuccessResponse<Subscription>>(
      `/api/subscriptions/${encodeURIComponent(id)}/resume`,
      {},
    );
    return unwrapData<Subscription>(res);
  },

  async cancel(id: string): Promise<Subscription> {
    const res = await apiClient.put<ApiSuccessResponse<Subscription>>(
      `/api/subscriptions/${encodeURIComponent(id)}/cancel`,
      {},
    );
    return unwrapData<Subscription>(res);
  },

  async skip(id: string, payload: SkipDatePayload): Promise<Subscription> {
    const res = await apiClient.put<ApiSuccessResponse<Subscription>>(
      `/api/subscriptions/${encodeURIComponent(id)}/skip`,
      payload,
    );
    return unwrapData<Subscription>(res);
  },

  async unskip(id: string, payload: SkipDatePayload): Promise<Subscription> {
    const res = await apiClient.put<ApiSuccessResponse<Subscription>>(
      `/api/subscriptions/${encodeURIComponent(id)}/unskip`,
      payload,
    );
    return unwrapData<Subscription>(res);
  },

  async setVacation(id: string, payload: VacationPayload): Promise<Subscription> {
    const res = await apiClient.put<ApiSuccessResponse<Subscription>>(
      `/api/subscriptions/${encodeURIComponent(id)}/vacation`,
      payload,
    );
    return unwrapData<Subscription>(res);
  },

  async cancelVacation(id: string): Promise<Subscription> {
    const res = await apiClient.delete<ApiSuccessResponse<Subscription>>(
      `/api/subscriptions/${encodeURIComponent(id)}/vacation`,
    );
    return unwrapData<Subscription>(res);
  },
};
