import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import { queryKeys } from '@/lib/query-keys';
import type { CreateComplaintPayload } from '@/types';
import { complaintApi } from './complaint-api';

export function useMyComplaints(params?: { page?: number; limit?: number }) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.complaints.list(params as Record<string, unknown> | undefined),
    queryFn: ({ signal }) => complaintApi.listMy(params, signal),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });
}

export function useCreateComplaint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateComplaintPayload) => complaintApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.complaints.all });
    },
  });
}
