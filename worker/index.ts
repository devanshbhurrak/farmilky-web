interface Fetcher {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: Fetcher;
  BACKEND: Fetcher;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
  props: Record<string, unknown>;
}

// Same-origin proxy to farmilky-engine via Worker Service Binding.
// Proxies both /api/* and /pay/upi so cookies, PDFs, and UPI links stay same-origin.
export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (
      url.pathname === '/api' ||
      url.pathname.startsWith('/api/') ||
      url.pathname === '/pay/upi' ||
      url.pathname.startsWith('/pay/')
    ) {
      try {
        return await env.BACKEND.fetch(request);
      } catch {
        const isApi = url.pathname === '/api' || url.pathname.startsWith('/api/');
        return new Response(
          isApi
            ? JSON.stringify({
                success: false,
                message: 'Service temporarily unavailable. Please try again shortly.',
              })
            : 'Service temporarily unavailable. Please try again shortly.',
          {
            status: 502,
            headers: {
              'Content-Type': isApi ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
              'Cache-Control': 'no-store',
              'X-Content-Type-Options': 'nosniff',
            },
          },
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
