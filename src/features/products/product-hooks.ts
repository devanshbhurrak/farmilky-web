import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import type { ProductListParams } from '@/types';
import { isProductUuid, productApi } from './product-api';

export function useProducts(params: ProductListParams = {}) {
  return useQuery({
    queryKey: queryKeys.products.list(params),
    queryFn: ({ signal }) => productApi.list(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 2 * 60_000,
  });
}

export function useProduct(productId: string | undefined) {
  const validId = isProductUuid(productId);
  return useQuery({
    queryKey: queryKeys.products.detail(productId ?? ''),
    queryFn: ({ signal }) => productApi.getById(productId!, signal),
    enabled: validId,
    staleTime: 2 * 60_000,
  });
}
