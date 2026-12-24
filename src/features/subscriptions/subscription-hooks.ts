import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import { queryKeys } from '@/lib/query-keys';
import type {
  CreateSubscriptionPayload,
  PauseSubscriptionPayload,
  SkipDatePayload,
  VacationPayload,
} from '@/types';
import { subscriptionApi } from './subscription-api';

export function useMySubscriptions() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.subscriptions.list(),
    queryFn: ({ signal }) => subscriptionApi.list(signal),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });
}

export function useSubscriptionDetail(
  id: string | undefined,
  filters?: { startDate?: string; endDate?: string },
) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: queryKeys.subscriptions.detail(id ?? ''),
    queryFn: ({ signal }) => subscriptionApi.getById(id!, filters, signal),
    enabled: isAuthenticated && Boolean(id),
    staleTime: 15_000,
  });
}

export function useCreateSubscription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSubscriptionPayload) => subscriptionApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.all });
    },
  });
}

function useInvalidateSubscription(id: string) {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.detail(id) });
    void queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.list() });
  };
}

export function usePauseSubscription(id: string) {
  const invalidate = useInvalidateSubscription(id);
  return useMutation({
    mutationFn: (payload: PauseSubscriptionPayload = {}) => subscriptionApi.pause(id, payload),
    onSuccess: invalidate,
  });
}

export function useResumeSubscription(id: string) {
  const invalidate = useInvalidateSubscription(id);
  return useMutation({
    mutationFn: () => subscriptionApi.resume(id),
    onSuccess: invalidate,
  });
}

export function useCancelSubscription(id: string) {
  const invalidate = useInvalidateSubscription(id);
  return useMutation({
    mutationFn: () => subscriptionApi.cancel(id),
    onSuccess: invalidate,
  });
}

export function useSkipDelivery(id: string) {
  const invalidate = useInvalidateSubscription(id);
  return useMutation({
    mutationFn: (payload: SkipDatePayload) => subscriptionApi.skip(id, payload),
    onSuccess: invalidate,
  });
}

export function useUnskipDelivery(id: string) {
  const invalidate = useInvalidateSubscription(id);
  return useMutation({
    mutationFn: (payload: SkipDatePayload) => subscriptionApi.unskip(id, payload),
    onSuccess: invalidate,
  });
}

export function useSetVacation(id: string) {
  const invalidate = useInvalidateSubscription(id);
  return useMutation({
    mutationFn: (payload: VacationPayload) => subscriptionApi.setVacation(id, payload),
    onSuccess: invalidate,
  });
}

export function useCancelVacation(id: string) {
  const invalidate = useInvalidateSubscription(id);
  return useMutation({
    mutationFn: () => subscriptionApi.cancelVacation(id),
    onSuccess: invalidate,
  });
}
