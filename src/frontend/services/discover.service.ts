import { API_ROUTES } from "@shared/constants/api";
import type {
  FeedResponse,
  SwipeRequest,
  SwipeResponse,
} from "@shared/api";
import { httpGet, httpPost } from "@frontend/services/httpClient";

export interface FetchFeedParams {
  userId: number;
  limit?: number;
  cursor?: string | null;
  signal?: AbortSignal;
}

/** Fetches a paginated batch of ranked candidate profiles from GET /api/feed. */
export function fetchFeed({
  userId,
  limit,
  cursor,
  signal,
}: FetchFeedParams): Promise<FeedResponse> {
  const params = new URLSearchParams({ userId: String(userId) });
  if (limit !== undefined) params.set("limit", String(limit));
  if (cursor) params.set("cursor", cursor);

  return httpGet<FeedResponse>(`${API_ROUTES.FEED}?${params.toString()}`, {
    signal,
  });
}

/** Records a LIKE or PASS swipe via POST /api/swipe. */
export function submitSwipe(
  payload: SwipeRequest,
  init?: RequestInit
): Promise<SwipeResponse> {
  return httpPost<SwipeRequest, SwipeResponse>(API_ROUTES.SWIPE, payload, init);
}
