"use client";

import { useRef } from "react";
import Image from "next/image";
import { FiArrowRight, FiCheckCircle, FiClock, FiMapPin } from "react-icons/fi";
import { GiTennisCourt } from "react-icons/gi";
import { Pickleball } from "@/components/motion/Pickleball";
import { SplitWords } from "@/components/motion/SplitWords";
import { LinkButton } from "@/components/ui/LinkButton";
import { DURATION, EASE, MEDIA, gsap, travel, useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    label: "Find",
    title: "Find your court",
    body: "Browse indoor and outdoor courts and see what's open on the day you want to play.",
    href: "/courts",
    cta: "Browse Courts",
  },
  {
    label: "Book",
    title: "Book your time",
    body: "Pick a start and end hour, check your total, and pay securely online. Confirmation is instant.",
    href: "/courts#availability",
    cta: "Check Availability",
  },
  {
    label: "Play",
    title: "Get on court",
    body: "Show your booking reference at the venue and play — or join an Open Play session and meet the community.",
    href: "/open-play",
    cta: "Join Open Play",
  },
] as const;

// The pinned, scroll-scrubbed version needs the whole section on screen at
// once. Anywhere else (phones, short laptop windows, reduced motion) the
// steps render as a normal stacked list.
const PIN_QUERY = `${MEDIA.desktop} and (min-height: 700px) and ${MEDIA.motion}`;

// Header is h-20 and sticky, so the section pins just below it.
const HEADER_OFFSET = 80;

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const q = gsap.utils.selector(section);

      gsap.matchMedia().add(
        { pin: PIN_QUERY, motion: MEDIA.motion, desktop: MEDIA.desktop },
        (context) => {
          const pin = Boolean(context.conditions?.pin);
          const motion = Boolean(context.conditions?.motion);
          const desktop = Boolean(context.conditions?.desktop);
          if (!motion) return;

          gsap.fromTo(
            q("[data-how-heading] [data-word]"),
            { yPercent: 110 },
            {
              yPercent: 0,
              duration: DURATION.slow,
              ease: EASE.expo,
              stagger: 0.08,
              scrollTrigger: { trigger: q("[data-how-heading]")[0], start: "top 85%", once: true },
            },
          );

          const fills = q("[data-book-fill]");

          if (!pin) {
            for (const step of q("[data-step]")) {
              gsap.fromTo(
                step,
                { autoAlpha: 0, y: travel(desktop) },
                {
                  autoAlpha: 1,
                  y: 0,
                  duration: DURATION.base,
                  ease: EASE.out,
                  scrollTrigger: { trigger: step, start: "top 85%", once: true },
                },
              );
            }
            gsap.fromTo(
              fills,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: DURATION.fast,
                ease: EASE.out,
                stagger: 0.15,
                delay: 0.3,
                scrollTrigger: { trigger: fills[0], start: "top 85%", once: true },
              },
            );
            return;
          }

          // Pinned mode: stack the steps in one grid cell (CSS keyed off
          // this attribute) and scrub between them.
          section.dataset.pinned = "true";

          const texts = q("[data-step-text]");
          const visuals = q("[data-step-visual]");
          const labels = q("[data-track-label]");
          const track = q("[data-track]")[0];
          const ball = q("[data-ball]")[0];

          gsap.set(texts.slice(1), { autoAlpha: 0, y: 40 });
          gsap.set(visuals.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
          gsap.set(labels.slice(1), { opacity: 0.35 });
          gsap.set(fills, { scaleX: 0 });

          const tl = gsap.timeline({
            defaults: { ease: EASE.inOut },
            scrollTrigger: {
              trigger: section,
              start: `top ${HEADER_OFFSET}px`,
              end: () => `+=${window.innerHeight * 1.5}`,
              pin: true,
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          });

          // Ball rolls (rotation matches distance travelled) to the next
          // stage marker during each handoff, and rests on it in between.
          const ballSize = ball.offsetWidth;
          const ballX = (stage: number) => (track.offsetWidth * stage) / (STEPS.length - 1);
          const ballTurns = (stage: number) => (ballX(stage) / (Math.PI * ballSize)) * 360;

          tl.to({}, { duration: 0.4 });
          for (let i = 1; i < STEPS.length; i++) {
            const at = `step${i}`;
            tl.addLabel(at)
              .to(texts[i - 1], { autoAlpha: 0, y: -40, duration: 0.5 }, at)
              .to(texts[i], { autoAlpha: 1, y: 0, duration: 0.5 }, `${at}+=0.25`)
              .to(visuals[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.75 }, at)
              .to(labels[i], { opacity: 1, duration: 0.3 }, `${at}+=0.45`)
              .to(ball, { x: () => ballX(i), rotation: () => ballTurns(i), duration: 0.75 }, at);
            if (i === 1) {
              tl.to(fills, { scaleX: 1, duration: 0.25, stagger: 0.15, ease: EASE.out }, ">-0.1");
            }
            tl.to({}, { duration: 0.6 });
          }

          return () => {
            delete section.dataset.pinned;
          };
        },
      );
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="group/how scroll-mt-20 bg-white py-20 data-[pinned=true]:flex data-[pinned=true]:min-h-[calc(100svh-5rem)] data-[pinned=true]:flex-col data-[pinned=true]:justify-center data-[pinned=true]:py-10"
    >
      <div className="mx-auto w-full max-w-6xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="inline-block rounded-full bg-primary/15 px-4 py-1 text-sm font-semibold text-primary">
              How It Works
            </span>
            <h2
              id="how-it-works-heading"
              data-how-heading=""
              className="mt-4 font-montserrat text-4xl font-extrabold uppercase tracking-tight text-secondary sm:text-5xl"
            >
              <SplitWords text="Find. Book. Play." />
            </h2>
          </div>

          {/* Progress track — only meaningful while pinned. */}
          <div
            aria-hidden="true"
            className="hidden w-full max-w-md pb-1 group-data-[pinned=true]/how:block"
          >
            <div className="flex justify-between font-montserrat text-xs font-bold uppercase tracking-[0.2em] text-secondary">
              {STEPS.map((step) => (
                <span key={step.label} data-track-label="">
                  {step.label}
                </span>
              ))}
            </div>
            <div data-track="" className="relative mt-4 h-px bg-secondary/20">
              <span data-ball="" className="absolute -left-2.5 -top-2.5 block h-5 w-5">
                <Pickleball />
              </span>
            </div>
          </div>
        </div>

        <ol className="mt-12 grid gap-16 group-data-[pinned=true]/how:mt-10 group-data-[pinned=true]/how:gap-0">
          {STEPS.map((step, index) => (
            <li
              key={step.label}
              data-step=""
              className="grid items-center gap-8 md:grid-cols-2 md:gap-12 group-data-[pinned=true]/how:pointer-events-none group-data-[pinned=true]/how:[grid-area:1/1]"
            >
              <div data-step-text="" className="pointer-events-auto">
                <p className="font-montserrat text-sm font-bold tracking-[0.2em] text-primary">
                  0{index + 1} · {step.label.toUpperCase()}
                </p>
                <h3 className="mt-2 text-2xl font-bold text-secondary sm:text-3xl">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-md text-gray-600">{step.body}</p>
                <LinkButton
                  href={step.href}
                  variant="outline"
                  icon={FiArrowRight}
                  className="mt-6 flex-row-reverse"
                >
                  {step.cta}
                </LinkButton>
              </div>

              <div
                data-step-visual=""
                aria-hidden="true"
                className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#f4f7ea] shadow-xl shadow-secondary/10"
              >
                {index === 0 && <FindVisual />}
                {index === 1 && <BookVisual />}
                {index === 2 && <PlayVisual />}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* Decorative previews of each stage, styled after the real booking UI. */

const SAMPLE_COURTS = [
  { name: "Court 1", type: "Indoor", open: true },
  { name: "Court 2", type: "Outdoor", open: true },
  { name: "Court 3", type: "Indoor", open: false },
];

function FindVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-6 sm:p-10">
      {SAMPLE_COURTS.map((court) => (
        <div
          key={court.name}
          className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
              <GiTennisCourt className="h-5 w-5 text-primary" />
            </span>
            <div>
              <p className="text-sm font-semibold text-secondary">{court.name}</p>
              <p className="flex items-center gap-1 text-xs text-gray-500">
                <FiMapPin className="h-3 w-3" />
                {court.type}
              </p>
            </div>
          </div>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-semibold",
              court.open ? "bg-primary/20 text-secondary" : "bg-gray-100 text-gray-400",
            )}
          >
            {court.open ? "Open" : "Full"}
          </span>
        </div>
      ))}
    </div>
  );
}

const SAMPLE_SLOTS = [
  { label: "4–5 PM", state: "open" },
  { label: "5–6 PM", state: "booked" },
  { label: "6–7 PM", state: "selected" },
  { label: "7–8 PM", state: "selected" },
  { label: "8–9 PM", state: "open" },
  { label: "9–10 PM", state: "open" },
] as const;

function BookVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-4 p-6 sm:p-10">
      <div className="grid grid-cols-3 gap-2">
        {SAMPLE_SLOTS.map((slot) => (
          <div
            key={slot.label}
            className={cn(
              "relative flex items-center justify-center gap-1 overflow-hidden rounded-md border px-2 py-2.5 text-xs font-medium",
              slot.state === "booked"
                ? "border-gray-200 bg-gray-100 text-gray-400 line-through"
                : slot.state === "selected"
                  ? "border-primary bg-white text-secondary"
                  : "border-gray-200 bg-white text-secondary",
            )}
          >
            {slot.state === "selected" && (
              <span data-book-fill="" className="absolute inset-0 origin-left bg-primary" />
            )}
            <FiClock className="relative h-3 w-3" />
            <span className="relative">{slot.label}</span>
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-white p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Selected Time
        </p>
        <p className="mt-1 text-sm font-semibold text-secondary">
          6:00 PM – 8:00 PM <span className="font-normal text-gray-500">(2 hrs)</span>
        </p>
        <div className="mt-3 rounded-md bg-primary py-2 text-center text-xs font-semibold text-secondary">
          Continue to Checkout
        </div>
      </div>
    </div>
  );
}

function PlayVisual() {
  return (
    <>
      <Image
        src="/hero4.png"
        alt=""
        fill
        sizes="(min-width: 768px) 45vw, 100vw"
        className="object-cover"
      />
      <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-secondary shadow-lg">
        <FiCheckCircle className="h-4 w-4 text-primary" />
        Booking confirmed
      </div>
    </>
  );
}
