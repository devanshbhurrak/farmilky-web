import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import { queryKeys } from '@/lib/query-keys';
import type { AddCartItemPayload, CartView, UpdateCartItemPayload } from '@/types';
import { cartApi } from './cart-api';

export function useCart() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.cart.current(),
    queryFn: ({ signal }) => cartApi.get(signal),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });
}

export function useCartCount(): number {
  const { isAuthenticated } = useAuth();
  const { data } = useCart();
  if (!isAuthenticated || !data?.items) return 0;
  return data.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

function useSyncCartCache() {
  const queryClient = useQueryClient();
  return (nextCart: CartView) => {
    queryClient.setQueryData(queryKeys.cart.current(), nextCart);
  };
}

export function useAddToCart() {
  const syncCart = useSyncCartCache();
  return useMutation({
    mutationFn: (payload: AddCartItemPayload) => cartApi.addItem(payload),
    onSuccess: syncCart,
  });
}

export function useUpdateCartItem() {
  const syncCart = useSyncCartCache();
  return useMutation({
    mutationFn: (payload: UpdateCartItemPayload) => cartApi.updateItem(payload),
    onSuccess: syncCart,
  });
}

export function useRemoveCartItem() {
  const syncCart = useSyncCartCache();
  return useMutation({
    mutationFn: ({ productId, variantId }: { productId: string; variantId?: string | null }) =>
      cartApi.removeItem(productId, variantId),
    onSuccess: syncCart,
  });
}

export function useClearCart() {
  const syncCart = useSyncCartCache();
  return useMutation({
    mutationFn: () => cartApi.clear(),
    onSuccess: syncCart,
  });
}
