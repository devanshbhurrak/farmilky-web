import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import { queryKeys } from '@/lib/query-keys';
import type { PassbookParams } from '@/types';
import { passbookApi } from './passbook-api';

export function useMyPassbook(params?: PassbookParams) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.passbook.list(params as Record<string, unknown> | undefined),
    queryFn: ({ signal }) => passbookApi.getMyPassbook(params, signal),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });
}
