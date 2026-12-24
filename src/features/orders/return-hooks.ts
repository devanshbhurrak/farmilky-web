import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import { queryKeys } from '@/lib/query-keys';
import type { CreateReturnPayload } from '@/types';
import { RETURN_LIST_LIMIT, returnApi } from './return-api';

export function useMyReturns() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.returns.my({ limit: RETURN_LIST_LIMIT }),
    queryFn: ({ signal }) => returnApi.listMine({ limit: RETURN_LIST_LIMIT }, signal),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}

export function useCreateReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateReturnPayload) => returnApi.create(payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.returns.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(variables.orderId) });
    },
  });
}
