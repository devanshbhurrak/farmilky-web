import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  _resetRefreshStateForTests,
  AUTH_UNAUTHORIZED_EVENT,
  ApiError,
  apiClient,
} from '@/lib/api-client';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('apiClient', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    _resetRefreshStateForTests();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends credentials: include and returns parsed JSON envelope', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: true, data: { id: 'p-1' } }));

    const res = await apiClient.get<{ success: true; data: { id: string } }>('/api/products/p-1', {
      params: { slug: 'farmilky', empty: '', skipped: undefined },
    });

    expect(res).toEqual({ success: true, data: { id: 'p-1' } });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toContain('/api/products/p-1?slug=farmilky');
    expect(String(url)).not.toContain('empty');
    expect(init?.credentials).toBe('include');
  });

  it('converts 422 validation errors into structured ApiError with fieldErrors', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        {
          success: false,
          message: 'Validation error',
          errors: [{ path: ['phone'], message: 'Invalid phone' }],
        },
        422,
      ),
    );

    await expect(apiClient.post('/api/users/register', { phone: '123' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      message: 'Validation error',
      fieldErrors: [{ path: ['phone'], message: 'Invalid phone' }],
    });
  });

  it('masks 5xx internal error messages', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false, message: 'SELECT * FROM secret' }, 500));

    await expect(apiClient.get('/api/orders')).rejects.toMatchObject({
      status: 500,
      message: 'Something went wrong on our side. Please try again shortly.',
    });
  });

  it('coordinates concurrent 401 responses into a single refresh request', async () => {
    let refreshCalls = 0;
    const orderCalls = new Map<string, number>();

    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/api/users/refresh')) {
        refreshCalls += 1;
        await new Promise((r) => setTimeout(r, 20));
        return jsonResponse({ success: true, data: { user: { id: 'u1' } } });
      }
      const prev = orderCalls.get(url) ?? 0;
      orderCalls.set(url, prev + 1);
      if (prev === 0) return jsonResponse({ success: false, message: 'Expired' }, 401);
      return jsonResponse({ success: true, data: { ok: true } });
    });

    const results = await Promise.all([
      apiClient.get('/api/orders/1'),
      apiClient.get('/api/orders/2'),
      apiClient.get('/api/orders/3'),
    ]);

    expect(refreshCalls).toBe(1);
    expect(results).toHaveLength(3);
  });

  it('dispatches auth:unauthorized when refresh fails with 401', async () => {
    const onUnauthorized = vi.fn();
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);

    fetchMock
      .mockResolvedValueOnce(jsonResponse({ success: false, message: 'Expired' }, 401))
      .mockResolvedValueOnce(jsonResponse({ success: false, message: 'Invalid refresh' }, 401));

    await expect(apiClient.get('/api/orders')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);

    window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
  });

  it('does NOT dispatch auth:unauthorized on transient network error during refresh', async () => {
    const onUnauthorized = vi.fn();
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);

    fetchMock
      .mockResolvedValueOnce(jsonResponse({ success: false, message: 'Expired' }, 401))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(apiClient.get('/api/orders')).rejects.toMatchObject({
      status: 0,
      isNetworkError: true,
      message: 'Unable to refresh your session. Please check your connection and try again.',
    });
    expect(onUnauthorized).not.toHaveBeenCalled();

    window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, onUnauthorized);
  });

  it('prevents refresh loops on auth endpoints', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false, message: 'Invalid credentials' }, 401));

    await expect(apiClient.post('/api/users/login', { emailOrPhone: 'x', password: 'y' })).rejects.toMatchObject({
      status: 401,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('handles timeout cleanly as ApiError with isTimeout: true', async () => {
    fetchMock.mockImplementationOnce(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    );

    await expect(apiClient.get('/api/products', { timeoutMs: 20 })).rejects.toMatchObject({
      status: 0,
      isTimeout: true,
      isNetworkError: true,
    });
  });

  it('supports downloadBlob() with auth refresh and filename extraction', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ success: false, message: 'Expired' }, 401))
      .mockResolvedValueOnce(jsonResponse({ success: true, data: {} }))
      .mockResolvedValueOnce(
        new Response('pdf-bytes', {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': 'attachment; filename="INV-001.pdf"',
          },
        }),
      );

    const result = await apiClient.downloadBlob('/api/invoices/my/1/pdf');
    expect(result.filename).toBe('INV-001.pdf');
    expect(result.contentType).toBe('application/pdf');
    expect(result.blob.size).toBeGreaterThan(0);
  });

  it('handles malformed percent-encoding in Content-Disposition safely', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response('pdf-bytes', {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="100%raw.pdf"',
        },
      }),
    );

    const result = await apiClient.downloadBlob('/api/invoices/my/2/pdf');
    expect(result.filename).toBe('100%raw.pdf');
  });

  it('reuses the same Idempotency-Key when retrying a request after token refresh', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ success: false, message: 'Expired' }, 401))
      .mockResolvedValueOnce(jsonResponse({ success: true, data: {} }))
      .mockResolvedValueOnce(jsonResponse({ success: true, data: { id: 'ord-1' } }, 201));

    const result = await apiClient.post(
      '/api/orders',
      { items: [{ productId: 'p-1', quantity: 1 }] },
      { idempotent: true },
    );

    expect(result).toEqual({ success: true, data: { id: 'ord-1' } });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const firstKey = new Headers(fetchMock.mock.calls[0]![1]?.headers).get('Idempotency-Key');
    const refreshKey = new Headers(fetchMock.mock.calls[1]![1]?.headers).get('Idempotency-Key');
    const retryKey = new Headers(fetchMock.mock.calls[2]![1]?.headers).get('Idempotency-Key');
    expect(firstKey).toBeTruthy();
    expect(retryKey).toBe(firstKey);
    expect(refreshKey).toBeNull();
  });

  it('does not trigger refresh on auth endpoints with trailing slash', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false, message: 'Invalid credentials' }, 401));
    await expect(apiClient.post('/api/users/login/', { emailOrPhone: 'x', password: 'y' })).rejects.toMatchObject({
      status: 401,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
