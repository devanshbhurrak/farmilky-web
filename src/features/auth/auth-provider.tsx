import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AUTH_UNAUTHORIZED_EVENT, ApiError } from '@/lib/api-client';
import { queryKeys } from '@/lib/query-keys';
import type { User } from '@/types';
import { authApi } from './auth-api';
import { AuthContext, type AuthContextValue } from './auth-context';
import type { LoginFormValues, SignupFormValues } from './schemas';

export interface AuthProviderProps {
  children: ReactNode;
}

type ProfileRequestResult =
  | { ok: true; profile: User }
  | { ok: false; unauthorized: boolean; message?: string };

async function requestProfile(signal?: AbortSignal): Promise<ProfileRequestResult> {
  try {
    const profile = await authApi.getProfile(signal);
    return { ok: true, profile };
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      return { ok: false, unauthorized: true };
    }
    return {
      ok: false,
      unauthorized: false,
      message:
        err instanceof Error && err.message
          ? err.message
          : 'Unable to verify your session. Please try again.',
    };
  }
}

/**
 * Manages customer session state via httpOnly backend cookies.
 * Zero auth tokens or customer PII are persisted in localStorage/sessionStorage.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);

  const clearSession = useCallback(() => {
    setUser(null);
    setBootstrapError(null);
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== 'products',
    });
  }, [queryClient]);

  const refreshProfile = useCallback(async (): Promise<User | null> => {
    try {
      const profile = await authApi.getProfile();
      setUser(profile);
      queryClient.setQueryData(queryKeys.auth.profile(), profile);
      return profile;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        clearSession();
        return null;
      }
      // Preserve current state on transient network / 5xx failures.
      return null;
    }
  }, [clearSession, queryClient]);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const result = await requestProfile(controller.signal);
        if (controller.signal.aborted) return;
        if (result.ok) {
          setUser(result.profile);
          queryClient.setQueryData(queryKeys.auth.profile(), result.profile);
          setBootstrapError(null);
        } else if (result.unauthorized) {
          setUser(null);
          setBootstrapError(null);
        } else {
          setBootstrapError(result.message ?? 'Unable to verify your session. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsBootstrapping(false);
        }
      }
    })();

    return () => controller.abort();
  }, [queryClient]);

  const retryBootstrap = useCallback(async () => {
    setIsBootstrapping(true);
    setBootstrapError(null);
    const result = await requestProfile();
    if (result.ok) {
      setUser(result.profile);
      queryClient.setQueryData(queryKeys.auth.profile(), result.profile);
      setBootstrapError(null);
    } else if (result.unauthorized) {
      setUser(null);
      setBootstrapError(null);
    } else {
      setBootstrapError(result.message ?? 'Unable to verify your session. Please try again.');
    }
    setIsBootstrapping(false);
  }, [queryClient]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [clearSession]);

  const login = useCallback(
    async (values: LoginFormValues): Promise<User> => {
      const loggedIn = await authApi.login(values);
      queryClient.clear();
      setBootstrapError(null);
      setUser(loggedIn);
      queryClient.setQueryData(queryKeys.auth.profile(), loggedIn);
      return loggedIn;
    },
    [queryClient],
  );

  const register = useCallback(
    async (values: SignupFormValues): Promise<User> => {
      const created = await authApi.register(values);
      queryClient.clear();
      setBootstrapError(null);
      setUser(created);
      queryClient.setQueryData(queryKeys.auth.profile(), created);
      return created;
    },
    [queryClient],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authApi.logout();
    } catch {
      // Always clear local session and query cache even if offline or server returns 500.
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      bootstrapError,
      retryBootstrap,
      login,
      register,
      logout,
      refreshProfile,
    }),
    [
      user,
      isBootstrapping,
      bootstrapError,
      retryBootstrap,
      login,
      register,
      logout,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
