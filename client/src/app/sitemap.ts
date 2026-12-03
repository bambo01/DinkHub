import type { MetadataRoute } from "next";
import { apiFetch } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import type { Court } from "@/types/court";

// Court roster changes from the admin panel; refresh hourly rather than
// freezing whatever existed at build time.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/courts`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/open-play`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/events/past`, changeFrequency: "weekly", priority: 0.4 },
  ];

  try {
    const courts = await apiFetch<Court[]>("/courts", null);
    for (const court of courts.filter((c) => c.status === "ACTIVE")) {
      pages.push({
        url: `${SITE_URL}/courts/${court.id}`,
        changeFrequency: "weekly",
        priority: 0.7,
        ...(court.imageUrl ? { images: [court.imageUrl] } : {}),
      });
    }
  } catch {
    // API unavailable: still serve the static pages.
  }

  return pages;
}
