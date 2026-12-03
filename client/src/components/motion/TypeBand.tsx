"use client";

import { Fragment, useRef } from "react";
import { gsap, matchMotion, useGSAP } from "@/lib/motion";

interface TypeBandProps {
  /** Phrases repeated along the band, alternating outline and solid. */
  phrases: readonly string[];
}

const REPEAT = 3;

/**
 * Oversized display type that slides sideways as the band crosses the
 * viewport. Purely decorative (aria-hidden): it echoes headings that exist
 * elsewhere as real text.
 */
export function TypeBand({ phrases }: TypeBandProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      matchMotion(({ motion, desktop }) => {
        if (!motion) return;
        gsap.fromTo(
          "[data-band-track]",
          { xPercent: 0 },
          {
            xPercent: desktop ? -20 : -12,
            ease: "none",
            scrollTrigger: {
              trigger: ref.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: ref },
  );

  const items = Array.from({ length: REPEAT }, () => phrases).flat();

  return (
    <div ref={ref} aria-hidden="true" className="overflow-hidden bg-secondary py-8 sm:py-10">
      <div
        data-band-track=""
        className="flex w-max items-center gap-8 whitespace-nowrap font-montserrat text-5xl font-extrabold uppercase leading-none tracking-tight sm:text-7xl lg:text-8xl"
      >
        {items.map((phrase, index) => (
          <Fragment key={index}>
            <span
              className={
                index % 2 === 0
                  ? "text-transparent [-webkit-text-stroke:1.5px_var(--primary)]"
                  : "text-primary"
              }
            >
              {phrase}
            </span>
            <span className="h-3 w-3 flex-none rounded-full bg-white/30 sm:h-4 sm:w-4" />
          </Fragment>
        ))}
      </div>
    </div>
  );
}
