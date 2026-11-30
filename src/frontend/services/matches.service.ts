import { API_ROUTES } from "@shared/constants/api";
import type { MatchesResponse } from "@shared/api";
import { httpGet } from "@frontend/services/httpClient";

export interface FetchMatchesParams {
  userId: number;
  signal?: AbortSignal;
}

/** Fetches active mutual matches for a user from GET /api/matches. */
export function fetchMatches({
  userId,
  signal,
}: FetchMatchesParams): Promise<MatchesResponse> {
  const params = new URLSearchParams({ userId: String(userId) });
  return httpGet<MatchesResponse>(`${API_ROUTES.MATCHES}?${params.toString()}`, {
    signal,
  });
}
