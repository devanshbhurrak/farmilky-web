import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app';
import { AuthProvider } from '@/features/auth/auth-provider';
import { _resetRefreshStateForTests } from '@/lib/api-client';
import { createQueryClient } from '@/lib/query-client';
import type { CartView, User } from '@/types';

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

const emptyCart: CartView = {
  cart: { id: 'c-1', tenantId: 't-1', userId: 'u-1' },
  items: [],
  cartTotal: 0,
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

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderApp(initialEntry = '/cart') {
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

describe('Phase 6A Shopping Cart', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows sign-in prompt for unauthenticated guests without calling /api/cart', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      return jsonRes({ success: false, message: 'Unexpected call' }, 500);
    });

    renderApp('/cart');
    expect(await screen.findByText(/sign in to view your cart/i)).toBeInTheDocument();
    expect(fetchMock.mock.calls.some((c) => String(c[0]).includes('/api/cart'))).toBe(false);
  });

  it('renders populated cart with server total, live navbar badge, and handles quantity update', async () => {
    const user = userEvent.setup();
    const updatedCart: CartView = {
      ...populatedCart,
      items: [{ ...populatedCart.items[0]!, quantity: 3, lineTotal: 180 }],
      cartTotal: 180,
    };

    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/cart') && (!init?.method || init.method === 'GET')) {
        return jsonRes({ success: true, data: populatedCart });
      }
      if (url.endsWith('/api/cart/update') && init?.method === 'PUT') {
        return jsonRes({ success: true, data: updatedCart });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/cart');
    expect(await screen.findByText('Fresh Cow Milk')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /cart with 2 items/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /increase quantity for fresh cow milk/i }));
    await waitFor(() =>
      expect(screen.getByRole('link', { name: /cart with 3 items/i })).toBeInTheDocument(),
    );
    expect(screen.getAllByText(/180\.00/).length).toBeGreaterThanOrEqual(1);
  });

  it('removes item via DELETE /api/cart/remove/:productId?variantId= and shows empty state', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/cart')) return jsonRes({ success: true, data: populatedCart });
      if (url.includes('/api/cart/remove/') && init?.method === 'DELETE') {
        return jsonRes({ success: true, data: emptyCart });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/cart');
    expect(await screen.findByText('Fresh Cow Milk')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /remove fresh cow milk from cart/i }));
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();

    const deleteCall = fetchMock.mock.calls.find((c) => c[1]?.method === 'DELETE');
    expect(String(deleteCall?.[0])).toContain(
      '/api/cart/remove/11111111-1111-4111-8111-111111111111?variantId=v-2',
    );
  });

  it('clears cart via ConfirmDialog', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/cart')) return jsonRes({ success: true, data: populatedCart });
      if (url.endsWith('/api/cart/clear') && init?.method === 'DELETE') {
        return jsonRes({ success: true, data: emptyCart });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/cart');
    await screen.findByText('Fresh Cow Milk');
    await user.click(screen.getByRole('button', { name: 'Clear Cart' }));
    expect(screen.getByRole('dialog', { name: 'Clear your cart?' })).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Clear Cart' })[1]!);
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
  });
});
