"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FEED_DEFAULT_LIMIT } from "@shared/api";
import type { SwipeResponse } from "@shared/api";
import type { Person } from "@shared/types";
import { ApiClientError } from "@frontend/services/httpClient";
import { fetchFeed, submitSwipe } from "@frontend/services/discover.service";
import { mapFeedProfileToPerson } from "@frontend/components/discover/functions/mapFeedProfileToPerson";
import { swipeDirectionToAction } from "@frontend/components/discover/functions/swipeDirection";
import type { SwipeDirection } from "./types/useSwipe.types";
import type {
  UseDiscoverOptions,
  UseDiscoverResult,
} from "./types/useDiscover.types";

const SWIPE_RETRY_DELAY_MS = 1000;

function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === "AbortError";
}

function dedupePersons(existing: Person[], incoming: Person[]): Person[] {
  const seen = new Set(existing.map((p) => p.id));
  const uniqueIncoming: Person[] = [];
  for (const person of incoming) {
    if (!seen.has(person.id)) {
      seen.add(person.id);
      uniqueIncoming.push(person);
    }
  }
  return [...existing, ...uniqueIncoming];
}

function isRetryableSwipeError(err: unknown): boolean {
  return (
    err instanceof ApiClientError && (err.status === 0 || err.status >= 500)
  );
}

function isIgnoredSwipeError(err: unknown): boolean {
  return (
    err instanceof ApiClientError && (err.status === 404 || err.status === 409)
  );
}

export function useDiscover({
  userId,
}: UseDiscoverOptions): UseDiscoverResult {
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [swipeError, setSwipeError] = useState<string | null>(null);
  const [matchQueue, setMatchQueue] = useState<
    NonNullable<SwipeResponse["match"]>[]
  >([]);
  const [retryToken, setRetryToken] = useState(0);

  const nextCursorRef = useRef<string | null>(null);
  const loadingMoreRef = useRef(false);
  const loadMoreAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadMoreAbortRef.current?.abort();
    loadingMoreRef.current = false;
    nextCursorRef.current = null;

    async function loadInitial() {
      try {
        const res = await fetchFeed({
          userId,
          limit: FEED_DEFAULT_LIMIT,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        const mapped = res.profiles.map(mapFeedProfileToPerson);
        setPersons(dedupePersons([], mapped));
        nextCursorRef.current = res.nextCursor;
        setHasMore(res.nextCursor !== null);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted || isAbortError(err)) return;
        setError(
          err instanceof Error ? err.message : "Failed to load profiles"
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadInitial();

    return () => {
      controller.abort();
      loadMoreAbortRef.current?.abort();
    };
  }, [userId, retryToken]);

  const loadMore = useCallback(async () => {
    const cursor = nextCursorRef.current;
    if (loadingMoreRef.current || cursor === null) return;

    const controller = new AbortController();
    loadMoreAbortRef.current = controller;
    loadingMoreRef.current = true;
    setLoadingMore(true);

    try {
      const res = await fetchFeed({
        userId,
        limit: FEED_DEFAULT_LIMIT,
        cursor,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;

      const mapped = res.profiles.map(mapFeedProfileToPerson);
      setPersons((prev) => dedupePersons(prev, mapped));
      nextCursorRef.current = res.nextCursor;
      setHasMore(res.nextCursor !== null);
    } catch (err) {
      if (controller.signal.aborted || isAbortError(err)) return;
      setSwipeError(
        err instanceof Error ? err.message : "Failed to load more profiles"
      );
    } finally {
      if (!controller.signal.aborted) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  }, [userId]);

  const recordSwipe = useCallback(
    async (personId: string, direction: SwipeDirection) => {
      const targetId = Number(personId);
      const action = swipeDirectionToAction(direction);
      const send = () =>
        submitSwipe({ userId, targetId, action }, { keepalive: true });

      const enqueueIfMatched = (res: SwipeResponse) => {
        if (res.matched && res.match) {
          setMatchQueue((prev) => [...prev, res.match!]);
        }
      };

      try {
        const res = await send();
        enqueueIfMatched(res);
      } catch (err) {
        if (isIgnoredSwipeError(err)) return;

        if (isRetryableSwipeError(err)) {
          await new Promise((resolve) =>
            setTimeout(resolve, SWIPE_RETRY_DELAY_MS)
          );
          try {
            const retryRes = await send();
            enqueueIfMatched(retryRes);
            return;
          } catch (retryErr) {
            if (isIgnoredSwipeError(retryErr)) return;
            setSwipeError(
              retryErr instanceof Error
                ? retryErr.message
                : "Failed to save swipe"
            );
            return;
          }
        }

        setSwipeError(
          err instanceof Error ? err.message : "Failed to save swipe"
        );
      }
    },
    [userId]
  );

  const dismissMatch = useCallback(() => {
    setMatchQueue((prev) => prev.slice(1));
  }, []);

  const dismissSwipeError = useCallback(() => {
    setSwipeError(null);
  }, []);

  const retry = useCallback(() => {
    setLoading(true);
    setLoadingMore(false);
    setHasMore(false);
    setError(null);
    setRetryToken((n) => n + 1);
  }, []);

  return {
    persons,
    loading,
    loadingMore,
    hasMore,
    error,
    swipeError,
    currentMatch: matchQueue[0] ?? null,
    loadMore,
    recordSwipe,
    dismissMatch,
    dismissSwipeError,
    retry,
  };
}
