import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app';
import { AuthProvider } from '@/features/auth/auth-provider';
import { _resetRefreshStateForTests } from '@/lib/api-client';
import { createQueryClient } from '@/lib/query-client';
import type { Order, OrderItem, OrderReturn, User } from '@/types';

const ORDER_PLACED_ID = '44444444-4444-4444-8444-444444444444';
const ORDER_DELIVERED_ID = '55555555-5555-4555-8555-555555555555';
const ITEM_ID = '66666666-6666-4666-8666-666666666666';

const sampleUser: User = {
  id: 'u-1',
  tenantId: 't-1',
  name: 'Asha Verma',
  email: 'asha@example.com',
  phone: '9876543210',
  role: 'customer',
  isActive: true,
  accountBalance: 0,
};

const placedOrder: Order = {
  id: ORDER_PLACED_ID,
  tenantId: 't-1',
  userId: 'u-1',
  orderNumber: 'ORD-2001',
  orderStatus: 'placed',
  paymentStatus: 'pending',
  paymentMethod: 'COD',
  billingMode: 'pay_at_delivery',
  totalAmount: 120,
  deliveryDate: '2026-12-23',
  deliverySlot: 'morning',
  createdAt: '2026-12-23T02:00:00Z',
};

const deliveredOrder: Order = {
  ...placedOrder,
  id: ORDER_DELIVERED_ID,
  orderNumber: 'ORD-2002',
  orderStatus: 'delivered',
  deliveredAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
};

const sampleItems: OrderItem[] = [
  {
    id: ITEM_ID,
    orderId: ORDER_DELIVERED_ID,
    productId: '11111111-1111-4111-8111-111111111111',
    productName: 'Fresh Cow Milk',
    variantLabel: '1 L',
    quantity: 2,
    unitPrice: 60,
    lineTotal: 120,
  },
];

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderApp(initialEntry = '/my-orders') {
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

describe('Phase 7 Orders & Returns', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects unauthenticated users from /my-orders to /login', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/my-orders');
    expect(await screen.findByRole('heading', { name: /sign in to farmilky/i })).toBeInTheDocument();
  });

  it('renders order history and filters by status', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('status=cancelled')) {
        return jsonRes({ success: true, data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 1 } });
      }
      if (url.includes('/api/orders')) {
        return jsonRes({
          success: true,
          data: [placedOrder, deliveredOrder],
          meta: { total: 2, page: 1, limit: 10, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/my-orders');
    expect(await screen.findByText('ORD-2001')).toBeInTheDocument();
    expect(screen.getByText('ORD-2002')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cancelled' }));
    expect(await screen.findByText('No cancelled orders')).toBeInTheDocument();
  });

  it('cancels an eligible placed order via ConfirmDialog', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/returns/my')) {
        return jsonRes({ success: true, data: [], meta: { total: 0, page: 1, limit: 50, totalPages: 1 } });
      }
      if (url.endsWith(`/api/orders/${ORDER_PLACED_ID}/cancel`) && init?.method === 'PUT') {
        return jsonRes({ success: true, data: { ...placedOrder, orderStatus: 'cancelled' } });
      }
      if (url.endsWith(`/api/orders/${ORDER_PLACED_ID}`)) {
        return jsonRes({ success: true, data: { order: placedOrder, items: sampleItems, attempts: [] } });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp(`/my-orders/${ORDER_PLACED_ID}`);
    expect(await screen.findByText('Order Total')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Raise Complaint' })).toHaveAttribute(
      'href',
      `/complaints?relatedTo=order&referenceId=${ORDER_PLACED_ID}`,
    );

    await user.click(screen.getByRole('button', { name: 'Cancel Order' }));
    expect(screen.getByRole('dialog', { name: 'Cancel this order?' })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Cancel Order' })[1]!);

    await waitFor(() =>
      expect(fetchMock.mock.calls.some((c) => String(c[0]).endsWith(`/api/orders/${ORDER_PLACED_ID}/cancel`))).toBe(true),
    );
  });

  it('submits an item-level return request for an eligible delivered order', async () => {
    const user = userEvent.setup();
    const createdReturn: OrderReturn = {
      id: 'ret-1',
      tenantId: 't-1',
      orderId: ORDER_DELIVERED_ID,
      userId: 'u-1',
      reason: 'Seal was damaged',
      status: 'requested',
    };
    let returnsList: OrderReturn[] = [];

    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/returns/my')) {
        return jsonRes({ success: true, data: returnsList, meta: { total: returnsList.length, page: 1, limit: 50, totalPages: 1 } });
      }
      if (url.endsWith('/api/returns') && init?.method === 'POST') {
        returnsList = [createdReturn];
        return jsonRes({ success: true, data: createdReturn }, 201);
      }
      if (url.endsWith(`/api/orders/${ORDER_DELIVERED_ID}`)) {
        return jsonRes({ success: true, data: { order: deliveredOrder, items: sampleItems, attempts: [] } });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp(`/my-orders/${ORDER_DELIVERED_ID}`);
    await user.click(await screen.findByRole('button', { name: 'Request Return' }));

    await user.click(screen.getByRole('checkbox'));
    await user.type(screen.getByLabelText(/reason for return/i), 'Seal was damaged');
    await user.click(screen.getByRole('button', { name: 'Submit Return Request' }));

    expect(await screen.findByText('Return Request')).toBeInTheDocument();
    expect(screen.getByText(/Seal was damaged/)).toBeInTheDocument();

    const returnsListCall = fetchMock.mock.calls.find((c) => String(c[0]).includes('/api/returns/my'));
    expect(new URL(String(returnsListCall![0])).searchParams.get('limit')).toBe('100');
  });

  it('handles unauthorized (403) order access cleanly', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/returns/my')) {
        return jsonRes({ success: true, data: [], meta: { total: 0, page: 1, limit: 50, totalPages: 1 } });
      }
      if (url.endsWith(`/api/orders/${ORDER_PLACED_ID}`)) {
        return jsonRes({ success: false, message: 'Forbidden' }, 403);
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp(`/my-orders/${ORDER_PLACED_ID}`);
    expect(await screen.findByText('Access denied')).toBeInTheDocument();
  });
});
