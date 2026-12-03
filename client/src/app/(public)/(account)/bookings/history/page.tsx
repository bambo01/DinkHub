"use client";

import { useEffect, useMemo, useState } from "react";
import { FiClock } from "react-icons/fi";
import { BookingList } from "@/components/bookings/BookingList";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/LinkButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import { toDateKey } from "@/lib/mock-courts";
import { courtBookingToDisplay, openPlayBookingToDisplay, type DisplayBooking } from "@/lib/booking-display";
import { isPastBooking, type CustomerBooking } from "@/types/booking";
import { isPastOpenPlayBooking, type CustomerOpenPlayBooking } from "@/types/openPlay";

export default function BookingHistoryPage() {
  const { accessToken } = useAuth();
  const [courtBookings, setCourtBookings] = useState<CustomerBooking[]>([]);
  const [openPlayBookings, setOpenPlayBookings] = useState<CustomerOpenPlayBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // setIsLoading/setError run synchronously before the fetch kicks off, which
  // react-hooks/set-state-in-effect flags on principle — but the loading
  // state genuinely needs to reset before each fetch starts.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!accessToken) return;

    setIsLoading(true);
    setError(null);

    Promise.all([
      apiFetch<CustomerBooking[]>("/bookings/mine", accessToken),
      apiFetch<CustomerOpenPlayBooking[]>("/open-play/bookings/mine", accessToken),
    ])
      .then(([court, openPlay]) => {
        setCourtBookings(court);
        setOpenPlayBookings(openPlay);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load bookings"))
      .finally(() => setIsLoading(false));
  }, [accessToken]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const pastBookings: DisplayBooking[] = useMemo(() => {
    const todayKey = toDateKey(new Date());
    const past = [
      ...courtBookings.filter((b) => isPastBooking(b, todayKey)).map(courtBookingToDisplay),
      ...openPlayBookings
        .filter((b) => isPastOpenPlayBooking(b, todayKey))
        .map(openPlayBookingToDisplay),
    ];
    return past.sort((a, b) => b.date.localeCompare(a.date) || b.startHour - a.startHour);
  }, [courtBookings, openPlayBookings]);

  return (
    <section className="mx-auto max-w-2xl px-4 py-12">
      <PageHeader icon={FiClock} title="Booking History" description="Your previous bookings." />

      <div className="mt-8">
        {error && (
          <p role="alert" className="animate-rise-in text-sm text-red-600">
            {error}
          </p>
        )}

        {!error && isLoading && <ListSkeleton label="Loading bookings…" />}

        {!error && !isLoading && pastBookings.length === 0 && (
          <EmptyState
            icon={FiClock}
            title="No past bookings yet"
            action={
              <LinkButton href="/courts" variant="primary">
                Book a Court
              </LinkButton>
            }
          >
            Games you&apos;ve played will show up here.
          </EmptyState>
        )}

        {!error && !isLoading && pastBookings.length > 0 && (
          <BookingList bookings={pastBookings} />
        )}
      </div>
    </section>
  );
}
