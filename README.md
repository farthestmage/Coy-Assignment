# Coy - Assignment

A Next.js App Router application structured with a clean, layered separation between routing (`app`), shared contracts (`shared`), server-side logic (`backend`), and client-side UI (`frontend`).

## Project Structure

```text
src/
├── app/                          # Next.js App Router (thin routing & entry layer)
│   ├── api/
│   │   └── health/
│   │       └── route.ts          # GET /api/health -> delegates to backend controller
│   ├── health/
│   │   └── page.tsx              # /health page -> renders HealthView
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  # / root page
├── shared/                       # Contracts & constants shared across frontend & backend
│   ├── constants/
│   │   └── api.ts                # Centralized API_ROUTES
│   └── types/
│       ├── health.ts             # HealthStatus DTO
│       └── index.ts              # Barrel export
├── backend/                      # Server-side HTTP handling, services & utilities
│   ├── controllers/
│   │   └── health.controller.ts  # Handles /api/health requests
│   ├── services/
│   │   └── health.service.ts     # Computes health status
│   └── utils/
│       └── response.ts           # Standardized ok() / fail() JSON responses
└── frontend/                     # Client-side UI, hooks & API integration
    ├── components/
    │   ├── health/
    │   │   └── HealthView.tsx    # Health status page view
    │   └── ui/
    │       └── StatusBadge.tsx   # Reusable status badge primitive
    ├── hooks/
    │   └── useHealth.ts          # React hook for health state & fetching
    └── services/
        ├── httpClient.ts         # Base typed fetch wrapper
        └── health.service.ts     # Frontend health API client
```

## Path Aliases

Configured in `tsconfig.json`:
- `@/*` -> `./src/*`
- `@shared/*` -> `./src/shared/*`
- `@frontend/*` -> `./src/frontend/*`
- `@backend/*` -> `./src/backend/*`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000/health](http://localhost:3000/health) to view the health status page.

### Available Routes
- `GET /` — Minimal root page
- `GET /health` — Health status UI page
- `GET /api/health` — Returns service health status, timestamp, and uptime

## Architecture & Development Guide

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the role of each folder, layer boundaries, and the workflow for adding new features.
