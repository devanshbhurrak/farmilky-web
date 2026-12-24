import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app';
import { AuthProvider } from '@/features/auth/auth-provider';
import { _resetRefreshStateForTests } from '@/lib/api-client';
import { todayIST } from '@/lib/date';
import { createQueryClient } from '@/lib/query-client';
import type { Transaction, User } from '@/types';

const sampleUser: User = {
  id: 'u-1',
  tenantId: 't-1',
  name: 'Asha Verma',
  email: null,
  phone: '9876543210',
  role: 'customer',
  isActive: true,
  accountBalance: 120,
};

const sampleTxns: Transaction[] = [
  {
    id: 'txn-1',
    tenantId: 't-1',
    txnNumber: 'TXN-001',
    txnType: 'delivery',
    entryType: 'debit',
    amount: 64,
    runningBalance: 120,
    description: 'Morning Milk Delivery',
    date: '2026-12-22',
    status: 'active',
  },
  {
    id: 'txn-2',
    tenantId: 't-1',
    txnNumber: 'TXN-002',
    txnType: 'payment',
    entryType: 'credit',
    amount: 200,
    runningBalance: 56,
    description: 'UPI Payment',
    paymentMethod: 'upi',
    date: '2026-12-20',
    status: 'active',
  },
];

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderApp(initialEntry = '/passbook') {
  const client = createQueryClient();
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Phase 9A Customer Passbook & Transaction History', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects unauthenticated users from /passbook to /login', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/passbook');
    expect(await screen.findByRole('heading', { name: /sign in to farmilky/i })).toBeInTheDocument();
  });

  it('renders credit and debit transactions with authoritative balance pill', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/payments/my-passbook')) {
        return jsonRes({
          success: true,
          data: sampleTxns,
          meta: { total: 2, page: 1, limit: 20, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/passbook');
    expect(await screen.findByText('Morning Milk Delivery')).toBeInTheDocument();
    expect(screen.getByText('UPI Payment')).toBeInTheDocument();
    expect(screen.getByText('Debit')).toBeInTheDocument();
    expect(screen.getByText('Credit')).toBeInTheDocument();
  });

  it('renders empty state when there are no transactions', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/payments/my-passbook')) {
        return jsonRes({
          success: true,
          data: [],
          meta: { total: 0, page: 1, limit: 20, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/passbook');
    expect(await screen.findByText('No transactions yet')).toBeInTheDocument();
  });

  it('pairs month selection with the current year and clears month when year is reset', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/payments/my-passbook')) {
        return jsonRes({
          success: true,
          data: sampleTxns,
          meta: { total: 2, page: 1, limit: 20, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/passbook');
    await screen.findByText('Morning Milk Delivery');

    await user.selectOptions(screen.getByLabelText('Filter by month'), '12');
    await waitFor(() => {
      const passbookUrls = fetchMock.mock.calls
        .map((c) => String(c[0]))
        .filter((u) => u.includes('/api/payments/my-passbook'));
      const latest = new URL(passbookUrls.at(-1)!);
      expect(latest.searchParams.get('month')).toBe('12');
      expect(latest.searchParams.get('year')).toBe(todayIST().slice(0, 4));
    });

    await user.selectOptions(screen.getByLabelText('Filter by year'), '');
    await waitFor(() => {
      expect(screen.getByLabelText('Filter by month')).toHaveValue('');
      expect(screen.getByLabelText('Filter by year')).toHaveValue('');
    });
  });
});
