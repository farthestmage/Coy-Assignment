# Coy - Assignment

A basic Next.js App Router application with Next.js API routes and a clean separation between `frontend` and `backend` folders for easy refactoring.

## Project Structure

```text
src/
├── app/                  # Next.js App Router entrypoints (thin routing layer)
│   ├── api/
│   │   ├── health/route.ts
│   │   └── items/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── frontend/             # UI components, API client, and frontend types
│   ├── components/
│   │   └── HomeDashboard.tsx
│   ├── services/
│   │   └── apiClient.ts
│   └── types/
│       └── index.ts
└── backend/              # Controllers, business logic services, and backend types
    ├── controllers/
    │   ├── healthController.ts
    │   └── itemsController.ts
    ├── services/
    │   └── itemService.ts
    └── types/
        └── index.ts
```

## Path Aliases

Configured in `tsconfig.json`:
- `@/*` -> `./src/*`
- `@frontend/*` -> `./src/frontend/*`
- `@backend/*` -> `./src/backend/*`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available API Routes
- `GET /api/health` — returns service health status and uptime
- `GET /api/items` — lists items from the backend service
- `POST /api/items` — creates a new item (`{ "title": "..." }`)
