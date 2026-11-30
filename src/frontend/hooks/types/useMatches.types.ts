import type { MatchItem } from "@shared/api";

export interface UseMatchesOptions {
  userId: number;
}

export interface UseMatchesResult {
  matches: MatchItem[];
  loading: boolean;
  error: string | null;
  retry: () => void;
}
