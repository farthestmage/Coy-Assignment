import type { SwipeDirection } from "@frontend/hooks/types/useSwipe.types";
import type { SwipeAction } from "@shared/api";

const DIRECTION_TO_ACTION: Record<SwipeDirection, SwipeAction> = {
  right: "LIKE",
  left: "PASS",
};

/** Maps a card swipe direction to the backend SwipeAction ("right" = LIKE, "left" = PASS). */
export function swipeDirectionToAction(direction: SwipeDirection): SwipeAction {
  return DIRECTION_TO_ACTION[direction];
}
