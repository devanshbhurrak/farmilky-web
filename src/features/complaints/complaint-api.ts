import { apiClient } from '@/lib/api-client';
import type { PaginatedMeta } from '@/lib/utils';
import { unwrapData } from '@/lib/utils';
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
  Complaint,
  CreateComplaintPayload,
} from '@/types';

export interface ComplaintListResult {
  items: Complaint[];
  meta: PaginatedMeta;
}

export const complaintApi = {
  async listMy(params?: { page?: number; limit?: number }, signal?: AbortSignal): Promise<ComplaintListResult> {
    const res = await apiClient.get<ApiPaginatedResponse<Complaint>>('/api/complaints', {
      params,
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

  async create(payload: CreateComplaintPayload): Promise<Complaint> {
    const res = await apiClient.post<ApiSuccessResponse<Complaint>>('/api/complaints', payload, {
      idempotent: true,
    });
    return unwrapData<Complaint>(res);
  },
};
