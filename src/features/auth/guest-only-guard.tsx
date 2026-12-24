import type { ReactNode } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { Spinner } from '@/components/ui/spinner';
import { getSafeRedirectPath } from '@/lib/redirect';
import { useAuth } from './auth-context';

export interface GuestOnlyGuardProps {
  children: ReactNode;
}

export function GuestOnlyGuard({ children }: GuestOnlyGuardProps) {
  const { isAuthenticated, isBootstrapping } = useAuth();
  const [searchParams] = useSearchParams();

  if (isBootstrapping) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" label="Loading..." />
      </div>
    );
  }

  if (isAuthenticated) {
    const nextPath = getSafeRedirectPath(searchParams.get('from'), '/');
    return <Navigate to={nextPath} replace />;
  }

  return <>{children}</>;
}
