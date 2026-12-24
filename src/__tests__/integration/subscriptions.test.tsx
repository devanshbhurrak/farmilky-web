import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app';
import { AuthProvider } from '@/features/auth/auth-provider';
import { _resetRefreshStateForTests } from '@/lib/api-client';
import { addDaysIST, todayIST } from '@/lib/date';
import { createQueryClient } from '@/lib/query-client';
import type { Product, Subscription, SubscriptionDetail, User } from '@/types';

const MILK_ID = '11111111-1111-4111-8111-111111111111';
const VARIANT_ID = '22222222-2222-4222-8222-222222222222';
const SUB_ID = '77777777-7777-4777-8777-777777777777';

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

const sampleProduct: Product = {
  id: MILK_ID,
  tenantId: 't-1',
  name: 'Fresh Cow Milk',
  category: 'milk',
  basePrice: 64,
  unit: 'L',
  isAvailable: true,
  variants: [{ id: VARIANT_ID, productId: MILK_ID, label: '1 L', price: 64, isDefault: true, isAvailable: true }],
};

const sampleSub: Subscription = {
  id: SUB_ID,
  tenantId: 't-1',
  userId: 'u-1',
  productId: MILK_ID,
  variantId: VARIANT_ID,
  productName: 'Fresh Cow Milk',
  variantLabel: '1 L',
  status: 'active',
  quantityPerDelivery: 1.5,
  totalPricePerDelivery: 96,
  deliverySchedule: 'daily',
  deliverySlot: 'morning',
  slots: [
    { deliverySlot: 'morning', quantityPerDelivery: 1 },
    { deliverySlot: 'evening', quantityPerDelivery: 0.5 },
  ],
  nextDeliveryDate: '2026-12-24',
};

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderApp(initialEntry = '/subscriptions') {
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

describe('Phase 8A Subscription Creation & Listing', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects unauthenticated users from /subscriptions to /login', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/subscriptions');
    expect(await screen.findByRole('heading', { name: /sign in to farmilky/i })).toBeInTheDocument();
  });

  it('renders populated subscriptions with multi-slot quantities', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/subscriptions')) return jsonRes({ success: true, data: [sampleSub] });
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/subscriptions');
    expect(await screen.findByText('Fresh Cow Milk')).toBeInTheDocument();
    expect(screen.getByText('Morning: 1')).toBeInTheDocument();
    expect(screen.getByText('Evening: 0.5')).toBeInTheDocument();
    expect(screen.getByText(/96\.00\/delivery/)).toBeInTheDocument();
  });

  it('renders empty state when customer has no subscriptions', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/subscriptions')) return jsonRes({ success: true, data: [] });
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/subscriptions');
    expect(await screen.findByText('No subscriptions yet')).toBeInTheDocument();
  });

  it('validates custom days and creates a multi-slot fractional subscription', async () => {
    const user = userEvent.setup();
    let listData: Subscription[] = [];

    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/products')) {
        return jsonRes({
          success: true,
          data: [sampleProduct],
          meta: { total: 1, page: 1, limit: 50, totalPages: 1 },
        });
      }
      if (url.endsWith('/api/subscriptions') && init?.method === 'POST') {
        listData = [sampleSub];
        return jsonRes({ success: true, data: sampleSub }, 201);
      }
      if (url.endsWith('/api/subscriptions')) return jsonRes({ success: true, data: listData });
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/subscriptions/new');
    await user.selectOptions(await screen.findByLabelText(/^product/i), MILK_ID);
    await user.selectOptions(screen.getByLabelText(/delivery slot/i), 'both');
    await user.selectOptions(screen.getByLabelText(/delivery frequency/i), 'custom');

    // Submit with no custom days selected -> validation error.
    await user.click(screen.getByRole('button', { name: 'Create Subscription' }));
    expect(await screen.findByText('Select at least one delivery day for a custom schedule')).toBeInTheDocument();

    // Select Monday and submit.
    await user.click(screen.getByRole('button', { name: 'Mon' }));
    await user.click(screen.getByRole('button', { name: 'Create Subscription' }));

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'My Subscriptions' })).toBeInTheDocument(),
    );

    const createCall = fetchMock.mock.calls.find(
      (c) => String(c[0]).endsWith('/api/subscriptions') && c[1]?.method === 'POST',
    );
    expect(JSON.parse(String(createCall?.[1]?.body))).toMatchObject({
      productId: MILK_ID,
      deliverySchedule: 'custom',
      customDays: ['Monday'],
      deliverySlots: [
        { slot: 'morning', quantityPerDelivery: 1 },
        { slot: 'evening', quantityPerDelivery: 1 },
      ],
    });
  });
});

describe('Phase 8B Subscription Detail & Lifecycle', () => {
  const fetchMock = vi.fn<typeof fetch>();

  const detailFixture: SubscriptionDetail = {
    ...sampleSub,
    slots: sampleSub.slots ?? [],
    pendingAmount: 192,
    skippedDates: [],
    vacationFrom: null,
    vacationUntil: null,
    deliveries: [
      {
        id: 'd-1',
        subscriptionId: SUB_ID,
        deliveryDate: '2026-12-22',
        deliverySlot: 'morning',
        quantityDelivered: 1,
        status: 'delivered',
        amount: 64,
      },
    ],
    changes: [],
  };

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders subscription detail, tabs, and delivery history', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes(`/api/subscriptions/${SUB_ID}`)) return jsonRes({ success: true, data: detailFixture });
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp(`/subscriptions/${SUB_ID}`);
    expect(await screen.findByRole('heading', { name: 'Fresh Cow Milk' })).toBeInTheDocument();
    expect(screen.getByText(/192\.00/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Report an Issue' })).toHaveAttribute(
      'href',
      `/complaints?relatedTo=subscription&referenceId=${SUB_ID}`,
    );

    await user.click(screen.getByRole('tab', { name: 'Delivery History' }));
    expect(await screen.findByText(/Morning slot · Delivered: 1/)).toBeInTheDocument();
  });

  it('shows only scheduled delivery dates for weekly subscriptions in the skip panel', async () => {
    const weeklyDetail: SubscriptionDetail = {
      ...detailFixture,
      deliverySchedule: 'weekly',
      nextDeliveryDate: addDaysIST(todayIST(), 1),
      skippedDates: [],
    };
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith(`/api/subscriptions/${SUB_ID}`)) return jsonRes({ success: true, data: weeklyDetail });
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp(`/subscriptions/${SUB_ID}`);
    expect(await screen.findByRole('heading', { name: 'Fresh Cow Milk' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Skip' })).toHaveLength(2);
  });

  it('handles 403 forbidden without exposing controls', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes(`/api/subscriptions/${SUB_ID}`)) {
        return jsonRes({ success: false, message: 'Forbidden' }, 403);
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp(`/subscriptions/${SUB_ID}`);
    expect(await screen.findByText('You do not have permission to view this subscription.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /pause subscription/i })).not.toBeInTheDocument();
  });

  it('skips an upcoming delivery and pauses/cancels subscription without calling operational endpoints', async () => {
    const user = userEvent.setup();
    let current: SubscriptionDetail = { ...detailFixture };

    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith(`/api/subscriptions/${SUB_ID}/skip`) && init?.method === 'PUT') {
        const body = JSON.parse(String(init.body)) as { date: string };
        current = { ...current, skippedDates: [body.date] };
        return jsonRes({ success: true, data: current });
      }
      if (url.endsWith(`/api/subscriptions/${SUB_ID}/pause`) && init?.method === 'PUT') {
        current = { ...current, status: 'paused' };
        return jsonRes({ success: true, data: current });
      }
      if (url.endsWith(`/api/subscriptions/${SUB_ID}/cancel`) && init?.method === 'PUT') {
        current = { ...current, status: 'cancelled' };
        return jsonRes({ success: true, data: current });
      }
      if (url.endsWith(`/api/subscriptions/${SUB_ID}`)) {
        return jsonRes({ success: true, data: current });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp(`/subscriptions/${SUB_ID}`);
    const skipButtons = await screen.findAllByRole('button', { name: 'Skip' });
    await user.click(skipButtons[0]!);
    expect(await screen.findByText('Skipped')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Vacation & Status' }));
    await user.click(await screen.findByRole('button', { name: 'Pause Subscription' }));
    await user.type(screen.getByLabelText(/reason/i), 'Travelling');
    await user.click(screen.getByRole('button', { name: 'Confirm Pause' }));
    expect(await screen.findByText(/currently paused/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cancel Subscription' }));
    await user.click(screen.getByRole('button', { name: 'Yes, Cancel Subscription' }));
    expect(await screen.findByText(/has been cancelled/i)).toBeInTheDocument();

    const calledUrls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(calledUrls.some((u) => u.includes('/delivery-outcome'))).toBe(false);
    expect(calledUrls.some((u) => u.includes('/mark-delivered'))).toBe(false);
  });
});
