import { Pickleball } from "@/components/motion/Pickleball";
import { cn } from "@/lib/utils";

/** A single shimmering placeholder block. Decorative. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-md bg-gray-100 motion-safe:animate-pulse", className)}
    />
  );
}

/**
 * Placeholder rows shaped like the cards that will replace them, so the page
 * keeps its layout while data loads. Announced once as "Loading…".
 */
export function ListSkeleton({
  rows = 3,
  label = "Loading…",
  className,
  rowClassName = "h-24",
}: {
  rows?: number;
  label?: string;
  className?: string;
  rowClassName?: string;
}) {
  return (
    // Stacked rows by default; pass className to lay them out differently
    // (e.g. as a grid). cn() only joins classes, so this replaces the default.
    <div role="status" className={className ?? "space-y-3"}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton
          key={index}
          className={cn("rounded-xl", rowClassName)}
        />
      ))}
    </div>
  );
}

/** Page-level loader: a bouncing brand ball. */
export function LoadingBall({ label = "Loading…", className }: { label?: string; className?: string }) {
  return (
    <div
      role="status"
      className={cn("flex min-h-[50vh] flex-col items-center justify-center gap-3", className)}
    >
      <span className="h-8 w-8 motion-safe:animate-bounce">
        <Pickleball />
      </span>
      <span className="text-sm text-gray-500">{label}</span>
    </div>
  );
}
