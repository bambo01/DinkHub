import { ViewTransition } from "react";
import { FiArrowRight, FiMapPin } from "react-icons/fi";
import { GiTennisCourt } from "react-icons/gi";
import { LinkButton } from "@/components/ui/LinkButton";
import { courtTypeLabel, type Court } from "@/types/court";

/** Shared by a court's card image and its detail-page hero so the image
 *  morphs between them on navigation (React <ViewTransition>). */
export function courtImageTransitionName(courtId: string) {
  return `court-image-${courtId}`;
}

/**
 * Court preview card used on the homepage and /courts. Hover motion is pure
 * CSS (Tailwind v4 only applies `hover:` on devices that can hover), so
 * touch users get the same card with nothing hidden behind a hover state.
 */
export function CourtCard({ court }: { court: Court }) {
  return (
    <div className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-lg has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary motion-reduce:hover:translate-y-0">
      <ViewTransition
        name={courtImageTransitionName(court.id)}
        share="court-image"
        default="none"
      >
        <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-secondary to-secondary/70">
          {court.imageUrl ? (
            // Uploaded images are served from Supabase Storage's public
            // bucket — a plain <img> avoids needing that domain allow-listed
            // for next/image.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={court.imageUrl}
              alt={court.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:group-hover:scale-100"
            />
          ) : (
            <GiTennisCourt
              aria-hidden="true"
              className="h-14 w-14 text-primary/80 transition-transform duration-500 ease-out group-hover:scale-110 motion-reduce:group-hover:scale-100"
            />
          )}
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-secondary">
            {courtTypeLabel(court.type)}
          </span>
        </div>
      </ViewTransition>

      <div className="p-4">
        <h3 className="font-semibold text-secondary">{court.name}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
          <FiMapPin aria-hidden="true" className="h-3.5 w-3.5" />
          {court.location}
        </p>
        <div className="mt-4">
          <LinkButton
            href={`/courts/${court.id}`}
            variant="primary"
            className="w-full px-3 py-1.5 text-xs"
          >
            Book Now
            {/* Every card's CTA reads "Book Now" — name the court for
                screen-reader link lists. */}
            <span className="sr-only">{court.name}</span>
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
