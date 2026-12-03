import { FiArrowRight } from "react-icons/fi";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { OpenPlayCard } from "@/components/openPlay/OpenPlayCard";
import { LinkButton } from "@/components/ui/LinkButton";
import { apiFetch } from "@/lib/api";
import { toDateKey } from "@/lib/mock-courts";
import type { Activity } from "@/types/openPlay";

export async function Events() {
  let activities: Activity[] = [];

  try {
    const allActivities = await apiFetch<Activity[]>("/open-play?status=ACTIVE", null);
    const todayKey = toDateKey(new Date());
    activities = allActivities.filter((activity) => activity.eventDate >= todayKey).slice(0, 2);
  } catch {
    // If the API is briefly unavailable, just render an empty preview
    // instead of breaking the whole homepage.
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-secondary">
            Upcoming Open Plays
          </h2>
          <p className="mt-2 text-gray-600">
            Drop-in sessions where you can join by the slot and play with the
            community.
          </p>
        </div>
        <LinkButton href="/open-play" icon={FiArrowRight} variant="outline">
          See All Open Plays
        </LinkButton>
      </div>

      {activities.length === 0 ? (
        <p className="mt-10 text-sm text-gray-500">
          No Open Play sessions scheduled right now — check back soon.
        </p>
      ) : (
        <ScrollReveal
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2"
          stagger={0.12}
        >
          {activities.map((activity) => (
            <OpenPlayCard key={activity.id} activity={activity} />
          ))}
        </ScrollReveal>
      )}
    </section>
  );
}
