import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { AboutUs } from "@/components/home/AboutUs";
import { Courts } from "@/components/home/Courts";
import { Pricing } from "@/components/home/Pricing";
import { Events } from "@/components/home/Events";
import { VerifyBooking } from "@/components/home/VerifyBooking";
import { Contact } from "@/components/home/Contact";
import { Developer } from "@/components/home/Developer";
import { TypeBand } from "@/components/motion/TypeBand";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Courts and Events pull live data from the API — always render fresh
// instead of serving a stale build-time snapshot from Vercel's static cache.
export const dynamic = "force-dynamic";

const BAND_PHRASES = ["Play more", "Find your court"] as const;

export default function Home() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <AboutUs />
      <Pricing />
      <Events />
      <TypeBand phrases={BAND_PHRASES} />
      <Courts />
      <VerifyBooking />
      <Contact />
      <Developer />
    </>
  );
}
