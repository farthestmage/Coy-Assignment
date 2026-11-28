"use client";

import { useEffect, useState } from "react";
import { fetchHealth } from "@frontend/services/health.service";
import type { HealthStatus } from "@shared/types";
import type { UseHealthResult } from "./types/useHealth.types";

export function useHealth(): UseHealthResult {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadHealth() {
      try {
        const data = await fetchHealth();
        if (!active) return;
        setHealth(data);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load health");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadHealth();
    return () => {
      active = false;
    };
  }, []);

  return { health, error, loading };
}
