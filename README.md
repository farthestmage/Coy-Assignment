# COY — Campus Discovery & Matching App

A mobile-first discovery, swiping, and mutual-matching web application built with **Next.js 16 (App Router)**, **TypeScript**, **PostgreSQL 16**, and **Prisma**.

---

## Thinking
For this assignment, my aim was to build an end-to-end app with simple animations for swiping, and later connect it to the backend and further connect it to the DB.

For a basic idea, I will explain what I thought and what I built.

Since I needed to build an MVP, I followed the Coy web app theme and the given dimensions for the Discover page. I followed the idea of Tinder, where I displayed a photo to be viewed, with the name of the user above it and their bio and location below it. As we scrolled down, it showed the college and interests.

The swipe animation idea was taken from a GitHub repo: https://github.com/Yei-Linux/dating-app. I added the heart pop-in and pop-out overlay.

As I proceeded further, I explored the DB architecture and how to build a system so that we could fetch profiles based on interest, distance, and lastly, if neither of those were common. This led me to create an interest table for faster fetching based on interests and an index based on distance for even faster fetching.

Although for this MVP I did not require those indexes since we only had 30 users, I thought of building the app a bit future-proof to handle 100k requests without increasing the load time.

Finally, all that was needed was to connect everything to the backend through the API routes.

My aim for the feed was to fetch profiles based on different priorities:
1. Interests
2. Distance
3. Regardless of either of those, to show every remaining profile.

I sent a batch of 10 profiles to the frontend for pagination. For example, if we had 1,000+ or even a million profiles, we wouldn't send all those profiles at once because new profiles could be added, and there would also be a client-side load. A better approach is to paginate 10 profiles at a time and send 10 more as the user reaches the 5th profile, so the user doesn't even notice the loading.

To keep track of whether a profile had already been viewed, I used the impressions table, where we kept track of who viewed the profile and whose profile was viewed. This allowed us to implement a check in the query we were using to fetch profiles so that we wouldn't show the same profile again.

By comparing the swipes table and matches table, we could decide whether it was a match or not.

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
---

## API Endpoints

| Method & Path | Controller / Service | Behavior |
| :--- | :--- | :--- |
| `GET /api/health` | [`health.controller.ts`](./src/backend/controllers/health.controller.ts) | Returns `{ status: "ok", timestamp, uptimeSeconds }`. |
| `GET /api/feed?userId=&limit=&cursor=` | [`feed.controller.ts`](./src/backend/controllers/feed.controller.ts) / [`feed.service.ts`](./src/backend/services/feed.service.ts) | Verifies caller exists, pulls `limit + 1` ranked profiles from [`feed.query.ts`](./src/backend/db/queries/feed.query.ts), computes `age` & `distanceKm`, and returns an opaque `nextCursor`. |
| `POST /api/swipe` | [`swipe.controller.ts`](./src/backend/controllers/swipe.controller.ts) / [`swipe.service.ts`](./src/backend/services/swipe.service.ts) | Inside a single `prisma.$transaction`, validates both users (target must be `isActive`), records an impression, inserts the swipe idempotently (`201` created, `200` duplicate same action, `409` conflicting action), and reads any active match created by the DB trigger. |
| `POST /api/impressions` | [`impressions.controller.ts`](./src/backend/controllers/impressions.controller.ts) / [`impressions.service.ts`](./src/backend/services/impressions.service.ts) | Filters valid non-self profile IDs and bulk-inserts unseen impressions with `skipDuplicates: true`, returning `{ recorded }`. |
| `GET /api/matches?userId=` | [`matches.controller.ts`](./src/backend/controllers/matches.controller.ts) / [`matches.service.ts`](./src/backend/services/matches.service.ts) | Lists active matches (`unmatchedAt IS NULL`) ordered newest first, resolving the opposite user in each pair. |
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


