import { QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app';
import { AuthProvider } from '@/features/auth/auth-provider';
import { _resetRefreshStateForTests } from '@/lib/api-client';
import { createQueryClient } from '@/lib/query-client';
import type { Complaint, User } from '@/types';

const sampleUser: User = {
  id: 'u-1',
  tenantId: 't-1',
  name: 'Asha Verma',
  email: null,
  phone: '9876543210',
  role: 'customer',
  isActive: true,
  accountBalance: 0,
  preferredTimeSlot: 'morning',
  defaultDeliveryNotes: 'Leave at door',
};

const sampleComplaint: Complaint = {
  id: 'c-1',
  tenantId: 't-1',
  userId: 'u-1',
  relatedTo: 'delivery',
  subject: 'Delayed delivery',
  description: 'Morning milk arrived late today.',
  status: 'open',
  createdAt: '2026-12-22T06:00:00.000Z',
};

const ORDER_REF_ID = '88888888-8888-4888-8888-888888888888';

function jsonRes(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderApp(initialEntry = '/complaints') {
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

describe('Phase 10 Complaints & Profile', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects unauthenticated users from /complaints and /profile to /login', async () => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: false, message: 'Unauthorized' }, 401);
      if (url.includes('/api/users/refresh')) return jsonRes({ success: false, message: 'No token' }, 401);
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/complaints');
    expect(await screen.findByRole('heading', { name: /sign in to farmilky/i })).toBeInTheDocument();
  });

  it('lists complaints and submits a new complaint', async () => {
    const user = userEvent.setup();
    let list = [sampleComplaint];

    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.includes('/api/complaints') && init?.method === 'POST') {
        const created: Complaint = {
          ...sampleComplaint,
          id: 'c-2',
          subject: 'Leaking pouch',
          description: 'Seal was broken on arrival.',
        };
        list = [created, ...list];
        return jsonRes({ success: true, data: created }, 201);
      }
      if (url.includes('/api/complaints')) {
        return jsonRes({
          success: true,
          data: list,
          meta: { total: list.length, page: 1, limit: 20, totalPages: 1 },
        });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/complaints');
    expect(await screen.findByText('Delayed delivery')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /raise complaint/i }));
    await user.type(screen.getByLabelText(/subject/i), 'Leaking pouch');
    await user.type(screen.getByLabelText(/description/i), 'Seal was broken on arrival.');
    await user.click(screen.getByRole('button', { name: /submit complaint/i }));

    expect(await screen.findByText('Leaking pouch')).toBeInTheDocument();
  });

  it('opens a pre-linked complaint from query params and posts the reference fields', async () => {
    const user = userEvent.setup();
    let postedBody: Record<string, unknown> | null = null;

    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/complaints') && init?.method === 'POST') {
        postedBody = JSON.parse(String(init.body)) as Record<string, unknown>;
        return jsonRes({ success: true, data: { ...sampleComplaint, id: 'c-linked', ...postedBody } }, 201);
      }
      if (url.includes('/api/complaints')) {
        return jsonRes({ success: true, data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 1 } });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp(`/complaints?relatedTo=order&referenceId=${ORDER_REF_ID}`);
    expect(await screen.findByRole('dialog', { name: 'Raise a Complaint' })).toBeInTheDocument();
    expect(screen.getByLabelText(/related to/i)).toHaveValue('order');

    await user.type(screen.getByLabelText(/subject/i), 'Wrong item delivered');
    await user.type(screen.getByLabelText(/description/i), 'Received ghee instead of milk.');
    await user.click(screen.getByRole('button', { name: /submit complaint/i }));

    await waitFor(() => expect(postedBody).not.toBeNull());
    expect(postedBody).toMatchObject({
      relatedTo: 'order',
      referenceId: ORDER_REF_ID,
      referenceType: 'order',
      subject: 'Wrong item delivered',
      description: 'Received ghee instead of milk.',
    });
  });

  it('validates the 2000-character complaint description limit client-side', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      if (url.endsWith('/api/complaints') && init?.method === 'POST') {
        return jsonRes({ success: false, message: 'Should not be submitted' }, 500);
      }
      if (url.includes('/api/complaints')) {
        return jsonRes({ success: true, data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 1 } });
      }
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/complaints');
    await user.click(await screen.findByRole('button', { name: /raise complaint/i }));
    await user.type(screen.getByLabelText(/subject/i), 'Too long');
    fireEvent.change(screen.getByLabelText(/description/i), {
      target: { value: 'a'.repeat(2001) },
    });
    await user.click(screen.getByRole('button', { name: /submit complaint/i }));

    expect(await screen.findByText('Description must be at most 2000 characters')).toBeInTheDocument();
    expect(fetchMock.mock.calls.some((c) => c[1]?.method === 'POST')).toBe(false);
  });

  it('loads and updates customer profile via PUT /api/users/profile', async () => {
    const user = userEvent.setup();
    fetchMock.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.includes('/api/users/profile') && init?.method === 'PUT') {
        const body = JSON.parse(String(init.body)) as Partial<User>;
        return jsonRes({ success: true, data: { ...sampleUser, ...body } });
      }
      if (url.includes('/api/users/profile')) return jsonRes({ success: true, data: sampleUser });
      return jsonRes({ success: false, message: 'Not found' }, 404);
    });

    renderApp('/profile');
    const nameInput = await screen.findByLabelText(/full name/i);
    expect(nameInput).toHaveValue('Asha Verma');

    await user.clear(nameInput);
    await user.type(nameInput, 'Asha Sharma');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      const putCall = fetchMock.mock.calls.find(
        (c) => String(c[0]).includes('/api/users/profile') && c[1]?.method === 'PUT',
      );
      expect(putCall).toBeDefined();
      expect(JSON.parse(String(putCall?.[1]?.body))).toMatchObject({ name: 'Asha Sharma' });
    });
  });
});
