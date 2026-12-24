import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app';
import { AuthProvider } from '@/features/auth/auth-provider';
import { _resetRefreshStateForTests } from '@/lib/api-client';
import { createQueryClient } from '@/lib/query-client';
import type { Invoice, User } from '@/types';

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

const sampleInvoice: Invoice = {
  id: 'inv-1',
  tenantId: 't-1',
  userId: 'u-1',
  invoiceNumber: 'INV-2026-001',
  status: 'sent',
  billingPeriod: { month: 12, year: 2026 },
  totalAmount: 1920,
  amountPaid: 1000,
  netAmountDue: 920,
  dueDate: '2026-12-31',
};

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderApp(initialEntry = '/invoices') {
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

describe('Phase 9B Customer Invoices & PDF', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects unauthenticated users from /invoices to /login', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/invoices');
    expect(await screen.findByRole('heading', { name: /sign in to farmilky/i })).toBeInTheDocument();
  });

  it('renders invoice list with total, paid, and due amounts', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/invoices/my')) {
        return jsonRes({
          success: true,
          data: [sampleInvoice],
          meta: { total: 1, page: 1, limit: 12, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/invoices');
    expect(await screen.findByText('INV-2026-001')).toBeInTheDocument();
    expect(screen.getByText(/December 2026/)).toBeInTheDocument();
    expect(screen.getByText('₹1,920.00')).toBeInTheDocument();
    expect(screen.getByText('₹1,000.00')).toBeInTheDocument();
    expect(screen.getByText('₹920.00')).toBeInTheDocument();
  });

  it('renders empty state when no invoices exist', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/invoices/my')) {
        return jsonRes({
          success: true,
          data: [],
          meta: { total: 0, page: 1, limit: 12, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/invoices');
    expect(await screen.findByText('No invoices yet')).toBeInTheDocument();
  });

  it('loads invoice details on expansion and renders UPI payment link and QR code', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/invoices/my/inv-1')) {
        return jsonRes({
          success: true,
          data: {
            invoice: sampleInvoice,
            productSummary: [
              { productName: 'Fresh Cow Milk', variantLabel: '1 L', totalQuantity: 2, unit: 'L', totalAmount: 120 },
            ],
            lineItems: [
              {
                id: 'li-1',
                description: 'Milk delivery',
                date: '2026-12-05',
                quantity: 2,
                unitPrice: 60,
                amount: 120,
              },
            ],
            brandConfig: { upiId: 'farmilky@upi', upiName: 'Farmilky Dairy' },
          },
        });
      }
      if (url.includes('/api/invoices/my')) {
        return jsonRes({
          success: true,
          data: [sampleInvoice],
          meta: { total: 1, page: 1, limit: 12, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/invoices');
    const toggle = await screen.findByRole('button', { name: /view details/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(fetchMock.mock.calls.some((c) => String(c[0]).endsWith('/api/invoices/my/inv-1'))).toBe(false);

    await user.click(toggle);
    expect(await screen.findByRole('heading', { name: 'Product Summary' })).toBeInTheDocument();
    expect(screen.getByText(/Fresh Cow Milk/)).toBeInTheDocument();
    expect(screen.getByText(/Milk delivery/)).toBeInTheDocument();
    expect(screen.getByTitle('UPI QR code for invoice INV-2026-001')).toBeInTheDocument();

    const upiLink = screen.getByRole('link', { name: /open upi app/i });
    const upiUrl = upiLink.getAttribute('href')!;
    expect(upiUrl.startsWith('upi://pay?')).toBe(true);
    const params = new URL(upiUrl).searchParams;
    expect(params.get('pa')).toBe('farmilky@upi');
    expect(params.get('pn')).toBe('Farmilky Dairy');
    expect(params.get('am')).toBe('920.00');
    expect(params.get('cu')).toBe('INR');
    expect(screen.getByRole('button', { name: /hide details/i })).toHaveAttribute('aria-expanded', 'true');
  });

  it('calls /api/invoices/my/:id/pdf when downloading an invoice', async () => {
    const user = userEvent.setup();
    const createObjectURL = vi.fn(() => 'blob:mock-pdf');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }));

    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/invoices/my/inv-1/pdf')) {
        return new Response(new Uint8Array([0x25, 0x50, 0x44, 0x46]), {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="INV-2026-001.pdf"',
          },
        });
      }
      if (url.includes('/api/invoices/my')) {
        return jsonRes({
          success: true,
          data: [sampleInvoice],
          meta: { total: 1, page: 1, limit: 12, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/invoices');
    await user.click(await screen.findByRole('button', { name: /download pdf/i }));
    await waitFor(() => {
      const urls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes('/api/invoices/my/inv-1/pdf'))).toBe(true);
    });
  });
});
