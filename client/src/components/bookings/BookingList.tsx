import Link from "next/link";
import { FiCalendar, FiChevronRight, FiClock } from "react-icons/fi";
import { formatHour } from "@/lib/mock-courts";
import { cn } from "@/lib/utils";
import type { DisplayBooking } from "@/lib/booking-display";

const statusStyles: Record<DisplayBooking["status"], string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-primary/15 text-secondary",
  CANCELLED: "bg-gray-100 text-gray-500",
  COMPLETED: "bg-secondary/10 text-secondary",
  EXPIRED: "bg-gray-100 text-gray-400",
};

// Coloured edge on each card, so status reads at a glance down the list.
const statusAccent: Record<DisplayBooking["status"], string> = {
  PENDING_PAYMENT: "before:bg-amber-400",
  CONFIRMED: "before:bg-primary",
  CANCELLED: "before:bg-gray-200",
  COMPLETED: "before:bg-secondary/40",
  EXPIRED: "before:bg-gray-200",
};

export function BookingList({ bookings }: { bookings: DisplayBooking[] }) {
  return (
    // Cards rise in one after another when the list first renders.
    <ul className="stagger-in space-y-3">
      {bookings.map((booking) => (
        <li key={`${booking.kind}-${booking.id}`}>
          <Link
            href={booking.href}
            className={cn(
              "group relative flex items-start justify-between gap-3 overflow-hidden rounded-xl border border-gray-200 bg-white p-4 pl-5 transition-[transform,box-shadow,border-color] duration-300 ease-out before:absolute before:inset-y-0 before:left-0 before:w-1 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:hover:translate-y-0",
              statusAccent[booking.status],
            )}
          >
            <div className="min-w-0">
              <p className="font-semibold text-secondary">
                {booking.title}
                {booking.kind === "open-play" && (
                  <span className="ml-2 rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-secondary">
                    Open Play
                  </span>
                )}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
                <span className="flex items-center gap-1.5">
                  <FiCalendar aria-hidden="true" className="h-3.5 w-3.5" />
                  {booking.date}
                </span>
                <span className="flex items-center gap-1.5">
                  <FiClock aria-hidden="true" className="h-3.5 w-3.5" />
                  {formatHour(booking.startHour)} – {formatHour(booking.endHour)}
                </span>
              </p>
              <p className="mt-1 font-mono text-xs text-gray-400">
                {booking.referenceNumber}
              </p>
            </div>

            <div className="flex flex-none items-start gap-2">
              <div className="text-right">
                <span
                  className={cn(
                    "whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
                    statusStyles[booking.status],
                  )}
                >
                  {booking.status.replace("_", " ")}
                </span>
                <p className="mt-1 text-sm font-semibold text-secondary">
                  ₱{booking.amount.toFixed(2)}
                </p>
              </div>
              <FiChevronRight
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 text-gray-300 transition-[transform,color] duration-300 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:group-hover:translate-x-0"
              />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
