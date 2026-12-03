"use client";

import { ViewTransition, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import { GiTennisCourt } from "react-icons/gi";
import { courtImageTransitionName } from "@/components/courts/CourtCard";
import { TimeSlotButton } from "@/components/courts/TimeSlotButton";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import {
  earliestBookableHour,
  formatHour,
  getHourSlots,
  toDateKey,
} from "@/lib/mock-courts";
import { DURATION, EASE, gsap, matchMotion, travel, useGSAP } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { hoursFromRanges, courtTypeLabel, type BlockedSlot, type Court } from "@/types/court";
import type { BookedRange } from "@/types/booking";

interface CourtDetailProps {
  court: Court;
  initialDate?: string;
  initialStart?: number;
  initialEnd?: number;
}

const today = new Date();

export function CourtDetail({
  court,
  initialDate,
  initialStart,
  initialEnd,
}: CourtDetailProps) {
  const [selectedDate, setSelectedDate] = useState(
    initialDate ?? toDateKey(today),
  );
  const [rangeStart, setRangeStart] = useState<number | null>(
    initialStart ?? null,
  );
  const [rangeEnd, setRangeEnd] = useState<number | null>(
    initialEnd ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [bookedHours, setBookedHours] = useState<Set<number>>(new Set());
  const router = useRouter();
  const articleRef = useRef<HTMLElement>(null);
  const slotGridRef = useRef<HTMLDivElement>(null);

  // Entrance: the image settles from a slight zoom (it's visible from the
  // first paint, and when arriving from a court card it has just morphed
  // into place), then details build up top to bottom, ending on the
  // booking grid.
  useGSAP(
    () => {
      const q = gsap.utils.selector(articleRef);
      matchMotion(({ motion, desktop }) => {
        const reveal = q("[data-court-reveal]");
        if (!motion) {
          gsap.set(reveal, { autoAlpha: 1 });
          return;
        }
        gsap
          .timeline({ defaults: { ease: EASE.out, duration: DURATION.base } })
          .fromTo(
            q("[data-court-image]"),
            { scale: 1.06 },
            { scale: 1, duration: DURATION.slow * 1.5, ease: EASE.expo },
            0,
          )
          .fromTo(
            reveal,
            { autoAlpha: 0, y: travel(desktop) },
            { autoAlpha: 1, y: 0, stagger: 0.07 },
            0.15,
          );
      });
    },
    { scope: articleRef },
  );

  // Changing the date re-runs a quick stagger over the slot grid so the new
  // day's availability reads as fresh data rather than an in-place flicker.
  // Skips the initial render (the entrance above covers that); comparing
  // dates rather than a "first run" flag keeps StrictMode's double effect
  // run from triggering it.
  const animatedDate = useRef(selectedDate);
  useGSAP(
    () => {
      if (animatedDate.current === selectedDate) return;
      animatedDate.current = selectedDate;
      const slotsEl = slotGridRef.current;
      if (!slotsEl) return;
      matchMotion(({ motion }) => {
        if (!motion) return;
        gsap.fromTo(
          slotsEl.children,
          { autoAlpha: 0, y: 6 },
          { autoAlpha: 1, y: 0, duration: DURATION.fast, ease: EASE.out, stagger: 0.015 },
        );
      });
    },
    { dependencies: [selectedDate], scope: slotGridRef },
  );

  const isBookable = court.status === "ACTIVE";
  const slots = useMemo(() => {
    const earliestHour = earliestBookableHour(court.defaultOpenHour, selectedDate);
    return getHourSlots(earliestHour, court.defaultCloseHour);
  }, [court.defaultOpenHour, court.defaultCloseHour, selectedDate]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      apiFetch<BlockedSlot[]>(`/courts/${court.id}/blocked-slots?date=${selectedDate}`, null),
      apiFetch<BookedRange[]>(`/courts/${court.id}/booked-hours?date=${selectedDate}`, null),
    ])
      .then(([blocked, booked]) => {
        if (!cancelled) setBookedHours(hoursFromRanges([...blocked, ...booked]));
      })
      .catch(() => {
        if (!cancelled) setBookedHours(new Set());
      });

    return () => {
      cancelled = true;
    };
  }, [court.id, selectedDate]);

  function resetSelection() {
    setRangeStart(null);
    setRangeEnd(null);
    setError(null);
  }

  function handleSlotClick(hour: number) {
    setError(null);

    if (rangeStart === null || rangeEnd !== null) {
      setRangeStart(hour);
      setRangeEnd(null);
      return;
    }

    if (hour === rangeStart) {
      resetSelection();
      return;
    }

    const start = Math.min(rangeStart, hour);
    const end = Math.max(rangeStart, hour);
    const spansBookedHour = Array.from(bookedHours).some(
      (h) => h >= start && h <= end,
    );

    if (spansBookedHour) {
      setError(
        "That range crosses an already-booked hour. Pick a different range.",
      );
      setRangeStart(hour);
      setRangeEnd(null);
      return;
    }

    setRangeStart(start);
    setRangeEnd(end);
  }

  const hasFullRange = rangeStart !== null && rangeEnd !== null;
  const durationHours = hasFullRange
    ? rangeEnd! - rangeStart! + 1
    : rangeStart !== null
      ? 1
      : 0;

  return (
    <article ref={articleRef} className="mx-auto max-w-4xl px-4 py-12">
      <div className="overflow-hidden rounded-2xl border border-gray-200">
        {/* Shares a name with this court's card image, so arriving from
            a card morphs the image into place (see CourtCard). */}
        <ViewTransition
          name={courtImageTransitionName(court.id)}
          share="court-image"
          default="none"
        >
          <div className="relative flex h-56 items-center justify-center overflow-hidden bg-gradient-to-br from-secondary to-secondary/70 sm:h-72">
            {court.imageUrl ? (
              // Uploaded images are served from Supabase Storage's public
              // bucket — a plain <img> avoids needing that domain
              // allow-listed for next/image.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                data-court-image=""
                src={court.imageUrl}
                alt={court.name}
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
            ) : (
              <GiTennisCourt
                data-court-image=""
                aria-hidden="true"
                className="h-20 w-20 text-primary/80"
              />
            )}
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-secondary">
              {courtTypeLabel(court.type)}
            </span>
          </div>
        </ViewTransition>

        <div className="p-6 sm:p-8">
          <h1
            data-enter=""
            data-court-reveal=""
            className="text-2xl font-bold text-secondary sm:text-3xl"
          >
            {court.name}
          </h1>
          <p
            data-enter=""
            data-court-reveal=""
            className="mt-1 flex items-center gap-1.5 text-sm font-medium text-primary"
          >
            <FiMapPin aria-hidden="true" className="h-4 w-4" />
            {courtTypeLabel(court.type)} &middot; {court.location}
          </p>
          {court.description && (
            <p
              data-enter=""
              data-court-reveal=""
              className="mt-4 text-sm text-gray-600"
            >
              {court.description}
            </p>
          )}
          <p
            data-enter=""
            data-court-reveal=""
            className="mt-2 text-sm font-semibold text-secondary"
          >
            ₱{court.pricePerHour.toFixed(2)} / hour
          </p>

          {!isBookable && (
            <p className="mt-6 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800">
              This court is currently{" "}
              {court.status === "MAINTENANCE" ? "under maintenance" : "inactive"}{" "}
              and not available for booking.
            </p>
          )}

          <div
            data-enter=""
            data-court-reveal=""
            aria-live="polite"
            className={cn(
              "mt-6 rounded-lg p-4 transition-colors duration-300",
              rangeStart !== null ? "bg-primary/10" : "bg-secondary/5",
            )}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Selected Time
            </p>
            {rangeStart !== null ? (
              // Re-keyed per selection so each change replays a short rise,
              // making it obvious the summary updated.
              <div
                key={`${selectedDate}-${rangeStart}-${rangeEnd}`}
                className="animate-rise-in"
              >
                <p className="mt-1 text-secondary">
                  <span className="font-semibold">
                    {formatHour(rangeStart)} –{" "}
                    {formatHour((rangeEnd ?? rangeStart) + 1)}
                  </span>{" "}
                  <span className="text-gray-500">
                    on{" "}
                    {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                      undefined,
                      { month: "long", day: "numeric", year: "numeric" },
                    )}{" "}
                    ({durationHours} hr{durationHours > 1 ? "s" : ""})
                  </span>
                </p>
                <p className="mt-1 text-sm font-semibold text-secondary">
                  Total: ₱{(court.pricePerHour * durationHours).toFixed(2)}
                </p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-gray-500">
                No time selected yet — pick one below.
              </p>
            )}
          </div>

          {/* Animated wrapper kept separate from the inner block so the
              entrance never overrides its opacity-50 "not bookable" state. */}
          <div data-enter="" data-court-reveal="">
            <div
              className={cn(
                "mt-8 border-t border-gray-200 pt-6",
                !isBookable && "pointer-events-none opacity-50",
              )}
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-secondary">
                    Adjust Date &amp; Time
                  </h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Click a start hour and an end hour to select a range.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="court-date"
                    className="mb-1 block text-xs font-medium text-secondary"
                  >
                    Date
                  </label>
                  <div className="flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2">
                    <FiCalendar className="h-4 w-4 text-gray-400" />
                    <input
                      id="court-date"
                      type="date"
                      min={toDateKey(today)}
                      value={selectedDate}
                      onChange={(event) => {
                        setSelectedDate(event.target.value);
                        resetSelection();
                      }}
                      className="text-sm text-secondary focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {slots.length === 0 ? (
                <p className="mt-6 text-sm text-gray-500">
                  No more availability today — try picking a different date.
                </p>
              ) : (
                <div
                  ref={slotGridRef}
                  className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6"
                >
                  {slots.map((hour) => {
                    const isInRange =
                      rangeStart !== null &&
                      hour >= rangeStart &&
                      hour <= (rangeEnd ?? rangeStart);

                    return (
                      <TimeSlotButton
                        key={hour}
                        hour={hour}
                        unavailable={bookedHours.has(hour)}
                        selected={isInRange}
                        rangeIndex={isInRange ? hour - rangeStart! : 0}
                        onSelect={handleSlotClick}
                      />
                    );
                  })}
                </div>
              )}

              {error && (
                <p
                  key={error}
                  role="alert"
                  className="mt-3 animate-rise-in text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-sm border border-gray-300" />
                    Available
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-sm bg-gray-200" />
                    Booked
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-sm bg-primary" />
                    Selected
                  </span>
                </div>

                {rangeStart !== null && (
                  <button
                    type="button"
                    onClick={resetSelection}
                    className="text-xs font-medium text-gray-500 hover:text-secondary hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              <Button
                // Pops once and gains a glow the moment it becomes usable.
                type="button"
                variant="primary"
                disabled={rangeStart === null || !isBookable}
                onClick={() =>
                  router.push(
                    `/checkout?courtId=${court.id}&date=${selectedDate}&start=${rangeStart}&end=${rangeEnd ?? rangeStart}`,
                  )
                }
                className={cn(
                  "mt-6 w-full transition-shadow duration-300",
                  rangeStart !== null &&
                    "animate-pop shadow-lg shadow-primary/40",
                )}
              >
                Continue to Checkout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
