import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import { UUID_REGEX } from '@/features/products/product-api';
import { queryKeys } from '@/lib/query-keys';
import { orderApi, type OrderListParams } from './order-api';

export function useMyOrders(params: OrderListParams = {}) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.orders.list(params as Record<string, unknown>),
    queryFn: ({ signal }) => orderApi.list(params, signal),
    enabled: isAuthenticated,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
}

export function useOrderDetail(orderId: string | undefined) {
  const { isAuthenticated } = useAuth();
  const valid = Boolean(orderId && UUID_REGEX.test(orderId));
  return useQuery({
    queryKey: queryKeys.orders.detail(orderId ?? ''),
    queryFn: ({ signal }) => orderApi.getById(orderId!, signal),
    enabled: isAuthenticated && valid,
    staleTime: 30_000,
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) => orderApi.cancel(orderId, reason),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(variables.orderId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}
