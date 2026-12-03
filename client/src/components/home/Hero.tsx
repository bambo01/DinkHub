"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  FiCalendar,
  FiArrowRight,
  FiShield,
  FiUsers,
  FiAward,
  FiMapPin,
  FiSearch,
} from "react-icons/fi";
import { Pickleball } from "@/components/motion/Pickleball";
import { SplitWords } from "@/components/motion/SplitWords";
import { LinkButton } from "@/components/ui/LinkButton";
import { toDateKey } from "@/lib/mock-courts";
import { DURATION, EASE, ScrollTrigger, gsap, matchMotion, travel, useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";

const today = new Date();

const features = [
  {
    icon: FiShield,
    title: "Verified & Well-Maintained",
    subtitle: "Courts",
  },
  {
    icon: FiUsers,
    title: "Player-Focused",
    subtitle: "Booking Experience",
  },
  {
    icon: FiAward,
    title: "Top-Rated",
    subtitle: "By the Community",
  },
  {
    icon: FiMapPin,
    title: "Easy to Find",
    subtitle: "Courts Near You",
  },
];

// Floating balls framing the centred copy. `depth` scales how far each one
// reacts to the cursor and to scroll, so nearer (bigger) balls move more.
// Placed around the edges so none sits behind the headline. On phones the
// copy spans the full width, so the two mobile balls sit in the open space
// above the badge instead.
const BALLS = [
  { className: "left-[7%] top-[4%] h-8 w-8 sm:left-[6%] sm:top-[18%] sm:h-14 sm:w-14", depth: 1.2, delay: "0s", mobile: true },
  { className: "right-[7%] top-[12%] h-24 w-24", depth: 1.7, delay: "-2s", mobile: false },
  { className: "left-[12%] bottom-[24%] h-10 w-10 opacity-60 blur-[1px]", depth: 0.6, delay: "-4s", mobile: false },
  { className: "right-[8%] top-[7%] h-11 w-11 sm:right-[12%] sm:top-auto sm:bottom-[28%] sm:h-16 sm:w-16", depth: 1, delay: "-1s", mobile: true },
  { className: "left-[30%] top-[7%] h-7 w-7 opacity-50 blur-[2px]", depth: 0.4, delay: "-3s", mobile: false },
] as const;

export function Hero() {
  const [date, setDate] = useState(toDateKey(today));
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const q = gsap.utils.selector(section);

      // Ambient CSS loops (glow drift, ball bob) only run while the hero is
      // on screen.
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        toggleClass: "hero-live",
      });

      matchMotion(({ motion, desktop, finePointer }) => {
        const entering = q("[data-enter]");

        if (!motion) {
          gsap.set(entering, { autoAlpha: 1 });
          return;
        }

        const distance = travel(desktop);

        // Entrance: the backdrop is visible from the first paint and settles
        // from a slight zoom while the copy builds up from the centre:
        // badge, the three headline beats, copy, search, then the balls
        // drop in around it.
        gsap
          .timeline({ defaults: { duration: DURATION.slow, ease: EASE.expo } })
          .fromTo(q("[data-hero-image]"), { scale: 1.1 }, { scale: 1, duration: 1.8, ease: "power2.out" }, 0)
          .fromTo(q("[data-hero-badge]"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: DURATION.base }, 0.1)
          .set(q("[data-hero-title]"), { autoAlpha: 1 }, 0.2)
          .fromTo(q("[data-hero-title] [data-word]"), { yPercent: 110 }, { yPercent: 0, stagger: 0.14 }, 0.2)
          .fromTo(q("[data-hero-copy]"), { autoAlpha: 0, y: distance }, { autoAlpha: 1, y: 0 }, 0.6)
          .fromTo(q("[data-hero-cta]"), { autoAlpha: 0, y: distance }, { autoAlpha: 1, y: 0, stagger: 0.08 }, 0.7)
          .fromTo(
            q("[data-ball]"),
            { autoAlpha: 0, scale: 0.4 },
            { autoAlpha: 1, scale: 1, duration: DURATION.slow, ease: "back.out(1.6)", stagger: 0.08 },
            0.75,
          )
          .fromTo(q("[data-hero-feature]"), { autoAlpha: 0, y: distance }, { autoAlpha: 1, y: 0, stagger: 0.06 }, 0.85);

        // Scroll-away: backdrop drifts slower than the page, copy lifts and
        // fades, balls rise at their own depth. Scrubbed, never fights the
        // user's scroll speed. Mobile keeps only the gentle backdrop drift.
        const scrub = { trigger: section, start: "top top", end: "bottom top", scrub: true };

        gsap.to(q("[data-hero-parallax]"), { yPercent: desktop ? 18 : 8, ease: "none", scrollTrigger: scrub });

        if (desktop) {
          gsap.to(q("[data-hero-content]"), { y: -80, opacity: 0, ease: "none", scrollTrigger: scrub });
          for (const ball of q("[data-ball]")) {
            const depth = Number(ball.parentElement?.dataset.depth ?? 1);
            gsap.to(ball, { y: -160 * depth, ease: "none", scrollTrigger: scrub });
          }
        }

        if (!finePointer) return;

        // Cursor interaction (mouse/trackpad only): a soft spotlight follows
        // the pointer and lifts the photo beneath it, and the balls lean
        // away from it by depth. quickTo eases toward each new target on
        // GSAP's ticker, so pointer events never write styles directly.
        const glow = q("[data-hero-glow]")[0];
        const glowX = gsap.quickTo(glow, "x", { duration: 0.6, ease: "power3" });
        const glowY = gsap.quickTo(glow, "y", { duration: 0.6, ease: "power3" });
        const balls = q("[data-depth]").map((el) => ({
          depth: Number(el.dataset.depth),
          x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }),
          y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }),
        }));

        function handleMove(event: PointerEvent) {
          const rect = section!.getBoundingClientRect();
          const px = event.clientX - rect.left;
          const py = event.clientY - rect.top;
          glowX(px);
          glowY(py);
          const nx = px / rect.width - 0.5;
          const ny = py / rect.height - 0.5;
          for (const ball of balls) {
            ball.x(nx * -36 * ball.depth);
            ball.y(ny * -36 * ball.depth);
          }
        }
        function handleEnter(event: PointerEvent) {
          // Jump the spotlight to the entry point so it doesn't sweep in
          // from wherever it last was.
          const rect = section!.getBoundingClientRect();
          gsap.set(glow, { x: event.clientX - rect.left, y: event.clientY - rect.top });
          gsap.to(glow, { opacity: 1, duration: 0.5 });
        }
        function handleLeave() {
          gsap.to(glow, { opacity: 0, duration: 0.6 });
          for (const ball of balls) {
            ball.x(0);
            ball.y(0);
          }
        }

        section.addEventListener("pointermove", handleMove);
        section.addEventListener("pointerenter", handleEnter);
        section.addEventListener("pointerleave", handleLeave);
        return () => {
          section.removeEventListener("pointermove", handleMove);
          section.removeEventListener("pointerenter", handleEnter);
          section.removeEventListener("pointerleave", handleLeave);
        };
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className="group/hero relative isolate overflow-hidden bg-secondary">
      {/* ---- Background (all decorative) ---- */}
      <div className="absolute inset-0" aria-hidden="true">
        <div data-hero-parallax="" className="absolute inset-0">
          {/* Starts at the entrance's zoom in CSS so the first paint matches
              where GSAP begins (no jump on hydration). */}
          <div
            data-hero-image=""
            className="absolute inset-0 motion-safe:transform-[scale(1.1)]"
          >
            <Image
              src="/hero5.png"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-40"
            />
          </div>
        </div>

        {/* Drifting brand light. Paused unless the hero is on screen. */}
        <div className="absolute -left-32 -top-40 h-[28rem] w-[28rem] rounded-full bg-primary/25 blur-3xl motion-safe:animate-drift [animation-play-state:paused] group-[.hero-live]/hero:[animation-play-state:running]" />
        <div className="absolute -right-24 top-1/4 h-[24rem] w-[24rem] rounded-full bg-[#1d8fa8]/30 blur-3xl motion-safe:animate-drift [animation-delay:-8s] [animation-play-state:paused] group-[.hero-live]/hero:[animation-play-state:running]" />
        <div className="absolute -bottom-40 left-1/3 h-[22rem] w-[22rem] rounded-full bg-primary/20 blur-3xl motion-safe:animate-drift [animation-delay:-14s] [animation-play-state:paused] group-[.hero-live]/hero:[animation-play-state:running]" />

        {/* Legibility: darker towards the edges and the bottom, where the
            feature strip sits. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_42%,rgba(6,46,64,0.35),rgba(6,46,64,0.85))]" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-secondary to-transparent" />

        {/* Cursor spotlight (mouse only; positioned by GSAP). */}
        <div
          data-hero-glow=""
          className="pointer-events-none absolute left-0 top-0 -ml-[300px] -mt-[300px] h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(158,208,15,0.34),rgba(158,208,15,0.1)_40%,transparent_65%)] opacity-0 mix-blend-screen"
        />

        {/* Floating balls: outer = cursor lean, middle = entrance/scroll,
            inner = idle bob. Each layer owns one transform. */}
        {BALLS.map((ball, index) => (
          <div
            key={index}
            data-depth={ball.depth}
            className={cn("absolute", ball.className, !ball.mobile && "hidden sm:block")}
          >
            <div data-ball="" data-enter="" className="h-full w-full">
              <div
                style={{ animationDelay: ball.delay }}
                className="h-full w-full drop-shadow-[0_12px_18px_rgba(0,0,0,0.35)] motion-safe:animate-float [animation-play-state:paused] group-[.hero-live]/hero:[animation-play-state:running]"
              >
                <Pickleball />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ---- Content ---- */}
      <div className="relative mx-auto flex min-h-[560px] max-w-7xl items-center justify-center px-4 pb-24 pt-20 sm:pb-28 lg:min-h-[calc(100svh-14rem)]">
        <div data-hero-content="" className="flex max-w-3xl flex-col items-center text-center">
          <span
            data-enter=""
            data-hero-badge=""
            className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1 text-sm font-semibold text-primary backdrop-blur-sm"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            Pickleball Court Booking
          </span>
          <h1
            data-enter=""
            data-hero-title=""
            className="mt-6 font-montserrat text-5xl font-extrabold uppercase leading-[0.92] tracking-tight text-white sm:text-7xl lg:text-8xl"
          >
            <SplitWords text="Book. Play." />{" "}
            <span className="text-primary">
              <SplitWords text="Repeat." />
            </span>
          </h1>
          <p
            data-enter=""
            data-hero-copy=""
            className="mt-6 max-w-xl text-lg text-white/80 sm:text-xl"
          >
            Find an open court, book your hour, and pay online in minutes.
            Then just show up and play.
          </p>

          <div
            data-enter=""
            data-hero-cta=""
            className="mt-10 flex w-full max-w-xl flex-col gap-2 rounded-2xl bg-white/95 p-3 text-left shadow-2xl shadow-black/30 sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-gray-200 px-3 py-2">
              <FiCalendar aria-hidden="true" className="h-4 w-4 flex-none text-gray-400" />
              <input
                type="date"
                min={toDateKey(today)}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                aria-label="Date"
                className="w-full bg-transparent text-sm text-secondary focus:outline-none"
              />
            </div>
            <LinkButton
              href={`/courts?date=${date}`}
              icon={FiSearch}
              variant="primary"
              className="justify-center"
            >
              Check Availability
            </LinkButton>
          </div>

          <div data-enter="" data-hero-cta="" className="mt-4">
            <LinkButton
              href="/open-play"
              icon={FiArrowRight}
              variant="outline-light"
              className="flex-row-reverse"
            >
              Or join an Open Play session
            </LinkButton>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-14 max-w-6xl px-4 pb-10 sm:-mt-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 rounded-2xl bg-[#f4f7ea] px-6 py-6 shadow-xl sm:grid-cols-4 sm:gap-6">
          {features.map(({ icon: Icon, title, subtitle }) => (
            <div
              key={title}
              data-enter=""
              data-hero-feature=""
              className="flex items-center gap-3"
            >
              <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-primary text-secondary">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <div className="text-sm leading-tight">
                <p className="font-semibold text-secondary">{title}</p>
                <p className="text-secondary/70">{subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
