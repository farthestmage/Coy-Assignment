#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

RESET_FLAG=""
SKIP_INSTALL=false

for arg in "$@"; do
  case "$arg" in
    --reset)
      RESET_FLAG="--reset"
      ;;
    --skip-install)
      SKIP_INSTALL=true
      ;;
    --help|-h)
      cat <<'EOF'
Usage: ./scripts/setup.sh [options]

Sets up the local COY development environment:
  1. Creates .env from .env.example if missing
  2. Installs npm dependencies (unless --skip-install)
  3. Starts PostgreSQL via Docker Compose (if port 5432 is not already reachable)
  4. Generates Prisma Client and applies database migrations
  5. Seeds 30 candidates, test users, and pre-existing likes/matches

Options:
  --reset         Truncate tables and re-seed from scratch
  --skip-install  Skip npm install
  --help, -h      Show this help message
EOF
      exit 0
      ;;
    *)
      echo "Unknown option: $arg" >&2
      exit 1
      ;;
  esac
done

echo "==> 1. Checking .env..."
if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "    Created .env from .env.example"
else
  echo "    .env already exists"
fi

if [ "$SKIP_INSTALL" = false ]; then
  echo "==> 2. Installing npm dependencies..."
  npm install
else
  echo "==> 2. Skipping npm install (--skip-install)"
fi

echo "==> 3. Ensuring PostgreSQL is running..."
is_pg_ready() {
  node -e '
    const net = require("net");
    const s = net.connect(5432, "127.0.0.1");
    s.on("connect", () => { s.destroy(); process.exit(0); });
    s.on("error", () => process.exit(1));
    setTimeout(() => process.exit(1), 1500);
  ' 2>/dev/null
}

if is_pg_ready; then
  echo "    PostgreSQL is already reachable on localhost:5432"
else
  if ! command -v docker >/dev/null 2>&1; then
    echo "ERROR: PostgreSQL is not running on localhost:5432 and Docker is not installed." >&2
    exit 1
  fi
  docker compose up -d postgres
  echo "    Waiting for PostgreSQL on localhost:5432..."
  for i in $(seq 1 30); do
    if is_pg_ready; then
      echo "    PostgreSQL is ready."
      break
    fi
    if [ "$i" -eq 30 ]; then
      echo "ERROR: Timed out waiting for PostgreSQL on localhost:5432." >&2
      exit 1
    fi
    sleep 1
  done
fi

echo "==> 4. Generating Prisma client & applying migrations..."
npx prisma generate
npx prisma migrate deploy

echo "==> 5. Seeding database (30 candidates + pre-seeded likes & matches)..."
if [ -n "$RESET_FLAG" ]; then
  npx tsx scripts/seed.ts --reset
else
  npx tsx scripts/seed.ts
fi

echo ""
echo "Setup complete!"
echo "Next steps:"
echo "  1. Start the dev server:  npm run dev"
echo "  2. Open Discover:         http://localhost:3000/discover"
echo "  3. View pre-seeded Match: http://localhost:3000/matches"
echo "  4. Switch active user:    http://localhost:3000/discover?userId=2"
