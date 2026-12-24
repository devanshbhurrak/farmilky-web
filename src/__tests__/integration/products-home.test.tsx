import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app';
import { AuthProvider } from '@/features/auth/auth-provider';
import { _resetRefreshStateForTests } from '@/lib/api-client';
import { PRODUCT_PLACEHOLDER } from '@/lib/media';
import { createQueryClient } from '@/lib/query-client';
import type { Product } from '@/types';

const MILK_ID = '11111111-1111-4111-8111-111111111111';
const GHEE_ID = '22222222-2222-4222-8222-222222222222';

const sampleProducts: Product[] = [
  {
    id: MILK_ID,
    tenantId: 't-1',
    name: 'Fresh Cow Milk',
    description: 'Daily farm milk',
    category: 'milk',
    imageUrl: 'https://acct.r2.cloudflarestorage.com/farmilky-products/milk.jpg',
    basePrice: 64,
    unit: 'L',
    fatContent: 4.2,
    isAvailable: true,
    variants: [
      { id: 'v-1', productId: MILK_ID, label: '500 ml', price: 34, stock: 10, isDefault: false, isAvailable: true },
      { id: 'v-2', productId: MILK_ID, label: '1 L', price: 64, discountedPrice: 60, stock: 20, isDefault: true, isAvailable: true },
    ],
  },
  {
    id: GHEE_ID,
    tenantId: 't-1',
    name: 'Pure Cow Ghee',
    description: 'Clarified butter',
    category: 'ghee',
    imageUrl: null,
    basePrice: 550,
    unit: 'kg',
    isAvailable: true,
    variants: [],
  },
];

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderApp(initialEntry = '/') {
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

describe('Phase 5 Homepage & Product Discovery', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders homepage with live products from API and category links', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      if (url.includes('/api/products')) {
        return jsonRes({
          success: true,
          data: sampleProducts,
          meta: { total: 2, page: 1, limit: 4, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/');
    expect(await screen.findByText('Fresh Cow Milk')).toBeInTheDocument();
    expect(screen.getByText('Pure Cow Ghee')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Milk' })).toHaveAttribute('href', '/products?category=milk');
  });

  it('renders product list with image fallback, category filter, and empty state', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      if (url.includes('category=cheese')) {
        return jsonRes({ success: true, data: [], meta: { total: 0, page: 1, limit: 12, totalPages: 1 } });
      }
      if (url.includes('/api/products')) {
        return jsonRes({
          success: true,
          data: sampleProducts,
          meta: { total: 2, page: 1, limit: 12, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/products');
    const milkImg = await screen.findByAltText('Fresh Cow Milk');
    fireEvent.error(milkImg);
    expect(milkImg).toHaveAttribute('src', PRODUCT_PLACEHOLDER);

    await user.click(screen.getByRole('button', { name: 'Cheese' }));
    expect(await screen.findByText('No products found')).toBeInTheDocument();
  });

  it('renders product detail with variant switching and handles invalid/404 product IDs', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      if (url.includes(`/api/products/${MILK_ID}`)) {
        return jsonRes({ success: true, data: sampleProducts[0] });
      }
      return jsonRes({ success: false, message: 'Product not found' }, 404);
    });

    const { unmount } = renderApp(`/products/${MILK_ID}`);
    expect(await screen.findByRole('heading', { name: 'Fresh Cow Milk' })).toBeInTheDocument();
    expect(screen.getByText(/60\.00/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '500 ml' }));
    expect(screen.getByText(/34\.00/)).toBeInTheDocument();
    unmount();

    renderApp('/products/not-a-uuid');
    expect(await screen.findByText('Product not found')).toBeInTheDocument();
  });

  it('clamps quantity to variant stock when switching options', async () => {
    const user = userEvent.setup();
    const limitedProduct: Product = {
      ...sampleProducts[0]!,
      variants: [
        { ...sampleProducts[0]!.variants![0]!, stock: 2 },
        { ...sampleProducts[0]!.variants![1]!, stock: 20, isDefault: true },
      ],
    };
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      if (url.includes(`/api/products/${MILK_ID}`)) {
        return jsonRes({ success: true, data: limitedProduct });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp(`/products/${MILK_ID}`);
    await screen.findByRole('heading', { name: 'Fresh Cow Milk' });
    const quantityGroup = screen.getByRole('group', { name: 'Quantity to add' });
    const increase = within(quantityGroup).getByRole('button', { name: /increase quantity to add/i });
    await user.click(increase);
    await user.click(increase);
    await user.click(increase);
    expect(quantityGroup).toHaveTextContent('4');

    await user.click(screen.getByRole('button', { name: '500 ml' }));
    expect(quantityGroup).toHaveTextContent('2');
    expect(increase).toBeDisabled();
  });

  it('submits contact form with tenantSlug and surfaces 429 rate limits', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      if (url.includes('/api/contact')) {
        return jsonRes({ success: false, message: 'Too many requests' }, 429);
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/contact');
    await user.type(screen.getByLabelText(/your name/i), 'Ravi');
    await user.type(screen.getByLabelText(/email address/i), 'ravi@example.com');
    await user.type(screen.getByLabelText(/message/i), 'Need delivery timing info');
    await user.click(screen.getByRole('button', { name: 'Send Message' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(/too many requests/i),
    );
    const contactCall = fetchMock.mock.calls.find((c) => String(c[0]).endsWith('/api/contact'));
    expect(JSON.parse(String(contactCall?.[1]?.body))).toMatchObject({ tenantSlug: 'farmilky' });
  });
});
