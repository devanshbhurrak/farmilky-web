import { env } from '@/config/env';
import { apiClient } from '@/lib/api-client';
import { unwrapData } from '@/lib/utils';
import type {
  ApiSuccessResponse,
  AuthLoginPayload,
  AuthLoginResponse,
  AuthRegisterPayload,
  AuthRegisterResponse,
  User,
} from '@/types';

export const authApi = {
  async login(payload: Omit<AuthLoginPayload, 'tenantSlug'> & { tenantSlug?: string }): Promise<User> {
    const res = await apiClient.post<ApiSuccessResponse<AuthLoginResponse>>('/api/users/login', {
      emailOrPhone: payload.emailOrPhone.trim(),
      password: payload.password,
      tenantSlug: payload.tenantSlug ?? env.tenantSlug,
    });
    return unwrapData<AuthLoginResponse>(res).user;
  },

  async register(payload: Omit<AuthRegisterPayload, 'tenantSlug'> & { tenantSlug?: string }): Promise<User> {
    const body: AuthRegisterPayload = {
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      password: payload.password,
      tenantSlug: payload.tenantSlug ?? env.tenantSlug,
    };
    const trimmedEmail = payload.email?.trim();
    if (trimmedEmail) {
      body.email = trimmedEmail;
    }
    const res = await apiClient.post<ApiSuccessResponse<AuthRegisterResponse>>('/api/users/register', body);
    return unwrapData<AuthRegisterResponse>(res).user;
  },

  async logout(): Promise<void> {
    await apiClient.post('/api/users/logout');
  },

  async getProfile(signal?: AbortSignal): Promise<User> {
    const res = await apiClient.get<ApiSuccessResponse<User>>('/api/users/profile', { signal });
    return unwrapData<User>(res);
  },
};
