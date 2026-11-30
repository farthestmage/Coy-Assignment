"use client";

import { useCallback, useId, useRef } from "react";

/**
 * Imperative controller for the chromatic liquid-glass SVG filter and CSS
 * frosted veil. Updates SVG filter attributes and CSS custom properties
 * directly via DOM refs for 60 fps swipe scrubbing with zero React re-renders.
 */
export function useLiquidGlassController() {
  const rawId = useId();
  // Strip colons from React's useId so url(#id) parses cleanly in CSS
  const filterId = `liquid-glass-${rawId.replace(/:/g, "")}`;

  const mediaRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const redRef = useRef<SVGFEDisplacementMapElement>(null);
  const greenRef = useRef<SVGFEDisplacementMapElement>(null);
  const blueRef = useRef<SVGFEDisplacementMapElement>(null);
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);

  /**
   * Update visual reveal for normalized swipe progress `p` in [0, 1].
   * - `p = 0` → hidden (`opacity: 0`), max liquid-glass blur & refraction
   * - `p = 1` → fully visible (`opacity: 1`), crystal clear (`filter: none`)
   *
   * Blur/distortion uses a cubic retention curve (`frost = 1 - p * p * p`)
   * so liquid-glass blur remains visibly present longer through the swipe.
   */
  const applyGlass = useCallback(
    (progress: number, wrapperEl: HTMLElement | null) => {
      const p = Math.max(0, Math.min(1, progress));
      const frost = 1 - p * p * p;

      if (wrapperEl) {
        wrapperEl.style.opacity = String(p);
      }

      const media = mediaRef.current;
      const veil = veilRef.current;

      if (p >= 0.995) {
        // Fully revealed — strip GPU filter & veil for native sharpness
        if (media) media.style.filter = "none";
        if (veil) veil.style.opacity = "0";
        return;
      }

      if (media) {
        media.style.filter = `url(#${filterId})`;
      }

      // Update SVG displacement channels + Gaussian blur directly on DOM attributes
      if (redRef.current) {
        redRef.current.setAttribute("scale", (frost * -18).toFixed(1));
      }
      if (greenRef.current) {
        greenRef.current.setAttribute("scale", (frost * -48).toFixed(1));
      }
      if (blueRef.current) {
        blueRef.current.setAttribute("scale", (frost * -10).toFixed(1));
      }
      if (blurRef.current) {
        blurRef.current.setAttribute("stdDeviation", (frost * 14).toFixed(2));
      }

      // Update CSS frosted glass veil (universal cross-browser blur + specular rim)
      if (veil) {
        veil.style.opacity = String(frost);
        veil.style.setProperty("--lg-blur", `${(frost * 18).toFixed(1)}px`);
        veil.style.setProperty("--lg-frost", (frost * 0.28).toFixed(3));
        veil.style.setProperty("--lg-sat", (1 + frost * 0.45).toFixed(2));
      }
    },
    [filterId]
  );

  return {
    filterId,
    mediaRef,
    veilRef,
    redRef,
    greenRef,
    blueRef,
    blurRef,
    applyGlass,
  };
}
