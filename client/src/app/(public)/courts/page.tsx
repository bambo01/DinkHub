import { Suspense } from "react";
import { CourtCard } from "@/components/courts/CourtCard";
import { Availability } from "@/components/home/Availability";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { apiFetch } from "@/lib/api";
import type { Court } from "@/types/court";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Courts",
  description:
    "Browse DinkHub's indoor and outdoor pickleball courts, check live availability, and book your time online.",
  alternates: { canonical: "/courts" },
};

// Court roster/status changes from the admin panel — always render fresh
// from the API instead of serving a stale build-time snapshot from
// Vercel's static cache.
export const dynamic = "force-dynamic";

export default async function CourtsPage() {
  let courts: Court[] = [];

  try {
    const allCourts = await apiFetch<Court[]>("/courts", null);
    courts = allCourts.filter((court) => court.status === "ACTIVE");
  } catch {
    // Render the page with an empty state rather than crashing it.
  }

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <h1 className="text-3xl font-bold text-secondary">Our Courts</h1>
        <p className="mt-2 text-gray-600">
          Check what&apos;s open, then book the court that works for you.
        </p>
      </section>

      {courts.length > 0 && (
        <Suspense>
          <Availability courts={courts} />
        </Suspense>
      )}

      <section className="mx-auto max-w-7xl px-4 pb-20">
        {courts.length === 0 ? (
          <p className="text-sm text-gray-500">
            Courts are being set up — check back soon.
          </p>
        ) : (
          <ScrollReveal className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {courts.map((court) => (
              <CourtCard key={court.id} court={court} />
            ))}
          </ScrollReveal>
        )}
      </section>
    </>
  );
}
