"use client";

// Single entry point for GSAP so plugin registration happens exactly once
// and every animated component shares the same timing vocabulary.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Media conditions for gsap.matchMedia(). Each animation branches on these
// instead of reading window.matchMedia itself, so GSAP reverts and rebuilds
// the animation automatically when a condition flips (rotate a tablet,
// toggle the OS reduced-motion setting).
export const MEDIA = {
  motion: "(prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 768px)",
  // A mouse/trackpad: cursor-driven effects only make sense here, never on
  // touch screens.
  finePointer: "(hover: hover) and (pointer: fine)",
} as const;

export interface MotionConditions {
  motion: boolean;
  desktop: boolean;
  finePointer: boolean;
}

/**
 * gsap.matchMedia() with typed conditions. Call inside useGSAP so the
 * animations it creates are reverted with the component.
 */
export function matchMotion(
  setup: (conditions: MotionConditions) => void | (() => void),
) {
  return gsap.matchMedia().add(MEDIA, (context) => {
    const conditions = context.conditions ?? {};
    return setup({
      motion: Boolean(conditions.motion),
      desktop: Boolean(conditions.desktop),
      finePointer: Boolean(conditions.finePointer),
    });
  });
}

export const DURATION = {
  fast: 0.3,
  base: 0.6,
  slow: 0.9,
} as const;

export const EASE = {
  out: "power3.out",
  expo: "expo.out",
  inOut: "power2.inOut",
} as const;

// Mobile gets half the travel: big translations feel sluggish on a small
// screen and are more likely to cause motion discomfort.
export function travel(desktop: boolean) {
  return desktop ? 32 : 16;
}

export { gsap, ScrollTrigger, useGSAP };
