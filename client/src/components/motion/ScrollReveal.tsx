"use client";

import { useRef, type ReactNode } from "react";
import {
  DURATION,
  EASE,
  gsap,
  matchMotion,
  travel,
  useGSAP,
} from "@/lib/motion";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds between each direct child starting its reveal. */
  stagger?: number;
}

/**
 * Fades and lifts its direct children into view, staggered, the first time
 * the block scrolls into the viewport. Server Components can be passed as
 * children: only this thin wrapper ships to the client.
 */
export function ScrollReveal({
  children,
  className,
  stagger = 0.08,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const items = Array.from(root.children);

      matchMotion(({ motion, desktop }) => {
        if (!motion) {
          gsap.set(items, { autoAlpha: 1 });
          return;
        }

        gsap.fromTo(
          items,
          { autoAlpha: 0, y: travel(desktop) },
          {
            autoAlpha: 1,
            y: 0,
            duration: DURATION.base,
            ease: EASE.out,
            stagger,
            scrollTrigger: { trigger: root, start: "top 85%", once: true },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} data-scroll-reveal="" className={className}>
      {children}
    </div>
  );
}
