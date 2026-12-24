import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Navbar } from '@/components/layout/navbar';
import { AuthGuard } from '@/features/auth/auth-guard';
import { AuthProvider } from '@/features/auth/auth-provider';
import { GuestOnlyGuard } from '@/features/auth/guest-only-guard';
import { LoginPage } from '@/features/auth/login-page';
import { SignupPage } from '@/features/auth/signup-page';
import { AUTH_UNAUTHORIZED_EVENT, _resetRefreshStateForTests } from '@/lib/api-client';
import { createQueryClient } from '@/lib/query-client';
import type { User } from '@/types';

const sampleUser: User = {
  id: 'u-1',
  tenantId: 't-1',
  name: 'Asha Verma',
  email: null,
  phone: '9876543210',
  role: 'customer',
  isActive: true,
  accountBalance: 0,
};

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderWithAuth(initialEntry = '/') {
  const client = createQueryClient();
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AuthProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<p>Home Page</p>} />
            <Route
              path="/login"
              element={
                <GuestOnlyGuard>
                  <LoginPage />
                </GuestOnlyGuard>
              }
            />
            <Route
              path="/signup"
              element={
                <GuestOnlyGuard>
                  <SignupPage />
                </GuestOnlyGuard>
              }
            />
            <Route
              path="/account"
              element={
                <AuthGuard>
                  <p>Protected Account</p>
                </AuthGuard>
              }
            />
            <Route path="/checkout" element={<p>Checkout Page</p>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { client };
}

describe('Phase 4 Authentication & Account Bootstrap', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('restores existing authenticated session on boot and shows phone-only fallback in drawer', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(jsonRes({ success: true, data: sampleUser }));

    renderWithAuth('/account');
    expect(await screen.findByText('Protected Account')).toBeInTheDocument();
    expect(screen.getByText('Asha Verma')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByText('9876543210')).toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected route to /login with from param', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonRes({ success: false, message: 'Unauthorized' }, 401))
      .mockResolvedValueOnce(jsonRes({ success: false, message: 'Invalid refresh' }, 401));

    renderWithAuth('/account');
    expect(await screen.findByRole('heading', { name: /sign in to farmilky/i })).toBeInTheDocument();
  });

  it('shows a retryable session error instead of redirecting when profile bootstrap fails transiently', async () => {
    const user = userEvent.setup();
    let profileCalls = 0;
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) {
        profileCalls += 1;
        if (profileCalls === 1) return jsonRes({ success: false, message: 'Database unavailable' }, 500);
        return jsonRes({ success: true, data: sampleUser });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderWithAuth('/account');
    expect(await screen.findByRole('heading', { name: 'Unable to verify your session' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /sign in to farmilky/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(await screen.findByText('Protected Account')).toBeInTheDocument();
  });

  it('keeps the user on a retryable error when token refresh fails transiently during bootstrap', async () => {
    const user = userEvent.setup();
    let profileCalls = 0;
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) {
        profileCalls += 1;
        return profileCalls === 1
          ? jsonRes({ success: false, message: 'Expired' }, 401)
          : jsonRes({ success: true, data: sampleUser });
      }
      if (url.includes('/api/users/refresh')) {
        return jsonRes({ success: false, message: 'Temporary outage' }, 500);
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderWithAuth('/account');
    expect(await screen.findByRole('heading', { name: 'Unable to verify your session' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /sign in to farmilky/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(await screen.findByText('Protected Account')).toBeInTheDocument();
  });

  it('logs in with valid credentials including tenantSlug and prevents open redirect', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(jsonRes({ success: false, message: 'Unauthorized' }, 401))
      .mockResolvedValueOnce(jsonRes({ success: false, message: 'No token' }, 401))
      .mockResolvedValueOnce(
        jsonRes({ success: true, data: { user: sampleUser, accessToken: 'a', refreshToken: 'r' } }),
      );

    renderWithAuth('/login?from=//evil.com');
    await screen.findByRole('heading', { name: /sign in to farmilky/i });

    await user.type(screen.getByLabelText(/phone number or email/i), '9876543210');
    await user.type(screen.getByLabelText(/^password/i), 'Secret123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByText('Home Page')).toBeInTheDocument();
    const loginCall = fetchMock.mock.calls.find((c) => String(c[0]).endsWith('/api/users/login'));
    expect(JSON.parse(String(loginCall?.[1]?.body))).toEqual({
      emailOrPhone: '9876543210',
      password: 'Secret123',
      tenantSlug: 'farmilky',
    });
  });

  it('shows inline error on invalid login credentials', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(jsonRes({ success: false, message: 'Unauthorized' }, 401))
      .mockResolvedValueOnce(jsonRes({ success: false, message: 'No token' }, 401))
      .mockResolvedValueOnce(jsonRes({ success: false, message: 'Invalid credentials' }, 401));

    renderWithAuth('/login');
    await screen.findByRole('heading', { name: /sign in to farmilky/i });

    await user.type(screen.getByLabelText(/phone number or email/i), '9876543210');
    await user.type(screen.getByLabelText(/^password/i), 'WrongPass1');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
  });

  it('registers customer without optional email and handles 409 phone conflict', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(jsonRes({ success: false, message: 'Unauthorized' }, 401))
      .mockResolvedValueOnce(jsonRes({ success: false, message: 'No token' }, 401))
      .mockResolvedValueOnce(jsonRes({ success: false, message: 'Phone already registered' }, 409));

    renderWithAuth('/signup');
    await screen.findByRole('heading', { name: /create your account/i });

    await user.type(screen.getByLabelText(/full name/i), 'Asha Verma');
    await user.type(screen.getByLabelText(/mobile number/i), '9876543210');
    await user.type(screen.getByLabelText(/^password/i, { selector: 'input' }), 'StrongPass1');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    const alerts = await screen.findAllByRole('alert');
    expect(alerts.some((el) => el.textContent?.includes('Phone already registered'))).toBe(true);
  });

  it('clears session and query cache on auth:unauthorized and offline logout', async () => {
    const user = userEvent.setup();
    fetchMock
      .mockResolvedValueOnce(jsonRes({ success: true, data: sampleUser }))
      .mockRejectedValueOnce(new TypeError('Offline'));

    const { client } = renderWithAuth('/account');
    await screen.findByText('Protected Account');
    client.setQueryData(['orders', 'list'], [{ id: 'o-1' }]);

    await user.click(screen.getByRole('button', { name: /sign out/i }));
    await waitFor(() => expect(screen.getByText('Home Page')).toBeInTheDocument());
    expect(client.getQueryData(['orders', 'list'])).toBeUndefined();

    // Verify auth:unauthorized event also clears cached session.
    act(() => {
      window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
    });
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
  });
});
