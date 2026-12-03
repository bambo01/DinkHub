"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoadingBall } from "@/components/ui/Skeleton";
import { useAuth } from "@/context/AuthContext";

export default function AccountLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/");
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return <LoadingBall />;
  }

  return <>{children}</>;
}
