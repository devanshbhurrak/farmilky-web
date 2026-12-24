import { apiClient } from '@/lib/api-client';
import type { PaginatedMeta } from '@/lib/utils';
import { unwrapData } from '@/lib/utils';
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
  Invoice,
  InvoiceDetailResponse,
  InvoiceListParams,
} from '@/types';

export interface InvoiceListResult {
  items: Invoice[];
  meta: PaginatedMeta;
}

export const invoiceApi = {
  async listMy(params?: InvoiceListParams, signal?: AbortSignal): Promise<InvoiceListResult> {
    const query: Record<string, string | number | undefined> = {};
    if (params?.page) query.page = params.page;
    if (params?.limit) query.limit = params.limit;
    if (params?.month) query.month = params.month;
    if (params?.year) query.year = params.year;

    const res = await apiClient.get<ApiPaginatedResponse<Invoice>>('/api/invoices/my', {
      params: query,
      signal,
    });
    const items = Array.isArray(res.data) ? res.data : [];
    const meta: PaginatedMeta = res.meta ?? {
      total: items.length,
      page: params?.page ?? 1,
      limit: params?.limit ?? 12,
      totalPages: 1,
    };
    return { items, meta };
  },

  async getMyDetail(id: string, signal?: AbortSignal): Promise<InvoiceDetailResponse> {
    const res = await apiClient.get<ApiSuccessResponse<InvoiceDetailResponse>>(
      `/api/invoices/my/${encodeURIComponent(id)}`,
      { signal },
    );
    return unwrapData<InvoiceDetailResponse>(res);
  },

  async downloadMyPdf(id: string, detailed = false): Promise<{ blob: Blob; filename: string | null }> {
    const result = await apiClient.downloadBlob(`/api/invoices/my/${encodeURIComponent(id)}/pdf`, {
      params: detailed ? { detailed: 'true' } : undefined,
    });
    if (result.contentType && !result.contentType.includes('application/pdf')) {
      throw new Error('Server did not return a valid PDF document.');
    }
    return { blob: result.blob, filename: result.filename ?? null };
  },
};
