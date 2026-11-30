# Architecture & Developer Workflow Guide

This document is the single source of truth for how this Next.js (`16.4.6`) + PostgreSQL (`16`) + Prisma codebase is structured, what each folder is responsible for, and the rules every contributor and AI agent must follow.

> **Next.js 16 Note:** Always check `node_modules/next/dist/docs/` before writing Next.js-specific code (see [AGENTS.md](./AGENTS.md)).

---

## 1. Core Architectural Principles

1. **“Outside `app/`” Strategy under `src/`**:
   - `src/app/` is strictly for Next.js App Router routing files (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `route.ts`, `globals.css`, `favicon.ico`) and route groups such as `src/app/(tabs)/`.
   - Application UI, hooks, frontend helpers, backend logic, DB queries, and shared contracts live outside `src/app/` in `src/frontend/`, `src/backend/`, and `src/shared/`.
   - Database schema/migrations live in `prisma/`, and bootstrap/seed/smoke scripts live in `scripts/`.
2. **Strict Layer Separation & One-Way Dependencies**:
   - `src/app/` wires routes to `src/frontend/` (pages/layouts) and `src/backend/` (API routes).
   - `src/frontend/` can import from `src/shared/` and `src/frontend/` — **never** from `src/backend/` or `@prisma/client`.
   - `src/backend/` can import from `src/shared/` and `src/backend/` — **never** from `src/frontend/`.
   - `src/shared/` has **no** dependencies on `app`, `frontend`, `backend`, or Prisma.
3. **Path Aliases (`tsconfig.json`)**:
   - `@/*` → `./src/*`
   - `@shared/*` / `@/shared/*` → `./src/shared/*`
   - `@frontend/*` → `./src/frontend/*`
   - `@backend/*` / `@/backend/*` → `./src/backend/*`
4. **Thin Entrypoints (`page.tsx` & `route.ts`)**:
   - Every `src/app/**/page.tsx` must be a thin Server Component entrypoint (~5–25 lines, including `<Suspense>` boundaries for async `searchParams` in Next.js 16) that delegates rendering to `src/frontend/components/<feature>/<Feature>View.tsx`.
   - Every `src/app/api/<feature>/route.ts` must export HTTP handlers (`GET`, `POST`, etc.) wrapped in `handle(...)` from `@/backend/utils/http` (or forwarding directly for minimal endpoints like `health`) that delegate immediately to `src/backend/controllers/<feature>.controller.ts`.
5. **No Mixed Server/Client Barrel Files (`index.ts`) in `components/`**:
   - Never create a barrel `index.ts` that re-exports both Server Components and `"use client"` components. Import directly from the target file path (e.g., `@frontend/components/ui/layout/AppShell`, `@frontend/components/ui/navigation/TabBar`) to preserve Server/Client boundaries and tree-shaking.
6. **Single Source of Truth**:
   - Shared API DTOs and `API_ROUTES` live in `src/shared/` (`src/shared/api.ts`, `src/shared/types/`, `src/shared/constants/`) so frontend and backend stay in sync.

---

## 2. Folder Structure & Responsibilities

```text
.
├── prisma/
│   ├── schema.prisma                     # User, Interest, UserInterest, Swipe, ProfileImpression, Match
│   └── migrations/                       # SQL migrations (CHECK constraints, partial indexes, match trigger)
├── scripts/
│   ├── setup.sh                          # Local bootstrap (.env, npm install, Docker Postgres, migrations, seed)
│   ├── seed.ts                           # Seeds interests, 30 candidates, 3 test users, & initial swipes/matches
│   ├── create-user.ts                    # CLI helper to insert custom users
│   └── api-smoke.sh                      # End-to-end curl smoke suite for all API endpoints
└── src/
    ├── app/                              # Next.js App Router (routing only)
    │   ├── (tabs)/                       # Route group sharing AppShell layout
    │   │   ├── layout.tsx                # Wraps tab routes in AppShell
    │   │   ├── page.tsx                  # Thin entrypoint -> HomeView
    │   │   ├── discover/page.tsx         # Thin entrypoint -> Suspense + resolveUserId -> DiscoverView
    │   │   └── matches/page.tsx          # Thin entrypoint -> Suspense + resolveUserId -> MatchesView
    │   ├── api/                          # Thin HTTP boundaries -> backend controllers
    │   │   ├── feed/route.ts             # GET -> feed.controller
    │   │   ├── swipe/route.ts            # POST -> swipe.controller
    │   │   ├── impressions/route.ts      # POST -> impressions.controller
    │   │   ├── matches/route.ts          # GET -> matches.controller
    │   │   └── health/route.ts           # GET -> health.controller
    │   ├── health/page.tsx               # Thin entrypoint -> HealthView
    │   ├── layout.tsx                    # Root layout
    │   ├── globals.css
    │   └── favicon.ico
    │
    ├── shared/                           # Shared contracts (@shared/*) — zero app/frontend/backend deps
    │   ├── api.ts                        # Feed/Swipe/Impressions/Matches DTOs, ApiErrorBody, API bounds
    │   ├── constants/
    │   │   ├── api.ts                    # API_ROUTES
    │   │   └── discover.ts               # FEED_PREFETCH_THRESHOLD
    │   └── types/
    │       ├── health.ts                 # HealthStatus DTO
    │       ├── person.ts                 # Frontend-rendered Person card model
    │       ├── db.ts                     # Pointer comment to @backend/types/db & @shared/api
    │       └── index.ts                  # Re-exports HealthStatus & Person
    │
    ├── backend/                          # Server-side logic (@backend/*)
    │   ├── controllers/                  # Request parsing, Zod validation, auth seam, DTO shaping
    │   │   ├── feed.controller.ts
    │   │   ├── swipe.controller.ts
    │   │   ├── impressions.controller.ts
    │   │   ├── matches.controller.ts
    │   │   └── health.controller.ts
    │   ├── services/                     # Pure business logic & Prisma transactions (no NextRequest/Response)
    │   │   ├── feed.service.ts
    │   │   ├── swipe.service.ts
    │   │   ├── impressions.service.ts
    │   │   ├── matches.service.ts
    │   │   └── health.service.ts
    │   ├── db/
    │   │   ├── client.ts                 # Global PrismaClient singleton
    │   │   └── queries/
    │   │       └── feed.query.ts         # Ranked CTE + Haversine distance + integer keyset pagination SQL
    │   ├── types/
    │   │   └── db.ts                     # Backend-only FeedRow & FeedCursor types
    │   └── utils/
    │       ├── http.ts                   # handle() wrapper (maps ApiError, ZodError, & unknown errors)
    │       ├── errors.ts                 # ApiError, BadRequestError, NotFoundError, ConflictError
    │       ├── validation.ts             # Zod schemas for feed, swipe, impressions, matches
    │       ├── cursor.ts                 # Base64url encoding/decoding for 4-int keyset cursor
    │       ├── current-user.ts           # getCurrentUserId() auth seam for future session/JWT swap
    │       ├── age.ts                    # Age calculation from dateOfBirth
    │       └── response.ts               # ok() / fail() helpers (used by health.controller)
    │
    └── frontend/                         # Client & UI layer (@frontend/*)
        ├── services/
        │   ├── httpClient.ts             # Base fetch wrapper (httpGet, httpPost, ApiClientError)
        │   ├── discover.service.ts       # Feed & swipe API calls
        │   ├── matches.service.ts        # Matches API call
        │   └── health.service.ts         # Health API call
        ├── functions/                    # Cross-feature pure frontend helpers
        │   ├── resolveUserId.ts          # Parses ?userId= with NEXT_PUBLIC_DEFAULT_USER_ID fallback
        │   └── profilePhoto.ts           # Deterministic profile photo URL shared by Discover & Matches
        ├── hooks/
        │   ├── useDiscover.ts            # Cursor feed pagination, deduplication, & resilient swipe queue
        │   ├── useMatches.ts             # Active matches fetching & retry state
        │   ├── useSwipe.ts               # Zero-rerender pointer drag + keyboard swipe animations
        │   ├── useLiquidGlassController.ts # Imperative SVG displacement + CSS frosted veil controller
        │   ├── useHealth.ts
        │   └── types/                    # Options & return interfaces per hook
        │       ├── useDiscover.types.ts
        │       ├── useMatches.types.ts
        │       ├── useSwipe.types.ts
        │       └── useHealth.types.ts
        └── components/
            ├── ui/                       # Reusable, domain-agnostic UI primitives
            │   ├── icons/                # CardIcons.tsx, TabIcons.tsx
            │   ├── layout/               # AppShell.tsx, Header.tsx, types/layout.types.ts
            │   ├── navigation/           # TabBar.tsx, components/TabItem.tsx, functions/isTabActive.ts, types/tab.types.ts
            │   └── primitives/           # StatusBadge.tsx, types/primitives.types.ts
            ├── home/
            │   └── HomeView.tsx          # Landing view
            ├── health/
            │   └── HealthView.tsx        # Health check view
            ├── discover/
            │   ├── DiscoverView.tsx      # Card stack, prefetching, image warming, & feedback orchestration
            │   ├── components/           # SwipeableCard, PersonCard, PersonCardSkeleton, SwipeFeedbackOverlay, LiquidGlassFilter, InterestPill
            │   ├── functions/            # mapFeedProfileToPerson.ts, prefersReducedMotion.ts, swipeDirection.ts
            │   └── types/                # discover.types.ts
            └── matches/
                ├── MatchesView.tsx       # Matches list, error retry, & empty state
                ├── components/           # MatchListItem.tsx, MatchesListSkeleton.tsx
                └── types/                # matches.types.ts
```

---

## 3. Compartmentalization Rules

To keep main files short, readable, and easy to review:

1. **`ui/` Subfolders by Role**:
   - Group shared, domain-agnostic components into `ui/layout/`, `ui/navigation/`, `ui/primitives/`, and `ui/icons/`.
   - Extract shared SVG icons into `ui/icons/` rather than defining inline `<svg>` helper functions inside feature components.
2. **Feature Subfolders (`components/`, `functions/`, `types/`)**:
   - When a feature or `ui/` module has multiple concerns, split them into:
     - `components/` — sub-components (one component per file; avoid burying helper components or SVG icons at the bottom of a large file).
     - `functions/` — feature-local pure TypeScript helpers (e.g., `mapFeedProfileToPerson.ts`, `swipeDirection.ts`, `prefersReducedMotion.ts`, `isTabActive.ts`).
     - `types/` — local component prop interfaces and ref handle types (`<feature>.types.ts`).
   - Small, single-responsibility files with no inline types or helpers (e.g., `Header.tsx`, `HomeView.tsx`, `HealthView.tsx`) stay flat without empty `types/` or `functions/` folders until they grow.
3. **Cross-Feature Frontend Helpers (`src/frontend/functions/`)**:
   - Pure frontend helpers shared across multiple features or `app/` pages (e.g., `resolveUserId.ts`, `profilePhoto.ts`) live in `src/frontend/functions/` instead of being duplicated inside feature folders.
4. **Hook Separation (`src/frontend/hooks/`)**:
   - Custom hooks live in `src/frontend/hooks/` (not inside `components/`).
   - Non-trivial hook options and return interfaces belong in `src/frontend/hooks/types/<hookName>.types.ts`.
5. **Backend Separation (`controllers/`, `services/`, `db/`, `types/`, `utils/`)**:
   - **Controllers** handle HTTP parsing, Zod validation, `getCurrentUserId()` auth resolution, and DTO serialization.
   - **Services** contain pure domain logic and Prisma transactions — never `Request`, `Response`, `NextRequest`, or `NextResponse`.
   - **DB layer** (`src/backend/db/`) owns the `PrismaClient` singleton (`client.ts`) and complex raw SQL queries (`queries/`), typed via `src/backend/types/db.ts`.
   - **Error handling** is centralized in `handle()` (`src/backend/utils/http.ts`) and typed errors (`src/backend/utils/errors.ts`).
6. **Server-First & Thin Client Boundaries**:
   - Keep `layout.tsx`, `page.tsx`, and purely presentational components (e.g., `MatchListItem.tsx`, skeletons, `HomeView.tsx`) as Server Components by default.
   - Add `"use client"` only to components/hooks that require React state, effects, refs, event handlers, or browser APIs.

---

## 4. How Data Flows (End-to-End)

1. User visits `/<feature>` (`src/app/.../<feature>/page.tsx`), which resolves route context (such as `resolveUserId(params.userId)` inside `<Suspense>`) and renders `<Feature>View` from `@frontend/components/<feature>/<Feature>View`.
2. `<Feature>View` calls a custom hook (`@frontend/hooks/use<Feature>`).
3. The hook calls a frontend service (`@frontend/services/<feature>.service`), which uses `httpClient` (`httpGet`/`httpPost`) and `API_ROUTES` (`@shared/constants/api`).
4. The request hits `src/app/api/<feature>/route.ts`, where `handle()` (`@backend/utils/http`) invokes `@backend/controllers/<feature>.controller`.
5. The controller validates inputs with Zod (`@backend/utils/validation`), resolves the caller via `getCurrentUserId()`, calls `@backend/services/<feature>.service` (which uses `@backend/db/client` and `@backend/db/queries/*`), and returns shaped JSON matching `@shared/api`.
6. PostgreSQL enforces pair integrity (`CHECK`/`UNIQUE` constraints) and automatically creates mutual matches via the `swipes_create_match` trigger.

---

## 5. Adding a New Feature Checklist

Work outward from the shared contract:

1. **Database (if persistent)**: Update `prisma/schema.prisma`, create a SQL migration in `prisma/migrations/`, and add any backend-only row/cursor types to `src/backend/types/`.
2. **Shared (`src/shared/`)**: Add DTOs in `src/shared/api.ts` (or `types/<feature>.ts` + `types/index.ts`) and add the endpoint in `constants/api.ts`.
3. **Backend (`src/backend/`)**:
   - Add complex queries (if any) in `db/queries/<feature>.query.ts`.
   - Add Zod schemas in `utils/validation.ts` (if needed).
   - Add `services/<feature>.service.ts` and `controllers/<feature>.controller.ts`.
4. **API Route (`src/app/api/`)**: Add thin `src/app/api/<feature>/route.ts` wrapping the controller with `handle(...)`.
5. **Frontend (`src/frontend/`)**:
   - Add `services/<feature>.service.ts`.
   - Add `hooks/use<Feature>.ts` + `hooks/types/use<Feature>.types.ts`.
   - Add `components/<feature>/<Feature>View.tsx` with `components/`, `functions/`, and `types/` subfolders as needed.
   - Place shared frontend helpers in `src/frontend/functions/` and reusable UI primitives/icons in `components/ui/<role>/`.
6. **Page Route (`src/app/`)**: Add thin `src/app/.../<feature>/page.tsx` rendering `<Feature>View`.
7. **Verify**: Run `npx tsc --noEmit && npm run lint && npm run build` (and `npm run test:smoke` when API routes change), ensuring all checks exit with `0`.
