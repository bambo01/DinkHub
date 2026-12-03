import { FiArrowRight, FiCalendar, FiClock, FiMapPin, FiUsers } from "react-icons/fi";
import { LinkButton } from "@/components/ui/LinkButton";
import { formatHour } from "@/lib/mock-courts";
import { skillLevelLabel, type Activity } from "@/types/openPlay";

/**
 * Open Play session card, shared by /open-play and the homepage preview.
 * Same hover language as CourtCard: CSS-only, applied on hover-capable
 * devices only, with nothing hidden behind it.
 */
export function OpenPlayCard({ activity }: { activity: Activity }) {
  const dateLabel = new Date(`${activity.eventDate}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const isFull = activity.spotsLeft <= 0;
  const fillPercent =
    activity.capacity > 0
      ? Math.min(100, Math.round((activity.confirmedCount / activity.capacity) * 100))
      : 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-lg has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary motion-reduce:hover:translate-y-0">
      <div className="relative flex h-32 items-center justify-center overflow-hidden bg-gradient-to-br from-secondary to-secondary/70">
        {activity.imageUrl ? (
          // Uploaded images are served from Supabase Storage's public
          // bucket — a plain <img> avoids needing that domain allow-listed
          // for next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activity.imageUrl}
            alt={activity.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:group-hover:scale-100"
          />
        ) : (
          <FiUsers
            aria-hidden="true"
            className="h-12 w-12 text-primary/80 transition-transform duration-500 ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100"
          />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-secondary">
          {skillLevelLabel(activity.skillLevel)}
        </span>
        {isFull && (
          <span className="absolute right-3 top-3 rounded-full bg-gray-900/80 px-2.5 py-1 text-xs font-semibold text-white">
            Full
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-semibold text-secondary">{activity.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
          <FiMapPin aria-hidden="true" className="h-3.5 w-3.5" />
          {activity.courts.map((court) => court.name).join(", ")}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
          <FiCalendar aria-hidden="true" className="h-3.5 w-3.5" />
          {dateLabel}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
          <FiClock aria-hidden="true" className="h-3.5 w-3.5" />
          {formatHour(activity.startHour)} – {formatHour(activity.endHour)}
        </p>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-gray-600">
            {activity.confirmedCount}/{activity.capacity} joined
          </span>
          <span className="font-semibold text-secondary">
            ₱{activity.pricePerSlot.toFixed(2)}
          </span>
        </div>
        {/* How full the session is, at a glance. */}
        <div
          aria-hidden="true"
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100"
        >
          <div
            style={{ width: `${fillPercent}%` }}
            className={isFull ? "h-full rounded-full bg-gray-400" : "h-full rounded-full bg-primary"}
          />
        </div>

        <div className="mt-auto pt-4">
          <LinkButton
            href={`/open-play/${activity.id}`}
            variant="primary"
            className="w-full px-3 py-1.5 text-xs"
          >
            {isFull ? "View Session" : "Join Session"}
            <span className="sr-only">: {activity.title}</span>
            <FiArrowRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0"
            />
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
