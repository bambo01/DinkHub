import type { ReactNode } from "react";
import { Pickleball } from "@/components/motion/Pickleball";
import { cn } from "@/lib/utils";

/**
 * Shared frame for the sign-in family of pages (login, register, forgot /
 * reset password): a soft branded backdrop with the form card centred on
 * it. The card rises in and its sections follow in a short stagger, all in
 * CSS, so it plays on first paint and needs no JavaScript.
 */
export function AuthShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-5rem)] items-center justify-center overflow-hidden bg-[#f4f7ea] px-4 py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-secondary/15 blur-3xl" />
        <div className="absolute right-[10%] top-[14%] hidden h-20 w-20 drop-shadow-[0_12px_18px_rgba(6,46,64,0.25)] sm:block motion-safe:animate-float">
          <Pickleball />
        </div>
        <div className="absolute bottom-[16%] left-[9%] hidden h-11 w-11 opacity-80 drop-shadow-[0_10px_14px_rgba(6,46,64,0.2)] sm:block motion-safe:animate-float [animation-delay:-3s]">
          <Pickleball />
        </div>
      </div>

      <div className="stagger-in w-full max-w-md">
        <div className={cn("stagger-in rounded-2xl border border-gray-100 bg-white p-8 shadow-xl shadow-secondary/10", className)}>
          {children}
        </div>
      </div>
    </section>
  );
}
