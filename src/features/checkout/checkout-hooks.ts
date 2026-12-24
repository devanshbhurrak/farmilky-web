import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UUID_REGEX } from '@/features/products/product-api';
import { queryKeys } from '@/lib/query-keys';
import type { PlaceOrderPayload } from '@/types';
import { checkoutApi } from './checkout-api';

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: PlaceOrderPayload) => checkoutApi.placeOrder(payload),
    onSuccess: (data) => {
      if (data?.order?.id) {
        queryClient.setQueryData(queryKeys.orders.detail(data.order.id), {
          order: data.order,
          items: data.items ?? [],
          attempts: [],
        });
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}

export function useOrderConfirmation(orderId: string | undefined) {
  const valid = Boolean(orderId && UUID_REGEX.test(orderId));
  return useQuery({
    queryKey: queryKeys.orders.detail(orderId ?? ''),
    queryFn: ({ signal }) => checkoutApi.getOrderById(orderId!, signal),
    enabled: valid,
    staleTime: 30_000,
  });
}
