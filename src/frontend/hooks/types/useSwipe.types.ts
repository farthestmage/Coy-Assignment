export type SwipeDirection = "left" | "right";

export interface UseSwipeOptions {
  /** Horizontal px needed to commit a dismiss (default 150) */
  threshold?: number;
  /** Horizontal px where reveal progress reaches 1.0 (default 260) */
  revealDistance?: number;
  /** Only active card should respond to pointer and keyboard input */
  enabled?: boolean;
  /** Emits normalized swipe progress in [0, 1] during drag, snap-back, and fly-off */
  onProgress?: (progress: number) => void;
  /** Emits true while actively dragging / animating, false once settled at rest */
  onSwipingChange?: (swiping: boolean) => void;
  onDismiss: (direction: SwipeDirection) => void;
}

export interface UseSwipeReturn {
  cardRef: React.RefObject<HTMLDivElement | null>;
  /** Attach to the draggable element */
  pointerHandlers: {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  };
  /** Call from X / ♥ buttons */
  triggerSwipe: (direction: SwipeDirection) => void;
  /** True while a programmatic or drag fly-off is running */
  isDismissing: boolean;
}
