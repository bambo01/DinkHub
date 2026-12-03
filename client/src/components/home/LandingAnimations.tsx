"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/*
 * All homepage motion in one place. Sections keep their markup and styles;
 * they only carry data attributes saying what to animate:
 *
 *   data-hero / data-hero-image / data-hero-glow
 *   data-hero-item     hero copy, entering in order on load
 *   data-hero-feature  feature strip items
 *   data-split         heading whose words slide up into view
 *   data-reveal        fades and lifts into view
 *   data-reveal-group  its [data-reveal-item] children reveal in a stagger
 *   data-from="left" | "right"  direction for data-reveal
 *   data-parallax      image frame that opens up from a smaller window
 *   data-count="450"   number that counts up from 0 when first seen
 *   data-pop           block that scales into place
 *
 * Every animation ends exactly at the element's normal styles, so the page
 * looks the same as without motion once it has played.
 */

const MOTION = "(prefers-reduced-motion: no-preference)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const DESKTOP = "(min-width: 768px)";

// Everything that starts hidden (see the gating rule in globals.css).
const HIDDEN =
  "[data-hero-item], [data-hero-feature], [data-split], [data-reveal], [data-reveal-item], [data-pop]";

export function LandingAnimations() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    // Reduced motion: show everything as-is, no movement.
    mm.add(REDUCED, () => {
      gsap.set(HIDDEN, { autoAlpha: 1 });
    });

    mm.add({ motion: MOTION, desktop: DESKTOP }, (context) => {
      if (!context.conditions?.motion) return;
      const desktop = Boolean(context.conditions.desktop);
      const lift = desktop ? 40 : 20;

      heroEntrance(lift);
      heroScroll(desktop);
      splitHeadings();
      reveals(lift);
      groups(lift);
      revealImages();
      pops();
      // Put real numbers back if this is torn down mid-count.
      return countUps();
    });
  });

  return null;
}

/* ---------------------------------------------------------------- Hero */

function heroEntrance(lift: number) {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (!hero) return;

  const title = hero.querySelector<HTMLElement>("h1[data-hero-item]");
  const tl = gsap.timeline({ defaults: { ease: "expo.out", duration: 1 } });

  tl.fromTo("[data-hero-image]", { scale: 1.15 }, { scale: 1, duration: 2, ease: "power2.out" }, 0);

  for (const item of gsap.utils.toArray<HTMLElement>("[data-hero-item]", hero)) {
    if (item === title) {
      // Headline builds word by word from behind a mask.
      gsap.set(item, { autoAlpha: 1 });
      const split = SplitText.create(item, { type: "words", mask: "words" });
      tl.from(split.words, { yPercent: 110, stagger: 0.06, duration: 1.1 }, "<0.1");
    } else {
      tl.fromTo(item, { autoAlpha: 0, y: lift }, { autoAlpha: 1, y: 0, clearProps: "transform" }, "<0.12");
    }
  }

  tl.fromTo(
    "[data-hero-feature]",
    { autoAlpha: 0, y: lift },
    { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.9, clearProps: "transform" },
    "<0.15",
  );
}

function heroScroll(desktop: boolean) {
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (!hero) return;

  const scrub = { trigger: hero, start: "top top", end: "bottom top", scrub: true };

  // Background drifts slower than the page.
  gsap.to("[data-hero-image]", { yPercent: desktop ? 15 : 8, ease: "none", scrollTrigger: scrub });

  // The two brand glows breathe slowly while the hero is on screen.
  gsap.utils.toArray<HTMLElement>("[data-hero-glow]", hero).forEach((glow, index) => {
    const drift = gsap.to(glow, {
      x: index === 0 ? -40 : 50,
      y: index === 0 ? 30 : -40,
      scale: 1.15,
      duration: 6 + index * 2,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
    ScrollTrigger.create({
      trigger: hero,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (self.isActive ? drift.play() : drift.pause()),
    });
  });
}

/* ------------------------------------------------------- Scroll reveals */

function splitHeadings() {
  for (const heading of gsap.utils.toArray<HTMLElement>("[data-split]")) {
    gsap.set(heading, { autoAlpha: 1 });
    SplitText.create(heading, {
      type: "words",
      mask: "words",
      // Re-split on resize so line breaks stay correct.
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.words, {
          yPercent: 110,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.06,
          scrollTrigger: { trigger: heading, start: "top 88%", once: true },
        }),
    });
  }
}

function fromVars(el: HTMLElement, lift: number): gsap.TweenVars {
  const from = el.dataset.from;
  if (from === "left") return { autoAlpha: 0, x: -lift * 1.5 };
  if (from === "right") return { autoAlpha: 0, x: lift * 1.5 };
  return { autoAlpha: 0, y: lift };
}

function reveals(lift: number) {
  for (const el of gsap.utils.toArray<HTMLElement>("[data-reveal]")) {
    gsap.fromTo(el, fromVars(el, lift), {
      autoAlpha: 1,
      x: 0,
      y: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
      clearProps: "transform",
    });
  }
}

function groups(lift: number) {
  for (const group of gsap.utils.toArray<HTMLElement>("[data-reveal-group]")) {
    const items = gsap.utils.toArray<HTMLElement>("[data-reveal-item]", group);
    if (items.length === 0) continue;
    // Cards carry a CSS transition for their hover lift; switch it off
    // while GSAP drives the transform so the two don't fight each frame.
    gsap.fromTo(
      items,
      { autoAlpha: 0, y: lift, scale: 0.96, transition: "none" },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: group, start: "top 85%", once: true },
        // Leave no transform behind and hand the transition back, so
        // hover effects work as before.
        clearProps: "transform,transition",
      },
    );
  }
}

function revealImages() {
  for (const frame of gsap.utils.toArray<HTMLElement>("[data-parallax]")) {
    const image = frame.querySelector("img");
    // Frame opens from a smaller rounded window to full size.
    gsap.fromTo(
      frame,
      { clipPath: "inset(10% 8% 10% 8% round 24px)" },
      {
        clipPath: "inset(0% 0% 0% 0% round 16px)",
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: frame, start: "top 85%", once: true },
      },
    );
    if (!image) continue;
    // ...while the picture settles from a zoom to its normal size.
    gsap.fromTo(
      image,
      { scale: 1.25 },
      {
        scale: 1,
        duration: 1.6,
        ease: "expo.out",
        scrollTrigger: { trigger: frame, start: "top 85%", once: true },
      },
    );
  }
}

function pops() {
  for (const el of gsap.utils.toArray<HTMLElement>("[data-pop]")) {
    gsap.fromTo(
      el,
      { autoAlpha: 0, scale: 0.92, y: 30 },
      {
        autoAlpha: 1,
        scale: 1,
        y: 0,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
        clearProps: "transform",
      },
    );
  }
}

/* --------------------------------------------------------- Count-ups */

function countUps() {
  const restore: (() => void)[] = [];
  for (const el of gsap.utils.toArray<HTMLElement>("[data-count]")) {
    const target = Number(el.dataset.count);
    // Only count numbers that start off screen: never reset a value
    // someone is already looking at.
    if (!Number.isFinite(target) || ScrollTrigger.isInViewport(el)) continue;

    const original = el.textContent;
    restore.push(() => {
      el.textContent = original;
    });
    const prefix = el.dataset.prefix ?? "";
    const counter = { n: 0 };
    el.textContent = `${prefix}0`;
    gsap.to(counter, {
      n: target,
      duration: 1.6,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = `${prefix}${Math.round(counter.n)}`;
      },
      onComplete: () => {
        el.textContent = original;
      },
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    });
  }
  return () => restore.forEach((fn) => fn());
}
