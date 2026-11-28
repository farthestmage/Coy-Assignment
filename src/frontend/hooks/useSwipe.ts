"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  SwipeDirection,
  UseSwipeOptions,
  UseSwipeReturn,
} from "./types/useSwipe.types";

export type { SwipeDirection, UseSwipeOptions, UseSwipeReturn };

// ── Easing curves ──────────────────────────────────────────────────────────
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";    // snap-back
const EASE_OUT = "cubic-bezier(0.25, 0.46, 0.45, 0.94)"; // fly-off

const FLY_X = 680;         // px off-screen
const FLY_Y = -60;         // slight upward drift
const FLY_DURATION = 420;  // ms — gives blur-to-clear transition room to breathe
const SNAP_DURATION = 400; // ms
const DRAG_DEADZONE = 4;   // px before pointer movement counts as a swipe

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function useSwipe({
  threshold = 150,
  revealDistance = 260,
  enabled = true,
  onProgress,
  onSwipingChange,
  onDismiss,
}: UseSwipeOptions): UseSwipeReturn {
  const cardRef = useRef<HTMLDivElement>(null);

  // Refs keep callbacks stable across renders and avoid stale closures
  const isDismissingRef = useRef(false);
  const enabledRef = useRef(enabled);
  const onProgressRef = useRef(onProgress);
  const onSwipingChangeRef = useRef(onSwipingChange);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    enabledRef.current = enabled;
    onProgressRef.current = onProgress;
    onSwipingChangeRef.current = onSwipingChange;
    onDismissRef.current = onDismiss;
  }, [enabled, onProgress, onSwipingChange, onDismiss]);

  const progressRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const snapAnimRef = useRef<Animation | null>(null);
  const [isDismissing, setIsDismissing] = useState(false);

  // Live drag state — ref so we don't re-render on every pointermove
  const drag = useRef({ active: false, moved: false, startX: 0, startY: 0 });

  const cancelProgressTween = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tweenProgress = useCallback(
    (from: number, to: number, durationMs: number) => {
      cancelProgressTween();
      if (Math.abs(to - from) < 0.001) {
        progressRef.current = to;
        onProgressRef.current?.(to);
        return;
      }

      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min((now - start) / durationMs, 1);
        const value = from + (to - from) * easeOutCubic(t);
        progressRef.current = value;
        onProgressRef.current?.(value);

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [cancelProgressTween]
  );

  useEffect(() => cancelProgressTween, [cancelProgressTween]);

  // ── Apply transform directly (no React re-render → 60 fps) ───────────────
  const setTransform = useCallback((dx: number, dy: number, deg: number) => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = `translate(${dx}px, ${dy}px) rotate(${deg}deg)`;
  }, []);

  // ── Programmatic fly-off ──────────────────────────────────────────────────
  const flyOff = useCallback(
    (direction: SwipeDirection) => {
      if (!enabledRef.current || isDismissingRef.current) return;
      const el = cardRef.current;
      if (!el) return;

      snapAnimRef.current?.cancel();
      snapAnimRef.current = null;

      isDismissingRef.current = true;
      setIsDismissing(true);
      onSwipingChangeRef.current?.(true);
      el.style.willChange = "transform";
      el.style.pointerEvents = "none";

      const targetX = direction === "left" ? -FLY_X : FLY_X;
      const targetDeg = direction === "left" ? -22 : 22;

      const fromTransform =
        el.style.transform || "translate(0px, 0px) rotate(0deg)";

      // Tween back card reveal from current drag progress → 1 in lockstep
      tweenProgress(progressRef.current, 1, FLY_DURATION);

      const anim = el.animate(
        [
          { transform: fromTransform },
          {
            transform: `translate(${targetX}px, ${FLY_Y}px) rotate(${targetDeg}deg)`,
          },
        ],
        { duration: FLY_DURATION, easing: EASE_OUT, fill: "forwards" }
      );

      anim.onfinish = () => {
        cancelProgressTween();
        progressRef.current = 1;
        onProgressRef.current?.(1);
        isDismissingRef.current = false;
        setIsDismissing(false);
        onDismissRef.current(direction);
      };
    },
    [tweenProgress, cancelProgressTween]
  );

  // ── Snap card back to centre ──────────────────────────────────────────────
  const snapBack = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;

    const fromTransform =
      el.style.transform || "translate(0px, 0px) rotate(0deg)";

    // Clear inline transform immediately and use fill: "none" so the finished
    // WAAPI animation never locks transform against subsequent drags.
    el.style.transform = "";
    tweenProgress(progressRef.current, 0, SNAP_DURATION);

    const anim = el.animate(
      [
        { transform: fromTransform },
        { transform: "translate(0px, 0px) rotate(0deg)" },
      ],
      { duration: SNAP_DURATION, easing: SPRING, fill: "none" }
    );
    snapAnimRef.current = anim;

    anim.onfinish = () => {
      if (snapAnimRef.current !== anim) return;
      snapAnimRef.current = null;
      if (!drag.current.active && !isDismissingRef.current) {
        onSwipingChangeRef.current?.(false);
      }
    };
  }, [tweenProgress]);

  // ── Pointer events (window-level tracking prevents image-drag hijack) ─────
  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enabledRef.current || isDismissingRef.current) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;

      const el = cardRef.current;
      if (!el) return;

      cancelProgressTween();
      snapAnimRef.current?.cancel();
      snapAnimRef.current = null;

      drag.current = {
        active: true,
        moved: false,
        startX: e.clientX,
        startY: e.clientY,
      };

      const onMove = (ev: PointerEvent) => {
        if (!drag.current.active) return;
        const dx = ev.clientX - drag.current.startX;
        const dy = ev.clientY - drag.current.startY;

        if (!drag.current.moved) {
          if (Math.hypot(dx, dy) < DRAG_DEADZONE) return;
          drag.current.moved = true;
          onSwipingChangeRef.current?.(true);
          el.style.cursor = "grabbing";
          el.style.willChange = "transform";
          el.style.transition = "none";
        }

        setTransform(dx, dy * 0.25, dx / 20);

        const p = Math.min(Math.abs(dx) / revealDistance, 1);
        progressRef.current = p;
        onProgressRef.current?.(p);
      };

      const onUp = (ev: PointerEvent) => {
        if (!drag.current.active) return;
        const wasMoved = drag.current.moved;
        drag.current.active = false;
        drag.current.moved = false;
        el.style.cursor = "grab";
        el.style.willChange = "";

        if (wasMoved) {
          const dx = ev.clientX - drag.current.startX;
          if (Math.abs(dx) >= threshold) {
            flyOff(dx > 0 ? "right" : "left");
          } else {
            snapBack();
          }
        }

        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    },
    [threshold, revealDistance, flyOff, snapBack, setTransform, cancelProgressTween]
  );

  // ── Keyboard: ArrowLeft / ArrowRight ──────────────────────────────────────
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") flyOff("left");
      else if (e.key === "ArrowRight") flyOff("right");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, flyOff]);

  // ── Public trigger (from X / ♥ buttons) ──────────────────────────────────
  const triggerSwipe = useCallback(
    (direction: SwipeDirection) => {
      flyOff(direction);
    },
    [flyOff]
  );

  return {
    cardRef,
    pointerHandlers: { onPointerDown },
    triggerSwipe,
    isDismissing,
  };
}
