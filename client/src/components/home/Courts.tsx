import { FiArrowRight } from "react-icons/fi";
import { CourtCard } from "@/components/courts/CourtCard";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { LinkButton } from "@/components/ui/LinkButton";
import { apiFetch } from "@/lib/api";
import type { Court } from "@/types/court";

export async function Courts() {
  let courts: Court[] = [];

  try {
    const allCourts = await apiFetch<Court[]>("/courts", null);
    courts = allCourts.filter((court) => court.status === "ACTIVE").slice(0, 4);
  } catch {
    // If the API is briefly unavailable, just render an empty preview
    // instead of breaking the whole homepage.
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-secondary">Our Courts</h2>
          <p className="mt-2 text-gray-600">
            Premium indoor and outdoor pickleball courts, ready to book.
          </p>
        </div>
        <LinkButton href="/courts" icon={FiArrowRight} variant="outline">
          View All Courts
        </LinkButton>
      </div>

      {courts.length === 0 ? (
        <p className="mt-10 text-sm text-gray-500">
          Courts are being set up — check back soon.
        </p>
      ) : (
        <ScrollReveal className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {courts.map((court) => (
            <CourtCard key={court.id} court={court} />
          ))}
        </ScrollReveal>
      )}
    </section>
  );
}
