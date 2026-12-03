"use client";

import { FiGift } from "react-icons/fi";
import { LoyaltyCard } from "@/components/profile/LoyaltyCard";
import { PageHeader } from "@/components/ui/PageHeader";

export default function RewardsPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-12">
      <PageHeader
        icon={FiGift}
        title="Pickleball Rewards"
        description="Your digital punch card — every confirmed court booking earns a stamp."
      />

      <div className="mt-8 animate-rise-in [animation-delay:120ms]">
        <LoyaltyCard />
      </div>
    </section>
  );
}
