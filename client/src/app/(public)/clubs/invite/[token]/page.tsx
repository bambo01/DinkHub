"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FiLock } from "react-icons/fi";
import { AuthShell } from "@/components/layout/AuthShell";
import { Button } from "@/components/ui/Button";
import { LinkButton } from "@/components/ui/LinkButton";
import { useAuth } from "@/context/AuthContext";
import { apiFetch, ApiError } from "@/lib/api";
import type { InvitePreview } from "@/types/club";

// Lives outside the (account) layout on purpose: that layout bounces
// logged-out visitors to "/", which would lose the invite. Here they get a
// log-in / sign-up prompt that returns them to this page afterwards.
export default function ClubInvitePage() {
  const { token } = useParams<{ token: string }>();
  const { user, accessToken, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();

  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);

  useEffect(() => {
    if (isAuthLoading || !accessToken) return;

    apiFetch<InvitePreview>(`/clubs/invites/${token}`, accessToken)
      .then(setPreview)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Invalid invite"))
      .finally(() => setIsLoading(false));
  }, [token, accessToken, isAuthLoading]);

  async function handleAccept() {
    setIsAccepting(true);
    setError(null);
    try {
      const result = await apiFetch<{ clubId: string }>(
        `/clubs/invites/${token}/accept`,
        accessToken,
        { method: "POST" },
      );
      router.push(`/clubs/${result.clubId}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to accept invite");
      setIsAccepting(false);
    }
  }

  const redirect = encodeURIComponent(`/clubs/invite/${token}`);

  return (
    <AuthShell className="text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-secondary">
        <FiLock aria-hidden="true" className="h-6 w-6" />
      </span>

      {(isAuthLoading || (user && isLoading)) && (
        <p role="status" className="mt-4 text-sm text-gray-500">
          Checking invitation…
        </p>
      )}

      {!isAuthLoading && !user && (
        <>
          <h1 className="mt-4 text-xl font-bold text-secondary">You&apos;re invited to a club</h1>
          <p className="mt-2 text-sm text-gray-600">
            Log in or create an account to accept this invitation.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <LinkButton href={`/login?redirect=${redirect}`} variant="primary">
              Log in
            </LinkButton>
            <LinkButton href={`/register?redirect=${redirect}`} variant="outline">
              Create account
            </LinkButton>
          </div>
        </>
      )}

      {user && !isLoading && error && !preview && (
        <>
          <h1 className="mt-4 text-xl font-bold text-secondary">Invitation unavailable</h1>
          <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>
          <Link href="/clubs" className="mt-6 inline-block text-sm text-secondary underline">
            Browse clubs
          </Link>
        </>
      )}

      {user && preview && (
        <>
          {preview.clubImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview.clubImageUrl}
              alt=""
              className="mx-auto mt-4 h-20 w-20 rounded-full object-cover ring-2 ring-primary/40 ring-offset-2"
            />
          ) : null}
          <h1 className="mt-4 text-xl font-bold text-secondary">{preview.clubName}</h1>
          <p className="mt-1 text-sm text-gray-500">
            Private club · {preview.memberCount} member{preview.memberCount === 1 ? "" : "s"}
          </p>

          {error && (
            <p key={error} role="alert" className="mt-4 animate-rise-in text-sm text-red-600">
              {error}
            </p>
          )}

          <Button className="mt-6 w-full" disabled={isAccepting} onClick={handleAccept}>
            {preview.alreadyMember
              ? "Open club"
              : isAccepting
                ? "Joining…"
                : "Accept invitation"}
          </Button>
        </>
      )}
    </AuthShell>
  );
}
