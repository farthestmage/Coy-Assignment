import type { SwipeResponse } from "@shared/api";
import type { Person } from "@shared/types";
import type { SwipeDirection } from "./useSwipe.types";

export interface UseDiscoverOptions {
  userId: number;
}

export interface UseDiscoverResult {
  persons: Person[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  swipeError: string | null;
  currentMatch: SwipeResponse["match"];
  loadMore: () => Promise<void>;
  recordSwipe: (personId: string, direction: SwipeDirection) => Promise<void>;
  dismissMatch: () => void;
  dismissSwipeError: () => void;
  retry: () => void;
}
