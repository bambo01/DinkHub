"use client";

import { useEffect, useState } from "react";
import { FiArrowRight, FiLock, FiUsers } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/LinkButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Club } from "@/types/club";

export default function ClubsPage() {
  const { accessToken } = useAuth();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) return;

    apiFetch<Club[]>("/clubs", accessToken)
      .then(setClubs)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load clubs"))
      .finally(() => setIsLoading(false));
  }, [accessToken]);

  async function toggleMembership(club: Club) {
    if (
      club.isMember &&
      club.visibility === "PRIVATE" &&
      !window.confirm("This club is private — you will need a new invitation to rejoin. Leave anyway?")
    ) {
      return;
    }

    setPendingId(club.id);
    setError(null);
    try {
      await apiFetch(`/clubs/${club.id}/join`, accessToken, {
        method: club.isMember ? "DELETE" : "POST",
      });
      setClubs((current) =>
        current.map((c) =>
          c.id === club.id
            ? { ...c, isMember: !c.isMember, memberCount: c.memberCount + (c.isMember ? -1 : 1) }
            : c,
        ),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <PageHeader
        icon={FiUsers}
        title="Clubs"
        description="Join a club to see the feed, sign up for plays, and chat with the group."
      />

      {error && (
        <p key={error} role="alert" className="mt-6 animate-rise-in text-sm text-red-600">
          {error}
        </p>
      )}
      {isLoading && (
        <ListSkeleton
          rows={3}
          label="Loading clubs…"
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          rowClassName="h-48"
        />
      )}
      {!isLoading && clubs.length === 0 && !error && (
        <EmptyState icon={FiUsers} title="No clubs yet" className="mt-10">
          Check back soon.
        </EmptyState>
      )}

      {/* Cards rise in one after another once the list loads. */}
      <div className="stagger-in mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {clubs.map((club) => (
          <div
            key={club.id}
            className={cn(
              "flex flex-col rounded-xl border bg-white p-5 transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:shadow-lg motion-reduce:hover:translate-y-0",
              club.isMember ? "border-primary/40" : "border-gray-200",
            )}
          >
            <div className="flex items-center gap-3">
              {club.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={club.imageUrl} alt="" className="h-12 w-12 rounded-full object-cover ring-2 ring-primary/40 ring-offset-2" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 font-semibold text-secondary ring-2 ring-primary/40 ring-offset-2">
                  {club.name.charAt(0).toUpperCase()}
                </span>
              )}
              <h3 className="font-semibold text-secondary">{club.name}</h3>
              {club.visibility === "PRIVATE" && (
                <span className="ml-auto flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                  <FiLock className="h-3 w-3" /> Private
                </span>
              )}
            </div>
            {club.description && (
              <p className="mt-1 line-clamp-3 text-sm text-gray-600">{club.description}</p>
            )}
            <p className="mt-3 flex items-center gap-1.5 text-sm text-gray-500">
              <FiUsers aria-hidden="true" className="h-3.5 w-3.5" />
              {club.memberCount} member{club.memberCount === 1 ? "" : "s"}
              {club.isMember && (
                <span className="ml-auto rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-secondary">
                  Joined
                </span>
              )}
            </p>

            <div className="mt-auto flex gap-2 pt-4">
              {club.isMember ? (
                <>
                  <LinkButton
                    href={`/clubs/${club.id}`}
                    variant="primary"
                    linkClassName="group flex-1"
                    className="px-3 py-1.5 text-xs font-semibold"
                  >
                    Open<span className="sr-only"> {club.name}</span>
                    <FiArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
                    />
                  </LinkButton>
                  <Button
                    variant="outline"
                    className="px-3 py-1.5 text-xs"
                    disabled={pendingId === club.id}
                    onClick={() => toggleMembership(club)}
                  >
                    Leave
                  </Button>
                </>
              ) : (
                <Button
                  className="w-full px-3 py-1.5 text-xs"
                  disabled={pendingId === club.id}
                  onClick={() => toggleMembership(club)}
                >
                  {pendingId === club.id ? "Joining…" : "Join Club"}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
