import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import { courtTypeLabel, type Court } from "@/types/court";
import { CourtDetail } from "@/components/courts/CourtDetail";

export async function generateMetadata(
  props: PageProps<"/courts/[courtId]">,
): Promise<Metadata> {
  const { courtId } = await props.params;
  let court: Court;
  try {
    // Same GET as the page below; Next memoizes it within the request.
    court = await apiFetch<Court>(`/courts/${courtId}`, null);
  } catch {
    // The page itself handles 404s/errors; fall back to the site defaults.
    return {};
  }

  const title = `${court.name} — ${courtTypeLabel(court.type)} Pickleball Court`;
  const description =
    court.description ??
    `Book ${court.name}, a ${courtTypeLabel(court.type).toLowerCase()} pickleball court at ${court.location}, from ₱${court.pricePerHour} per hour.`;
  const url = `/courts/${court.id}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "DinkHub",
      type: "website",
      ...(court.imageUrl ? { images: [{ url: court.imageUrl, alt: court.name }] } : {}),
    },
  };
}

// Availability/booked-hours changes constantly — always render fresh from
// the API instead of serving a stale build-time snapshot from Vercel's
// static cache.
export const dynamic = "force-dynamic";

export default async function CourtPage(
  props: PageProps<"/courts/[courtId]">,
) {
  const { courtId } = await props.params;

  let court: Court;
  try {
    court = await apiFetch<Court>(`/courts/${courtId}`, null);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    throw err;
  }

  const searchParams = await props.searchParams;
  const date =
    typeof searchParams.date === "string" ? searchParams.date : undefined;
  const start =
    typeof searchParams.start === "string"
      ? Number(searchParams.start)
      : undefined;
  const end =
    typeof searchParams.end === "string"
      ? Number(searchParams.end)
      : undefined;

  return (
    <CourtDetail
      court={court}
      initialDate={date}
      initialStart={Number.isFinite(start) ? start : undefined}
      initialEnd={Number.isFinite(end) ? end : undefined}
    />
  );
}
