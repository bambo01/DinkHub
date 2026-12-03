import { useId } from "react";

const HOLES = [
  [10, 4.5],
  [5.5, 7.5],
  [14.5, 7.5],
  [10, 10],
  [6.5, 13],
  [13.5, 13],
  [10, 16],
] as const;

/** Decorative pickleball in brand colours. Sizes to its container. */
export function Pickleball({ className }: { className?: string }) {
  // Unique per instance: several balls can share a page.
  const shadeId = useId();

  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className ?? "h-full w-full"}>
      <defs>
        {/* Soft top-left highlight so larger balls read as spheres. */}
        <radialGradient id={shadeId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#c8ef4a" />
          <stop offset="60%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="#7fa80a" />
        </radialGradient>
      </defs>
      <circle cx="10" cy="10" r="9.5" fill={`url(#${shadeId})`} />
      {HOLES.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.3" fill="var(--secondary)" opacity="0.35" />
      ))}
    </svg>
  );
}
