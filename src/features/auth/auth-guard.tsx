import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ErrorState } from '@/components/feedback/error-state';
import { Spinner } from '@/components/ui/spinner';
import { useAuth } from './auth-context';

export interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, isBootstrapping, bootstrapError, retryBootstrap } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" label="Checking your session..." />
      </div>
    );
  }

  if (!isAuthenticated && bootstrapError) {
    return (
      <section className="app-container py-12">
        <ErrorState
          title="Unable to verify your session"
          message={bootstrapError}
          onRetry={() => void retryBootstrap()}
        />
      </section>
    );
  }

  if (!isAuthenticated) {
    const from = `${location.pathname}${location.search}${location.hash}`;
    const target = `/login?from=${encodeURIComponent(from)}`;
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
}
