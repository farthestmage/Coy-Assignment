// Shared API contract — imported by both frontend and backend.
// shared/ never imports from backend/ or frontend/.

export type SwipeAction = "LIKE" | "PASS";

export const FEED_DEFAULT_LIMIT = 10;
export const FEED_MAX_LIMIT = 30;
export const IMPRESSIONS_MAX_BATCH = 50;

export interface ProfileCard {
  id: number;
  name: string;
  college: string;
  age: number;
}

export interface FeedProfile extends ProfileCard {
  city: string | null;
  sharedInterests: number;
  distanceKm: number;
  interests: string[];
}

export interface FeedResponse {
  profiles: FeedProfile[];
  nextCursor: string | null;
}

export interface SwipeRequest {
  userId: number;
  targetId: number;
  action: SwipeAction;
}

export interface SwipeResponse {
  swipe: { id: number; action: SwipeAction };
  matched: boolean;
  match: { id: number; user: ProfileCard } | null;
}

export interface ImpressionsRequest {
  userId: number;
  profileIds: number[];
}

export interface ImpressionsResponse {
  recorded: number;
}

export interface MatchItem {
  matchId: number;
  matchedAt: string;
  user: ProfileCard;
}

export interface MatchesResponse {
  matches: MatchItem[];
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}
