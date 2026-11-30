"use client";

import { useLayoutEffect, useRef } from "react";
import { HeartIcon, XIcon } from "@frontend/components/ui/icons/CardIcons";
import { prefersReducedMotion } from "../functions/prefersReducedMotion";
import type { SwipeFeedbackOverlayProps } from "../types/discover.types";

const POP_KEYFRAMES: Keyframe[] = [
  { opacity: 0, transform: "scale(0.4)", offset: 0 },
  { opacity: 1, transform: "scale(1.12)", offset: 0.16 },
  { opacity: 1, transform: "scale(1)", offset: 0.25 },
  { opacity: 1, transform: "scale(1)", offset: 0.82 },
  { opacity: 0, transform: "scale(0.6)", offset: 1 },
];

const POP_OPTIONS: KeyframeAnimationOptions = {
  duration: 1400,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  fill: "forwards",
};

const REDUCED_KEYFRAMES: Keyframe[] = [
  { opacity: 0, offset: 0 },
  { opacity: 1, offset: 0.18 },
  { opacity: 1, offset: 0.82 },
  { opacity: 0, offset: 1 },
];

const REDUCED_OPTIONS: KeyframeAnimationOptions = {
  duration: 1000,
  easing: "ease-out",
  fill: "forwards",
};

/**
 * Centered, non-blocking overlay that pops a heart + "Like" (right swipe),
 * X + "Nope" (left swipe), or "It's a match!" (mutual right swipe) right after
 * a card swipe completes.
 */
export function SwipeFeedbackOverlay({
  feedback,
  onComplete,
}: SwipeFeedbackOverlayProps) {
  const badgeRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = badgeRef.current;
    if (!feedback || !el) return;

    const { id } = feedback;
    const reduced = prefersReducedMotion();
    const anim = el.animate(
      reduced ? REDUCED_KEYFRAMES : POP_KEYFRAMES,
      reduced ? REDUCED_OPTIONS : POP_OPTIONS
    );

    anim.onfinish = () => {
      onComplete(id);
    };

    return () => {
      anim.cancel();
    };
  }, [feedback, onComplete]);

  if (!feedback) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
    >
      <div
        key={feedback.id}
        ref={badgeRef}
        style={{ opacity: 0 }}
        className="flex items-center justify-center px-6"
      >
        {feedback.direction === "right" && feedback.isMatch ? (
          <span className="bg-gradient-to-b from-white via-white to-white/70 bg-clip-text text-center text-step-3 font-extrabold tracking-tight text-transparent drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)]">
            It&apos;s a match!
          </span>
        ) : feedback.direction === "right" ? (
          <div className="flex flex-col items-center gap-1.5">
            <HeartIcon
              gradient
              className="h-28 w-28 drop-shadow-[0_8px_20px_rgba(0,0,0,0.35)]"
            />
            <span className="text-step-2 font-extrabold tracking-wide text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
              Like
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <XIcon className="h-28 w-28 text-white drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)]" />
            <span className="text-step-2 font-extrabold tracking-wide text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
              Nope
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
