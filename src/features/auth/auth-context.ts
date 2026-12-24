import { createContext, useContext } from 'react';
import type { User } from '@/types';
import type { LoginFormValues, SignupFormValues } from './schemas';

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  bootstrapError: string | null;
  retryBootstrap: () => Promise<void>;
  login: (values: LoginFormValues) => Promise<User>;
  register: (values: SignupFormValues) => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<User | null>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
