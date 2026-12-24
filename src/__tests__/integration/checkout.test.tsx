import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app';
import { AuthProvider } from '@/features/auth/auth-provider';
import { _resetRefreshStateForTests } from '@/lib/api-client';
import { createQueryClient } from '@/lib/query-client';
import type { CartView, Order, OrderItem, User } from '@/types';

const ORDER_ID = '33333333-3333-4333-8333-333333333333';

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

const populatedCart: CartView = {
  cart: { id: 'c-1', tenantId: 't-1', userId: 'u-1' },
  items: [
    {
      id: 'ci-1',
      productId: '11111111-1111-4111-8111-111111111111',
      variantId: 'v-2',
      quantity: 2,
      productName: 'Fresh Cow Milk',
      variantLabel: '1 L',
      unitPrice: 60,
      originalPrice: 64,
      stock: 10,
      lineTotal: 120,
    },
  ],
  cartTotal: 120,
};

const sampleOrder: Order = {
  id: ORDER_ID,
  tenantId: 't-1',
  userId: 'u-1',
  orderNumber: 'ORD-1001',
  orderStatus: 'placed',
  paymentStatus: 'pending',
  paymentMethod: 'COD',
  billingMode: 'pay_at_delivery',
  totalAmount: 120,
  deliveryDate: '2026-12-23',
  deliverySlot: 'morning',
  addressStreet: '12 Dairy Lane',
  addressCity: 'Jabalpur',
  addressState: 'MP',
  addressPincode: '483113',
};

const sampleItems: OrderItem[] = [
  {
    id: 'oi-1',
    orderId: ORDER_ID,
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

function renderApp(initialEntry = '/checkout') {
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

describe('Phase 6B Checkout & Order Confirmation', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects unauthenticated users from /checkout to /login', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/checkout');
    expect(await screen.findByRole('heading', { name: /sign in to farmilky/i })).toBeInTheDocument();
  });

  it('blocks checkout when cart is empty', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/cart')) {
        return jsonRes({
          success: true,
          data: { cart: populatedCart.cart, items: [], cartTotal: 0 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/checkout');
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
  });

  it('validates address, places COD order, and renders order confirmation page', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/cart')) return jsonRes({ success: true, data: populatedCart });
      if (url.endsWith('/api/orders') && init?.method === 'POST') {
        return jsonRes({ success: true, data: { order: sampleOrder, items: sampleItems } }, 201);
      }
      if (url.endsWith(`/api/orders/${ORDER_ID}`)) {
        return jsonRes({ success: true, data: { order: sampleOrder, items: sampleItems, attempts: [] } });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/checkout');
    expect(await screen.findByRole('heading', { name: 'Checkout' })).toBeInTheDocument();

    // Validate empty submit shows field errors.
    await user.click(screen.getByRole('button', { name: 'Place Order' }));
    expect(await screen.findByText('Enter your street address')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/street address/i), '12 Dairy Lane');
    await user.type(screen.getByLabelText(/city/i), 'Jabalpur');
    await user.type(screen.getByLabelText(/state/i), 'MP');
    await user.type(screen.getByLabelText(/pincode/i), '483113');
    await user.click(screen.getByRole('button', { name: 'Place Order' }));

    expect(await screen.findByRole('heading', { name: 'Order Placed!' })).toBeInTheDocument();
    expect(screen.getByText('ORD-1001')).toBeInTheDocument();
    expect(screen.getAllByText(/120\.00/).length).toBeGreaterThanOrEqual(1);

    const orderCall = fetchMock.mock.calls.find((c) => String(c[0]).endsWith('/api/orders') && c[1]?.method === 'POST');
    expect(JSON.parse(String(orderCall?.[1]?.body))).toMatchObject({
      paymentMethod: 'COD',
      billingMode: 'pay_at_delivery',
      address: {
        street: '12 Dairy Lane',
        city: 'Jabalpur',
        state: 'MP',
        pincode: '483113',
      },
    });
  });

  it('shows uncertain-outcome warning on network interruption during order submission', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/cart')) return jsonRes({ success: true, data: populatedCart });
      if (url.endsWith('/api/orders') && init?.method === 'POST') {
        throw new TypeError('Network dropped');
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/checkout');
    await screen.findByRole('heading', { name: 'Checkout' });

    await user.type(screen.getByLabelText(/street address/i), '12 Dairy Lane');
    await user.type(screen.getByLabelText(/city/i), 'Jabalpur');
    await user.type(screen.getByLabelText(/state/i), 'MP');
    await user.type(screen.getByLabelText(/pincode/i), '483113');
    await user.click(screen.getByRole('button', { name: 'Place Order' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(/connection was interrupted/i),
    );
  });

  it('handles direct refresh on /order-confirmation/:orderId', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith(`/api/orders/${ORDER_ID}`)) {
        return jsonRes({ success: true, data: { order: sampleOrder, items: sampleItems, attempts: [] } });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp(`/order-confirmation/${ORDER_ID}`);
    expect(await screen.findByRole('heading', { name: 'Order Placed!' })).toBeInTheDocument();
    expect(screen.getByText('ORD-1001')).toBeInTheDocument();
  });
});
