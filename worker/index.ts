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
      url.pathname === '/pay/upi'
    ) {
      return env.BACKEND.fetch(request);
    }

    return env.ASSETS.fetch(request);
  },
};
