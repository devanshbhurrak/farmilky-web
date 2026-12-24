import { apiClient } from '@/lib/api-client';
import { normalizePaginated, unwrapData, type PaginatedResult } from '@/lib/utils';
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
  CreateReturnPayload,
  OrderReturn,
  ReturnStatus,
} from '@/types';

export const RETURN_LIST_LIMIT = 100;

export const returnApi = {
  async listMine(
    params: { page?: number; limit?: number; status?: ReturnStatus } = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResult<OrderReturn>> {
    const limit = params.limit ?? RETURN_LIST_LIMIT;
    const res = await apiClient.get<ApiPaginatedResponse<OrderReturn>>('/api/returns/my', {
      signal,
      params: {
        page: params.page,
        limit,
        status: params.status,
      },
    });
    return normalizePaginated<OrderReturn>(res, limit);
  },

  async create(payload: CreateReturnPayload): Promise<OrderReturn> {
    const res = await apiClient.post<ApiSuccessResponse<OrderReturn>>('/api/returns', payload, {
      idempotent: true,
    });
    return unwrapData<OrderReturn>(res);
  },
};
