import type { MatchItem } from "@shared/api";

export interface MatchesViewProps {
  userId: number;
}

export interface MatchListItemProps {
  match: MatchItem;
}
