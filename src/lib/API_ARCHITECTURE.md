# `farmilky-web` API Architecture Conventions

## 1. Centralized Client (`src/lib/api-client.ts`)
- All HTTP requests **must** go through `apiClient` (no raw `fetch()` inside features or components).
- `env.apiBaseUrl` resolves to `http://localhost:4000` in dev (Vite proxy) and `''` in production (Cloudflare Worker Service Binding proxy for `/api/*` and `/pay/upi`).
- Every request includes `credentials: 'include'` for httpOnly cookie auth (`token` and `refreshToken`).
- Default timeout is `15s` for JSON requests and `30s` for `downloadBlob()`. External `AbortSignal`s from TanStack Query compose cleanly with timeouts.

## 2. Error Handling (`ApiError`)
- Backend envelopes follow `{ success: true, data, meta? }` and `{ success: false, message, code?, errors?: ZodIssue[] }`.
- Non-2xx responses throw `ApiError` with:
  - `status` (`0` for network/timeout/cancel)
  - `message` (5xx messages are masked to a friendly message; 429 uses a rate-limit message)
  - `code` (optional backend code)
  - `fieldErrors` (Zod validation issues on `422`)
  - `isNetworkError` / `isTimeout`

## 3. Single-Flight Refresh Token Coordination
- `farmilky-engine` issues 15-minute access JWTs (`token` cookie) and 30-day **rotating** refresh tokens (`refreshToken` cookie).
- On a `401`, `apiClient` shares a single in-flight `POST /api/users/refresh` promise across all concurrent requests to avoid rotating-token races.
- Auth endpoints (`/api/users/login`, `/register`, `/refresh`, `/logout`) never trigger refresh.
- Retries run **at most once**.
- `window` event `auth:unauthorized` fires **only** when refresh explicitly fails with `401`/`403` (or the retried request still returns `401`) — unrelated network failures or `5xx` errors do **not** log the user out.

## 4. Authenticated File Downloads (`downloadBlob`)
- Use `apiClient.downloadBlob('/api/invoices/my/:id/pdf?detailed=true')` so downloads share cookies, timeouts, and single-flight refresh.
- Note: `pdfkit` is incompatible with Cloudflare Workers runtime (`BE-8` in `IMPLEMENTATION_PLAN.md`). Handle failures gracefully in the UI.

## 5. TanStack Query (`src/lib/query-client.ts`, `src/lib/query-keys.ts`)
- Defaults: `staleTime: 60s`, `gcTime: 10m`, `refetchOnWindowFocus: false`, `refetchOnReconnect: true`, `mutations.retry: false`.
- Retries skip `400`, `401`, `403`, `404`, `409`, `422`, `429`, and timeouts; other failures retry up to 2×.
- Always use `queryKeys.*` factories so invalidations stay predictable.

## 6. Idempotency Limitation
- `apiClient.post(..., { idempotent: true })` sends an `Idempotency-Key` UUID header for forward compatibility.
- **Backend note:** Current `farmilky-engine` `idempotency` middleware ignores `Idempotency-Key` and hashes `tenant|user|method|path+query|body` for 8s without a distributed lock. Always also guard mutating UI buttons against double clicks.
