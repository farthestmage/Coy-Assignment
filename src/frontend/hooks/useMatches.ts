"use client";

import { useCallback, useEffect, useState } from "react";
import type { MatchItem } from "@shared/api";
import { fetchMatches } from "@frontend/services/matches.service";
import type {
  UseMatchesOptions,
  UseMatchesResult,
} from "./types/useMatches.types";

function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === "AbortError";
}

/** Loads active mutual matches for the given user from GET /api/matches. */
export function useMatches({ userId }: UseMatchesOptions): UseMatchesResult {
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetchMatches({
          userId,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        setMatches(res.matches);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted || isAbortError(err)) return;
        setError(
          err instanceof Error ? err.message : "Failed to load matches"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [userId, retryToken]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setRetryToken((n) => n + 1);
  }, []);

  return { matches, loading, error, retry };
}
