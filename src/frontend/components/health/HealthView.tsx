"use client";

import { useHealth } from "@frontend/hooks/useHealth";
import { StatusBadge } from "@frontend/components/ui/primitives/StatusBadge";

export default function HealthView() {
  const { health, error, loading } = useHealth();

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-white p-6 text-zinc-900">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xs">
        <h1 className="text-sm font-medium uppercase tracking-wider text-zinc-500">
          System Health
        </h1>

        {loading ? (
          <p className="mt-3 text-sm text-zinc-500">Checking API status...</p>
        ) : error ? (
          <p className="mt-3 text-sm text-red-600">{error}</p>
        ) : health ? (
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <StatusBadge label={health.status.toUpperCase()} />
              <span className="text-zinc-600">
                Uptime: {health.uptimeSeconds}s
              </span>
            </div>
            <p className="font-mono text-xs text-zinc-500">{health.timestamp}</p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-red-600">Unavailable</p>
        )}
      </div>
    </main>
  );
}
