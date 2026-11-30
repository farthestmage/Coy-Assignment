# COY — Campus Discovery & Matching App

A mobile-first discovery, swiping, and mutual-matching web application built with **Next.js 16 (App Router)**, **TypeScript**, **PostgreSQL 16**, and **Prisma**.

---

## Contents

- [Screenshots](#screenshots)
- [Steps to Run the Project](#steps-to-run-the-project)
  - [Quick Setup (Recommended)](#quick-setup-recommended)
  - [Manual Setup Step-by-Step](#manual-setup-step-by-step)
  - [Scripts Reference & Testing](#scripts-reference--testing)
- [Database Architecture](#database-architecture)
  - [Schema & Entity Relationships](#schema--entity-relationships)
  - [Constraints, Indexes & Match Trigger](#constraints-indexes--match-trigger)
- [Backend Architecture](#backend-architecture)
  - [Layer Boundaries](#layer-boundaries)
  - [API Endpoints](#api-endpoints)
  - [Feed Pulling & Ranking Query](#feed-pulling--ranking-query)
- [Frontend Architecture](#frontend-architecture)
  - [App Shell, Tabs & Routing](#app-shell-tabs--routing)
  - [Swipe Gestures, Liquid Glass & Feedback Overlays](#swipe-gestures-liquid-glass--feedback-overlays)
  - [Data Flow & Hooks](#data-flow--hooks)
- [Design Decisions (Indexing to Pulling Logic)](#design-decisions-indexing-to-pulling-logic)
- [Project Structure](#project-structure)

---

## Screenshots

| Discover Card Stack | Heart (`Like`) | `X` (`Nope`) |
| :---: | :---: | :---: |
| ![Discover card view](./docs/screenshots/discover.png) | ![Heart Like feedback overlay](./docs/screenshots/like-overlay.png) | ![X Nope feedback overlay](./docs/screenshots/nope-overlay.png) |

| Mutual Match (`It's a match!`) | Matches List |
| :---: | :---: |
| ![It's a match overlay](./docs/screenshots/match-overlay.png) | ![Matches list view](./docs/screenshots/matches.png) |

---

## Steps to Run the Project

### Prerequisites

- **Node.js** `20+` and **npm**
- **Docker** (with Docker Compose) — or a local PostgreSQL 16 instance running on port `5432`

### Quick Setup (Recommended)

Run the one-command setup script under [`scripts/setup.sh`](./scripts/setup.sh). It creates `.env` from [`.env.example`](./.env.example), installs dependencies, starts PostgreSQL via [`docker-compose.yml`](./docker-compose.yml), runs Prisma migrations, and seeds **30 active candidates**, **3 test users**, and **pre-existing likes & mutual matches**:

```bash
./scripts/setup.sh
# or via npm:
npm run setup
```

To wipe and re-seed from scratch at any time:

```bash
./scripts/setup.sh --reset
```

Then start the development server:

```bash
npm run dev
```

Open the app in your browser:
- **Discover (default `userId=3`, Test User C):** [http://localhost:3000/discover](http://localhost:3000/discover)
  - The top cards in `Test User C`'s feed have already liked `Test User C`, so swiping right (`→` or drag right) immediately triggers **"It's a match!"**.
  - Swiping left (`←` or drag left) triggers **`X` / Nope**.
  - Opening [http://localhost:3000/discover?userId=1](http://localhost:3000/discover?userId=1) (`Test User A`, clean slate with no pre-seeded incoming likes) and swiping right triggers **Heart / Like**.
- **Matches:** [http://localhost:3000/matches](http://localhost:3000/matches) (pre-populated with active mutual matches for `userId=3`; pass `?userId=2` to inspect `Test User B`).
- **Health Check:** [http://localhost:3000/health](http://localhost:3000/health)

### Manual Setup Step-by-Step

1. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Default `DATABASE_URL` in [`.env.example`](./.env.example):
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/matchapp?schema=public"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start PostgreSQL 16:**
   ```bash
   docker compose up -d postgres
   ```

4. **Generate Prisma Client and apply migrations:**
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

5. **Seed 30 candidates + pre-seeded likes and matches:**
   ```bash
   npx tsx scripts/seed.ts
   # or wipe & re-seed:
   npx tsx scripts/seed.ts --reset
   ```

6. **Run the Next.js dev server:**
   ```bash
   npm run dev
   ```

### Scripts Reference & Testing

All setup and database utilities live in [`scripts/`](./scripts):

| Script | Command | Purpose |
| :--- | :--- | :--- |
| [`scripts/setup.sh`](./scripts/setup.sh) | `./scripts/setup.sh [--reset] [--skip-install]` | Full local bootstrap (`.env`, `npm install`, Postgres, migrations, seed). |
| [`scripts/seed.ts`](./scripts/seed.ts) | `npm run db:seed` / `npm run db:seed:reset` | Seeds 12 interests, 30 active candidates (+1 inactive edge-case profile), 3 test users (`id` 1–3), and 18 pre-seeded swipes producing 5 mutual matches via the Postgres trigger. |
| [`scripts/create-user.ts`](./scripts/create-user.ts) | `npx tsx scripts/create-user.ts --name "Alex" --age 22 --interests "Coffee,Hiking"` | Creates an additional custom user on the fly (`--help` lists all flags). |
| [`scripts/api-smoke.sh`](./scripts/api-smoke.sh) | `USER_ID=1 ./scripts/api-smoke.sh` | End-to-end API smoke test against a running dev server covering feed pagination, impressions, one-way/mutual swipes, idempotency (`200`), conflicts (`409`), self-swipe (`400`), missing target (`404`), and matches. |

---

## Database Architecture

PostgreSQL 16 is managed with **Prisma** ([`prisma/schema.prisma`](./prisma/schema.prisma)) for tables and standard indexes, paired with **SQL migrations** ([`prisma/migrations/`](./prisma/migrations)) for `CHECK` constraints, partial indexes, and the match trigger that Prisma schema syntax cannot express natively.

### Schema & Entity Relationships

```mermaid
erDiagram
    users ||--o{ user_interests : has
    interests ||--o{ user_interests : tagged_in
    users ||--o{ swipes : "swipesGiven (swiper_id)"
    users ||--o{ swipes : "swipesReceived (target_id)"
    users ||--o{ profile_impressions : "impressionsViewed (viewer_id)"
    users ||--o{ profile_impressions : "impressionsReceived (profile_id)"
    users ||--o{ matches : "matchesAsA (user_a_id)"
    users ||--o{ matches : "matchesAsB (user_b_id)"

    users {
        int id PK
        varchar name
        varchar city
        float latitude
        float longitude
        date date_of_birth
        varchar college
        boolean is_active
        timestamptz created_at
    }

    interests {
        int id PK
        varchar name UK
    }

    user_interests {
        int user_id PK,FK
        int interest_id PK,FK
    }

    swipes {
        int id PK
        int swiper_id FK
        int target_id FK
        SwipeAction action "LIKE | PASS"
        timestamptz created_at
    }

    profile_impressions {
        int id PK
        int viewer_id FK
        int profile_id FK
        timestamptz viewed_at
    }

    matches {
        int id PK
        int user_a_id FK
        int user_b_id FK
        timestamptz created_at
        timestamptz unmatched_at
    }
```

### Constraints, Indexes & Match Trigger

Defined across [`20261130075824_init/migration.sql`](./prisma/migrations/20261130075824_init/migration.sql), [`20261130104758_add_user_city/migration.sql`](./prisma/migrations/20261130104758_add_user_city/migration.sql), and [`20261130144500_drop_location_idx/migration.sql`](./prisma/migrations/20261130144500_drop_location_idx/migration.sql):

- **Domain Integrity (`CHECK` & `UNIQUE`)**:
  - `swipes_no_self`: `CHECK (swiper_id <> target_id)` and `UNIQUE (swiper_id, target_id)` (`swipes_swiper_target_key`).
  - `impressions_no_self`: `CHECK (viewer_id <> profile_id)` and `UNIQUE (viewer_id, profile_id)` (`impressions_viewer_profile_key`).
  - `matches_canonical_order`: `CHECK (user_a_id < user_b_id)` paired with `UNIQUE (user_a_id, user_b_id)` (`matches_pair_key`) so each pair has at most one canonical row.
- **Indexes**:
  - `user_interests_pkey (user_id, interest_id)` — fast interest aggregation per candidate.
  - `user_interests_interest_user_idx (interest_id, user_id)` — inverted lookup for computing shared interests with the current user.
  - `swipes_incoming_likes_idx (target_id, swiper_id) WHERE action = 'LIKE'` — partial index covering incoming `LIKE`s for reverse-like checks.
  - `matches_pair_key (user_a_id, user_b_id)` + `matches_user_b_idx (user_b_id)` — fast match listing whether the user is stored as `user_a_id` or `user_b_id`.
- **Automatic Match Trigger (`swipes_create_match`)**:
  - An `AFTER INSERT ON swipes` trigger (`WHEN (NEW.action = 'LIKE')`) executes `create_match_on_mutual_like()`.
  - It acquires `pg_advisory_xact_lock(LEAST(swiper_id, target_id), GREATEST(swiper_id, target_id))`, checks if the reverse `LIKE` exists in `swipes`, and inserts `(LEAST, GREATEST)` into `matches` with `ON CONFLICT (user_a_id, user_b_id) DO NOTHING`.

---

## Backend Architecture

The backend follows strict one-way layering documented in [`ARCHITECTURE.md`](./ARCHITECTURE.md):

```text
src/app/api/<feature>/route.ts          # Thin Next.js HTTP entrypoint + error wrapper (withErrorHandling)
  └─> src/backend/controllers/*         # Zod input parsing, caller resolution, DTO shaping
        └─> src/backend/services/*      # Pure business logic & Prisma transactions
              └─> src/backend/db/*      # Prisma singleton + raw SQL queries (feed.query.ts)
```

### Layer Boundaries

- **`src/shared/`** ([`src/shared/api.ts`](./src/shared/api.ts), [`src/shared/constants/api.ts`](./src/shared/constants/api.ts)): Shared DTOs (`FeedProfile`, `FeedResponse`, `SwipeRequest`, `SwipeResponse`, `ImpressionsRequest`, `MatchesResponse`) and `API_ROUTES`. Never imports from `backend/` or `frontend/`.
- **`src/backend/utils/`**:
  - [`validation.ts`](./src/backend/utils/validation.ts): Zod schemas enforcing bounds (`FEED_DEFAULT_LIMIT = 10`, `FEED_MAX_LIMIT = 30`, `IMPRESSIONS_MAX_BATCH = 50`).
  - [`cursor.ts`](./src/backend/utils/cursor.ts): Base64url encoding/decoding + Zod validation of the 4-integer keyset cursor.
  - [`errors.ts`](./src/backend/utils/errors.ts) & [`http.ts`](./src/backend/utils/http.ts): Maps `BadRequestError` (`400`), `NotFoundError` (`404`), `ConflictError` (`409`), and `ZodError` (`400`) to structured JSON (`{ error: { code, message } }`).
  - [`current-user.ts`](./src/backend/utils/current-user.ts): `getCurrentUserId()` auth seam — currently reads the validated `userId` parameter and is isolated as a single swap point for future session/JWT auth.

### API Endpoints

| Method & Path | Controller / Service | Behavior |
| :--- | :--- | :--- |
| `GET /api/health` | [`health.controller.ts`](./src/backend/controllers/health.controller.ts) | Returns `{ status: "ok", timestamp, uptimeSeconds }`. |
| `GET /api/feed?userId=&limit=&cursor=` | [`feed.controller.ts`](./src/backend/controllers/feed.controller.ts) / [`feed.service.ts`](./src/backend/services/feed.service.ts) | Verifies caller exists, pulls `limit + 1` ranked profiles from [`feed.query.ts`](./src/backend/db/queries/feed.query.ts), computes `age` & `distanceKm`, and returns an opaque `nextCursor`. |
| `POST /api/swipe` | [`swipe.controller.ts`](./src/backend/controllers/swipe.controller.ts) / [`swipe.service.ts`](./src/backend/services/swipe.service.ts) | Inside a single `prisma.$transaction`, validates both users (target must be `isActive`), records an impression, inserts the swipe idempotently (`201` created, `200` duplicate same action, `409` conflicting action), and reads any active match created by the DB trigger. |
| `POST /api/impressions` | [`impressions.controller.ts`](./src/backend/controllers/impressions.controller.ts) / [`impressions.service.ts`](./src/backend/services/impressions.service.ts) | Filters valid non-self profile IDs and bulk-inserts unseen impressions with `skipDuplicates: true`, returning `{ recorded }`. |
| `GET /api/matches?userId=` | [`matches.controller.ts`](./src/backend/controllers/matches.controller.ts) / [`matches.service.ts`](./src/backend/services/matches.service.ts) | Lists active matches (`unmatchedAt IS NULL`) ordered newest first, resolving the opposite user in each pair. |

### Feed Pulling & Ranking Query

[`src/backend/db/queries/feed.query.ts`](./src/backend/db/queries/feed.query.ts) executes a single CTE pipeline:

1. **`me` CTE**: Reads caller's `latitude`, `longitude`, and `date_of_birth`.
2. **`shared` CTE**: Joins `user_interests` against the caller's interests (`user_interests_interest_user_idx`) to count shared interests per candidate.
3. **`ranked` CTE**: Scans active non-self users (`u.is_active AND u.id <> userId`), excludes anyone already in `profile_impressions` or `swipes` via `NOT EXISTS`, left-joins `shared` (`COALESCE(s.n, 0)`), and computes:
   - `age_gap = abs(u.date_of_birth - me.dob) / 365` (integer years)
   - `dist_deci_km = round(haversine_km * 10)::int` (integer deci-kilometers)
4. **Keyset Pagination & Sort**:
   - Filters `( -shared_interests, age_gap, dist_deci_km, id ) > ( negShared, ageGap, distDeciKm, cursorId )` when a cursor is present.
   - Sorts `ORDER BY -shared_interests, age_gap, dist_deci_km, id` and fetches `limit + 1` rows to detect `hasMore`.

---

## Frontend Architecture

The UI lives under [`src/frontend/`](./src/frontend) while [`src/app/`](./src/app) remains strictly thin Server Component entrypoints (`~5–20` lines).

### App Shell, Tabs & Routing

- **Layout ([`AppShell.tsx`](./src/frontend/components/ui/layout/AppShell.tsx))**: Mobile-first `max-w-[480px]` shell with [`Header.tsx`](./src/frontend/components/ui/layout/Header.tsx) (`coy.`) and bottom [`TabBar.tsx`](./src/frontend/components/ui/navigation/TabBar.tsx) linking `/`, `/discover`, and `/matches`.
- **Active User Resolution ([`resolveUserId.ts`](./src/frontend/functions/resolveUserId.ts))**: Server pages (`discover/page.tsx`, `matches/page.tsx`) parse `?userId=` from `searchParams`, falling back to `NEXT_PUBLIC_DEFAULT_USER_ID` or `3` (`Test User C`).
- **Shared Photo Cache ([`profilePhoto.ts`](./src/frontend/functions/profilePhoto.ts))**: Maps `userId` deterministically to `https://picsum.photos/seed/coy-${userId}/400/530` so Discover cards and Matches avatars reuse the same browser cache entry.

### Swipe Gestures, Liquid Glass & Feedback Overlays

```text
DiscoverView
 ├── SwipeableCard (back card, isFront=false)
 │    └── LiquidGlassFilter + frosted CSS veil, scrubbed imperatively via revealRef.setProgress(0..1)
 ├── SwipeableCard (front card, isFront=true)
 │    └── useSwipe (pointer drag on window + ArrowLeft/ArrowRight) -> PersonCard
 └── SwipeFeedbackOverlay
      ├── direction="right", isMatch=true   -> "It's a match!"
      ├── direction="right", isMatch=false  -> HeartIcon + "Like"
      └── direction="left"                  -> XIcon + "Nope"
```

- **Zero-rerender 60 fps dragging ([`useSwipe.ts`](./src/frontend/hooks/useSwipe.ts))**: Tracks `pointermove` / `pointerup` on `window` (with a `4px` deadzone), mutates `el.style.transform` directly, and uses the Web Animations API for spring snap-back (`dx < 150px`) or fly-off (`500ms`), tweening the revealed back card in lockstep.
- **Liquid-glass reveal ([`useLiquidGlassController.ts`](./src/frontend/hooks/useLiquidGlassController.ts))**: Drives an SVG `feDisplacementMap` + `feGaussianBlur` filter and a CSS `backdrop-filter` veil using a cubic retention curve (`frost = 1 - p³`), then strips `filter: none` at `p >= 0.995` for native sharpness on the promoted front card. Respects `prefers-reduced-motion` by falling back to simple opacity fades.

### Data Flow & Hooks

- **[`useDiscover.ts`](./src/frontend/hooks/useDiscover.ts)**:
  - Loads initial feed (`FEED_DEFAULT_LIMIT = 10`) with `AbortController` cleanup and client-side ID deduplication.
  - **Prefetching**: [`DiscoverView.tsx`](./src/frontend/components/discover/DiscoverView.tsx) triggers `loadMore()` when `persons.length - index <= FEED_PREFETCH_THRESHOLD` (`5`) and warms the browser image cache two cards ahead (`persons[index + 2]`).
  - **Resilient Swipes**: Calls `POST /api/swipe` with `keepalive: true`, silently ignores `404`/`409` races, and schedules a `1000ms` background retry on network/`5xx` failures without blocking the card animation.
- **[`useMatches.ts`](./src/frontend/hooks/useMatches.ts)**: Fetches `GET /api/matches?userId=...` for [`MatchesView.tsx`](./src/frontend/components/matches/MatchesView.tsx).

---

## Design Decisions (Indexing to Pulling Logic)

1. **Dropping the unused geospatial bounding-box index ([`20261130144500_drop_location_idx`](./prisma/migrations/20261130144500_drop_location_idx/migration.sql))**
   - *Initial setup*: `users_active_location_idx ON users (latitude, longitude) WHERE is_active` was created for bounding-box location filtering.
   - *Why it changed*: The feed query intentionally avoids a hard distance cutoff (`WHERE lat BETWEEN ...`) so users in sparser areas still see candidates ranked by distance rather than hitting an empty screen. Because `feed.query.ts` computes Haversine distance across active candidates without a `lat/lng` range predicate, Postgres never selected that index—dropping it eliminated unnecessary index maintenance on user writes.

2. **Inverted composite index for shared-interest counting (`user_interests_interest_user_idx`)**
   - *Decision*: `user_interests` has primary key `(user_id, interest_id)` *and* secondary index `(interest_id, user_id)`.
   - *Why*: Fetching a user's own interest tags uses `(user_id, interest_id)`, but computing shared interests for *every* candidate in the `shared` CTE joins on `mine.interest_id = ui.interest_id` first and groups by `ui.user_id`. Having `(interest_id, user_id)` allows an index-only scan to gather all users who share each of the caller's interests.

3. **Partial index on incoming likes (`swipes_incoming_likes_idx`)**
   - *Decision*: `CREATE INDEX swipes_incoming_likes_idx ON swipes (target_id, swiper_id) WHERE action = 'LIKE'`.
   - *Why*: `PASS` swipes typically outnumber `LIKE`s in swipe feeds, yet reverse-like checks only ever care about `action = 'LIKE'`. Excluding `PASS` rows keeps the index smaller in memory and cheaper to update on left swipes while supporting `O(log N)` lookups in `create_match_on_mutual_like()`.

4. **Canonical pair ordering + advisory transaction lock for race-free matching**
   - *Decision*: `matches` enforces `CHECK (user_a_id < user_b_id)` + `UNIQUE (user_a_id, user_b_id)`, and the trigger runs `pg_advisory_xact_lock(LEAST(swiper_id, target_id), GREATEST(swiper_id, target_id))`.
   - *Why*: Canonical ordering guarantees `(A, B)` and `(B, A)` cannot produce two duplicate match rows. The transaction-scoped advisory lock serializes simultaneous mutual likes between the same pair under Postgres `READ COMMITTED`, preventing the classic race where neither transaction sees the other's uncommitted `INSERT` and both skip creating the match.

5. **All-integer keyset cursor over `OFFSET` pagination**
   - *Decision*: `ORDER BY -shared_interests, age_gap, dist_deci_km, id` with tuple comparison `(-shared_interests, age_gap, dist_deci_km, id) > (negShared, ageGap, distDeciKm, cursorId)` and `LIMIT take + 1`.
   - *Why*:
     - **No `OFFSET` drift**: In a live swipe feed, recording impressions/swipes removes items from the front of the result set; `OFFSET` shifts page boundaries and skips unseen candidates, whereas a keyset cursor anchors strictly to the last returned profile's ranking tuple.
     - **Integer `dist_deci_km` & `negShared`**: Distance is stored in the cursor as `round(km * 10)::int` instead of a floating-point number because IEEE-754 float comparisons across serialization boundaries are fragile for keyset equality/inequality. Negating `shared_interests` makes all four tuple columns sort ascending so a single row-value `>` predicate works cleanly.
     - **`LEFT JOIN` instead of `INNER JOIN` on `shared`**: Profiles with `0` shared interests receive `0` via `COALESCE` and sort after profiles with shared interests rather than disappearing from the feed.
     - **`LIMIT take + 1`**: Avoids an extra `COUNT(*)` query just to compute `nextCursor !== null`.

6. **Safe idempotency without catching Postgres unique-violation errors**
   - *Decision*: [`swipe.service.ts`](./src/backend/services/swipe.service.ts) uses `createMany({ skipDuplicates: true })` and inspects `count` inside `$transaction` instead of `try/catch` around `create()`.
   - *Why*: In PostgreSQL, any constraint violation inside a transaction puts the entire transaction into an aborted state until rollback. Using `ON CONFLICT DO NOTHING` via `skipDuplicates: true` keeps the transaction healthy so the service can read the existing row and cleanly return `200` (same action) or throw `409 ConflictError` (e.g., `PASS` after `LIKE`).

7. **`NOT EXISTS` over `NOT IN` for exclusion filtering**
   - *Decision*: [`feed.query.ts`](./src/backend/db/queries/feed.query.ts) excludes seen/swiped profiles using `AND NOT EXISTS (...)` against `profile_impressions` and `swipes` (backed by unique indexes on `(viewer_id, profile_id)` and `(swiper_id, target_id)`).
   - *Why*: `NOT EXISTS` turns into an anti-join on those unique indexes and avoids `NOT IN` NULL-semantics pitfalls.

---

## Project Structure

```text
.
├── docs/screenshots/              # README UI screenshots (Discover, Like, Nope, Match, Matches)
├── prisma/
│   ├── schema.prisma              # Models & relations
│   └── migrations/                # SQL migrations (constraints, partial indexes, match trigger)
├── scripts/
│   ├── setup.sh                   # One-command local environment & DB setup
│   ├── seed.ts                    # Seeds 30 candidates, 3 test users, & pre-seeded matches/likes
│   ├── create-user.ts             # CLI helper to insert custom users
│   └── api-smoke.sh               # Curl-based end-to-end API verification
└── src/
    ├── app/                       # Next.js App Router pages & thin API route handlers
    ├── shared/                    # Shared DTOs & constants (@shared/*)
    ├── backend/                   # Controllers, services, DB queries, & utils (@backend/*)
    └── frontend/                  # Views, components, hooks, & API services (@frontend/*)
```

For full architectural rules and contributor guidelines, see [`ARCHITECTURE.md`](./ARCHITECTURE.md).
