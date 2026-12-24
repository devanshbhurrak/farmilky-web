import { env } from '@/config/env';
import type { ZodIssueShape } from '@/types/common';

const DEFAULT_TIMEOUT_MS = 15_000;
const BLOB_TIMEOUT_MS = 30_000;

// Auth endpoints that must never trigger a token-refresh retry loop.
const REFRESH_EXCLUDED_PATHS = new Set([
  '/api/users/login',
  '/api/users/register',
  '/api/users/refresh',
  '/api/users/logout',
]);

export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized';

export interface ApiErrorOptions {
  status: number;
  message: string;
  code?: string;
  fieldErrors?: ZodIssueShape[];
  isNetworkError?: boolean;
  isTimeout?: boolean;
  data?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fieldErrors?: ZodIssueShape[];
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;
  readonly data?: unknown;

  constructor(options: ApiErrorOptions) {
    super(options.message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors;
    this.isNetworkError = options.isNetworkError ?? false;
    this.isTimeout = options.isTimeout ?? false;
    this.data = options.data;
  }
}

export type QueryParamValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryParamValue>;

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  params?: QueryParams;
  body?: unknown;
  timeoutMs?: number;
  idempotent?: boolean;
  skipAuthRefresh?: boolean;
}

export interface BlobDownloadResult {
  blob: Blob;
  filename?: string;
  contentType: string;
}

let activeRefreshPromise: Promise<'ok' | 'unauthorized' | 'transient_error'> | null = null;

function buildUrl(path: string, params?: QueryParams): string {
  const base = env.apiBaseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const full = `${base}${normalizedPath}`;
  if (!params) return full;

  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    qs.set(key, String(value));
  }
  const query = qs.toString();
  return query ? `${full}?${query}` : full;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function composeSignal(
  externalSignal: AbortSignal | null | undefined,
  timeoutMs: number,
): { signal: AbortSignal; cleanup: () => void; didTimeout: () => boolean } {
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    },
  };
}

function isRefreshEligible(path: string, skipAuthRefresh?: boolean): boolean {
  if (skipAuthRefresh) return false;
  const pathname = (path.split('?')[0] ?? path).replace(/\/+$/, '');
  return !REFRESH_EXCLUDED_PATHS.has(pathname);
}

function dispatchUnauthorized() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
  }
}

/**
 * Single-flight refresh coordination for farmilky-engine's rotating refresh tokens.
 * Concurrent 401 responses share one POST /api/users/refresh request so rotated
 * tokens are never invalidated by racing requests.
 */
async function attemptTokenRefresh(): Promise<'ok' | 'unauthorized' | 'transient_error'> {
  if (!activeRefreshPromise) {
    activeRefreshPromise = (async () => {
      const { signal, cleanup } = composeSignal(undefined, DEFAULT_TIMEOUT_MS);
      try {
        const res = await fetch(buildUrl('/api/users/refresh'), {
          method: 'POST',
          credentials: 'include',
          signal,
        });
        if (res.ok) return 'ok';
        if (res.status === 401 || res.status === 403) return 'unauthorized';
        return 'transient_error';
      } catch {
        // Network error / timeout must NOT clear the user's session.
        return 'transient_error';
      } finally {
        cleanup();
        activeRefreshPromise = null;
      }
    })();
  }
  return activeRefreshPromise;
}

async function parseErrorResponse(res: Response): Promise<ApiError> {
  let payload: unknown;
  let message = res.statusText || `Request failed with status ${res.status}`;
  let code: string | undefined;
  let fieldErrors: ZodIssueShape[] | undefined;

  try {
    const contentType = res.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      payload = await res.json();
      if (payload && typeof payload === 'object') {
        const obj = payload as { message?: unknown; code?: unknown; errors?: unknown };
        if (typeof obj.message === 'string' && obj.message.trim()) {
          message = obj.message;
        }
        if (typeof obj.code === 'string') {
          code = obj.code;
        }
        if (Array.isArray(obj.errors)) {
          fieldErrors = obj.errors as ZodIssueShape[];
        }
      }
    } else {
      const text = await res.text();
      if (text.trim() && res.status < 500) {
        message = text.trim();
      }
    }
  } catch {
    // Keep safe fallback message if body parsing fails.
  }

  if (res.status >= 500) {
    message = 'Something went wrong on our side. Please try again shortly.';
  } else if (res.status === 429) {
    message = 'Too many requests. Please wait a moment and try again.';
  }

  return new ApiError({ status: res.status, message, code, fieldErrors, data: payload });
}

function normalizeFetchFailure(err: unknown, didTimeout: boolean): ApiError {
  if (err instanceof ApiError) return err;
  if (didTimeout) {
    return new ApiError({
      status: 0,
      message: 'The request timed out. Please try again.',
      isTimeout: true,
      isNetworkError: true,
    });
  }
  if (err instanceof DOMException && err.name === 'AbortError') {
    return new ApiError({
      status: 0,
      message: 'Request cancelled.',
      isNetworkError: false,
    });
  }
  return new ApiError({
    status: 0,
    message: 'Unable to reach the server. Please check your connection.',
    isNetworkError: true,
  });
}

async function rawFetch(
  path: string,
  options: RequestOptions,
  defaultTimeout: number,
): Promise<Response> {
  const { params, body, timeoutMs = defaultTimeout, idempotent, signal: externalSignal, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);

  let serializedBody: BodyInit | undefined;
  if (body instanceof FormData || body instanceof Blob || typeof body === 'string') {
    serializedBody = body;
  } else if (body !== undefined) {
    if (!reqHeaders.has('Content-Type')) {
      reqHeaders.set('Content-Type', 'application/json');
    }
    serializedBody = JSON.stringify(body);
  }

  if (idempotent && !reqHeaders.has('Idempotency-Key')) {
    reqHeaders.set('Idempotency-Key', generateIdempotencyKey());
  }

  const { signal, cleanup, didTimeout } = composeSignal(externalSignal, timeoutMs);
  try {
    return await fetch(buildUrl(path, params), {
      ...rest,
      headers: reqHeaders,
      body: serializedBody,
      credentials: 'include',
      signal,
    });
  } catch (err) {
    throw normalizeFetchFailure(err, didTimeout());
  } finally {
    cleanup();
  }
}

function ensureIdempotencyKey(options: RequestOptions): RequestOptions {
  if (!options.idempotent) return options;
  const headers = new Headers(options.headers);
  if (!headers.has('Idempotency-Key')) {
    headers.set('Idempotency-Key', generateIdempotencyKey());
  }
  return { ...options, headers };
}

async function fetchWithRefresh(
  path: string,
  options: RequestOptions,
  defaultTimeout: number,
): Promise<Response> {
  const requestOptions = ensureIdempotencyKey(options);
  const firstRes = await rawFetch(path, requestOptions, defaultTimeout);
  if (firstRes.status !== 401 || !isRefreshEligible(path, requestOptions.skipAuthRefresh)) {
    return firstRes;
  }

  const refreshOutcome = await attemptTokenRefresh();
  if (refreshOutcome === 'ok') {
    // Retry the same logical request at most once, preserving its idempotency key.
    const retryRes = await rawFetch(path, { ...requestOptions, skipAuthRefresh: true }, defaultTimeout);
    if (retryRes.status === 401) {
      dispatchUnauthorized();
    }
    return retryRes;
  }

  if (refreshOutcome === 'unauthorized') {
    dispatchUnauthorized();
    return firstRes;
  }

  throw new ApiError({
    status: 0,
    message: 'Unable to refresh your session. Please check your connection and try again.',
    isNetworkError: true,
  });
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const res = await fetchWithRefresh(path, options, DEFAULT_TIMEOUT_MS);
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return (await res.text()) as unknown as T;
  }

  try {
    return (await res.json()) as T;
  } catch {
    throw new ApiError({
      status: res.status,
      message: 'Received an invalid response from the server.',
    });
  }
}

function extractFilename(disposition: string | null): string | undefined {
  if (!disposition) return undefined;
  const match = /filename\*?=(?:UTF-8''|")?([^";\n]+)/i.exec(disposition);
  if (!match?.[1]) return undefined;
  const raw = match[1].replace(/"$/g, '').trim();
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/**
 * Authenticated binary download helper (e.g. invoice PDFs).
 * Shares the exact same cookie, timeout, AbortSignal, and single-flight refresh pipeline.
 */
async function downloadBlob(path: string, options: RequestOptions = {}): Promise<BlobDownloadResult> {
  const res = await fetchWithRefresh(path, { ...options, method: 'GET' }, BLOB_TIMEOUT_MS);
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  const blob = await res.blob();
  return {
    blob,
    filename: extractFilename(res.headers.get('content-disposition')),
    contentType: res.headers.get('content-type') ?? blob.type,
  };
}

export const apiClient = {
  request,
  downloadBlob,
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, 'method'>) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};

/** Exposed solely for unit tests to reset module-level refresh state cleanly. */
export function _resetRefreshStateForTests() {
  activeRefreshPromise = null;
}
