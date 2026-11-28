"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import { useSwipe } from "@frontend/hooks/useSwipe";
import { useLiquidGlassController } from "@frontend/hooks/useLiquidGlassController";
import { prefersReducedMotion } from "../functions/prefersReducedMotion";
import { PersonCard } from "./PersonCard";
import { LiquidGlassFilter } from "./LiquidGlassFilter";
import type { SwipeableCardProps } from "../types/discover.types";

const CLEAN_POP_EASING = "cubic-bezier(0.22, 1, 0.36, 1)"; // zero overshoot/bounce

// Initial mount pop-in for the very first front photo card
const MOUNT_IN_KEYFRAMES: Keyframe[] = [
  { opacity: "0", transform: "scale(0.94) translateY(8px)" },
  { opacity: "1", transform: "scale(1) translateY(0px)" },
];
const MOUNT_IN_OPTIONS: KeyframeAnimationOptions = {
  duration: 240,
  easing: CLEAN_POP_EASING,
  fill: "backwards",
};

// Post-swipe promotion pop when the back photo card becomes active
const PROMOTE_POP_KEYFRAMES: Keyframe[] = [
  { transform: "scale(0.95)" },
  { transform: "scale(1)" },
];
const PROMOTE_POP_OPTIONS: KeyframeAnimationOptions = {
  duration: 220,
  easing: CLEAN_POP_EASING,
};

// Liquid glass bevel inset shadows adapted from 2026-07-23-liquid-glass-distortion-card-in-css-and-svg
const LIQUID_GLASS_SHADOW =
  "inset 0 0 2px 1px rgb(255 255 255 / 0.35), inset 0 0 10px 4px rgb(255 255 255 / 0.15), inset 0 4px 16px rgb(17 17 26 / 0.05), inset 0 8px 24px rgb(17 17 26 / 0.05), inset 0 6px 56px rgb(17 17 26 / 0.05)";

export function SwipeableCard({
  person,
  isFront,
  revealRef,
  onProgress,
  onDismiss,
}: SwipeableCardProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  // Hide College & Interests while the photo card is actively swiping
  const handleSwipingChange = useCallback((swiping: boolean) => {
    const details = detailsRef.current;
    if (!details) return;
    details.style.opacity = swiping ? "0" : "1";
    details.style.pointerEvents = swiping ? "none" : "";
  }, []);

  const { cardRef, pointerHandlers } = useSwipe({
    enabled: isFront,
    onProgress,
    onSwipingChange: handleSwipingChange,
    onDismiss,
  });

  const {
    filterId,
    mediaRef,
    veilRef,
    redRef,
    greenRef,
    blueRef,
    blurRef,
    applyGlass,
  } = useLiquidGlassController();

  const prevIsFrontRef = useRef<boolean | null>(null);

  // Expose imperative progress setter so the front card can scrub the back card at 60 fps
  useImperativeHandle(
    revealRef,
    () => ({
      setProgress: (p: number) => {
        if (isFront) return;
        if (prefersReducedMotion()) {
          if (outerRef.current) {
            outerRef.current.style.opacity = String(
              Math.max(0, Math.min(1, p))
            );
          }
          return;
        }
        applyGlass(p, outerRef.current);
      },
    }),
    [isFront, applyGlass]
  );

  // Initialize hidden frosted state before first paint when mounted as back card,
  // and handle both initial front-card entry and back -> front promotion pop.
  useLayoutEffect(() => {
    const outer = outerRef.current;
    const photo = cardRef.current;
    const details = detailsRef.current;
    if (!outer || !photo) return;

    const wasFront = prevIsFrontRef.current;
    prevIsFrontRef.current = isFront;

    if (!isFront) {
      if (details) {
        details.style.opacity = "0";
        details.style.pointerEvents = "none";
      }
      if (prefersReducedMotion()) {
        outer.style.opacity = "0";
      } else {
        applyGlass(0, outer);
      }
      return;
    }

    // Card is now front: ensure crystal-clear native rendering & interactivity
    applyGlass(1, outer);
    outer.style.opacity = "1";
    photo.style.pointerEvents = "";
    if (details) {
      details.style.opacity = "1";
      details.style.pointerEvents = "";
    }

    if (prefersReducedMotion()) return;

    if (wasFront === null) {
      // Initial mount as front card (first card on page load)
      photo.animate(MOUNT_IN_KEYFRAMES, MOUNT_IN_OPTIONS);
    } else if (wasFront === false) {
      // Promoted from preloaded back card right after previous swipe finished
      photo.animate(PROMOTE_POP_KEYFRAMES, PROMOTE_POP_OPTIONS);
    }
  }, [isFront, applyGlass, cardRef]);

  // Keep SVG filter node clean if component switches to front
  useEffect(() => {
    if (isFront && mediaRef.current) {
      mediaRef.current.style.filter = "none";
    }
  }, [isFront, mediaRef]);

  const glassVeil = !isFront ? (
    <div
      ref={veilRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
      style={{
        opacity: 1,
        background: "hsl(0 0% 0% / var(--lg-frost, 0.28))",
        backdropFilter:
          "blur(var(--lg-blur, 18px)) saturate(var(--lg-sat, 1.45))",
        WebkitBackdropFilter:
          "blur(var(--lg-blur, 18px)) saturate(var(--lg-sat, 1.45))",
        boxShadow: LIQUID_GLASS_SHADOW,
      }}
    />
  ) : null;

  return (
    <div
      ref={outerRef}
      aria-hidden={!isFront || undefined}
      className={
        isFront
          ? "relative z-10"
          : "pointer-events-none absolute inset-x-0 top-0 z-0"
      }
      style={{
        opacity: isFront ? 1 : 0,
      }}
    >
      {!isFront && (
        <LiquidGlassFilter
          filterId={filterId}
          redRef={redRef}
          greenRef={greenRef}
          blueRef={blueRef}
          blurRef={blurRef}
        />
      )}
      {/* Pass neither onReject nor onLike so X & ♥ buttons stay hidden for now */}
      <PersonCard
        person={person}
        glassVeil={glassVeil}
        photoRef={cardRef}
        photoMediaRef={mediaRef}
        photoPointerHandlers={isFront ? pointerHandlers : undefined}
        photoClassName={
          isFront ? "select-none cursor-grab touch-none" : "select-none"
        }
        detailsRef={detailsRef}
        detailsHidden={!isFront}
      />
    </div>
  );
}
