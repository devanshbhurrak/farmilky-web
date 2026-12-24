import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import { queryKeys } from '@/lib/query-keys';
import type { InvoiceListParams } from '@/types';
import { invoiceApi } from './invoice-api';

export function useMyInvoices(params?: InvoiceListParams) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.invoices.list(params as Record<string, unknown> | undefined),
    queryFn: ({ signal }) => invoiceApi.listMy(params, signal),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });
}

export function useMyInvoiceDetail(id: string | undefined, enabled = true) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.invoices.detail(id ?? ''),
    queryFn: ({ signal }) => invoiceApi.getMyDetail(id!, signal),
    enabled: isAuthenticated && Boolean(id) && enabled,
    staleTime: 30_000,
  });
}
