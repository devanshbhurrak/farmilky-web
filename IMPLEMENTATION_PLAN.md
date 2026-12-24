# Farmilky Customer-Facing Website (`farmilky-web`) — Master Audit & Phased Implementation Plan

> **Document Role:** Single Source of Truth for `farmilky-web` Architecture, Audit Findings, Backend Dependencies, and Approval-Gated Phased Execution  
> **Last Updated:** 2026-12-22  
> **Target Application:** `farmilky-web/` *(new, independent customer-facing web application — NOT a React Native / Expo app and NOT built on `outdated-repos/frontend`)*  
> **Overall Project Status:** `Awaiting Approval` — **Phases 1–8, 9A, 9B (Invoice History), 10 & 11 Verified; Phase 9B PDF blocked on Workers (BE-8); awaiting approval for Phase 12**  
> **Next Action After Approval:** Begin **Phase 12 — Final Regression & Production Readiness**  
> **Authoritative Backend Source of Truth:** `farmilky-engine/` (Hono + Drizzle ORM + PostgreSQL + Cloudflare Workers / Node.js — do NOT modify unnecessarily)  
> **Management Reference (Read-Only):** `farmilky-console/` (React 19 + TypeScript + Vite + TanStack Query + Tailwind v4 + Cloudflare Workers Static Assets + Service Binding Proxy)  
> **Legacy Reference Only:** `outdated-repos/frontend/` (historical customer workflows only — kept operational during development)

### Confirmed Technology Stack & Deployment Architecture

| Layer | Confirmed Choice |
|---|---|
| Application | `farmilky-web` (independent root-level directory/repository) |
| UI & Language | React 19, TypeScript (`strict: true`), Vite |
| Routing | React Router v7 |
| Server State | TanStack Query v5 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Forms & Validation | React Hook Form v7 + Zod v4 |
| Architecture | Feature-based modular SPA (`src/features/*`, `src/components/*`, `src/lib/*`) |
| Deployment | Cloudflare Workers Static Assets (`wrangler.toml`, `worker/index.ts`, `public/_headers`) |
| Backend Connectivity | Same-origin Service Binding proxy (`BACKEND → engine`) forwarding `/api/*` and `/pay/upi` |

---

## Project Tracking & Phase Approval Dashboard

### Status Legend

| Status | Meaning |
|---|---|
| `Not Started` | Approved in roadmap, no implementation work begun |
| `In Progress` | Currently active approved phase (incomplete or unverified) |
| `Blocked` | Cannot finish/launch safely until an explicit prerequisite or decision is resolved |
| `Awaiting Approval` | Implementation & checks complete; waiting for explicit stakeholder sign-off to proceed |
| `Completed` | Tasks finished, pending final independent verification |
| `Verified` | All acceptance criteria, tests, typecheck, lint, and build verified green |

### Phase Status Tracker & Approval Gates

| Phase | Name | Priority | Status | Depends On | Approval Gate to Start Next |
|---|---|---|---|---|---|
| **Phase 0** | Backend Prerequisites & Security Decisions (`farmilky-engine`) | P0 | `Blocked` *(separate backend approval required)* | None | P0 security fixes deployed/verified before Phase 8 live mutations & production launch |
| **Phase 1** | Project Foundation & Tooling | P0 | `Verified` *(`typecheck`, `lint`, `test`, `build` all exit 0; 3/3 tests pass)* | None | User approves Phase 2 |
| **Phase 2** | Design System & Core UI | P0 | `Verified` *(`typecheck`, `lint`, `test` [21/21], `build` all exit 0)* | Phase 1 | User approves Phase 3 |
| **Phase 3** | API Client & Data Architecture | P0 | `Verified` *(`typecheck`, `lint`, `test` [33/33], `build` all exit 0)* | Phase 1, Phase 2 | User approves Phase 4 |
| **Phase 4** | Authentication & Account Bootstrap | P0 | `Verified` *(`typecheck`, `lint`, `test` [41/41], `build` all exit 0)* | Phase 2, Phase 3 | User approves Phase 5 |
| **Phase 5** | Homepage & Product Discovery | P1 | `Verified` *(`typecheck`, `lint`, `test` [45/45], `build` all exit 0)* | Phase 2, Phase 3 | User approves Phase 6 |
| **Phase 6** | Cart (`6A`) & Checkout (`6B`) | P0 | `Verified` *(`typecheck`, `lint`, `test` [54/54], `build` all exit 0)* | Phase 4, Phase 5 | User approves Phase 7 |
| **Phase 7** | Orders & Returns | P1 | `Verified` *(`typecheck`, `lint`, `test` [59/59], `build` all exit 0)* | Phase 4, Phase 6 | User approves Phase 8 |
| **Phase 8** | Subscription Management (`8A` Create/List, `8B` Detail/Controls) | P0 | `Verified` *(`8A` & `8B` Verified; BE-1 & BE-2 verified fixed in engine; `typecheck`, `lint`, `test` [63/63], `build` all exit 0)* | Phase 4, Phase 5 | User approves Phase 9 |
| **Phase 9** | Passbook (`9A`) & Invoices (`9B`) | P1 | `In Progress` *(`9A` & `9B` Invoice History Verified [74/74]; `9B` PDF Download `Blocked` on Workers — BE-8 throws `501`)* | Phase 3, Phase 4 (+ BE-8 for Workers PDF) | User approves Phase 10 |
| **Phase 10** | Complaints, Profile & Customer Settings | P1 | `Verified` *(`typecheck`, `lint`, `test` [77/77], `build` all exit 0)* | Phase 2, Phase 3, Phase 4 | User approves Phase 11 |
| **Phase 11** | Security, Accessibility & Performance | P0 | `Verified` *(phone edits restricted, headers verified, `typecheck`, `lint`, `test` [77/77], `build` all exit 0)* | Phases 1–10 | User approves Phase 12 |
| **Phase 12** | Final Regression & Production Readiness | P0 | `Not Started` | Phases 0–11 | E2E suite, staging Worker QA, docs & rollback sign-off |

### Verified Current Implementation Status (Snapshot: 2026-12-22)

> Inspected directly on disk. **No application code exists yet** and **nothing in `farmilky-web` is marked `Completed` or `Verified`** because dependencies are not installed and no checks have run.

**Files Present on Disk in `farmilky-web/` (18 files, `git` not yet initialized):**
- Config / Tooling: `package.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `tsconfig.worker.json`, `vite.config.ts` (port `5174`, dev proxy for `/api` & `/pay/upi`), `vitest.config.ts`, `eslint.config.js`, `.env.example`, `.gitignore`, `index.html`.
- Cloudflare Worker: `wrangler.toml` (`name = "farmilky-web"`, `run_worker_first = ["/api/*", "/pay/upi"]`, Service Binding `BACKEND → engine`), `worker/index.ts`, `public/_headers`.
- Public Assets: `public/logo.svg` (1,859 B), `public/product-placeholder.svg` (711 B), `public/images/hero.jpg` (111,147 B), `public/images/milk.jpg` (129,015 B). *(Heavy 1.42 MB `farmer.png` and unused legacy assets intentionally omitted.)*

**Verified Incomplete / Missing in Phase 1:**
- `farmilky-web/node_modules/` — **missing** (`False`).
- `farmilky-web/package-lock.json` — **missing** (`False`). Previous background `npm install` (`task-110`) is still running with an empty log (likely blocked on sandbox network access) — must be cleanly completed/verified outside sandbox in Phase 1.
- `farmilky-web/src/` — **missing** (`src/config/env.ts`, `src/config/brand.ts`, `src/main.tsx`, `src/app.tsx`, `src/__tests__/setup.ts`, smoke test).
- `farmilky-web/.git/` — **not initialized**.
- Verification commands (`typecheck`, `lint`, `test`, `build`, `wrangler deploy --dry-run`) — **not yet run**.

**Pre-Existing Uncommitted Work Preserved (Do NOT Reset/Overwrite):**
- `farmilky-engine/` — 10 modified files (`src/modules/subscriptions/{subscription.controller.ts,subscription.repository.ts,subscription.service.ts}`, `src/modules/suppliers/*`, `src/modules/transactions/*`, 4 integration test files).
- `farmilky-console/` — 16 modified files across `components/`, `features/`, and `src/lib/navigation.ts`.
- `outdated-repos/frontend/` — clean except this untracked `IMPLEMENTATION_PLAN.md`.

### Mandatory Approval-Based Development Workflow

Every coding agent executing this plan **must** follow these rules without exception:

1. **One Approved Phase at a Time:** Work exclusively on the currently approved phase. Do not start the next phase automatically.
2. **No Scope Creep / No Premature Features:** Never implement future-phase files, speculative abstractions, or unrelated refactors.
3. **Preserve Uncommitted Work & Other Repos:** Do not modify `farmilky-engine/`, `farmilky-console/`, or `outdated-repos/frontend/` without explicit approval. Never run destructive Git commands (`reset`, `clean`, `checkout --`).
4. **Keep `farmilky-web` Runnable:** Every completed phase must leave `farmilky-web` compiling cleanly with passing checks and zero temporary stubs masquerading as finished behavior.
5. **Required End-of-Phase Report:** Before requesting approval to move on, report:
   - What was implemented
   - Exact files created or modified
   - Tests executed and exact results
   - `typecheck`, `lint`, and `build` results
   - Known issues, blockers, or deferred items
   - Confirmation that every phase acceptance criterion is met
   - The next proposed phase
6. **Wait for Explicit Approval** before updating the phase status and starting the next phase.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Repository and Architecture Findings](#2-repository-and-architecture-findings)
3. [Existing Feature Inventory (`outdated-repos/frontend`)](#3-existing-feature-inventory-outdated-reposfrontend)
4. [Backend Capability Inventory (`farmilky-engine`)](#4-backend-capability-inventory-farmilky-engine)
5. [Frontend-to-Backend Integration Matrix](#5-frontend-to-backend-integration-matrix)
6. [Complete Gap Analysis](#6-complete-gap-analysis)
7. [Target Product and UX Specification](#7-target-product-and-ux-specification)
8. [Target Technical Architecture](#8-target-technical-architecture)
9. [Detailed Edge-Case Specification](#9-detailed-edge-case-specification)
10. [Security, Accessibility and Performance Requirements](#10-security-accessibility-and-performance-requirements)
11. [Comprehensive Testing Strategy](#11-comprehensive-testing-strategy)
12. [Phased Implementation Roadmap (Approval-Gated)](#12-phased-implementation-roadmap)
13. [Backend Dependency & Approval Tracker](#13-backend-dependency--approval-tracker)
14. [Dependency and Risk Register](#14-dependency-and-risk-register)
15. [Final Definition of Done](#15-final-definition-of-done)
16. [Open Questions and Required Decisions](#16-open-questions-and-required-decisions)

---

## 1. Executive Summary

### 1.1 Current System Overview

The existing customer-facing website in `outdated-repos/frontend` is a plain JavaScript/JSX single-page application built with React 19.1, Vite 7.1, Tailwind CSS v4.1, React Router v7.9, Redux Toolkit / RTK Query v2.9, and Leaflet 1.9, deployed to Vercel. It targets the **deprecated legacy Express + MongoDB backend** (`outdated-repos/backend`) using singular API routes (`/api/user/*`, `/api/order/*`), MongoDB `_id` references, unversioned cookies with no token refresh, and a single env var (`VITE_REACT_APP_BACKEND_BASEURL`).

Meanwhile, the active ecosystem has moved to:
- **`farmilky-engine/`** (`farmilky-backend-v2` v2.0.0): a multi-tenant Hono + Drizzle ORM + PostgreSQL (Neon) + Zod v4 backend with dual Node.js and Cloudflare Workers runtimes (Worker name `engine`). It uses plural routes (`/api/users`, `/api/orders`), UUID primary keys, `tenant_id` scoping via JWT + `tenantSlug`, 15-minute access JWTs with 30-day rotating refresh tokens, unified delivery/ledger modeling, multi-slot subscriptions (`morning` + `evening`), customer-specific pricing (`customer_prices`), immutable ledger transactions, monthly PDF invoicing, order returns, complaints, and WhatsApp notification workflows.
- **`farmilky-console/`** (`farmilky-management-v2`): the active management & delivery portal using React 19.3, TypeScript 5.9, Vite 8.3, TanStack Query v5, React Hook Form v7 + Zod v4, Tailwind v4, and Cloudflare Workers Static Assets (Worker name `console`) with a same-origin `/api/*` Service Binding proxy to `engine`.

### 1.2 Core Problems Identified

1. **100% Backend Contract Incompatibility:** Every single API integration in `outdated-repos/frontend` is incompatible with `farmilky-engine` — wrong base paths (`/api/user` vs `/api/users`, `/api/order` vs `/api/orders`), wrong field names (`identifier` vs `emailOrPhone`, `quantityPerDay` vs `quantityPerDelivery`, `pauseFrom/pauseUntil` vs `vacationFrom/vacationUntil`, `addresses` embedded on user vs separate missing endpoint), missing required `tenantSlug` on login/register/contact, missing `?slug=` on public catalog reads, wrong response envelopes (`{ products }` vs `{ success, data, meta }`), wrong delete cart route (`DELETE /remove` body vs `DELETE /remove/:productId?variantId=`), and `_id` vs UUID `id` assumptions.
2. **Critical Backend Security Blockers (Must Fix Before Launch):** `farmilky-engine` currently has two **P0 customer-facing vulnerabilities**:
   - Missing `assertOwnerOrAdmin` checks on `pause`, `resume`, `cancel`, `skip`, `unskip`, `setVacation`, `cancelVacation`, and `cancelScheduledChange` in `farmilky-engine/src/modules/subscriptions/subscription.service.ts`.
   - Unprotected `POST /api/subscriptions/:id/delivery-outcome` and `POST /api/subscriptions/:id/mark-delivered` routes in `farmilky-engine/src/modules/subscriptions/subscription.routes.ts:269-283` lacking `deliveryOrAdmin` middleware and role checks.
   - Additional high-severity issues: cross-site `deleteCookie` flag mismatch on logout, missing CSRF/`Origin` validation for cookie-authenticated mutations, unescaped HTML interpolation in `/pay/upi`, raw `err.message` leakage on `500`, and no customer website origin in `wrangler.toml` `ALLOWED_ORIGINS`.
3. **Severe Frontend Bugs & Data Integrity Risks:** UTC timezone bugs in IST (+05:30) cause subscription skip/unskip and start dates to shift to the previous day; "Order Again" drops `variantId` and fires racy parallel `Promise.all` requests; `/subscribe` without `?productId` fetches `/api/products/null`; `MyInvoices` sums only the current page as "Total Outstanding"; failed logout leaves user session/caches populated; clearing checkout address fields auto-refills `savedAddresses[0]`; background profile refetch wipes unsaved edits; `/my-invoices` is an orphaned route with zero navigation links.
4. **Missing Backend Capabilities for Full Modern E-Commerce:** No online payment gateway (Razorpay/Stripe/PhonePe), no forgot/reset/change password or OTP login, no customer address CRUD API, no public tenant storefront config endpoint, no public pincode serviceability check, no customer-visible holidays endpoint, no customer-priced catalog endpoint, no guest cart API, no promo codes/coupons, no live delivery tracking/SSE, no customer-facing cutoff enforcement, no bottle/container deposit return tracking, and PDFKit fails on Cloudflare Workers runtime.
5. **UX, Accessibility, Visual & Performance Weaknesses:** Hardcoded homepage products/prices/marketing stats; contradictory delivery hours (`Footer.jsx` vs `Profile.jsx`) and customer counts (`Hero.jsx` vs `Features.jsx`); failing WCAG contrast (`#f97a00` white-on-orange ~2.76:1, `text-white/30`–`text-white/60` in footer, `text-gray-400`); missing modal focus traps/Escape handlers; unassociated form labels; 1.42 MB uncompressed `public/farmer.png`; unused dependencies (`react-leaflet`) and assets; massive unreachable signup code inside `Login.jsx`; zero TypeScript and zero automated tests.

### 1.3 Target Product Vision

A fast, trustworthy, mobile-first **modern dairy commerce & subscription web platform** for Farmilky that:
- Uses `farmilky-engine` as the single source of truth via a clean, strictly typed TypeScript API layer and TanStack Query v5.
- Delivers a **warm, premium, farm-fresh consumer brand identity** (refined forest green + warm cream + WCAG-compliant burnt amber, NOT a sterile admin dashboard clone).
- Makes **daily milk subscriptions**, **one-time dairy add-ons**, **passbook/ledger clarity**, and **invoice access** effortless for both smartphone-first returning customers and first-time visitors (including phone-only households without email addresses).
- Deploys on **Cloudflare Workers Static Assets** with a same-origin `/api/*` Service Binding proxy to `engine` (matching `farmilky-console`), eliminating cross-site cookie/CORS pitfalls and matching the existing operational infrastructure.
- Is built with strict TypeScript, reusable accessible UI primitives, explicit handling of every network/auth/business edge case, and automated unit, component, integration, accessibility, and E2E tests.

### 1.4 Transformation Objectives

| Dimension | Current State (`outdated-repos/frontend`) | Target State |
|---|---|---|
| Language & Safety | Plain JS/JSX, no typecheck | TypeScript (strict mode), Zod v4 boundary validation |
| State & Data Fetching | Redux Toolkit + 10 RTK Query slices (legacy contracts, no token refresh) | TanStack Query v5 + dedicated typed `api-client` (with refresh dedup) + minimal React context/localStorage guest cart |
| Backend Alignment | Legacy Express/Mongo (`/api/user`, `/api/order`, `_id`) | `farmilky-engine` Hono/Postgres (`/api/users`, `/api/orders`, UUID, `tenantSlug`, envelopes) |
| Deployment | Vercel SPA (`vercel.json`) with cross-origin cookies | Cloudflare Workers Static Assets + `/api/*` & `/pay/upi` Service Binding proxy to `engine` (confirmed) |
| Identity & Access | Login/signup broken vs engine; phone-only UI gaps; dead signup code in `Login.jsx` | Phone-first auth, `tenantSlug`-aware, rotating refresh tokens, safe logout, clean redirects |
| Core Commerce | Hardcoded home products; broken IST dates; variant bugs; orphaned invoices | Live catalog, multi-slot subscriptions, cart sync, transparent balance/passbook, accessible invoices, order returns, complaints |
| Accessibility & Perf | Contrast failures, missing ARIA/focus traps, 1.42 MB PNG, zero tests | WCAG 2.2 AA compliance, WebP/AVIF assets, optimized chunks, Vitest + Testing Library + Playwright + axe |

---

## 2. Repository and Architecture Findings

### 2.1 Ecosystem Architecture Overview

```mermaid
flowchart LR
  subgraph Legacy["Legacy (Outdated)"]
    OF["outdated-repos/frontend (JS/JSX, RTK Query, Vercel)"]
    OB["outdated-repos/backend (Express, MongoDB)"]
    OF --> OB
  end

  subgraph Active["Active Farmilky Ecosystem"]
    FE["farmilky-web (TS, React 19, TanStack Query, CF Worker: farmilky-web)"]
    FC["farmilky-console (TS, React 19, TanStack Query, CF Worker: console)"]
    FM["farmilky-mobile (Ops/Delivery RN App — NOT customer web)"]
    ENG["farmilky-engine (Hono, Drizzle, Neon PG, CF Worker: engine)"]
    R2["Cloudflare R2 (IMAGES: farmilky-products)"]
    DO["Durable Object (SSE_HUB: agent manifests only)"]
    PG["Neon PostgreSQL (Multi-tenant + RLS best-effort)"]

    FE -->|"/api/* & /pay/upi Service Binding"| ENG
    FC -->|"/api/* Service Binding"| ENG
    FM -->|"HTTPS Bearer"| ENG
    ENG --> PG
    ENG --> R2
    ENG --> DO
  end
```

### 2.2 Customer-Facing Frontend (`outdated-repos/frontend`)

- **Git State:** Branch `main`, up to date with `origin/main`, clean working tree. Last commit `e48f7bf fix(subscription): remove skip option on product query` (introduced `/api/products/null` bug).
- **Manifest (`package.json`):** `name: "frontend"`, React `19.1.1`, React DOM `19.1.1`, React Router DOM `7.9.4`, `@reduxjs/toolkit 2.9.2`, `react-redux 9.2.0`, Tailwind CSS `4.1.16` (`@tailwindcss/vite`), `lucide-react 1.16.0`, `react-hot-toast 2.6.0`, `leaflet 1.9.4`, **`react-leaflet 5.0.0` (unused)**.
- **Scripts:** `dev`, `build`, `lint`, `preview`. **No `typecheck`, no `test`.**
- **Build & Deploy:** `vite.config.js` (minimal React + Tailwind plugins, no chunks/aliases/proxy); `vercel.json` (SPA rewrite only, no security headers or cache headers).
- **Directory Structure:**
  - `src/app/` — `store.js`, `baseQueryWithReauth.js` (misnamed: no refresh), `resetUserScopedApiState.js`.
  - `src/features/` — `authSlice.js`, `api/` (10 RTK Query slices).
  - `src/components/` — 16 components (`Layout`, `Navbar`, `Footer`, `Hero`, `Features`, `Product`, `ProductSkeleton`, `CartBadge`, `CartItem`, `EmptyState`, `ErrorState`, `Loader`, `Pagination`, `ProtectedRoute`, `ScrollToTop`, `AppErrorBoundary`).
  - `src/pages/` — 21 lazy-loaded pages (including 1017-line `Signup.jsx`, 969-line `SubscriptionDetail.jsx`, 558-line orphaned `MyInvoices.jsx`).
  - `src/hooks/` — `useDocumentTitle.js`.
  - `src/utils/` — `formatCurrency.js`.
- **Stale Documentation:** `outdated-repos/frontend/README.md` falsely claims `baseQueryWithReauth` refreshes tokens, omits `invoiceApi.js` and `/my-invoices`, references Context (unused), and points to old Express/Mongo repos.
- **Env Var:** Only `VITE_REACT_APP_BACKEND_BASEURL` (`.env` exists, contents not inspected).

### 2.3 Backend Engine (`farmilky-engine`)

- **Runtime & Stack:** `farmilky-backend-v2` v2.0.0; Hono `4.6`, Drizzle ORM `0.45`, Zod `4.6`, `bcryptjs`, `jsonwebtoken`, `pdfkit`, `qrcode`, BullMQ/ioredis (Node only).
- **Dual Deployment:**
  - **Node (`src/server.ts` → `src/bootstrap.ts`):** `@hono/node-server` port `4000`, `pg.Pool` (`max: 10`), Redis/Memory cache, S3/R2 adapter, BullMQ workers, startup manifest generation.
  - **Cloudflare Workers (`src/worker.ts`, `wrangler.toml`):** Worker name **`engine`**, `compatibility_date = "2026-10-28"`, `nodejs_compat`, Neon serverless HTTP pool (`poolQueryViaFetch = true`), optional Hyperdrive, R2 binding `IMAGES` (`farmilky-products`), Upstash REST cache fallback to per-isolate `MemoryAdapter`, Durable Object `SSE_HUB`.
- **Multi-Tenancy Mechanism:**
  - **No `x-tenant-id` header and no host/subdomain resolution.**
  - Authenticated requests resolve `tenantId` solely from the verified JWT payload (`user.tenantId`).
  - Public/pre-auth routes use `tenantSlug`: `POST /api/users/login` (required in JSON body), `POST /api/users/register` (body or `x-tenant-slug` header), `GET /api/products` & `GET /api/products/:id` (`x-tenant-slug` header or `?slug=` query), `POST /api/contact` (body or `x-tenant-slug` header), `/pay/upi` (`?tenantId=`, `?slug=`, or `x-tenant-slug`).
  - RLS `set_config('app.tenant_id', ...)` in `src/shared/middleware/tenant.ts` is explicitly **best-effort only** on pooled/Workers HTTP connections; explicit `tenant_id` predicates in repositories are primary enforcement.
- **Response & Error Envelopes (`src/shared/utils/response.ts`, `errorHandler.ts`, `validate.ts`, `pagination.ts`):**
  - Success (`200`/`201`): `{ success: true, data: T }`
  - Paginated (`200`): `{ success: true, data: T[], meta: { total, page, limit, totalPages } }` (`defaultLimit = 20`, `maxLimit = 100`; `/api/invoices/my` defaults to `12`).
  - AppError: `{ success: false, message, code? }`
  - Validation (`422`): `{ success: false, message: "Validation error", errors: ZodIssue[] }`
  - Invalid JSON (`400`): `{ success: false, message: "Invalid JSON body" }`
  - Rate Limit (`429`): `{ success: false, message: "Too many requests" }`
  - Unhandled (`500`): `{ success: false, message: err?.message || "Internal server error" }` *(leaks raw internal error message!)*
- **CORS (`src/app.ts:52-69`, `wrangler.toml:43`):** `credentials: true`; production `ALLOWED_ORIGINS` is currently `"https://console.farmilky.workers.dev"` (**customer origin missing**).
- **Rate Limiting (`src/shared/middleware/rateLimiter.ts`):** `/api/users/*` (100/15m), `/api/contact/*` (5/1h), `/api/utils/*` (30/15m), `/pay/upi` (30/15m), `/api/upload/*` (30/15m). Uses `x-forwarded-for` (ignores `cf-connecting-ip`), per-isolate memory without Redis/Upstash.
- **Idempotency (`src/shared/middleware/idempotency.ts`):** **Ignores `Idempotency-Key` header!** Hashes `tenantId|userId|method|path+query|JSON.stringify(body)` for an 8s cache TTL on `2xx` responses with no distributed lock.
- **Scheduled Jobs (`wrangler.toml:57`, `src/shared/jobs/processors/`):**
  - `daily-delivery` (`30 23 * * *` UTC = **05:00 IST**): applies scheduled changes, auto-cancels past `scheduledEndDate`, clears expired vacations, prunes `skippedDates` > 7d, generates morning/evening manifests.
  - `end-of-day` (`30 17 * * *` UTC = **23:00 IST**): marks remaining pending manifest entries `failed` (`not attempted`), closes manifests, runs `auditAndReconcileBalances(tenantId, { repair: true })`.
  - `monthly-invoice` (`30 20 28-31 * *` UTC = **02:00 IST on 1st**): marks overdue invoices + WhatsApp `payment_reminder`, bulk generates prior month invoices + WhatsApp `monthly_invoice_generated`.
- **Cloudflare Workers Runtime Constraint:** `pdfkit`/`qrcode` PDF generation **throws on Workers** (works only on Node runtime, per `CLOUDFLARE_DEPLOYMENT.md`).
- **Route Prefix:** Mounted directly under `/api/...` (no `/api/v1` prefix).

### 2.4 Management Application (`farmilky-console`) — Reusable Patterns & Conventions

- **Stack:** React `19.3`, TypeScript `5.9`, Vite `8.3`, React Router `7.9`, TanStack Query `5.104`, React Hook Form `7.65`, Zod `4.6`, Tailwind v4, `sonner`, `lucide-react`, `date-fns`, `qrcode.react`. *(Note: NO Radix UI is installed — primitives in `src/components/ui/` are custom Tailwind + React.)*
- **API Client (`src/lib/api-client.ts`):**
  - `VITE_API_BASE_URL` defaults to `http://localhost:4000` in dev; neutralized to `''` (same-origin) in prod when set to localhost.
  - `credentials: 'include'`, JSON + `FormData` handling, single shared in-flight `refreshAttempt` calling `POST /api/users/refresh`, one automatic retry on `401`, `auth:unauthorized` event dispatch.
  - `getImageUrl(url)` (`src/lib/utils.ts`) proxies `r2.cloudflarestorage.com` URLs through `${API_BASE}/api/upload/image/serve?url=...` (raw R2 S3 endpoints return 403/400 to browsers).
- **Zod v4 Workaround (`src/lib/resolver.ts`):** `typedZodResolver<T>(schema)` bridges Zod v4 `z.coerce.number()` `input: unknown` inference with RHF `useForm<Output>`.
- **Query Keys & Defaults (`src/lib/query-client.ts`, `query-keys.ts`):** Hierarchical factory; `staleTime: 60s`, `gcTime: 10m`, `refetchOnWindowFocus: false`, skip retries on `401`/`403`/`404`, retry up to 2× otherwise.
- **Formatting & Balance Semantics (`src/lib/utils.ts`):**
  - `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`, `en-IN` date/time, `todayLocal()` (`YYYY-MM-DD`).
  - **Balance sign convention:** positive = customer **owes** (due), `0` = settled, negative = **advance credit**.
- **Cloudflare Deployment (`wrangler.toml`, `worker/index.ts`):**
  - Worker `console` serves `./dist` with `not_found_handling = "single-page-application"`, `run_worker_first = ["/api/*"]`, and Service Binding `BACKEND → engine`. Zero CORS required in production.
- **Important Contract Quirks Confirmed in Console:**
  - `POST /api/products` / `GET /api/products` append `?slug=<VITE_TENANT_SLUG>` when unauthenticated.
  - Multi-slot subscriptions use `slots: [{ deliverySlot, quantityPerDelivery }]`; backend rejects plain `quantityPerDelivery` updates on multi-slot subscriptions.
  - Subscription price field quirk: create accepts `customPrice` (admin), update sends `pricePerPacket` (admin).
  - Order item price field is `unitPrice` (numeric string).
  - `GET /api/deliveries/admin/session-state` confirms evening session opens at 5:00 PM IST.
  - **No bottle-return tracking exists anywhere** in `farmilky-console` or `farmilky-engine`.
- **Console Design Tokens (`src/styles/variables.css`):** Light-only SaaS emerald `#10b981` / `#059669` on cool slate `#f8fafc`. *(Contrasts with the consumer website's warm forest `#386641` + cream `#f9f5f0` + amber identity — see §7.3.)*

### 2.5 Documentation Verification & Staleness Findings

| Document | Verified Status | Corrections Found During Source Inspection |
|---|---|---|
| `FARMILKY_CUSTOMER_APP_ARCHITECTURE.md` | Superseded target + 2 stale items | Previously proposed a **React Native / Expo** customer app (`farmilky-customer-app`). **Superseded** for web by the approved **`farmilky-web` web SPA**. Also: (1) flags `POST /api/payments/admin/record` as missing role check — **current source DOES enforce `adminOrDeliveryPartner`** (`payment.routes.ts:31-38, 62-70`); (2) flags `farmilky-mobile` `attemptTokenRefresh()` as ignoring returned tokens — **current source DOES save both tokens**. |
| `outdated-repos/FARMILKY_CUSTOMERS.md` | Historical legacy snapshot (30 Nov 2026) | Confirms **most customers are phone-only (no email)**, default to `morning` + `daily` Cow Milk with fractional quantities (`0.5`, `1`, `1.5`, `2`), and sometimes have negotiated per-customer pricing. |
| `CLOUDFLARE_DEPLOYMENT.md` | Stale worker names | References `backend-v2` / `farmilky-management-v2`; actual Wrangler worker names are `engine` and `console`. PDF Worker limitation remains accurate. |
| `farmilky-console/ARCHITECTURE.md` | Partially stale blueprint | Recommends Radix UI, Recharts, `@react-pdf/renderer`, separate `BalancesPage`, and Cloudflare Pages — actual console uses custom Tailwind primitives, Worker Static Assets, and omits those packages. |
| `DATABASE_SCHEMA.md` | Mostly aligned | Predates unified `deliveries`/`delivery_items` tables; treat `farmilky-engine/src/shared/db/schema/` as authoritative. |
| `outdated-repos/frontend/README.md` | Stale | References old Mongo backend, false token refresh claim, omits `MyInvoices` / `invoiceApi`. |

### 2.6 Cross-Repository Architectural Inconsistencies

| Concern | `outdated-repos/frontend` | `farmilky-engine` | `farmilky-console` |
|---|---|---|---|
| API Route Style | Singular (`/api/user`, `/api/order`) | Plural (`/api/users`, `/api/orders`) | Plural (matches engine) |
| Primary IDs | Mongo `_id` string | PostgreSQL UUID `id` | UUID `id` (with `getId` helper) |
| Response Envelope | Unwrapped (`{ products }`, `{ order }`) | `{ success, data, meta? }` | Normalized via `unwrapData` / `normalizeList` |
| Auth Transport | Cookie only, **no refresh**, profile in `localStorage` | `token` cookie (15m) + `refreshToken` cookie/body (30d rotation) + Bearer fallback | Cookie + `credentials: 'include'` + deduped refresh |
| Multi-Tenancy | None | JWT `tenantId` (authed) / `tenantSlug` (public) | `VITE_TENANT_SLUG` in login body & `?slug=` |
| Quantity Rules | Integers `1..20` in subs; ints in cart | Subs allow decimals `>= 0.001`; cart ints `1..100` (update uncapped!) | Matches engine |
| Date Format | `toISOString()` (UTC bugs!) | IST `YYYY-MM-DD` strings | Local `YYYY-MM-DD` (`todayLocal`) |
| Idempotency | None | 8s body-hash cache (ignores header) | Sends `Idempotency-Key` header |
| Hosting | Vercel | Cloudflare Worker `engine` (or Node) | Cloudflare Worker `console` + Service Binding |
| Env Var Name | `VITE_REACT_APP_BACKEND_BASEURL` | `ALLOWED_ORIGINS`, `BACKEND_URL` | `VITE_API_BASE_URL`, `VITE_TENANT_SLUG` |

---

## 3. Existing Feature Inventory (`outdated-repos/frontend`)

### 3.1 Route & Page Inventory

| Route | Component | Auth | Layout / Footer | Current State & Reusability Verdict |
|---|---|---|---|---|
| `/` | `Home.jsx` | Public | `Layout` + Footer | **Replace.** Hardcoded product cards/prices (`₹64/L` etc.), conflicting stats (`50+` vs `hundreds`), unclickable cards, duplicate scroll calls. |
| `/why-farmilky` | `WhyFarmilky.jsx` | Public | `Layout` + Footer | **Modify.** Static brand story; loads 1.42 MB uncompressed `/farmer.png`; hardcoded unverified purity claims (`antibiotic-free`, `grass-fed`). |
| `/contact` | `Contact.jsx` | Public | `Layout` + Footer | **Modify.** Works conceptually against `POST /api/contact`, needs `tenantSlug`, whitespace trimming, email `maxLength`, inline error banner, dynamic tenant contact info. |
| `/order` | `Order.jsx` | Public | `Layout` | **Replace/Refactor.** Fires 3 wasted `limit=1` count queries, stale `debouncedSearch` on reset, non-accessible `<li>` sort dropdown, dead `DAIRY_CATEGORIES`, no `?slug=`, wrong enum categories/availability param. |
| `/product/:id` | `ProductDetail.jsx` | Public | `Layout` | **Modify.** Good layout structure; bug on `isAvailable === undefined` (`:205` vs `:113`), `loading="lazy"` on LCP image, missing retry, no `?slug=`, hardcoded `category === "milk"`. |
| `/cart` | `Cart.jsx` | Public (soft gate) | `Layout` | **Replace/Refactor.** Logged-out `<h1>` hidden on mobile, missing `ErrorState` retry, null `productId` crash (`:170`), `window.confirm`, legacy cart API shape, no guest cart. |
| `/subscribe` | `Subscription.jsx` | `ProtectedRoute` | `Layout` | **Replace.** Missing `skip: !productId` (`/api/products/null` bug), UTC `todayStr()` bug, hardcoded `"packet"`, no multi-slot/custom days/decimal qty support, unassociated labels. |
| `/subscriptions` | `MySubscription.jsx` | `ProtectedRoute` | `Layout` | **Modify.** Null `productId` crash (`:101-125`), no status filter tabs, backend response is unpaginated array. |
| `/subscriptions/:id` | `SubscriptionDetail.jsx` (969 lines) | `ProtectedRoute` | `Layout` | **Complete Replacement.** UTC skip/unskip bug, clears form before await, fetches global passbook on deliveries tab, inaccessible `SettingsDrawer` portal, missing max/decimal validation, no multi-slot support, inline reverse on render, null crashes. |
| `/passbook` | `Passbook.jsx` | `ProtectedRoute` | `Layout` | **Modify.** Raw `Math.abs(balance)` float risk, exposes internal `entry.recordedBy`, browser locale dates, inline error block, lacks month/year filter UI matching engine. |
| `/my-invoices` | `MyInvoices.jsx` (558 lines) | `ProtectedRoute` | `Layout` | **Complete Replacement (and wire nav!).** **Orphaned route** (zero links). Sums only current page as "Total Outstanding", raw PDF `fetch` bypasses 401 handler, synchronous `revokeObjectURL`, silent detail errors, unguarded `billingPeriod`, client-hardcoded `+5 days` due date, dead `MONTHS`, broken WA `91` prefix. |
| `/checkout` | `Checkout.jsx` | `ProtectedRoute` | `Layout` | **Complete Replacement.** Auto-refills `savedAddresses[0]` on clear, submit button outside `<form>`, unguarded `res.order._id`, `placehold.co` URL, duplicate `!user` gate, backend lacks saved addresses API & online payment. |
| `/order-success/:id` | `OrderSuccess.jsx` | `ProtectedRoute` | `Layout` | **Modify.** "Order Again" drops `variantId` & fires parallel `Promise.all` cart calls without `_product`; retry reloads page (`window.location.reload()`); leaks raw `:id`. |
| `/my-orders` | `MyOrders.jsx` | `ProtectedRoute` | `Layout` | **Modify.** Missing `out_for_delivery` (not in engine enum anyway — align to `placed/confirmed/delivered/cancelled`), `placehold.co`, assumes `order.items` always present (engine list omits items!), no cancel CTA. |
| `/my-orders/:id` | `OrderDetail.jsx` | `ProtectedRoute` | `Layout` | **Modify.** Labels unpaid COD `"Total Paid"`, `placehold.co`, no retry, client-only 24h return check ignoring existing returns, unlabelled return textarea, no item-level return selection (required by engine!), no cancel order action. |
| `/profile` | `Profile.jsx` | `ProtectedRoute` | `Layout` | **Modify.** No query error state, background refetch wipes unsaved edits, unvalidated phone/name, raw balance & color-only Due/Advance, missing `htmlFor`, misleading email copy for phone-only users, no `/my-invoices` link, `window.confirm`, backend has no customer address CRUD. |
| `/my-complaints` | `MyComplaints.jsx` | `ProtectedRoute` | `Layout` | **Modify.** Browser locale dates, no status filter, wrong endpoint path (`/api/complaints/my` vs `/api/complaints`). |
| `/raise-complaint` | `RaiseComplaint.jsx` | `ProtectedRoute` | `Layout` | **Modify.** Unlabelled fields, no `aria-pressed` on category chips, reads `?relatedTo`/`?referenceId` without displaying context or linking from orders/subscriptions. |
| `/login` | `Login.jsx` | Public | None | **Complete Replacement.** Massive unreachable dead signup code (`:26-36, 49-63, 76, 87-94, 131-140, 165-198, 213-225, 263-280`), unvalidated open-redirect `from`, missing `tenantSlug`, wrong field name (`identifier`). |
| `/signup` | `Signup.jsx` (1017 lines) | Public | None | **Complete Replacement.** Duplicate Esri tile load on mount, leaked `watchPosition`/timeout, deprecated `tap: true`, unanchored `SHORT_URL_RE`, sends `pincode` as `Number`, overwrites typed address on pin drag, calls public Nominatim directly, missing field validation/labels, unvalidated `from`, backend cannot save address during register. |
| `*` | `NotFound.jsx` | Public | `Layout` | **Reusable (polish).** Clean 404 card. |

### 3.2 Shared Components, Hooks & Utilities Reusability

| Category | Reusable (Port to TS) | Modify / Refactor | Replace / Delete |
|---|---|---|---|
| **Hooks & Utils** | `useDocumentTitle.js` | `formatCurrency.js` (switch to `Intl.NumberFormat('en-IN')`, fix JSDoc) | — |
| **Feedback / Layout** | `EmptyState.jsx`, `ErrorState.jsx`, `Loader.jsx`, `Pagination.jsx`, `AppErrorBoundary.jsx` | `Layout.jsx` (fix hidden FAB `tabIndex`, footer visibility), `ScrollToTop.jsx` (respect reduced motion), `CartBadge.jsx` (respect reduced motion), `ProtectedRoute.jsx` (add `isLoading` boot check) | — |
| **Navigation / Chrome** | — | `Navbar.jsx` (add `/my-invoices`, fix phone-only display, focus trap + Escape, await logout + redirect, keyboard dropdown), `Footer.jsx` (fix contrast, dynamic tenant info & hours) | — |
| **Marketing** | — | `Features.jsx` (remove conflicting claims) | `Hero.jsx` (rebuild w/ responsive WebP & verified copy) |
| **Commerce** | `ProductSkeleton.jsx` | `Product.jsx` (add `onError`, mutation disabled state, fix `discountedPrice`, unit/category logic), `CartItem.jsx` (remove dead `variantId` prop, add disabled state, null guards) | — |
| **State / API** | — | — | Entire `src/app/*`, `src/features/authSlice.js`, all 10 `src/features/api/*` files (replace with TanStack Query + `api-client.ts`) |
| **Dead Assets / Deps** | — | Compress `public/farmer.png` (1.42 MB) | Delete unused `public/fresh-milk.jpg` (93 KB), `public/logo.svg`, `src/assets/react.svg`, uninstall unused `react-leaflet` |

### 3.3 Legacy RTK Query Endpoints Inventory (Summary of All 10 Slices)

- `authApi` (`/api/user/`): `POST register`, `POST login`, `POST logout`, `PUT profile`, `GET profile`. *(No refresh; empty `catch {}` breaks logout on error.)*
- `productApi` (`/api/products`): `GET /`, `GET /:id` (no `providesTags`), unused `POST /`. *(No `credentials`, no `?slug=`.)*
- `cartApi` (`/api/cart`): `GET /`, `POST /add`, `PUT /update`, `DELETE /remove` (body), `DELETE /clear`.
- `orderApi` (`/api/order`): `POST /`, `GET /`, `GET /:id` (no `providesTags`), unused `PUT /:id/cancel`, unused admin `GET /admin/all` & `PUT /admin/:id/status`.
- `subscriptionApi` (`/api/subscriptions`): `POST /`, `GET /`, `GET /:id`, `PUT /:id/pause`, `PUT /:id/resume`, `PUT /:id/cancel`, `PUT /:id`, `PUT/DELETE /:id/schedule-change`, `PUT/DELETE /:id/vacation`, `PUT /:id/skip`, `PUT /:id/unskip`.
- `passbookApi` (`/api/payments`): `GET /my-passbook`.
- `invoiceApi` (`/api/invoices`): `GET /my`, `GET /my/:id` (+ raw `fetch` `/my/:id/pdf` in `MyInvoices.jsx:174`).
- `complaintApi` (`/api/complaints`): `POST /`, `GET /my`, unused `GET /my/:id`.
- `returnApi` (`/api/returns`): `POST /`, unused `GET /my`.
- `contactApi` (`/api/contact`): `POST /`.
- Raw fetches: `POST /api/utils/resolve-maps-link` (`Signup.jsx:238`), Nominatim reverse geocode (`Signup.jsx:529`).

---

## 4. Backend Capability Inventory (`farmilky-engine`)

### 4.1 Authentication & Profile Endpoints

| Endpoint | Auth | Request Schema (Zod) | Response & Key Rules |
|---|---|---|---|
| `POST /api/users/register` | Public (`100/15m`) | `{ name: min1, phone: /^[6-9]\d{9}$/, email?: email, password: min8+upper+digit, tenantSlug?: str }` (or `x-tenant-slug`) | `201 { user, tenant, accessToken, refreshToken }`; sets `token` (15m) + `refreshToken` (30d) cookies; forces `role: 'customer'`; triggers WA `customer_welcome`. |
| `POST /api/users/login` | Public (`100/15m`) | `{ emailOrPhone: min1, password: min1, tenantSlug: min1 }` (**required in body**) | `200 { user, accessToken, refreshToken }`; sets cookies; **omits `tenant`**; email lookup case-sensitive; checks `isActive`. |
| `POST /api/users/refresh` | Public (`100/15m`) | `refreshToken` cookie OR `{ refreshToken?: min1 }` | `200 { user, accessToken, refreshToken }`; **rotates** refresh token in DB + cache; sets new cookies. |
| `POST /api/users/logout` | `auth` | `refreshToken` cookie OR body | `200 { loggedOut: true }`; revokes token. **Bug:** `deleteCookie` omits `secure`/`sameSite`. |
| `GET /api/users/profile` | `auth, tenant` | — | `200 User` (no `passwordHash`; **no `addresses`**). |
| `PUT /api/users/profile` | `auth, tenant` | `{ name?: min1, phone?: /^[6-9]\d{9}$/, preferredTimeSlot?: 'morning'\|'evening'\|'anytime', defaultDeliveryNotes?: str }` | `200 User`. Cannot update `email`, `password`, `profilePicUrl`, `whatsappOptIn`, or `addresses`. |

### 4.2 Public Utilities, Catalog & Storefront

| Endpoint | Auth | Request Schema / Query | Response & Key Rules |
|---|---|---|---|
| `GET /health` | Public | — | `200 { status: 'ok', db, redis }` / `503` |
| `GET /api/upload/image/serve` | Public | `?url=<R2_PUBLIC_URL/...>` | Streams R2 object (`immutable`, 1y cache). `400` bad URL, `404` missing. |
| `GET /api/products` | `optionalAuth` | `slug?` (or `x-tenant-slug`), `category?: milk\|ghee\|paneer\|curd\|butter\|cheese\|other`, `search?: max120`, `availability?: available\|unavailable`, `page?`, `limit?` | Paginated `(Product & { variants: ProductVariant[] })[]`. **Must pass `availability=available`** for storefront. Ignores `customer_prices`. |
| `GET /api/products/:id` | `optionalAuth` | `:id` UUID, `slug?` / `x-tenant-slug` | `Product & { variants }`. `404` if missing. |
| `POST /api/contact` | Public (`5/1h`) | `{ name: min1, email: email, message: min1, tenantSlug? }` (or `x-tenant-slug`) | `201 ContactMessage` (`status: 'unread'`). |
| `POST /api/utils/resolve-maps-link` | Public (`30/15m`) | `{ url }` (matches `/maps\|goo\.gl\|google/i`) | `200 { lat: number, lng: number }`. `422` if coords unparseable. |
| `GET\|POST /pay/upi` | Public (`30/15m`) | `?tenantId= \| ?slug= \| x-tenant-slug`, `amount?` | Android `302 intent://pay...`, desktop HTML `upi://pay...`. **Bugs:** (1) HTML unescaped (`:38`); (2) line `56` builds `intent://pay?${upiUrl.slice('upi://'.length)}`, producing malformed **`intent://pay?pay?pa=...`** double prefix! |

### 4.3 Cart & Orders

| Endpoint | Auth | Request Schema / Query | Response & Key Rules |
|---|---|---|---|
| `GET /api/cart` | `auth, tenant, customerOrAdmin` | — | `{ cart, items: CartItemView[], cartTotal }` (auto-creates cart). Prices resolved via `resolvePrice` (`customer_prices` > `discountedPrice` > `price` > `basePrice`). |
| `POST /api/cart/add` | `auth, tenant, customerOrAdmin` | `{ productId: uuid, variantId?: uuid, quantity: int 1..100 }` | `201 CartView`. Sums w/ existing (max 100). **Does NOT check `isAvailable` or stock.** |
| `PUT /api/cart/update` | `auth, tenant, customerOrAdmin` | `{ productId: uuid, variantId?: uuid, quantity: int >= 1 }` | `200 CartView`. **No `.max(100)` cap.** |
| `DELETE /api/cart/remove/:productId` | `auth, tenant, customerOrAdmin` | `:productId` UUID, `?variantId?` UUID | `200 CartView`. `404` if item absent. |
| `DELETE /api/cart/clear` | `auth, tenant, customerOrAdmin` | — | `200 CartView` (empty). |
| `POST /api/orders` | `auth, tenant, customerOrAdmin, idempotency` | `{ deliveryDate?: YYYY-MM-DD, deliverySlot?: morning\|evening, paymentMethod: COD\|online='COD', billingMode: pay_at_delivery\|subscription_ledger='pay_at_delivery', address?: { street, city, state, pincode, lat, lng } }` | `201 { order, items }`. Checks/decrements stock (`409`); resolves `areaId` from pincode (doesn't reject unserviceable); clears cart; always `placed` + `pending` (no gateway); **doesn't check `isAvailable` or `deliveryDate >= today`.** |
| `GET /api/orders` | `auth, tenant, customerOrAdmin` | `{ page?, limit?, status?: placed\|confirmed\|delivered\|cancelled, search? (IGNORED) }` | Paginated `Order[]` (**no nested `items`!**). |
| `GET /api/orders/:id` | `auth, tenant, customerOrAdmin` | `:id` UUID | `{ order, items, attempts }`. Ownership enforced (`403`). |
| `PUT /api/orders/:id/cancel` | `auth, tenant, customerOrAdmin` | `{ reason?: max500 }` | Allowed when `placed` or `confirmed` (`409` otherwise). Restores stock. Ownership enforced. |

### 4.4 Subscriptions

| Endpoint | Auth | Request Schema / Query | Response & Key Rules |
|---|---|---|---|
| `POST /api/subscriptions` | `auth, tenant, idempotency` | `{ productId: uuid, variantId?: uuid, quantityPerDelivery: >=0.001, deliverySlot?, deliverySlots?: [{ slot, quantityPerDelivery? }] (1..2), deliverySchedule: daily\|alternate\|weekly\|custom, customDays?: DayName[], startDate?: YYYY-MM-DD, areaId?: uuid }` | `201 Subscription` (**no `slots` array**). Resolves price via `resolvePrice`, computes `nextDeliveryDate` skipping holidays, triggers WA `subscription_activated`. |
| `GET /api/subscriptions` | `auth, tenant` | — | `200 Array<Subscription & { pendingAmount }>` (**unpaginated**; `pendingAmount` is global balance repeated per row). |
| `GET /api/subscriptions/:id` | `auth, tenant` | `?startDate?&endDate?` (YYYY-MM-DD — **currently uncommitted working-tree change in `farmilky-engine`**) | `{ ...sub, productName, customerName, customerPhone, customerEmail, slots, deliveries, changes, pendingAmount }`. Ownership enforced. |
| `PUT /api/subscriptions/:id` | `auth, tenant` | `{ quantityPerDelivery?: >=0.001, deliverySchedule?, customDays? }` | Ownership enforced. Rejects `quantityPerDelivery` on multi-slot subs (`422`). |
| `PUT /api/subscriptions/:id/pause` | `auth, tenant` | `{ reason?: max500 }` | Active → paused. **🚨 MISSING ownership check!** |
| `PUT /api/subscriptions/:id/resume` | `auth, tenant` | — | Paused → active, recomputes `nextDeliveryDate`. **🚨 MISSING ownership check!** |
| `PUT /api/subscriptions/:id/cancel` | `auth, tenant` | — | Non-cancelled → cancelled. **🚨 MISSING ownership check!** |
| `PUT /api/subscriptions/:id/skip` | `auth, tenant` | `{ date: YYYY-MM-DD }` | Active only, `date >= today`. **🚨 MISSING ownership check!** |
| `PUT /api/subscriptions/:id/unskip` | `auth, tenant` | `{ date: YYYY-MM-DD }` | Removes date, updates `nextDeliveryDate`. **🚨 MISSING ownership check!** |
| `PUT /api/subscriptions/:id/vacation` | `auth, tenant` | `{ vacationFrom: YYYY-MM-DD, vacationUntil: YYYY-MM-DD }` | Active only, `from >= today`, `from < until`, span ≤ `vacationMaxDays` (default 90). **🚨 MISSING ownership check!** |
| `DELETE /api/subscriptions/:id/vacation` | `auth, tenant` | — | Clears vacation. **🚨 MISSING ownership check!** |
| `POST /api/subscriptions/:id/delivery-outcome` & `/mark-delivered` | `auth, tenant` | Agent payload | **🚨 P0 CRITICAL: Missing `deliveryOrAdmin` middleware & role check — must lock down immediately!** |

### 4.5 Passbook, Invoices, Returns & Complaints

| Endpoint | Auth | Request Schema / Query | Response & Key Rules |
|---|---|---|---|
| `GET /api/payments/my-passbook` | `auth, tenant` | `{ page?, limit?, month?: 1..12, year?: 2000..2100 }` | Paginated `Transaction[]` (active ledger rows). Note: `month` alone ignored without `year`. |
| `GET /api/invoices/my` | `auth, tenant` | `{ month?: 1..12, year?: 2020..2100, page?, limit?=12 }` | Paginated `(Invoice & { billingPeriod })[]` (excludes `void`/`cancelled`). |
| `GET /api/invoices/my/:id` | `auth, tenant` | `:id` UUID | `{ invoice, lineItems, productSummary, brandConfig: { phone, upiId, upiName } }`. Scoped to user. |
| `GET /api/invoices/my/:id/pdf` | `auth, tenant` | `?detailed=true\|false` | `application/pdf`. **Bug:** omits `customer` in PDF generator; **fails on CF Workers (`pdfkit`).** |
| `POST /api/returns` | `auth, tenant, idempotency` | `{ orderId: uuid, reason: min1, items: [{ orderItemId: uuid, quantity: >0 }] (min 1) }` | `201 Return & { items }`. Must be `delivered`, within `returnWindowMs` (24h), no active return, qty ≤ ordered. **Schema quirk:** `quantity` is `z.number().positive()` (allows decimals) while `order_items`/`cart` are integers. |
| `GET /api/returns/my` | `auth, tenant` | `{ page?, limit?, status?: requested\|approved\|rejected\|completed, search? (IGNORED) }` | Paginated `Return[]`. |
| `POST /api/complaints` | `auth, tenant, idempotency` | `{ relatedTo: order\|subscription\|delivery\|product\|other, referenceId?: uuid, referenceType?, subject: min1, description: min1 }` | `201 Complaint`. (`referenceId` ownership not verified.) |
| `GET /api/complaints` | `auth, tenant` | `{ page?, limit?, status?: open\|in_progress\|resolved\|closed, search? (IGNORED), category? (IGNORED) }` | Paginated `Complaint[]`. |
| `GET /api/complaints/:id` | `auth, tenant` | `:id` UUID | `200 Complaint`. Ownership enforced (`403`). |

### 4.6 Confirmed Missing Backend Capabilities (Not Available in `farmilky-engine`)

1. **Online Payment Gateway** (Razorpay/Stripe/PhonePe order creation + signature verification + webhooks).
2. **Account Recovery & Verification** (forgot/reset/change password, phone OTP login, email verification, account deletion).
3. **Customer Address CRUD** (`user_addresses` table exists; zero customer endpoints).
4. **Public Tenant Branding & Policy Config** (`GET /api/tenants/public/:slug` returning logo, phone, UPI, `returnWindowMs`, `vacationMaxDays`, delivery hours/cutoffs).
5. **Public Pincode/Locality Serviceability Check** (`/api/areas` is strictly `deliveryOrAdmin` / `adminOnly`).
6. **Customer-Visible Holidays List** (`/api/holidays` is `adminOnly`).
7. **Customer-Priced Catalog** (`GET /api/products` ignores `customer_prices` even when authenticated).
8. **Customer Scheduled Quantity Change Endpoints** (engine only has `/admin/:id/schedule-change` — verify if customer should regain this!).
9. **Customer Delivery History Pagination & Unified Upcoming Deliveries Feed** (`/api/deliveries/*` is admin/agent only).
10. **Guest Cart / Server-Side Cart Merge Endpoint**.
11. **Promo Codes / Coupons / Loyalty / Referrals / Delivery Fee / GST / Minimum Order Value**.
12. **Product Reviews / Ratings / Wishlist**.
13. **Live Order Tracking / Customer SSE Stream** (`/api/sse/manifest` is agent-only).
14. **In-App Notifications & Customer `whatsappOptIn` Toggle**.
15. **Empty Bottle / Crate Deposit Return Tracking**.
16. **Customer Profile Picture Upload** (`/api/upload/*` is `adminOnly`).

---

## 5. Frontend-to-Backend Integration Matrix

| Feature / Capability | Old Frontend | Engine Support | Classification | Target API Contract & Notes |
|---|---|---|---|---|
| **Login** | `POST /api/user/login` (`identifier`) | `POST /api/users/login` (`emailOrPhone`, `tenantSlug`) | Existing — Complete Replacement | Send `{ emailOrPhone, password, tenantSlug }`; handle `15m` token + `30d` refresh. |
| **Signup / Register** | `POST /api/user/register` (2-step w/ address) | `POST /api/users/register` (no address) | Existing — Complete Replacement | Register account only; handle `phone`, optional `email`, `password` (upper+digit, min 8), `tenantSlug`. Defer address until BE endpoint added or store at checkout. |
| **Session Refresh** | None (auto-logout on 401) | `POST /api/users/refresh` | Newly Available in BE | Deduped single-flight refresh in `api-client.ts`; retry once on `401`. |
| **Logout** | `POST /api/user/logout` (broken catch) | `POST /api/users/logout` | Existing — Requires Modification | Fix BE `deleteCookie` flags; ALWAYS clear local auth/cache in `finally`. |
| **Password Reset / OTP** | WhatsApp link fallback | **None** | Unsupported by BE | Keep clear support/WhatsApp reset CTA until BE adds OTP/reset. |
| **Customer Profile** | `GET/PUT /api/user/profile` | `GET/PUT /api/users/profile` | Existing — Requires Modification | Edit `name`, `phone`, `preferredTimeSlot`, `defaultDeliveryNotes` only. Drop email-edit illusion & embedded address PUT. |
| **Saved Addresses CRUD** | Embedded via `PUT /api/user/profile` | Table `user_addresses` exists; **no API** | Unsupported by BE (Needs BE work) | Recommended BE phase: `GET/POST/PUT/DELETE /api/users/addresses`. Until then, store checkout draft locally / `localStorage` + pass in `POST /api/orders`. |
| **Public Storefront Config** | Hardcoded in `Footer.jsx`, `Home.jsx`, `Contact.jsx` | **None** | Missing / Needs BE | Recommend `GET /api/tenants/public/:slug`; until then centralize in `src/config/brand.ts` env-backed config. |
| **Product Catalog** | `GET /api/products` | `GET /api/products?slug=&availability=available` | Existing — Requires Modification | Add `?slug=`, `?availability=available`, category enum alignment (`milk,ghee,paneer,curd,butter,cheese,other`), handle `{ data, meta }`. |
| **Product Detail** | `GET /api/products/:id` | `GET /api/products/:id?slug=` | Existing — Requires Modification | Pass `?slug=`, unwrap `data`, proxy R2 URLs via `getImageUrl()`, fix `isAvailable` check. |
| **Customer-Specific Pricing** | Not supported | Partial (`cart` & `subscriptions` resolve `customer_prices`; `products` doesn't) | Newly Available (Partial) | Show catalog base/discounted price with note when logged in; add BE projection later so catalog reflects custom prices. |
| **Serviceability Check** | None | **None** (`/api/areas` admin/delivery only) | Unsupported by BE (Needs BE work) | Recommend `GET /api/areas/check?pincode=&slug=`. |
| **Guest Cart** | None (blocked behind login) | **None** (`/api/cart` requires auth) | Missing in FE | Persist guest cart in `localStorage`, show live badge, auto-merge sequentially via `POST /api/cart/add` on login. |
| **Authenticated Cart** | `/api/cart`, `DELETE /remove` body | `/api/cart`, `DELETE /remove/:productId?variantId=` | Existing — Requires Modification | Map new `CartView` (`items`, `cartTotal`), handle optimistic rollback, cap qty at `100` on client (mirroring `/add`). |
| **Checkout / Place Order** | `POST /api/order` | `POST /api/orders` | Existing — Requires Modification | Send `{ deliveryDate?, deliverySlot?, paymentMethod, billingMode, address }`; add client guard `deliveryDate >= IST today`; show `subscription_ledger` option if eligible. |
| **Online Payment Gateway** | Disabled "Coming Soon" | **None** (only `/pay/upi` deep link) | Unsupported by BE | Keep COD / pay-at-delivery / subscription-ledger + UPI pay link for invoices; label gateway cleanly when ready. |
| **Order List & Detail** | `GET /api/order`, `GET /api/order/:id` | `GET /api/orders`, `GET /api/orders/:id` | Existing — Requires Modification | Align statuses (`placed,confirmed,delivered,cancelled`). List has no `items` — design concise summary cards. Detail has `{ order, items, attempts }`. |
| **Order Cancellation** | Hook existed, unused | `PUT /api/orders/:id/cancel` | Newly Usable in FE | Expose cancel dialog with optional `reason` for `placed` and `confirmed` orders. |
| **Order Returns** | `POST /api/returns` (no items) | `POST /api/returns` (`items[]` required!), `GET /api/returns/my` | Existing — Complete Replacement | Add per-item checkbox + quantity selector inside 24h window; display existing return status from `GET /api/returns/my`. |
| **Create Subscription** | `POST /api/subscriptions` | `POST /api/subscriptions` | Existing — Complete Replacement | Support decimal qty (`0.5`, `1`, `1.5`, etc.), `morning`/`evening` or **multi-slot** (`deliverySlots`), `daily/alternate/weekly/custom` days, IST `startDate`. |
| **List & Detail Subscriptions** | `GET /api/subscriptions`, `/:id` | `GET /api/subscriptions` (unpaginated), `/:id` | Existing — Complete Replacement | Handle unpaginated list; render `slots`, `deliveries` (filterable by date range), `changes` audit log, separate account balance clearly. |
| **Sub Lifecycle (pause/resume/cancel/skip/unskip/vacation)** | Existing | Existing (**🚨 BE ownership bug**) | Blocked by BE P0 Fix | **Do NOT ship** until `assertOwnerOrAdmin` is added in `subscription.service.ts`! Align body keys (`vacationFrom`, `vacationUntil`). |
| **Sub Scheduled Qty Change** | `PUT/DELETE /:id/schedule-change` | Admin-only in engine | Unsupported for customers | Verify product decision (§16 #5): either add customer endpoint in BE or remove drawer section. |
| **Sub Delivery History** | Embedded in detail | Embedded array (no pagination) | Existing — Requires Modification | Use `startDate`/`endDate` month filter query params on `GET /api/subscriptions/:id`. |
| **Holidays Display** | None | `/api/holidays` is `adminOnly` | Unsupported by BE (Needs BE) | Recommend `GET /api/holidays/upcoming?slug=` so customers understand skipped festival dates. |
| **Passbook / Ledger** | `GET /api/payments/my-passbook` | `GET /api/payments/my-passbook` | Existing — Requires Modification | Add month+year filter (both sent together!), hide internal `recordedBy`, format INR accurately with clear Due/Advance labels. |
| **Invoices & Detail** | `GET /api/invoices/my`, `/:id` (orphaned) | `GET /api/invoices/my`, `/:id` | Existing — Complete Replacement | Add to primary nav + account menu; fix total-due display (don't sum 1 page); show `productSummary`, `lineItems`, `brandConfig` UPI pay link. |
| **Invoice PDF Download** | Raw `fetch` `/my/:id/pdf` | `GET /api/invoices/my/:id/pdf` (broken on CF Workers) | Existing — Requires Investigation / BE Fix | Use authenticated client with refresh + delayed `revokeObjectURL`; verify Node proxy or alternative PDF path if `engine` runs on Workers! |
| **Complaints** | `POST /api/complaints`, `GET /my` | `POST /api/complaints`, `GET /api/complaints`, `GET /:id` | Existing — Requires Modification | Update list path from `/my` to `/`; pass `referenceType` + `referenceId` from orders/subscriptions; show status filters & detail view. |
| **Contact Form** | `POST /api/contact` | `POST /api/contact` (`tenantSlug`) | Existing — Requires Modification | Include `tenantSlug`, trim fields, inline error state, handle `429` rate limit message gracefully. |
| **Maps Link Resolver** | `POST /api/utils/resolve-maps-link` | `POST /api/utils/resolve-maps-link` (returns `{ lat, lng }`) | Existing — Requires Modification | Note response shape changed from `{ resolvedUrl }` to `{ lat, lng }`! Remove public Nominatim call or proxy via backend. |
| **WhatsApp Opt-In** | None | Column exists, not editable via `PUT /profile` | Unsupported by BE (Needs BE) | Expose toggle once `PUT /api/users/profile` supports `whatsappOptIn`. |
| **Bottle/Crate Returns** | None | **None** | Unsupported by BE | Out of scope for v1; explicitly document as future backend module. |

---

## 6. Complete Gap Analysis

### 6.1 Summary by Severity

| Category | Count of Key Findings | Highest Impact Issues |
|---|---|---|
| **P0 Backend Security Blockers** | 2 | Unprotected subscription `delivery-outcome`/`mark-delivered`; missing ownership checks on 8 subscription mutations |
| **P0/P1 Contract Mismatches** | 12+ | Plural routes, `tenantSlug`, UUIDs, envelopes, `CartView`, `items[]` on returns, `vacationFrom/Until`, `quantityPerDelivery`, delete cart URL, `resolve-maps-link` shape |
| **P1 Frontend Bugs** | 15 | IST/UTC date shift, dropped `variantId` on reorder, `/api/products/null`, orphaned `/my-invoices`, single-page "Total Outstanding", logout state leak, checkout auto-refill, profile edit overwrite, null `productId` crashes, Leaflet tile double-load & GPS leak |
| **P1 Missing Product Capabilities** | 8 | Guest cart + merge, multi-slot subscriptions, order cancellation, item-level return UI, complaint linking (`referenceId`), live homepage catalog, month/year passbook filters, unified error/retry UX |
| **P1 Accessibility & Visual** | 10+ | White-on-`#f97a00` (2.76:1), footer low-contrast text, missing modal focus traps/Escape, unlabelled form inputs, color-only Due/Advance, `hidden` mobile `<h1>`, non-keyboard sort dropdown, `prefers-reduced-motion` bypasses |
| **P1 Performance** | 6 | 1.42 MB `farmer.png`, LCP `loading="lazy"`, 3 wasted count queries on `/order`, unconditional passbook fetch on `/subscriptions/:id`, duplicate tile fetch, no manual Vite chunks |

### 6.2 Contradictions & Data Trust Issues in Current Website

- **Delivery hours:** `Footer.jsx:117-122` states `Mon–Sat 5 AM – 8 AM, Sunday 6 AM – 9 AM`; `Profile.jsx:13` states `Morning: 6 AM – 10 AM, Evening: 5 PM – 8 PM`.
- **Customer counts / claims:** `Hero.jsx:44` says `"50+ Families"`, `Features.jsx:52` & `Home.jsx:189` say `"hundreds of families"`, `Home.jsx:7-12` hardcodes `"10+ Partner Farms"`, `"50K+ Litres Delivered"`, `"30+ Dairy Products"`, `"7+ Years of Trust"`. *(Do NOT carry unverified claims forward without business confirmation!)*
- **Homepage pricing:** `Home.jsx:41-46` hardcodes product prices (`₹64/L`, `₹72/L`, `₹550/kg`, `₹320/kg`) that can drift from `farmilky-engine`.
- **Return & due-date rules:** Hardcoded `+5 days` invoice due date and client-side `24h` return window in frontend instead of authoritative server values/errors.

---

## 7. Target Product and UX Specification

### 7.1 Product Experience Principles

1. **Phone-First, Low-Friction Local Dairy:** Assume most customers arrive on mobile, many have **no email address**, and returning customers want to pause tomorrow's milk or check their balance in under 5 seconds.
2. **Subscription-First + Add-On Commerce:** Make daily/alternate/weekly/custom milk plans (including morning & evening slots and `0.5L` / `1.5L` fractional quantities) as clear and effortless as buying paneer or ghee.
3. **Radical Financial Transparency:** Always distinguish **Amount Due** (positive balance), **Settled** (`₹0.00`), and **Advance Credit** (negative balance) with text labels + icons + currency formatting — never color alone.
4. **Honest Availability & Capabilities:** Never show fake "Online Payment" buttons, unverified farm statistics, or hardcoded delivery promises. Clearly label COD / Pay at Delivery / Monthly Ledger / UPI Invoice Pay.
5. **Graceful Recovery Everywhere:** Every query has skeleton loading, intentional empty state, and actionable retry error state; every mutation preserves user input on failure.

### 7.2 Customer Journey Blueprint

```mermaid
flowchart TD
  V["First Visit (/)"] --> H["Understand Offering + Live Featured Products"]
  H --> C["Browse Catalog (/order) w/ Search, Category, Availability"]
  C --> PD["Product Detail (/product/:id) w/ Variant Picker"]
  PD -->|"One-time"| GC["Guest Cart (localStorage) / Auth Cart"]
  PD -->|"Recurring"| SUB["Subscribe (/subscribe) — slot(s), schedule, qty, IST start"]
  GC --> CO["Checkout (/checkout)"]
  SUB --> AUTH["Phone-First Login / Signup (if unauthed)"]
  CO --> AUTH
  AUTH -->|"Auto-merge guest cart"| CO
  CO -->|"Confirm address, slot, billingMode"| OS["Order Confirmation (/order-success/:id)"]
  OS --> MO["Track Orders (/my-orders & /:id) — Cancel / Return / Help"]
  AUTH --> DASH["Customer Account Hub (/account or Navbar)"]
  DASH --> MS["Subscriptions (/subscriptions & /:id) — Skip, Vacation, Pause"]
  DASH --> PB["Passbook (/passbook) — Monthly Ledger & Balance"]
  DASH --> INV["Invoices (/my-invoices) — Detail, UPI Pay, PDF"]
  DASH --> CMP["Support & Complaints (/my-complaints & /raise-complaint)"]
```

### 7.3 Visual Direction & Design System

**Brand Direction Decision:** Retain and elevate the **warm, organic Farmilky consumer identity** from `outdated-repos/frontend` (fresh, natural, approachable, trustworthy) — **do not** adopt `farmilky-console`'s cool slate SaaS dashboard palette. Standardize contrast so every interactive element clears WCAG 2.2 AA (`>= 4.5:1` for normal text, `>= 3:1` for large text/UI icons).

#### Recommended Color System (WCAG 2.2 AA Verified Targets)

| Role | Token | Hex | Usage & Contrast Notes |
|---|---|---|---|
| **Primary (Deep Forest)** | `--color-primary` | `#2E5A38` (hover `#23472B`, light `#EBF2EC`) | Primary buttons, active nav, headings on cream (`#2E5A38` on `#F8F4EE` > 7.2:1). |
| **Accent / CTA (Burnt Amber)** | `--color-accent-cta` | `#B85000` (hover `#9A4200`, soft `#FEF3E7`) | High-emphasis badges, kicker text, secondary CTAs (**replaces failing `#F97A00`!** White on `#B85000` ≈ 4.7:1; `#9A4200` on `#F8F4EE` > 5.7:1). |
| **Highlight (Warm Cream Gold)** | `--color-highlight` | `#F5E28A` | Decorative highlights & dark-surface accents only (never text on white). |
| **Canvas (Warm Cream)** | `--color-bg` | `#F8F4EE` | Global app background. |
| **Surface (Pure White / Soft)** | `--color-surface` / `--color-surface-soft` | `#FFFFFF` / `#FDFBF8` | Cards, drawers, inputs, sticky bars. |
| **Borders** | `--color-border` / `--color-border-strong` | `#E6DCCE` / `#CBBBA5` | Consistent hairline dividers. |
| **Text Primary / Secondary / Muted** | `--color-ink` / `--color-ink-2` / `--color-ink-muted` | `#1C241E` / `#4A554E` / `#5F6B63` | Eliminates failing `text-gray-400` / `text-white/30`. (`#5F6B63` on `#FFFFFF` > 5.4:1.) |
| **Semantic** | Success / Warning / Danger / Info | `#166534` (bg `#ECFDF3`), `#92400E` (bg `#FFFBEB`), `#B91C1C` (bg `#FEF2F2`), `#1D4ED8` (bg `#EFF6FF`) | Consistent status badges, alerts, toast feedback. |

#### Typography, Shape & Motion
- **Typography:** Self-hosted or Google Fonts with `font-display: swap`: **`Plus Jakarta Sans`** (clean, friendly geometric sans for UI & body) paired with **`Fraunces`** or **`DM Serif Display`** sparingly for editorial hero/section titles — replacing OS-dependent `"Aptos"`. Tabular numerals (`tabular-nums`) for all prices, quantities, balances, and invoice tables.
- **Scale & Density:** Fluid `clamp()` hero/page titles, `14px–16px` body (`>= 16px` on inputs to avoid iOS zoom), consistent container `max-w-7xl` (`80rem`) with `px-4 sm:px-6 lg:px-8`.
- **Shape & Elevation:** Unified border radii (`rounded-lg` inputs/buttons, `rounded-2xl` cards, `rounded-3xl` modals/sheets, `rounded-full` pills/badges); soft green-tinted shadow scale replacing mixed `rounded-[28px]`/`rounded-[2.5rem]`.
- **Motion:** Subtle 150–250ms ease-out transitions on drawers/tabs/hover; **strict `@media (prefers-reduced-motion: reduce)` compliance** including JS animations (`CartBadge`, scroll-to-top).
- **Navigation Strategy:**
  - **Desktop Header:** Logo, `Shop` (`/order`), `Why Farmilky`, `Contact`, compact Cart icon+badge, `Account` menu (with **My Subscriptions, My Orders, Passbook, My Invoices, Complaints, Profile, Logout**).
  - **Mobile:** Sticky top header (Logo + Cart + Menu Drawer) + optional sticky bottom bar on key commerce views (`Order`, `ProductDetail`, `Cart`, `Checkout`, `SubscriptionDetail`). Add focus-trapped accessible slide-over drawer.
  - **Footer:** Consistent on marketing pages (plus compact utility footer on catalog/account pages), high-contrast links (`text-[#F8F4EE]/85` minimum on `#2E5A38`), dynamic/config-driven contact & hours.

### 7.4 Page-by-Page Experience Specification

| Page | Primary Goal & Key UX Deliverables |
|---|---|
| **`/` Home** | Editorial hero with crisp WebP farm visual + dual CTA (`Shop Fresh Dairy`, `Start Milk Subscription`); **live featured products carousel/grid** fetched from `GET /api/products?availability=available&limit=4`; 3-step How It Works; Subscription flexibility strip (Morning/Evening, Skip Anytime, Monthly Billing); verified trust pillars (no fabricated stats); clean footer. |
| **`/why-farmilky`** | Storytelling page with compressed WebP/AVIF imagery, verified sourcing/hygiene facts only, clear FAQ accordion (delivery hours, billing cycle, skipping, returns), CTA to catalog. |
| **`/contact`** | Config-driven phone/email/WhatsApp/address cards, validated contact form with inline errors & rate-limit feedback, accessible embedded map with title & fallback address link. |
| **`/order` Catalog** | Search bar (debounced, URL-synced), horizontal scrollable category pills (`All`, `Milk`, `Ghee`, `Paneer`, `Curd`, `Butter`, `Cheese`, `Other`), accessible sort select, responsive 1/2/3/4-col product grid with variant quick-select, inline quantity stepper, clear `Subscribe` button (category/flag driven), skeleton grid, pagination preserving filters in URL (`?category=&q=&sort=&page=`). |
| **`/product/:id`** | Split 2-col layout (eager LCP image w/ fallback placeholder + zoom/aspect lock | name, category badge, fat/unit metadata, variant chips with base vs discounted price, live stock badge, qty stepper, `Add to Cart` + `Start Daily Subscription` CTA, delivery & return policy summary). Breadcrumb back to catalog. |
| **`/cart`** | Works for **both guest and authenticated users**. Line items w/ R2-proxied images, variant label, stock warning, unit price, inline stepper (disabled during pending mutation), custom confirm dialog for Clear Cart. Sticky Order Summary (`Subtotal`, billing note, `Proceed to Checkout`). Empty state links directly to `/order`. |
| **`/subscribe`** | Clean multi-step or single-column subscription builder supporting: product/variant selector (handles missing `?productId` gracefully!), **single or dual slot** (`Morning` and/or `Evening`), **fractional quantities** (`0.25`/`0.5`/`1`/`1.5`/`2`+ with product unit!), schedule (`Daily`, `Alternate`, `Weekly`, `Custom Days` weekday toggles), IST `Start Date` picker (blocked past dates), live estimated **per-delivery & monthly cost summary**, clear skip/vacation policy note. |
| **`/subscriptions`** | Status filter tabs (`All`, `Active`, `Paused`, `Cancelled`), clean cards showing product, slot badge(s), qty + unit, schedule tag, next delivery date, quick `Manage` & `Skip Next` actions. Displays account-level balance once in header strip (not duplicated per card!). |
| **`/subscriptions/:id`** | Unified management hub: compact summary header + **accessible `SettingsDrawer`/Sheet** (`Pause` w/ reason, `Resume`, `Cancel` w/ confirm, `Edit Plan` schedule/qty, `Schedule Vacation` with `vacationMaxDays` validation). Tabs: **Upcoming & Calendar** (next 14 days w/ one-tap Skip/Unskip, vacation highlights), **Delivery History** (date-range filter by month), **Change Log** (`changes` audit trail). Link to `Report Issue` pre-filled with `?relatedTo=subscription&referenceId=...`. |
| **`/checkout`** | Linear single-page flow: (1) Delivery Address form (with pincode validation, optional map pin modal using backend resolver; switches cleanly to saved-address picker once BE API ships), (2) Delivery Date (IST >= today) & Slot (`Morning`/`Evening`), (3) Payment & Billing Mode (`COD / Pay at Delivery` vs `Monthly Account Ledger`), (4) Itemized summary & `Place Order` inside `<form>` with loading lock against double-submit. Graceful error if stock changed or cart emptied. |
| **`/order-success/:id`** | Clear confirmation state, order number, slot/date, payment/billing mode, itemized summary, `View Order Details`, variant-safe sequential `Reorder`, `Continue Shopping`. |
| **`/my-orders` & `/my-orders/:id`** | List with status tabs (`All`, `Placed`, `Confirmed`, `Delivered`, `Cancelled`), accurate status badges, total, date, quick link to detail. Detail shows status stepper timeline, items table (`unitPrice`, `quantity`, `lineTotal`), delivery address, delivery attempts log, accurate Payment Status (`Pending — Cash on Delivery` vs `Paid`), `Cancel Order` (for `placed`/`confirmed` w/ confirm + reason), `Request Return` (delivered & within window, **per-item selection + qty**), existing Return Status card (from `GET /api/returns/my`), `Raise Complaint` deep-link. |
| **`/passbook`** | Hero Balance Card clearly labeling **Amount Due** vs **Advance Credit** vs **All Settled** (`en-IN` tabular currency + icon + helper caption). Month + Year dropdown filters (always paired!), paginated immutable ledger table (mobile card view + desktop table) showing date, entry type badge, description, debit/credit, running balance — **hiding internal `recordedBy`**. Link to `My Invoices`. |
| **`/my-invoices`** | Year selector (dynamic based on current year), **accurate summary banner** (clearly scoped or removed until BE provides server-side `totalDue`!), responsive invoice cards with period, status badge, net amount due, expandable accessible accordion (`aria-expanded` / `aria-controls`) loading detail (`productSummary`, `lineItems`, `brandConfig` UPI Pay CTA + QR option, authenticated PDF Download with loading spinner). |
| **`/my-complaints` & `/raise-complaint`** | Filterable complaints list with status badges + clickable detail modal/view showing admin resolution. Raise form with accessible category chips (`aria-pressed`), optional pre-attached Order/Subscription context pill, subject, description (2000-char counter). |
| **`/profile`** | Identity card (handles **phone-only users** gracefully — hides fake email warning when absent), editable profile form (`Name`, `Phone`, `Preferred Slot`, `Default Delivery Notes`) with dirty-state guard against background refetch, compact **Balance + Quick Links** (`Passbook`, `Invoices`, `Subscriptions`, `Orders`, `Support`), clear note on Saved Addresses status until BE ships CRUD. |
| **`/login` & `/signup`** | Split warm brand panel (desktop) + centered card (mobile). Login accepts **Phone or Email** + Password + safe `from` redirect + honest support/WhatsApp reset link. Signup is clean, focused 1-step form (`Name`, `Phone`, optional `Email`, `Password` with live rule checklist matching Zod: 8+ chars, uppercase, digit) — remove bloated map step from registration until BE supports address persistence during signup (move map pin helper to Checkout/Address Book). |

---

## 8. Target Technical Architecture

### 8.1 Technology Decisions (Justified, Minimal Complexity)

| Layer | Recommended Choice | Justification |
|---|---|---|
| **Language** | **TypeScript ~5.9** (strict mode) | Eliminates entire classes of contract/null crashes found in audit (`productId._id`, `Number` vs `string` pincode); matches `farmilky-console`. |
| **Framework & Build** | **React 19 + Vite v7** | Matches active ecosystem; fast builds, clean SPA code splitting (`manualChunks`). |
| **Routing** | **React Router v7** | Already used; nested layouts + lazy routes + `useSearchParams` for URL-synced filters. |
| **Server State** | **TanStack Query v5** | Replaces 10 verbose RTK Query slices; matches `farmilky-console`; cleaner retries, stale times, optimistic updates, cache invalidation, and request cancellation (`signal`). |
| **Client State** | **React Context (`AuthContext`, `GuestCartContext`)** | Zero Redux boilerplate needed! Only auth session and guest cart require global client state. |
| **Forms & Validation** | **React Hook Form v7 + Zod v4** | Matches `farmilky-console` & `farmilky-engine`; mirrors backend Zod rules directly; reuse `typedZodResolver`. |
| **Styling & UI** | **Tailwind CSS v4 + custom accessible UI primitives** (optionally `@radix-ui/react-dialog` for guaranteed focus trapping if desired, or ported audited primitives from `farmilky-console`) | Already installed; keeps bundle lean and consistent with `farmilky-console`. |
| **Icons / Toasts / Dates** | `lucide-react`, `sonner`, `date-fns` | Matches `farmilky-console`; replace `react-hot-toast` with `sonner` for unified UX or keep one toast lib. |
| **Maps (optional, lazy)** | Raw `leaflet` (only in lazy Address Picker modal) | Drop unused `react-leaflet`. Keep bundle out of initial load. |
| **Hosting** | **Cloudflare Workers Static Assets** (`worker/index.ts` + `wrangler.toml`) | Same-origin `/api/*` Service Binding proxy to `engine` eliminates cross-site cookie issues (`SameSite=None`), CORS failures, and matches `farmilky-console` exactly. |
| **Testing** | **Vitest + React Testing Library + MSW + Playwright + `@axe-core/playwright`** | Fast unit/component/integration tests mirroring engine Vitest setup + real browser E2E & a11y gates. |

### 8.2 Target Directory Structure

```text
farmilky-web/ (confirmed independent application)
├── worker/
│   └── index.ts                  # Same-origin /api/* and /pay/upi Service Binding proxy -> engine
├── public/
│   ├── _headers                  # Security headers for Static Assets (CSP, HSTS, X-Frame-Options, etc.)
│   ├── images/                   # Optimized images (hero.jpg, milk.jpg — already copied; optional farmer WebP later)
│   ├── logo.svg                  # Single canonical brand SVG (already copied)
│   ├── product-placeholder.svg   # Local fallback image (already created)
│   └── robots.txt / sitemap.xml  # Added in Phase 12
├── src/
│   ├── main.tsx
│   ├── app.tsx                   # ErrorBoundary > QueryClient > BrowserRouter > Auth > GuestCart > Routes
│   ├── routes.tsx                # Lazy-loaded route tree + RouteErrorBoundary
│   ├── config/
│   │   ├── env.ts                # Validated VITE_* env vars (API_BASE_URL, TENANT_SLUG)
│   │   └── brand.ts              # Default brand metadata/contact/hours (until public tenant endpoint)
│   ├── lib/
│   │   ├── api-client.ts         # Fetch wrapper, credentials, single-flight refresh, error normalization, AbortSignal, downloadBlob
│   │   ├── query-client.ts       # TanStack Query defaults & retry policy
│   │   ├── query-keys.ts         # Centralized hierarchical key factory
│   │   ├── resolver.ts           # typedZodResolver for Zod v4 + RHF
│   │   ├── date.ts               # IST-safe YYYY-MM-DD helpers (todayIST, addDaysIST, formatDateIN)
│   │   ├── currency.ts           # Intl.NumberFormat('en-IN') + balance label helpers
│   │   ├── media.ts              # R2 proxy URL builder + fallback image
│   │   ├── redirect.ts           # Safe internal path validator (blocks open redirects)
│   │   └── utils.ts              # cn(), unwrapData(), normalizePaginated(), getId()
│   ├── styles/
│   │   ├── tokens.css            # Consumer brand design tokens (WCAG AA checked)
│   │   └── globals.css           # Tailwind v4 @theme, typography, focus-visible, reduced-motion
│   ├── types/                    # Shared TypeScript API contracts aligned to farmilky-engine
│   ├── components/
│   │   ├── ui/                   # Button, Input, Textarea, Select, Badge, Card, Dialog, Sheet, Tabs, Skeleton, Spinner
│   │   ├── layout/               # AppShell, Navbar, MobileDrawer, Footer, StickyActionBar, Breadcrumbs, ScrollToTop
│   │   ├── feedback/             # ErrorBoundary, EmptyState, ErrorState, ConfirmDialog, OfflineBanner
│   │   └── data/                 # Pagination, StatusBadge, BalancePill, QuantityStepper, PriceDisplay
│   ├── features/
│   │   ├── auth/                 # api.ts, schemas.ts, auth-provider.tsx, auth-guard.tsx, login-page.tsx, signup-page.tsx
│   │   ├── home/                 # home-page.tsx, why-farmilky-page.tsx, contact-page.tsx, contact-api.ts
│   │   ├── catalog/              # api.ts, types.ts, hooks.ts, catalog-page.tsx, product-detail-page.tsx, components/
│   │   ├── cart/                 # api.ts, guest-cart-context.tsx, merge-cart.ts, cart-page.tsx, components/
│   │   ├── checkout/             # api.ts, schemas.ts, checkout-page.tsx, order-success-page.tsx, components/
│   │   ├── orders/               # api.ts, types.ts, hooks.ts, my-orders-page.tsx, order-detail-page.tsx, components/
│   │   ├── returns/              # api.ts, schemas.ts, hooks.ts, components/return-request-dialog.tsx
│   │   ├── subscriptions/        # api.ts, schemas.ts, types.ts, hooks.ts, subscribe-page.tsx, list-page.tsx, detail-page.tsx, components/
│   │   ├── passbook/             # api.ts, types.ts, hooks.ts, passbook-page.tsx, components/
│   │   ├── invoices/             # api.ts, types.ts, hooks.ts, my-invoices-page.tsx, components/
│   │   ├── complaints/           # api.ts, schemas.ts, hooks.ts, list-page.tsx, raise-page.tsx, components/
│   │   └── profile/              # api.ts, schemas.ts, profile-page.tsx, components/
│   └── __tests__/                # setup.ts, unit/, components/, integration/
├── e2e/                          # Playwright specs (added in Phase 11/12)
├── index.html
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json / tsconfig.worker.json
├── vite.config.ts                # Already configured (port 5174, /api & /pay/upi dev proxy, manualChunks)
├── wrangler.toml                 # Already configured (farmilky-web, BACKEND -> engine)
├── vitest.config.ts              # Already configured (jsdom, src/__tests__/**/*.test.{ts,tsx})
└── eslint.config.js              # Already configured (TS + react-hooks + react-refresh)
```

### 8.3 API Client & Auth Flow Architecture

```mermaid
sequenceDiagram
  participant UI as React Component / Query Hook
  participant API as api-client.ts
  participant ENG as farmilky-engine (/api/*)

  UI->>API: GET /api/orders (AbortSignal)
  API->>ENG: fetch w/ credentials: 'include'
  ENG-->>API: 401 Unauthorized (15m JWT expired)
  API->>API: Reuse or start single shared refreshPromise
  API->>ENG: POST /api/users/refresh (refreshToken cookie)
  alt Refresh succeeds
    ENG-->>API: 200 { user, accessToken, refreshToken } + new cookies
    API->>ENG: Retry original GET /api/orders (once)
    ENG-->>API: 200 { success: true, data: [...], meta }
    API-->>UI: Unwrapped normalized result
  else Refresh fails (401/expired/revoked)
    ENG-->>API: 401 Invalid refresh token
    API->>UI: Dispatch 'auth:unauthorized' -> clear state & queryClient
    API-->>UI: Throw ApiError(401) -> AuthGuard redirects to /login?from=
  end
```

- **Strict Rules in `api-client.ts`:**
  - Read `API_BASE_URL` from `config/env.ts` (same-origin `''` in production Worker, `http://localhost:4000` dev proxy).
  - Default request timeout (`15s` via `AbortController`, `30s` for PDF downloads); compose with TanStack Query `signal` so route changes cancel stale requests cleanly.
  - Skip refresh on `/api/users/login`, `/api/users/register`, `/api/users/refresh`, `/api/users/logout`.
  - Normalized `ApiError { status, message, code?, fieldErrors?: ZodIssue[], isNetworkError, isTimeout }`.
  - `downloadBlob(path)` helper for invoice PDFs so downloads pass through the exact same auth/401 refresh interceptor and timeout logic (fixing `MyInvoices.jsx:174`).
  - Pass `X-Request-Id` or keep server `Idempotency` compatibility (send `Idempotency-Key` header on order/sub/return/complaint POSTs to be forward-compatible once BE reads it, AND guard client buttons against double-clicks).
- **Session Storage:** Do **not** store full PII profile JSON in `localStorage`. Hydrate `user` on boot exclusively via `GET /api/users/profile` (with lightweight loading shell on protected routes, zero flash of unauthenticated state).
- **Logout Guarantee:** `logout()` runs `try { await api.post('/api/users/logout'); } finally { clearAuth(); queryClient.clear(); clearTransientCheckoutState(); }`. Always succeeds locally even if offline or `500`.

### 8.4 Caching, Invalidation & Pagination Strategy

| Domain | Query Key Pattern | `staleTime` | Invalidation Triggers |
|---|---|---|---|
| Auth Profile | `['auth', 'profile']` | `5m` | Login, logout, profile update, order/payment completion (balance!) |
| Products | `['products', 'list', filters]`, `['products', 'detail', id]` | `2m` | Manual retry / focus after long idle |
| Cart | `['cart']` | `30s` | Add/update/remove/clear/merge, order placement |
| Orders | `['orders', 'list', filters]`, `['orders', 'detail', id]` | `30s` | Create order, cancel order, request return |
| Returns | `['returns', 'my', filters]` | `60s` | Request return |
| Subscriptions | `['subscriptions', 'list']`, `['subscriptions', 'detail', id, range]` | `30s` | Create, update, pause, resume, cancel, skip, unskip, vacation |
| Passbook | `['passbook', { month, year, page, limit }]` | `60s` | Order/payment/return state updates |
| Invoices | `['invoices', 'list', { year, month, page }]`, `['invoices', 'detail', id]` | `5m` | Refetch on demand |
| Complaints | `['complaints', 'list', filters]`, `['complaints', 'detail', id]` | `60s` | Create complaint |

Use `placeholderData: keepPreviousData` on paginated lists (`Catalog`, `Orders`, `Passbook`, `Invoices`, `Complaints`) so page transitions stay smooth.

---

## 9. Detailed Edge-Case Specification

### 9.1 Network & Backend Failures

| Scenario | Expected Behavior | Handling Strategy | Verification |
|---|---|---|---|
| **Offline / DNS failure** | Show non-destructive offline banner; disable submit actions; preserve drafts | `navigator.onLine` listener + `ApiError(status: 0, isNetworkError: true)` | MSW network error + Playwright offline mode |
| **Slow request / Timeout (>15s)** | Spinner transitions to timeout message with Retry | `AbortController` timeout per request; `30s` for PDF | Delayed MSW handler |
| **500 / 502 / 503** | Generic friendly message (never raw SQL/stack trace) + Retry | ErrorBoundary + `<ErrorState onRetry={refetch} />`; mask raw `5xx` body | MSW 500 test |
| **422 Validation error** | Field-level error messages mapped to RHF inputs | Parse `data.errors` (`ZodIssue[]`) into `form.setError(path, msg)` | Unit test + form submission test |
| **429 Rate limit** | Explain user hit limit & retry shortly (show on Contact, Login, Signup) | Dedicated message for `status === 429` | MSW 429 test |
| **Invalid / malformed JSON** | Safe fallback message without app crash | `try/catch` around `res.json()` in `api-client.ts` | Unit test |
| **Partial / nullable fields** | No `Cannot read properties of undefined` crashes | Null-safe render helpers, Zod runtime parsing on critical endpoints, fallback images | Unit tests w/ partial payloads |
| **Missing resource (404)** | Dedicated "Product/Order/Subscription not found" + link back | Check `error.status === 404` on detail routes | Route test |
| **Stale race response** | Earlier search/filter response never overwrites newer one | Pass `AbortSignal` from TanStack Query `queryFn` into `fetch` | Rapid typing integration test |
| **Duplicate submit clicks** | Only one order/subscription/return/complaint created | Disable button while `isPending` + ref guard + `Idempotency-Key` header | Double-click Playwright test |

### 9.2 Authentication & Session Edge Cases

| Scenario | Expected Behavior | Handling Strategy |
|---|---|---|
| **Invalid credentials** | Clear inline error ("Invalid phone/email or password"), keep identifier | Form error, preserve `emailOrPhone`, clear only password if desired |
| **Existing phone/email on signup** | `409` displays inline field error + link to `/login` | Map `409` message containing `phone`/`email` to field |
| **Session restoration on reload** | No flicker redirect to `/login` while checking `/api/users/profile` | `AuthGuard` renders skeleton while `isBootstrapping === true` |
| **Expired 15m token mid-action** | Transparently refreshes token & completes original request | Single-flight `refreshAttempt` in `api-client.ts` |
| **Session expired during checkout** | Redirect to `/login?from=/checkout`, preserve draft address/slot in `sessionStorage`, restore after login | Store non-sensitive checkout form draft (no password/card) in `sessionStorage` with clear-on-submit |
| **Concurrent 401s on page load** | Only **one** `POST /api/users/refresh` fires (avoids rotating-token revocation race!) | Module-level shared promise mutex |
| **Deactivated account (`isActive: false`)** | Show clear "Account disabled — contact support" message & clear session | Handle `401` on login/refresh with explicit message |
| **Logout while offline / API 500** | Client still logs out, clears query cache, redirects to `/` | `finally` cleanup in `logout()` |
| **Phone-only user (no email)** | Navbar/Profile/Signup never show empty string or `"Email cannot be changed"` | Display `user.email ?? user.phone` in menus; conditional email note |
| **Open redirect via `?from=`** | `//evil.com`, `https://evil.com`, `javascript:` rejected → fallback to `/` | `getSafeRedirectPath(from)` allows only single-leading-`/` internal paths |

### 9.3 Products, Cart & Checkout Edge Cases

| Scenario | Expected Behavior | Handling Strategy |
|---|---|---|
| **Product becomes unavailable/out-of-stock** | Disable Add to Cart / Buy, show clear badge; handle `409 Insufficient stock` at checkout | Always check `product.isAvailable === true` AND `stock > 0` (when stock tracked); surface server `409` item name and link back to cart |
| **Price changed between browse and checkout** | Cart & Checkout always display authoritative `resolvePrice` from `GET /api/cart` | Re-fetch `cart` on entering `/checkout`; show notice if total changed vs prior cached value |
| **Invalid quantities** | Cart: integer `1..100`; Subs: decimal `>= 0.001` (step `0.5` or `0.25` default, max sane cap e.g. `100` client-side warning) | Client validation + disabled steppers at boundaries |
| **Deleted product still in cart** | Render safe "Unavailable item" row with `Remove` button; never crash | Null-safe `item.productName` / `item.productImage` |
| **Guest cart merge on login** | Sequentially add guest items (no `Promise.all` race!); show partial failure summary if any item failed/capped | Sequential `for..of` merge queue, clear merged items from `localStorage`, invalidate `['cart']` |
| **Empty cart on `/checkout`** | Redirect or show calm empty state linking to `/order` | Guard before rendering form |
| **Order Again with variants** | Preserves exact `variantId` & `quantity` sequentially; warns if product/variant discontinued | Loop sequentially over `order.items`, report added vs unavailable count |
| **Missing/invalid address or pincode** | Inline validation (`6-digit` numeric string, required street/city/state) | Zod schema; keep `pincode` strictly as **string** everywhere |
| **Unserviceable pincode** | Once BE serviceability API exists, warn & disable submit; until then, note area confirmation on phone if needed | Surface `areaId` resolution cleanly when BE adds endpoint |
| **Order created, confirmation fetch fails** | Never show "Order failed" (would cause duplicate orders!) | Navigate immediately with route state `{ orderSummary }`, retry `GET /api/orders/:id` gracefully |
| **Double-click Place Order** | Blocked on client + backend idempotency window | Ref lock + `isPending` disabled + `Idempotency-Key` header |
| **Past delivery date** | Blocked in UI using IST `todayIST()` | Validate `deliveryDate >= todayIST()` |

### 9.4 Subscriptions Edge Cases

| Scenario | Expected Behavior | Handling Strategy |
|---|---|---|
| **`/subscribe` opened without `?productId`** | Show product picker for subscription products (never call `/api/products/null`!) | `enabled: Boolean(productId)` + fallback picker UI |
| **IST vs UTC midnight (00:00–05:30 IST)** | Dates never shift back a day | Never use `.toISOString().split('T')[0]`! Use `date.ts` (`Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' })`) |
| **Multi-slot subscription** | Show both morning & evening qtys separately; reject single-qty edit payload | Use `slots` array; build slot-aware edit form |
| **Custom schedule with 0 days** | Block submission until ≥ 1 weekday selected | Zod `.refine` matching engine |
| **Skip/Unskip failure** | Revert optimistic state / show exact server error message | Show `err.message` toast + invalidate detail |
| **Vacation invalid range / > `vacationMaxDays`** | Block `until <= from`, past `from`, or span > 90 days | Zod validation + inline helper text |
| **Form reset on error** | Never wipe user inputs before mutation resolves | Reset state only inside `onSuccess` |
| **State transition guards** | Show `Pause` only when `active`, `Resume` only when `paused`, `Cancel` when not `cancelled` | Match engine state machine strictly |
| **Deleted/inactive product on existing sub** | Still render historical subscription cleanly | Null-safe `sub.productName` fallback |

### 9.5 Invoices, Passbook, Returns, Complaints & UX Edge Cases

| Scenario | Expected Behavior | Handling Strategy |
|---|---|---|
| **Invoice total due miscalculation** | Never sum only 1 paginated page and label it "Total Outstanding" | Show account balance from `profile` OR label explicitly "Due on this page" |
| **PDF download fails / Workers crash / 401** | Auth refresh runs; friendly error + fallback "View invoice details / Pay via UPI" shown; `revokeObjectURL` delayed `1000ms` | `downloadBlob()` helper + `setTimeout(() => URL.revokeObjectURL(url), 1000)` |
| **Passbook month without year** | Always pair `month` + `year` in query (engine ignores `month` alone) | Disable month selector or auto-fill current year |
| **Return outside 24h / already requested** | Hide/disable form with exact reason & show existing return card | Cross-check `GET /api/returns/my` by `orderId` + handle server `409` gracefully |
| **Return item qty > ordered** | Max stepper capped at ordered quantity | Zod + UI bounds |
| **Missing/broken product images** | Show clean Farmilky placeholder SVG (never invisible `opacity-0` card or `placehold.co`) | `onError` handler sets `failed = true` → local fallback asset |
| **Browser back/forward & refresh** | Filters, pagination, search, active tabs survive refresh | Store catalog/list state in URL search params |
| **Mobile viewport (320px–430px)** | No horizontal overflow, `>= 44px` tap targets, sticky bar respects `env(safe-area-inset-bottom)` | Responsive layout audit at 320, 375, 390, 768, 1024, 1440 |

---

## 10. Security, Accessibility and Performance Requirements

### 10.1 Security Requirements

**Backend Prerequisites (`farmilky-engine` — P0 before launch):**
1. Add `assertOwnerOrAdmin` to `pauseSubscription`, `resumeSubscription`, `cancelSubscription`, `skipDeliveryDate`, `unskipDeliveryDate`, `setVacation`, `cancelVacation`, `cancelScheduledChange` in `src/modules/subscriptions/subscription.service.ts`.
2. Add `deliveryOrAdmin` middleware to `POST /api/subscriptions/:id/delivery-outcome` and `POST /api/subscriptions/:id/mark-delivered` in `src/modules/subscriptions/subscription.routes.ts:269-283` (plus role check inside service).
3. Fix `deleteCookie` flags in `src/modules/users/user.controller.ts:75-76` to match `baseCookieOptions()` (`secure`, `sameSite`).
4. Add HTML escaping in `src/modules/upi/upi.routes.ts:38` and validate `amount` as positive finite number.
5. Mask raw `err?.message` on unhandled `500` responses in `src/shared/middleware/errorHandler.ts:37` when `NODE_ENV === 'production'`.
6. Read `cf-connecting-ip` in `src/shared/middleware/rateLimiter.ts` and add rate limits to `/api/tenants/register`, `/api/orders`, `/api/cart`, `/api/subscriptions`, `/api/returns`, `/api/complaints`.
7. Add `ALLOWED_ORIGINS` entry for customer site if cross-origin (not required when using same-origin Worker Service Binding proxy, though recommended for staging).
8. Add `Origin` / CSRF verification middleware for cookie-authenticated state-changing requests.
9. Fix `idempotency` middleware to honor client `Idempotency-Key` header with persistent/atomic lock (when Redis/Upstash enabled).
10. Re-check `isAvailable` on `POST /api/cart/add` and `POST /api/orders`, enforce `.max(100)` on `PUT /api/cart/update`, validate `deliveryDate >= today`, `startDate >= today`, `areaId` tenant ownership, and `complaint.referenceId` ownership.

**Frontend Security Requirements:**
1. Zero PII in `localStorage` (only non-sensitive guest cart `{ productId, variantId, quantity }` & non-sensitive preferences).
2. Strict `getSafeRedirectPath()` preventing open redirects on `/login` and `/signup`.
3. Never render raw HTML (`dangerouslySetInnerHTML`, `innerHTML`) or execute `eval`.
4. Never ship admin API endpoints (`createProduct`, `getAllOrders`, `updateOrderStatus`) in customer bundle.
5. Remove external third-party tracking/calls: remove `placehold.co`, stop calling public Nominatim directly with user GPS coords (proxy via backend or user enters text).
6. Anchor maps-link URL validation to exact hostnames (`maps.app.goo.gl`, `goo.gl/maps`, `www.google.com/maps`, `maps.google.com`).
7. Security response headers set via `public/_headers` for Cloudflare Static Assets HTML/JS/CSS responses (and mirrored on Worker-proxied paths if needed): `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
8. Never log tokens, full errors, or user payloads to `console.error` in production; hide internal staff metadata (`recordedBy`).
9. Validate `.env.example` contains placeholders only; never commit secrets or put server-only keys in `VITE_*`.

### 10.2 Accessibility Requirements (WCAG 2.2 AA)

- **Color Contrast:** Minimum `4.5:1` for normal text, `3:1` for large text & UI controls/borders. Verify `#2E5A38`, `#B85000`, `#5F6B63`, footer links, and all status badges with automated axe checks.
- **Semantic Structure:** One visible `<h1>` per page (including mobile logged-out `/cart`), proper heading hierarchy, `<header>`, `<nav aria-label>`, `<main id="main-content">`, `<footer>`, skip link.
- **Form Accessibility:** 100% explicit `<label htmlFor>` + `id`, `aria-invalid`, `aria-describedby` linking errors/helper text, `autoComplete` attributes (`tel`, `name`, `email`, `current-password`, `new-password`, `street-address`, `postal-code`).
- **Keyboard & Focus Management:**
  - Accessible dialogs/drawers (`Navbar` mobile drawer, `SettingsDrawer`, `ConfirmDialog`, `ReturnRequestDialog`): `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, **focus trap**, **Escape closes**, restore focus to trigger, body scroll lock.
  - Sort dropdown uses native `<select>` or accessible `<button>`/`listbox` with arrow keys & Escape.
  - Accordions (`MyInvoices`) set `aria-expanded` + `aria-controls`; tabs (`SubscriptionDetail`) implement `aria-controls`, `role="tabpanel"`, arrow-key nav.
  - Hidden controls (`Layout` scroll-to-top) set `tabIndex={-1}` / `aria-hidden="true"` when invisible.
- **Screen Readers:** `aria-live="polite"` for cart updates/toast alerts/status counts; `aria-hidden="true"` on decorative icons; meaningful `alt` text on product images (`""` on decorative visuals); text labels accompanying color-coded Due/Advance balances.
- **Touch & Motion:** Minimum `44×44px` interactive targets; respect `prefers-reduced-motion: reduce` across CSS AND JS (`CartBadge`, `ScrollToTop`, smooth scrolls).

### 10.3 Performance Targets & Optimization Strategy

| Metric | Target | Strategy |
|---|---|---|
| **LCP (Mobile 4G)** | `<= 2.5s` | Eager load hero & product detail images (`loading="eager"`, `fetchPriority="high"`), convert `farmer.png` (1.42 MB) → WebP/AVIF (< 120 KB), preload key font. |
| **INP** | `<= 200ms` | Avoid heavy synchronous work on render (remove inline `.reverse()`), debounced search w/ AbortSignal, memoize expensive derived calendar grids. |
| **CLS** | `<= 0.1` | Explicit `aspect-[4/3]` / `aspect-square` containers on all product/hero images; matching skeleton heights. |
| **Initial JS Bundle** | `<= 180 KB` gzipped | Route-level `React.lazy()`, Vite `manualChunks` (`vendor`, `query`, `forms`), remove `react-leaflet`, lazy-load `leaflet` only in map picker modal, no Redux Toolkit overhead. |
| **Asset Weight** | Zero images > 200 KB | Replace `farmer.png` (1.42 MB) with responsive WebP/AVIF `srcSet`; delete unused `fresh-milk.jpg`, `logo.svg`, `react.svg`; serve R2 images via immutable cached `/api/upload/image/serve`. |
| **Network Efficiency** | Zero redundant calls | Remove 3 wasted `limit=1` queries on `/order`, skip passbook query when not on tab, guard `GET /api/products/:id` with `enabled`, use `keepPreviousData` on pagination, fix Leaflet double-tile mount. |

---

## 11. Comprehensive Testing Strategy

### 11.1 Test Pyramid & Tooling

| Layer | Tooling | Location | Focus |
|---|---|---|---|
| **Unit Tests** | Vitest | `src/__tests__/unit/` | `date.ts` (IST boundary 00:00–05:30!), `currency.ts` (Due/Advance formatting), `redirect.ts` (open redirect vectors), `media.ts` (R2 proxy URLs), Zod schemas (phone, password, qty decimals, custom days, vacation range), guest cart merge planner, `api-client.ts` (refresh mutex, timeout, error mapping, blob download). |
| **Component Tests** | Vitest + React Testing Library + `@testing-library/user-event` | `src/__tests__/components/` | `QuantityStepper`, `ProductCard` (broken image, unavailable, variant switching), `BalancePill` (text+color), `ConfirmDialog` & `Sheet` (Escape, focus trap), `OrderReturnDialog` (24h, item qty cap), `SubscriptionForm` (multi-slot, custom days), `Navbar` (phone-only user, `/my-invoices` link). |
| **Integration Tests** | Vitest + RTL + MSW | `src/__tests__/integration/` | Full page flows with realistic `farmilky-engine` JSON envelopes: login/refresh/logout (including offline logout), catalog filter/pagination + AbortSignal, guest cart → login merge, checkout double-submit & `409` stock conflict, subscription pause/skip/vacation rollback on error, passbook month+year pairing, invoice detail & PDF blob error handling. |
| **Backend Contract / Security Tests** | Vitest (in `farmilky-engine`) | `farmilky-engine/src/__tests__/integration/` | Cross-customer subscription IDOR tests (must return `403`!), customer calling `delivery-outcome`/`mark-delivered` (must return `403`!), logout cookie flags, `422` validation errors, `cart` + `order` `isAvailable` checks. |
| **E2E Critical Journeys** | Playwright | `e2e/` | Against local `farmilky-engine` + seeded test tenant + test DB (dedicated test env only!): (1) Browse → Guest cart → Signup → Checkout → Order Success → Cancel; (2) Login → Multi-slot Subscribe → Skip Tomorrow (IST!) → Vacation → Cancel; (3) Delivered Order → Item Return Request; (4) Passbook filter → Invoice detail → PDF download (Node runtime); (5) Raise Complaint linked to order; (6) Expired token mid-checkout recovery. |
| **Accessibility** | `@axe-core/playwright` + manual keyboard/SR | `e2e/a11y.spec.ts` | Automated WCAG 2.2 AA scan across all major routes at desktop & mobile viewports; manual VoiceOver/NVDA spot check on drawer/modals/tabs. |
| **Responsive & Perf** | Playwright viewports + Lighthouse CI | `e2e/responsive.spec.ts` | Horizontal overflow check at `320px`, `375px`, `390px`, `768px`, `1024px`, `1440px`; Lighthouse mobile targets (`Perf >= 85`, `A11y >= 95`, `Best Practices >= 95`, `SEO >= 90`). |

### 11.2 Automated vs Manual Verification

- **Automated (CI Gate):** `npm run typecheck`, `npm run lint`, `npm run build`, Vitest unit/component/integration suites, Playwright critical E2E journeys (mocked or staging test tenant), `@axe-core/playwright` scans, bundle size budget check.
- **Manual QA Checklist:** Real iOS Safari (safe-area inset, keyboard viewport push, cookie persistence, input zoom check), real Android Chrome (UPI `intent://` deep link handoff from invoice), slow 3G throttling UX feel, screen reader walkthrough of `SettingsDrawer` and `Checkout`, live Cloudflare Worker proxy test (`run_worker_first` + cookie domain behavior).

### 11.3 Test Data & Mocking Requirements

- Seeded test tenant (`slug: test-farm`), active customer A (with email) & customer B (phone-only, no email) to verify isolation & phone-only UI.
- Products covering: Milk (multiple variants, fractional sub), Ghee (discounted price), Paneer (out of stock), Curd (unavailable `isAvailable: false`).
- Pre-existing orders in all 4 statuses (`placed`, `confirmed`, `delivered` within 24h, `delivered` > 24h, `cancelled`), 1 active single-slot + 1 active multi-slot + 1 paused subscription, 2 monthly invoices (`sent`, `paid`), mixed passbook entries, 1 active complaint, 1 active return.
- Mock `farmilky-engine` envelope helper strictly mirroring real Zod outputs (never hand-invent flat mock shapes!).

---

## 12. Phased Implementation Roadmap

> **Approval-Gated Rule:** Work on **only one approved phase at a time**. Do **not** begin the next phase automatically. Stop at the end of every phase, provide the required end-of-phase report (see Project Tracking Dashboard), and wait for explicit approval.  
> **First Task After Plan Approval:** Complete and verify **Phase 1 only**.  
> **Backend Separation Rule:** All `farmilky-engine` edits belong exclusively in **Phase 0** and require separate explicit approval. Never silently modify `farmilky-engine`, `farmilky-console`, or `outdated-repos/frontend`.

---

### Phase 0 — Backend Prerequisites & Security Decisions (`farmilky-engine`)

- **Status:** `Blocked` *(tracked separately — requires explicit backend approval before edits)*
- **Objective:** Close P0 security vulnerabilities, contract bugs, and high-value API decisions in `farmilky-engine` before live customer launch.
- **Exact Features & Scope:** Targeted security, correctness, and optional customer-projection endpoints in `farmilky-engine/` only (do not touch unrelated admin/wholesale modules).
- **Tasks & Implementation Order:**
  1. **(P0 Security)** Add `deliveryOrAdmin` middleware to `POST /api/subscriptions/:id/delivery-outcome` and `POST /api/subscriptions/:id/mark-delivered` (`src/modules/subscriptions/subscription.routes.ts:269-283`) + role check inside service.
  2. **(P0 Security)** Add `assertOwnerOrAdmin(sub, requesterId, isAdmin)` in `pauseSubscription`, `resumeSubscription`, `cancelSubscription`, `skipDeliveryDate`, `unskipDeliveryDate`, `setVacation`, `cancelVacation`, `cancelScheduledChange` (`subscription.service.ts`).
  3. **(P0 Security)** Match `deleteCookie` options (`secure`, `sameSite`) to `baseCookieOptions()` in `src/modules/users/user.controller.ts:75-76`.
  4. **(P1 Security & Correctness)** Escape `tenant.name` & `upiUrl`, validate `amount` > 0, and fix malformed double `pay?` Android intent redirect (`intent://pay?pay?pa=...`) in `src/modules/upi/upi.routes.ts:38,56`.
  5. **(P1 Security)** Mask raw `err?.message` on unhandled `500`s in production (`src/shared/middleware/errorHandler.ts:37`).
  6. **(P1 Security)** Read `cf-connecting-ip` in `rateLimiter.ts`; add rate limits to `/api/tenants/register`, `/api/orders`, `/api/cart`, `/api/subscriptions`, `/api/returns`, `/api/complaints`.
  7. **(P1 Integrity)** Check `isAvailable` in `POST /api/cart/add` & `POST /api/orders`; cap `updateItemSchema.quantity` at `100`; tighten `createReturnSchema.items[].quantity` to `.int().positive()`; validate IST `deliveryDate >= today` / `startDate >= today`; verify `areaId` tenant ownership & `complaint.referenceId` ownership; include `customer` in `downloadMyInvoicePDFController`.
  8. **(P1 Infra)** Add `Origin`/CSRF validation for cookie-authenticated mutations; confirm `ALLOWED_ORIGINS` for staging previews if non-proxied; decide Upstash Redis usage for cross-isolate rate limits & idempotency.
  9. **(P1 Decisions — Optional New APIs):** See §13 Backend Dependency & Approval Tracker (`GET /api/tenants/public/:slug`, `/api/users/addresses`, `/api/areas/check`, `/api/holidays/upcoming`, `schedule-change`, `whatsappOptIn`, `totalDue`, `customer_prices` catalog projection, Workers PDF strategy).
  10. **(P1 Auth Polish)** Case-insensitive email lookup, soft-delete-safe partial unique index, return `tenant` summary on `POST /api/users/login`.
- **Files / Modules Affected:** `farmilky-engine/src/modules/{subscriptions,users,upi,cart,orders,returns,complaints,invoices}/`, `src/shared/middleware/{errorHandler,rateLimiter}.ts`, `wrangler.toml`.
- **Dependencies:** None (runs independently of FE Phases 1–5; hard gate before Phase 8 production launch & Phase 12 cutover).
- **Backend API Requirements:** Authoritative contract freeze for `farmilky-web`.
- **Business Decisions / Blockers:** Approval to edit `farmilky-engine`; PDF strategy on Workers (§16 #4); scope of optional v1 endpoints (§16 #5).
- **Tests Required:** Vitest integration tests proving cross-customer `403` on all subscription mutations and `delivery-outcome`/`mark-delivered`; `409`/`422` tests for `isAvailable`, cart cap, integer return qty, past dates; logout `Set-Cookie` deletion flags; Android UPI `intent://pay?pa=...` redirect test.
- **Commands That Must Pass:** `npm run build && npm test` inside `farmilky-engine/`.
- **Acceptance Criteria:** Zero P0 security holes open; API contracts documented and frozen.
- **Explicit Completion Criteria (DoD):** All P0 tests green on target `farmilky-engine` branch/environment and explicitly signed off. *(Priority: P0 — Hard Launch Blocker.)*

---

### Phase 1 — Project Foundation and Tooling

- **Status:** `Verified` *(2026-12-22 — `typecheck=0`, `lint=0`, `test=0` [3/3], `build=0`; awaiting explicit approval to start Phase 2)*
- **Objective:** Finish the independent `farmilky-web/` project foundation so it installs cleanly, builds, lints, typechecks, and runs a smoke test.
- **Exact Features & Scope:** Tooling, environment validation, brand fallback config, minimal runnable app shell, test harness, Worker config dry-run. **No product/auth/API features yet.**
- **Tasks & Implementation Order:**
  1. *(Already on disk — verify)* `package.json`, `tsconfig*.json`, `vite.config.ts` (port `5174`, `/api` & `/pay/upi` dev proxy), `vitest.config.ts`, `eslint.config.js`, `wrangler.toml`, `worker/index.ts`, `public/_headers`, `public/logo.svg`, `public/product-placeholder.svg`, `public/images/{hero.jpg,milk.jpg}`, `index.html`, `.env.example`, `.gitignore`.
  2. Stop/resolve stalled `npm install` (`task-110`) and run clean `npm install` in `farmilky-web/` (outside sandbox if registry access is required) to generate `node_modules/` and `package-lock.json`.
  3. Initialize `farmilky-web` Git repo **only if desired** (ask before creating commits — never commit automatically).
  4. Decide whether to add `noUncheckedIndexedAccess: true` in `tsconfig.app.json` (currently matches `farmilky-console`).
  5. Create `src/config/env.ts` (validates `VITE_API_BASE_URL` and `VITE_TENANT_SLUG`, neutralizing `http://localhost:4000` to `''` in `PROD` matching `farmilky-console`) and `src/config/brand.ts` (env-backed fallback contact/hours/brand name — no unverified claims!).
  6. Create minimal `src/styles/index.css` (`@import "tailwindcss";`), `src/main.tsx`, `src/app.tsx` (clean placeholder landing confirming `farmilky-web` boots), and `src/vite-env.d.ts`.
  7. Create `src/__tests__/setup.ts` (`@testing-library/jest-dom`) and `src/__tests__/smoke.test.tsx`.
  8. Run verification commands and fix any TypeScript, ESLint, Vite, or Vitest issues.
- **Files / Modules Expected:**
  - *Create:* `src/config/env.ts`, `src/config/brand.ts`, `src/styles/index.css`, `src/main.tsx`, `src/app.tsx`, `src/vite-env.d.ts`, `src/__tests__/setup.ts`, `src/__tests__/smoke.test.tsx`, `package-lock.json`.
  - *Verify existing:* all 18 scaffolded files listed in Verified Current Implementation Status.
- **Dependencies:** None (first implementation phase).
- **Backend API Requirements:** None.
- **Business Decisions / Blockers:** Confirm `npm install` network execution outside sandbox; optional confirmation of official brand contact/hours env defaults (§16 #3).
- **Tests Required:** Smoke Vitest render test + `env.ts` unit test (dev vs prod base URL resolution & default tenant slug).
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` (and optionally `npx wrangler deploy --dry-run --outdir .wrangler-dist` if Wrangler is installed/available).
- **Acceptance Criteria:** App compiles, serves via Vite dev server, builds cleanly to `dist/`, passes lint/typecheck/tests, contains zero assets > 200 KB in `public/`.
- **Explicit Completion Criteria (DoD):** All 4 checks exit `0`, end-of-phase report delivered, and user approves Phase 2.

---

### Phase 2 — Design System and Core UI

- **Status:** `Verified` *(2026-12-22 — `typecheck=0`, `lint=0`, `test=0` [21/21], `build=0`; awaiting explicit approval to start Phase 3)*
- **Objective:** Build the warm Farmilky consumer design tokens, core IST/currency/media/security utilities, and WCAG 2.2 AA reusable UI primitives + responsive shell.
- **Exact Features & Scope:** Design tokens, typography, core pure utilities, reusable UI/feedback/data/layout components. **No API calls or feature pages yet.**
- **Tasks & Implementation Order:**
  1. Create `src/styles/tokens.css` & `src/styles/globals.css` (`#2E5A38` forest, `#B85000` accessible burnt amber, `#F8F4EE` cream, `#1C241E` / `#5F6B63` text, semantics, `Plus Jakarta Sans` + `Fraunces`, `tabular-nums`, `:focus-visible`, `safe-bottom`, `prefers-reduced-motion`).
  2. Build core utilities (`src/lib/`): `date.ts` (`todayIST`, `addDaysIST`, `isPastIST`, `formatDateIN`, `formatDateTimeIN` — zero `toISOString().split('T')[0]`), `currency.ts` (`formatINR`, `describeBalance`), `media.ts` (`getImageUrl` R2 proxy + fallback), `redirect.ts` (`getSafeRedirectPath`), `resolver.ts` (`typedZodResolver` for Zod v4), `utils.ts` (`cn`, `unwrapData`, `normalizePaginated`, `titleCase`).
  3. Build accessible primitives (`src/components/ui/`): `Button`, `Input`, `Textarea`, `Select`, `Label`, `FormField` (`htmlFor`, `aria-invalid`, `aria-describedby`), `Badge`, `Card`, `Skeleton`, `Spinner`, `Tabs` (arrow-key nav, `aria-controls`, `tabpanel`), `Dialog` & `Sheet` (focus trap, Escape, focus return, scroll lock, `aria-modal`).
  4. Build feedback & data components (`src/components/feedback/`, `data/`): `ErrorBoundary`, `EmptyState`, `ErrorState` (w/ retry), `ConfirmDialog` (replaces `window.confirm`), `OfflineBanner`, `Pagination`, `StatusBadge` (all engine enums), `BalancePill` (text + icon + INR), `QuantityStepper` (min/max/step/disabled lock), `PriceDisplay`.
  5. Build layout shell (`src/components/layout/`): `AppShell`, `Navbar` (with Cart badge slot, Account menu including `/my-invoices`), `MobileDrawer` (accessible focus trap + Escape), `Footer` (WCAG AA contrast on `#2E5A38`, config-driven contact/hours), `ScrollToTop` (reduced-motion aware, hidden `tabIndex={-1}`), `Breadcrumbs`, `StickyActionBar`.
- **Files / Modules Expected:** `src/styles/{tokens.css,globals.css}`, `src/lib/{date,currency,media,redirect,resolver,utils}.ts`, `src/components/{ui,feedback,data,layout}/*`, unit & component tests under `src/__tests__/{unit,components}/`.
- **Dependencies:** Phase 1 `Verified` + user approval.
- **Backend API Requirements:** None.
- **Business Decisions / Blockers:** Confirm brand palette choice (§16 #2 — warm organic vs emerald) and official delivery hours/contact info (§16 #3).
- **Tests Required:** Unit tests for `date.ts` (including 00:30 IST boundary), `currency.ts` (`-150`, `0`, `250.5`), `redirect.ts` (open redirect vectors), `media.ts`, `utils.ts`; component tests for `Dialog`/`Sheet` Escape + focus trap, `Tabs` keyboard nav, `QuantityStepper`, `BalancePill`, `ConfirmDialog`.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Acceptance Criteria:** Zero unlabelled form controls, zero `window.confirm`, zero failing contrast tokens, full reduced-motion support.
- **Explicit Completion Criteria (DoD):** All unit/component tests + checks pass, UI shell verified responsive, end-of-phase report delivered, user approves Phase 3.

---

### Phase 3 — API Client and Data Architecture

- **Status:** `Verified` *(2026-12-23 — `typecheck=0`, `lint=0`, `test=0` [33/33], `build=0`; awaiting explicit approval to start Phase 4)*
- **Objective:** Implement the typed `farmilky-engine` HTTP client, single-flight token refresh mutex, error normalization, TanStack Query setup, and shared backend-aligned TypeScript types.
- **Exact Features & Scope:** Transport, query infrastructure, and domain types. **No feature pages yet.**
- **Tasks & Implementation Order:**
  1. Define `src/types/` mirroring exact `farmilky-engine` Zod/Drizzle shapes (`common.ts`, `user.ts`, `product.ts`, `cart.ts`, `order.ts`, `subscription.ts`, `payment.ts`, `invoice.ts`, `return.ts`, `complaint.ts`, `contact.ts`).
  2. Implement `src/lib/api-client.ts`: `API_BASE_URL` resolution, `credentials: 'include'`, `AbortController` timeouts (`15s` JSON, `30s` blob), composable `signal`, query builder dropping null/undefined/`''`, normalized `ApiError { status, message, code?, fieldErrors?, isNetworkError, isTimeout }`, **single-flight `POST /api/users/refresh` mutex + 1 retry** (skipping `/login`, `/register`, `/refresh`, `/logout`), `auth:unauthorized` event, `downloadBlob()`, optional `Idempotency-Key` header helper.
  3. Implement `src/lib/query-client.ts` (`staleTime: 60s`, `gcTime: 10m`, `refetchOnWindowFocus: false`, skip retries on `401/403/404/422`) and `src/lib/query-keys.ts` (hierarchical factory for all domains).
  4. Wire `QueryClientProvider`, `Toaster` (`sonner`), `ErrorBoundary`, and `OfflineBanner` into `src/app.tsx`.
- **Files / Modules Expected:** `src/types/*`, `src/lib/{api-client,query-client,query-keys}.ts`, `src/app.tsx`, `src/__tests__/unit/api-client.test.ts`.
- **Dependencies:** Phase 1 & Phase 2 `Verified` + user approval.
- **Backend API Requirements:** Verified contracts from §4 (`{ success, data, meta }`, `422` `ZodIssue[]`, `/api/users/refresh`).
- **Business Decisions / Blockers:** None (types reflect current `farmilky-engine` contracts).
- **Tests Required:** Unit tests (mocked `fetch`) for envelope unwrapping, 5 concurrent `401`s triggering **only 1** refresh request, refresh failure dispatching `auth:unauthorized`, `422` issue extraction, timeout abort, malformed JSON handling, `downloadBlob()` triggering refresh on `401`.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Acceptance Criteria:** Zero raw `fetch()` calls outside `api-client.ts`; all refresh/error/timeout tests green.
- **Explicit Completion Criteria (DoD):** All tests + checks pass, end-of-phase report delivered, user approves Phase 4.

---

### Phase 4 — Authentication and Account Bootstrap

- **Status:** `Verified` *(2026-12-23 — `typecheck=0`, `lint=0`, `test=0` [41/41], `build=0`; awaiting explicit approval to start Phase 5)*
- **Objective:** Implement phone-first customer authentication, cookie session restoration, route guards, and guaranteed logout cleanup.
- **Exact Features & Scope:** `/login`, `/signup` (streamlined 1-step — no bloated map step), `AuthProvider`, `AuthGuard`, `GuestOnlyGuard`, Navbar/Drawer account state.
- **Tasks & Implementation Order:**
  1. Create `src/features/auth/schemas.ts` (Indian 10-digit phone `/^[6-9]\d{9}$/`, optional email, password min 8 + uppercase + digit, `emailOrPhone`).
  2. Create `src/features/auth/api.ts` (`POST /api/users/login` w/ `tenantSlug`, `POST /api/users/register` w/ `tenantSlug`, `POST /api/users/logout`, `GET /api/users/profile`, `PUT /api/users/profile`).
  3. Create `src/features/auth/auth-provider.tsx` (boot via `GET /api/users/profile` — **zero PII in `localStorage`**, listen to `auth:unauthorized`, `isBootstrapping` state, `logout()` guarantees cleanup in `finally` + `queryClient.clear()`).
  4. Create `auth-guard.tsx` (skeleton during bootstrap, redirect to `/login?from=<safePath>`) and `guest-only-guard.tsx`.
  5. Build `login-page.tsx` (phone/email + password toggle, inline `401`/`429` errors, safe redirect via `getSafeRedirectPath`, honest WhatsApp/support password-help link) and `signup-page.tsx` (1-step form + live password rule checklist + `409` field-level mapping linking to `/login`).
  6. Wire `AuthProvider` into `src/app.tsx` & `src/routes.tsx`, connect `Navbar`/`MobileDrawer` (`user.email ?? user.phone` fallback + awaited logout → `/`).
- **Files / Modules Expected:** `src/features/auth/{api,schemas,auth-provider,auth-guard,guest-only-guard,login-page,signup-page}.ts(x)`, `src/routes.tsx`, `src/components/layout/{navbar,mobile-drawer}.tsx`, `src/__tests__/integration/auth.test.tsx`.
- **Dependencies:** Phase 2 & Phase 3 `Verified` + user approval.
- **Backend API Requirements:** `POST /api/users/{register,login,refresh,logout}`, `GET /api/users/profile`. *(Note: `deleteCookie` bug fix belongs in Phase 0.)*
- **Business Decisions / Blockers:** No forgot-password/OTP in backend (tracked in §13).
- **Tests Required:** Integration tests for login (phone & email), signup (with/without email), `409` conflict, reload session bootstrap (no redirect flicker), open-redirect rejection (`//evil.com`), offline/500 logout cleanup, phone-only Navbar rendering.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Acceptance Criteria:** Zero dead signup code, zero PII in `localStorage`, safe redirects, clean logout even when offline.
- **Explicit Completion Criteria (DoD):** All tests + checks pass, end-of-phase report delivered, user approves Phase 5.

---

### Phase 5 — Homepage and Product Discovery

- **Status:** `Verified` *(2026-12-23 — `typecheck=0`, `lint=0` [0 errors, 0 warnings], `test=0` [45/45], `build=0`; awaiting explicit approval to start Phase 6)*
- **Objective:** Build the public storefront experience (`/`, `/why-farmilky`, `/contact`, `/order`, `/product/:id`) backed by live `farmilky-engine` product data.
- **Exact Features & Scope:** Homepage with live featured products, brand story + FAQ, contact form, URL-synced catalog search/filter/sort/pagination, product detail page, `ProductCard`, `ProductSkeleton`.
- **Tasks & Implementation Order:**
  1. Create `src/features/catalog/api.ts` (`GET /api/products?slug=&availability=available&category=&search=&page=&limit=`, `GET /api/products/:id?slug=`) and hooks.
  2. Build `ProductCard` & `ProductSkeleton` (R2 proxy via `getImageUrl`, `onError` → `/product-placeholder.svg`, variant selector checking base & variant `discountedPrice`, `isAvailable === true`, pending-locked qty controls placeholder wired in Phase 6).
  3. Build `src/features/home/home-page.tsx` (optimized `/images/hero.jpg` w/ `fetchPriority="high"`, dual CTAs, **live 4-product grid**, 3-step How It Works, subscription benefits strip, verified pillars — no fabricated metrics/prices).
  4. Build `why-farmilky-page.tsx` (uses optimized `/images/milk.jpg`, verified story, accessible FAQ accordion) and `contact-page.tsx` + `contact-api.ts` (`POST /api/contact` w/ `tenantSlug`, trim validation, `429` friendly message, config-driven contact info).
  5. Build `catalog-page.tsx` (URL-synced `?q=&category=&sort=&page=` via `useSearchParams`, debounced search with immediate clear on reset, engine categories `milk|ghee|paneer|curd|butter|cheese|other`, accessible native `<select>` sort, `keepPreviousData` pagination — zero wasted `limit=1` count queries!).
  6. Build `product-detail-page.tsx` (eager LCP image w/ fallback, variant chips, strict availability check, breadcrumb, `Start Daily Subscription` link preserving `?productId=&variantId=`, retry error state).
  7. Add `NotFoundPage` (`*`) and wire all public routes in `src/routes.tsx`.
- **Files / Modules Expected:** `src/features/home/*`, `src/features/catalog/*`, `src/components/feedback/not-found-page.tsx`, `src/routes.tsx`, `src/__tests__/integration/{catalog,contact}.test.tsx`.
- **Dependencies:** Phase 2 & Phase 3 `Verified` + user approval.
- **Backend API Requirements:** `GET /api/products`, `GET /api/products/:id`, `POST /api/contact`. *(Optional future enhancement: `GET /api/tenants/public/:slug` & `customer_prices` catalog projection.)*
- **Business Decisions / Blockers:** Approved delivery hours, contact info, and marketing copy (§16 #3).
- **Tests Required:** Integration tests for live homepage rendering, URL-synced catalog search/filter/reset (no stale debounce), `AbortSignal` handling, `ProductDetail` `isAvailable: false` / `undefined` / `404` states, broken image fallback, Contact `429` rate limit.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Acceptance Criteria:** Zero hardcoded prices/claims on `/`; zero `limit=1` count requests; LCP image eager; filters survive refresh.
- **Explicit Completion Criteria (DoD):** All tests + checks pass, end-of-phase report delivered, user approves Phase 6.

---

### Phase 6 — Cart and Checkout

Split into two independently verifiable subphases: **6A (Cart)** and **6B (Checkout & Confirmation)**.

#### Subphase 6A — Authenticated Cart (`farmilky-engine`-backed)
- **Status:** `Verified` *(2026-12-23 — `typecheck=0`, `lint=0` [0 errors, 0 warnings], `test=0` [49/49], `build=0`; guest cart intentionally NOT faked in `localStorage` per approved contract — awaiting user approval for 6B)*
- **Objective:** Enable frictionless add-to-cart for both guests and signed-in customers with automatic sequential merge on login.
- **Exact Features & Scope:** `GuestCartContext` (`localStorage` validated w/ Zod, cross-tab `storage` sync), `cart/api.ts` (`GET /api/cart`, `POST /add`, `PUT /update`, `DELETE /remove/:productId?variantId=`, `DELETE /clear`), `merge-cart.ts` (sequential `for..of` merge after login with partial failure toast), `cart-page.tsx`, wire `ProductCard`/`ProductDetail`/`Navbar` badge.
- **Backend Constraints & Requirements:** No guest cart API exists in `farmilky-engine`, so guest cart is client-side only; `PUT /api/cart/update` lacks `.max(100)` server-side (enforce `1..100` client-side); `POST /api/cart/add` does not check `isAvailable` (guard client-side + track Phase 0).
- **Tests Required:** Unit tests for guest cart Zod validation & merge planner; integration tests for `DELETE /remove/:productId?variantId=`, sequential merge partial failures, null-safe deleted product rows, `ConfirmDialog` clear cart, mobile visible `<h1>`, `ErrorState` retry.

#### Subphase 6B — Checkout & Order Confirmation
- **Status:** `Verified` *(2026-12-23 — `typecheck=0`, `lint=0` [0 errors, 0 warnings], `test=0` [54/54], `build=0`; awaiting user approval for Phase 7)*
- **Objective:** Safe, validated single-page checkout (`POST /api/orders`) and confirmation page (`/order-success/:id`) with double-submit protection and draft recovery.
- **Exact Features & Scope:** `checkout-page.tsx` (single `<form>` w/ submit inside, required street/city/state + **string** 6-digit `pincode`, IST `deliveryDate >= today`, `deliverySlot`, `paymentMethod: 'COD'`, `billingMode`, `sessionStorage` draft restore across login expiry, double-submit ref lock + `Idempotency-Key`, clear `409 Insufficient stock` recovery); `order-success-page.tsx` (immediate route-state summary so failed confirmation fetch never urges reorder, `refetch()` retry, **variant-safe sequential `Reorder`**).
- **Backend Constraints & Requirements:** No customer address CRUD (`user_addresses` has no API yet), no public pincode serviceability check (`/api/areas` is admin/delivery only), and no online payment gateway — checkout uses manual address entry (optional saved-address slot ready for Phase 0 API), clearly communicates COD / Monthly Ledger, and guards `deliveryDate >= todayIST()` client-side. *(Optional lazy Leaflet map pin picker calling `POST /api/utils/resolve-maps-link` returning `{ lat, lng }` — NO direct public Nominatim calls!)*
- **Files / Modules Expected:** `src/features/cart/*`, `src/features/checkout/*`, `src/routes.tsx`, tests in `src/__tests__/integration/{cart,checkout}.test.tsx`.
- **Dependencies:** Phase 4 & Phase 5 `Verified` + user approval.
- **Business Decisions / Blockers:** Confirm `subscription_ledger` billing visibility (§16 #6), optional address CRUD / serviceability API priority (§16 #5), optional map pin picker need.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Acceptance Criteria:** Guests add items without login; login merges sequentially without dropping variants; orders submit once with IST date & string pincode; zero crashes on deleted items.
- **Explicit Completion Criteria (DoD):** All 6A & 6B tests + checks pass, end-of-phase report delivered, user approves Phase 7.

---

### Phase 7 — Orders and Returns

- **Status:** `Verified` *(2026-12-23 — `typecheck=0`, `lint=0` [0 errors, 0 warnings], `test=0` [59/59], `build=0`; awaiting user approval for Phase 8)*
- **Objective:** Deliver accurate order history, detail timeline, self-service cancellation, reorder, and compliant item-level return requests.
- **Exact Features & Scope:** `/my-orders`, `/my-orders/:id`, `CancelOrderDialog`, `ReturnRequestDialog`, existing return status card.
- **Tasks & Implementation Order:**
  1. Create `src/features/orders/api.ts` (`GET /api/orders`, `GET /api/orders/:id`, `PUT /api/orders/:id/cancel`) and `src/features/returns/api.ts` (`POST /api/returns`, `GET /api/returns/my`).
  2. Build `my-orders-page.tsx` (status tabs `placed|confirmed|delivered|cancelled`, URL-synced filters/pagination, concise cards matching list payload without assuming `items[]`).
  3. Build `order-detail-page.tsx` (status stepper timeline, items table w/ `unitPrice`/`quantity`/`lineTotal`, address, `attempts` log, accurate payment status — never `"Total Paid"` on unpaid COD!, `CancelOrderDialog` w/ reason for `placed`/`confirmed`, variant-safe sequential `Reorder`, `Raise Complaint` deep link).
  4. Build `return-request-dialog.tsx` (enabled for `delivered` within return window & no active return from `GET /api/returns/my`; **per-item checkbox + integer qty stepper <= ordered qty**; labelled `reason`).
- **Files / Modules Expected:** `src/features/orders/*`, `src/features/returns/*`, `src/routes.tsx`, `src/__tests__/integration/orders-returns.test.tsx`.
- **Dependencies:** Phase 4 & Phase 6 `Verified` + user approval.
- **Backend API Requirements:** `GET /api/orders`, `GET /api/orders/:id`, `PUT /api/orders/:id/cancel`, `POST /api/returns`, `GET /api/returns/my`. *(Note: `search` param is silently ignored by engine; return `quantity` schema should be tightened in Phase 0.)*
- **Business Decisions / Blockers:** None (24h default window handled via server `409` message if exceeded).
- **Tests Required:** Integration tests for status filtering, cancel state transition & `409` handling, item-level return validation (`items` min 1, integer qty <= ordered), already-returned suppression, accurate COD label, variant-safe reorder.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Acceptance Criteria:** Zero missing fields vs engine contracts; zero `placehold.co`; full retry/error coverage.
- **Explicit Completion Criteria (DoD):** All tests + checks pass, end-of-phase report delivered, user approves Phase 8.

---

### Phase 8 — Subscription Management

Split into two independently verifiable subphases: **8A (Create & List)** and **8B (Detail & Controls)**.

> **Security Gate:** Live production mutations in 8B **must not launch** until Phase 0 P0 ownership & role fixes (`subscription.service.ts` + `subscription.routes.ts`) are deployed and verified!

#### Subphase 8A — Subscribe Builder & Subscription List
- **Status:** `Verified` *(2026-12-23 — `typecheck=0`, `lint=0` [0 errors, 0 warnings], `test=0` [11/11 files, 63/63 tests], `build=0`; awaiting user approval for Phase 8B)*
- **Objective:** Enable multi-slot, fractional-quantity subscription creation and clean list browsing.
- **Implemented Files:** `src/features/subscriptions/{subscription-schemas.ts,subscription-api.ts,subscription-hooks.ts,subscription-skeleton.tsx,subscription-card.tsx,subscription-list-page.tsx,subscription-create-page.tsx}`, routes `/subscriptions` and `/subscriptions/new` in `src/app.tsx`, and integration tests in `src/__tests__/integration/subscriptions.test.tsx`.
- **Verified Endpoints:** `GET /api/subscriptions` (unpaginated array), `POST /api/subscriptions` (`productId`, optional `variantId`, `quantityPerDelivery >= 0.001`, `deliverySlot` / `deliverySlots`, `deliverySchedule`, `customDays`, `startDate`, optional `areaId`).

#### Subphase 8B — Subscription Detail, Skipping, Vacations & Lifecycle
- **Status:** `Verified` *(2026-12-23 — BE-1 & BE-2 re-audited and verified fixed in `farmilky-engine`; `typecheck=0`, `lint=0` [0 errors, 0 warnings], `test=0` [11/11 files, 63/63 tests], `build=0`; awaiting user approval for Phase 9)*
- **Implemented Files:** `src/features/subscriptions/{subscription-delivery-history.tsx,subscription-skip-panel.tsx,subscription-lifecycle-controls.tsx,subscription-detail-page.tsx}`, extended `subscription-api.ts`, `subscription-hooks.ts`, `subscription-schemas.ts`, `src/types/subscription.ts`, `subscription-card.tsx` (`Manage →` link), and `/subscriptions/:subscriptionId` route in `src/app.tsx`.
- **Verified Backend Endpoints:** `GET /api/subscriptions/:id`, `PUT /api/subscriptions/:id/pause`, `PUT /api/subscriptions/:id/resume`, `PUT /api/subscriptions/:id/cancel`, `PUT /api/subscriptions/:id/skip`, `PUT /api/subscriptions/:id/unskip`, `PUT /api/subscriptions/:id/vacation`, `DELETE /api/subscriptions/:id/vacation`.
- **Files / Modules Expected:** `src/features/subscriptions/*`, `src/routes.tsx`, tests in `src/__tests__/integration/subscriptions.test.tsx`.
- **Dependencies:** Phase 4 & Phase 5 `Verified` + user approval. *(Phase 0 P0 fixes mandatory before prod launch.)*
- **Backend API Requirements:** `POST /api/subscriptions`, `GET /api/subscriptions`, `GET /api/subscriptions/:id`, `PUT /api/subscriptions/:id`, `PUT /pause`, `PUT /resume`, `PUT /cancel`, `PUT /skip`, `PUT /unskip`, `PUT/DELETE /vacation`. *(Note: `schedule-change` is admin-only; holidays endpoint missing — see §13.)*
- **Business Decisions / Blockers:** Subscription cutoff policy (§16 #7); whether customer `schedule-change` should be re-added in backend (§16 #5).
- **Tests Required:** Unit tests for IST date grid generation at 00:30 IST; integration tests for `/subscribe` without `?productId`, multi-slot create & edit guard, exact `YYYY-MM-DD` skip/unskip payloads, vacation validation & preserving form state on server error, `SettingsSheet`/`Tabs` keyboard nav.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Acceptance Criteria:** Zero UTC date shifts; multi-slot & fractional quantities work end-to-end; zero unverified global passbook queries inside subscription tabs.
- **Explicit Completion Criteria (DoD):** All 8A & 8B tests + checks pass, end-of-phase report delivered, user approves Phase 9.

---

### Phase 9 — Passbook and Invoices

Split into two independently verifiable subphases: **9A (Passbook)** and **9B (Invoices & PDF)**.

#### Subphase 9A — Account Balance & Passbook
- **Status:** `Not Started`
- **Objective:** Clear financial ledger with paired month/year filters and unmistakable Due vs Advance Credit vs Settled labeling.
- **Exact Features & Scope:** `src/features/passbook/{api,passbook-page}.ts(x)` — hero `BalancePill` / `describeBalance`, **paired `month` + `year` filters** (never send `month` alone), responsive table/cards with `keepPreviousData`, `en-IN` dates & `tabular-nums`, **hide internal `recordedBy`**, link to `/my-invoices`.

#### Subphase 9B — Invoices, Detail Accordion, UPI Pay & PDF Downloads
- **Status:** `Not Started`
- **Objective:** Make `/my-invoices` discoverable across the app with accurate summaries, UPI payments, and authenticated PDF downloads.
- **Exact Features & Scope:** `src/features/invoices/{api,my-invoices-page}.ts(x)` — dynamic year selector (`currentYear` back to `2024`), honest summary banner (never sum 1 page and call it `"Total Outstanding"`!), accessible expandable cards (`aria-expanded`/`aria-controls`) w/ detail error+retry & null-safe `billingPeriod`, `productSummary`, `lineItems`, `brandConfig` UPI Pay CTA (`/pay/upi?slug=...&amount=...` + desktop QR via `qrcode.react`), normalized `91` WhatsApp link, PDF download via `apiClient.downloadBlob()` (401 refresh, loading state, `setTimeout(() => URL.revokeObjectURL(url), 1000)`, clean fallback message if Workers PDF runtime throws).
- **Files / Modules Expected:** `src/features/passbook/*`, `src/features/invoices/*`, `src/routes.tsx`, tests in `src/__tests__/integration/{passbook,invoices}.test.tsx`.
- **Dependencies:** Phase 3 & Phase 4 `Verified` + user approval. *(Phase 0 PDF strategy & `/pay/upi` double-`pay?` fix required for full prod readiness.)*
- **Backend API Requirements:** `GET /api/payments/my-passbook`, `GET /api/invoices/my`, `GET /api/invoices/my/:id`, `GET /api/invoices/my/:id/pdf`, `/pay/upi`.
- **Business Decisions / Blockers:** Workers PDF strategy (§16 #4); optional server-side `totalDue` summary on `GET /api/invoices/my` (§16 #5).
- **Tests Required:** Integration tests for paired `month`+`year` query params, hiding `recordedBy`, `describeBalance` sign semantics, invoice detail error+retry, `downloadBlob()` 401 refresh & error fallback, zero misleading single-page total labels.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Acceptance Criteria:** `/my-invoices` linked in `Navbar`, `MobileDrawer`, `Profile`, and `Passbook`; PDF download uses `api-client.ts` exclusively.
- **Explicit Completion Criteria (DoD):** All 9A & 9B tests + checks pass, end-of-phase report delivered, user approves Phase 10.

---

### Phase 10 — Complaints, Profile and Customer Settings

- **Status:** `Not Started`
- **Objective:** Complete self-service complaint workflows and safe customer profile management (with clean extension points for saved addresses & WhatsApp opt-in if approved in Phase 0).
- **Exact Features & Scope:** `/my-complaints`, `/raise-complaint`, `/profile`.
- **Tasks & Implementation Order:**
  1. Create `src/features/complaints/{api,schemas,list-page,raise-page}.ts(x)`: `POST /api/complaints`, `GET /api/complaints` (plural, NOT `/my`!), `GET /api/complaints/:id`; status filter tabs, detail modal/drawer, `aria-pressed` category chips, pre-attached context banner from `?relatedTo=&referenceType=&referenceId=`.
  2. Create `src/features/profile/{api,schemas,profile-page}.ts(x)`: editable `name`, `phone`, `preferredTimeSlot`, `defaultDeliveryNotes` with `isDirty` guard against background refetch overwriting edits; trimmed validation & 200-char notes counter; phone-only friendly identity block; quick links to all account sections.
  3. Conditionally include Saved Addresses CRUD section **only if** Phase 0 delivers `/api/users/addresses`, and WhatsApp opt-in toggle **only if** Phase 0 exposes `whatsappOptIn` on `PUT /api/users/profile`.
- **Files / Modules Expected:** `src/features/complaints/*`, `src/features/profile/*`, `src/routes.tsx`, `src/__tests__/integration/{complaints,profile}.test.tsx`.
- **Dependencies:** Phase 2, Phase 3 & Phase 4 `Verified` + user approval.
- **Backend API Requirements:** `GET/POST /api/complaints`, `GET /api/complaints/:id`, `GET/PUT /api/users/profile`. *(Optional: `/api/users/addresses`, `whatsappOptIn`.)*
- **Business Decisions / Blockers:** Optional Phase 0 endpoints (§16 #5).
- **Tests Required:** Integration tests for complaint creation with `referenceId`, detail modal, profile `isDirty` preservation on refetch, Indian phone validation, phone-only display.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Acceptance Criteria:** Zero lost form edits on refetch; complaints linked cleanly from orders/subscriptions; profile links to every account page.
- **Explicit Completion Criteria (DoD):** All tests + checks pass, end-of-phase report delivered, user approves Phase 11.

---

### Phase 11 — Security, Accessibility and Performance

- **Status:** `Not Started`
- **Objective:** Audit and harden the completed `farmilky-web` application against §10 security, WCAG 2.2 AA, and performance targets.
- **Exact Features & Scope:** Security header verification, bundle audit, automated + manual accessibility pass, responsive & Lighthouse optimization, add Playwright + `@axe-core/playwright`.
- **Tasks & Implementation Order:**
  1. Install `@playwright/test` and `@axe-core/playwright` (devDependencies only, approved with Phase 11).
  2. Verify `public/_headers` CSP/HSTS/`X-Frame-Options`/`Referrer-Policy`/`Permissions-Policy` allow fonts, images, `/api/*`, `/pay/upi` cleanly without blocking app code.
  3. Audit `dist/` bundle: zero secrets, zero legacy endpoints, zero admin endpoints, initial JS `<= 180 KB` gzipped, zero images > 200 KB.
  4. Run `@axe-core/playwright` across all routes (desktop & mobile, dialogs/sheets/tabs/accordions open) and fix every critical/serious violation.
  5. Manual keyboard-only walkthrough (tab order, skip link, dialogs, Escape focus return, tabs, accordions) + reduced-motion emulation.
  6. Run Lighthouse mobile audit on `/`, `/order`, `/product/:id`, `/subscribe` and fix any LCP/CLS/INP regressions.
- **Files / Modules Expected:** `playwright.config.ts`, `e2e/a11y.spec.ts`, `e2e/responsive.spec.ts`, targeted fixes across `src/` & `public/_headers`.
- **Dependencies:** Phases 1–10 `Verified` + user approval.
- **Backend API Requirements:** None (read-only checks against local/staging).
- **Business Decisions / Blockers:** None.
- **Tests Required:** `@axe-core/playwright` WCAG 2.2 AA scan; responsive overflow test at `320, 375, 390, 768, 1024, 1440px`; Lighthouse mobile reports.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npx playwright test e2e/a11y.spec.ts e2e/responsive.spec.ts`.
- **Acceptance Criteria:** Zero critical/serious axe violations; all §10.3 targets met; zero `console.error`/external tracking calls.
- **Explicit Completion Criteria (DoD):** All audits green, end-of-phase report delivered, user approves Phase 12.

---

### Phase 12 — Final Regression and Production Readiness

- **Status:** `Not Started`
- **Objective:** Verify all end-to-end customer journeys, Cloudflare Worker staging deployment, SEO files, monitoring readiness, and rollback documentation.
- **Exact Features & Scope:** Full E2E suite, `robots.txt` + `sitemap.xml`, `farmilky-web/README.md`, staging Worker dry-run & QA, cutover & rollback checklist.
- **Tasks & Implementation Order:**
  1. Write & execute Playwright E2E suite (`e2e/`) covering all 6 critical customer journeys against seeded test tenant/staging.
  2. Add `public/robots.txt`, `public/sitemap.xml`, final OG metadata (absolute production URL).
  3. Execute manual cross-device QA: iOS Safari (safe-area, cookie refresh, input zoom), Android Chrome (UPI `intent://` handoff), slow 3G throttling.
  4. Verify Cloudflare Workers staging deploy (`wrangler deploy --dry-run` → staging deploy): Service Binding `/api/*` and `/pay/upi` proxy, cookie flags, `public/_headers`, live PDF download behavior.
  5. Write `farmilky-web/README.md` (setup, env vars, scripts, Worker deploy, rollback steps) and flag `CLOUDFLARE_DEPLOYMENT.md` update (separate approval if editing root docs).
  6. Complete final sign-off checklist (§15).
- **Files / Modules Expected:** `e2e/*.spec.ts`, `public/{robots.txt,sitemap.xml}`, `farmilky-web/README.md`.
- **Dependencies:** **Phases 0–11 `Verified`** + explicit deployment approval.
- **Backend API Requirements:** Phase 0 P0 security fixes deployed to target `farmilky-engine`.
- **Business Decisions / Blockers:** Production domain/route cutover approval; monitoring/error-tracking tool choice (e.g., Cloudflare Workers Observability / Sentry).
- **Tests Required:** All 6 Playwright E2E journeys + manual iOS/Android checklist.
- **Commands That Must Pass:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npx playwright test`, `npm run deploy:dry`.
- **Acceptance Criteria:** 100% E2E pass rate, zero P0/P1 open defects, staging verified, rollback plan documented.
- **Explicit Completion Criteria (DoD):** Every §15 item checked and signed off for production cutover.

---

## 13. Backend Dependency & Approval Tracker

> `farmilky-engine` is **not** modified by frontend phases. Each item below requires separate explicit approval before editing `farmilky-engine`.

| ID | Backend Change (`farmilky-engine`) | Category | Priority | Affected FE Phase | Approval Status |
|---|---|---|---|---|---|
| **BE-1** | Add `deliveryOrAdmin` to `POST /api/subscriptions/:id/delivery-outcome` & `/mark-delivered` (`subscription.routes.ts:296-320`) | Security (P0) | **P0 Blocker** | Phase 8 / Launch | `Verified Fixed` *(2026-12-23)* |
| **BE-2** | Add `assertOwnerOrAdmin` to subscription reads & mutations via `loadAuthorizedSubscription` (`subscription.service.ts`) | Security (P0) | **P0 Blocker** | Phase 8 / Launch | `Verified Fixed` *(2026-12-23)* |
| **BE-3** | Fix `deleteCookie` `secure`/`sameSite` flags (`user.controller.ts:75-76`) | Security (P0) | **P0 Blocker** | Phase 4 / Launch | `Awaiting Approval` |
| **BE-4** | Fix double `pay?` Android intent URL (`upi.routes.ts:56`) + HTML escaping (`:38`) + `amount` validation | Security & Bug | P1 | Phase 9 | `Awaiting Approval` |
| **BE-5** | Mask unhandled `500` `err?.message` in prod (`errorHandler.ts:37`) | Security | P1 | Launch | `Awaiting Approval` |
| **BE-6** | Read `cf-connecting-ip` in `rateLimiter.ts` + add limits to orders/cart/subs/returns/complaints/tenants | Security | P1 | Launch | `Awaiting Approval` |
| **BE-7** | Check `isAvailable` in cart/order; cap `updateItemSchema.quantity <= 100`; integer `createReturnSchema.quantity`; IST future dates; `customer` in `downloadMyInvoicePDFController` | Integrity | P1 | Phases 6–9 | `Awaiting Approval` |
| **BE-8** | Resolve `pdfkit` incompatibility on Cloudflare Workers (Node sidecar / R2 pre-gen / Workers-safe lib) | Runtime | P1 | Phase 9 / Launch | `Awaiting Approval` |
| **BE-9** | Add `Origin`/CSRF check for cookie-authenticated mutations; confirm Upstash Redis for rate-limit/idempotency | Security / Infra | P1 | Launch | `Awaiting Approval` |
| **BE-10** | Optional v1 APIs: `GET /api/tenants/public/:slug`, `/api/users/addresses`, `/api/areas/check`, `/api/holidays/upcoming`, `schedule-change`, `whatsappOptIn`, `totalDue` summary, `customer_prices` on `GET /api/products` | Enhancement | P2 | Phases 5, 6, 8, 9, 10 | `Needs Decision (§16 #5)` |
| **BE-11** | Commit/confirm uncommitted `GET /api/subscriptions/:id?startDate=&endDate=` working-tree change | Maintenance | P2 | Phase 8B | `Verify w/ Engine Owner` |

---

## 14. Dependency and Risk Register

| ID | Risk / Dependency | Severity | Impact | Mitigation |
|---|---|---|---|---|
| **R1** | **Unfixed P0 subscription vulnerabilities in `farmilky-engine`** | Critical | Any logged-in customer can mutate other customers' subscriptions or forge deliveries/debits | Hard block Phase 8 launch & production cutover until BE-1 & BE-2 land with integration tests. |
| **R2** | **`pdfkit` throws on Cloudflare Workers** | High | Invoice PDF downloads return `500` in production | Resolve BE-8 before Phase 9 production launch; show clear UI fallback if unavailable. |
| **R3** | **Cross-site cookies / `deleteCookie` mismatch** | High | Logout fails silently or cookies dropped on Safari/Chrome | Same-origin Worker Service Binding proxy (`farmilky-web → engine`) + BE-3 fix. |
| **R4** | **No customer address CRUD / serviceability API** | High | Customers must re-enter address on checkout; unserviceable pincodes accepted | Decide BE-10 priority; design Checkout with clean slot for saved addresses once available. |
| **R5** | **No online payment gateway** | Medium | Customers cannot pay orders/invoices directly by card/UPI checkout | Launch transparently with COD + Monthly Ledger + UPI deep-link invoice pay. |
| **R6** | **No password reset / OTP flow** | Medium | Locked-out customers need manual admin reset | Provide prominent WhatsApp/phone support flow on login; plan OTP/reset as future backend milestone. |
| **R7** | **Per-isolate memory rate-limit & idempotency** | Medium | Limits/dedup bypassed across CF Worker edge POPs | Configure Upstash Redis REST secrets in `engine` (BE-9); keep client double-submit locks. |
| **R8** | **Hardcoded legacy contact/delivery claims** | Low–Medium | Erodes customer trust if hours/claims are inaccurate | Confirm real delivery hours, contact details, and approved stats (§16 #3) before Phase 5. |
| **R9** | **No bottle/container deposit tracking** | Low | Feature gap if business expects returnable bottle ledger | Out of scope for v1; separate future backend module. |
| **R10** | **Customer-specific pricing hidden in catalog** | Low–Medium | Negotiated-rate customers see MRP on catalog until adding to cart | Display clear note when logged in; add BE-10 projection later. |
| **R11** | **Deactivated user 15m JWT window** | Low | Disabled account keeps access until JWT expires | Acceptable short window for v1; optional BE check later. |
| **R12** | **Legacy repo & stalled `npm install` confusion** | Low | Developers editing `outdated-repos/frontend` or assuming `farmilky-web` deps exist | All work targets `farmilky-web/`; Phase 1 starts with clean `npm install` outside sandbox. |

---

## 15. Final Definition of Done

`farmilky-web` is production-ready **only when every box below is checked and signed off:**

- [ ] **Backend Security & Contracts:** BE-1 through BE-7 (and BE-8 PDF strategy) deployed to target `farmilky-engine` environment and verified by integration tests.
- [ ] **Zero Legacy Coupling:** Zero calls to `/api/user`, `/api/order`, `/api/complaints/my`, Mongo `_id`, `VITE_REACT_APP_BACKEND_BASEURL`, `placehold.co`, or public Nominatim in `farmilky-web/src/`.
- [ ] **Zero Unintended Repo Changes:** `farmilky-console/` and `outdated-repos/frontend/` source unchanged; existing production site remained operational during development.
- [ ] **Full Feature Parity:** All approved customer journeys (Home, Catalog, Product Detail, Guest+Auth Cart & Merge, Checkout, Order Success/List/Detail/Cancel, Item-Level Returns, Multi-Slot/Fractional Subscriptions, Passbook, Discoverable Invoices + UPI/PDF, Complaints, Profile, Contact, Auth) verified end-to-end against `farmilky-engine`.
- [ ] **Type, Lint & Build Cleanliness:** `npm run typecheck`, `npm run lint`, and `npm run build` exit `0` with zero errors.
- [ ] **Automated Test Gates:** All Vitest unit/component/integration suites and all 6 Playwright E2E critical journeys pass cleanly.
- [ ] **Accessibility (WCAG 2.2 AA):** Zero critical/serious `@axe-core/playwright` violations across all routes/modals/drawers; manual keyboard navigation & reduced-motion checks verified.
- [ ] **Performance Targets:** Mobile Lighthouse meets `LCP <= 2.5s`, `CLS <= 0.1`, `INP <= 200ms`, initial JS `<= 180 KB` gzipped, no image asset > 200 KB.
- [ ] **Security Headers & Hygiene:** CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` verified via live deployed response (`public/_headers`); zero PII in `localStorage`; zero admin endpoints or secrets in client bundle; zero open-redirect vectors.
- [ ] **Cross-Device Sign-Off:** Verified on iOS Safari, Android Chrome (incl. UPI `intent://` handoff after BE-4), and desktop viewports `320px–1440px` with zero horizontal overflow.
- [ ] **Documentation & Rollback:** `farmilky-web/README.md`, `.env.example`, and deployment/rollback docs finalized and approved.

---

## 16. Open Questions and Required Decisions

1. **Repository & Hosting Decision — `DECIDED (2026-12-22)`:** Build a **new, independent `farmilky-web/` web application** using React 19 + TypeScript + Vite + TanStack Query v5 + React Router v7 + Tailwind CSS v4 + React Hook Form + Zod v4, deployed via **Cloudflare Workers Static Assets** with a same-origin Service Binding proxy (`BACKEND → engine`) forwarding `/api/*` and `/pay/upi`. Keep `outdated-repos/frontend/` operational as reference only.
2. **Brand Palette Alignment — `Open`:** Keep the **warm organic forest + cream + burnt amber** consumer identity (§7.3, recommended for dairy DTC), or adopt `farmilky-console`'s emerald `#10b981` + cool slate palette?
3. **Authoritative Storefront Content & Delivery Hours — `Open`:** Confirm official delivery windows (resolving legacy `Footer.jsx` 5–8 AM / 6–9 AM vs `Profile.jsx` 6–10 AM / 5–8 PM), official support phone/email/WhatsApp/address, and which marketing metrics/purity claims are approved for publication.
4. **Invoice PDF Strategy on Cloudflare Workers — `Open (BE-8)`:** Serve PDFs via a Node.js PDF runtime/sidecar, pre-generate PDFs to R2 during the monthly cron job, or switch to a Workers-compatible PDF library?
5. **Phase 0 Optional Customer APIs — `Open (BE-10)`:** Approve which ship in v1 vs v2: (a) `/api/users/addresses`, (b) `/api/areas/check?pincode=`, (c) `/api/tenants/public/:slug`, (d) `/api/holidays/upcoming`, (e) customer `schedule-change`, (f) `whatsappOptIn` self-toggle, (g) server-side `totalDue` invoice summary, (h) `customer_prices` on `GET /api/products`.
6. **Subscription Billing & Checkout Eligibility — `Open`:** Should all customers see the `subscription_ledger` (`Monthly Account Ledger`) billing option at Checkout, or only active-subscription / admin-enabled customers?
7. **Subscription Cutoff Policy — `Open`:** Enforce a daily cutoff time (e.g., 9:00 PM / 10:00 PM IST before the 5:00 AM manifest cron) for skipping/pausing/editing tomorrow's delivery, or allow changes at any hour?
8. **Online Payment Gateway Timeline — `Open`:** Is Razorpay/PhonePe/Stripe planned soon, or is COD + Monthly Ledger + UPI invoice link the intended v1 launch model?
9. **Multi-Tenant Storefront Model — `Open`:** Single tenant (`farmilky` via `VITE_TENANT_SLUG`) or future custom-domain white-label storefronts?
10. **Production Cutover & Monitoring — `Open`:** Confirm target production domain/route, staging Worker name, and preferred client error monitoring tool (if any) before Phase 12.
