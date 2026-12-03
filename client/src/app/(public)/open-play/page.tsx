import { FiUsers } from "react-icons/fi";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { OpenPlayCard } from "@/components/openPlay/OpenPlayCard";
import { apiFetch } from "@/lib/api";
import { toDateKey } from "@/lib/mock-courts";
import type { Activity } from "@/types/openPlay";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Open Play",
  description:
    "Join upcoming DinkHub Open Play sessions: drop-in pickleball by the slot, all skill levels welcome.",
  alternates: { canonical: "/open-play" },
};

// Session availability changes constantly (new activities, spots filling
// up) — always render fresh from the API instead of serving a stale
// build-time snapshot from Vercel's static cache.
export const dynamic = "force-dynamic";

export default async function OpenPlayPage() {
  let activities: Activity[] = [];

  try {
    const allActivities = await apiFetch<Activity[]>("/open-play?status=ACTIVE", null);
    const todayKey = toDateKey(new Date());
    activities = allActivities.filter((activity) => activity.eventDate >= todayKey);
  } catch {
    // Render the page with an empty state rather than crashing it.
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="stagger-in flex items-center gap-3">
        <span className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-primary/15 text-secondary">
          <FiUsers aria-hidden="true" className="h-7 w-7" />
        </span>
        <div>
          <h1 className="text-3xl font-bold text-secondary">Open Play</h1>
          <p className="mt-1 text-gray-600">
            Drop-in sessions — join the community and play by the slot, not
            the full court.
          </p>
        </div>
      </div>

      {activities.length === 0 ? (
        <p className="mt-10 text-sm text-gray-500">
          No Open Play sessions scheduled right now — check back soon.
        </p>
      ) : (
        <ScrollReveal className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {activities.map((activity) => (
            <OpenPlayCard key={activity.id} activity={activity} />
          ))}
        </ScrollReveal>
      )}
    </section>
  );
}
