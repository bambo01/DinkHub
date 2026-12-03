import { FiClock } from "react-icons/fi";
import { formatHourRangeShort } from "@/lib/mock-courts";
import { cn } from "@/lib/utils";

interface TimeSlotButtonProps {
  hour: number;
  unavailable: boolean;
  selected: boolean;
  /** Position within the selected range, used to sweep the fill across it. */
  rangeIndex?: number;
  onSelect: (hour: number) => void;
}

// Per-slot delay for the range fill, so selecting 2PM–6PM sweeps left to
// right instead of every slot flipping at once. Capped so long ranges still
// finish quickly.
const SWEEP_MS = 35;
const SWEEP_MAX_MS = 210;

/**
 * One hour in a booking grid. Shared by the court page and the availability
 * search so both grids give the same feedback. Selection logic stays with
 * the parent; this only renders state.
 */
export function TimeSlotButton({
  hour,
  unavailable,
  selected,
  rangeIndex = 0,
  onSelect,
}: TimeSlotButtonProps) {
  return (
    <button
      type="button"
      disabled={unavailable}
      aria-pressed={unavailable ? undefined : selected}
      onClick={() => onSelect(hour)}
      className={cn(
        "relative isolate flex items-center justify-center gap-1 overflow-hidden rounded-md border px-2 py-2 text-xs font-medium transition-[color,background-color,border-color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        unavailable
          ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 line-through"
          : selected
            ? "border-primary text-secondary"
            : "border-gray-200 text-secondary hover:border-primary hover:bg-primary/10 active:scale-95",
      )}
    >
      {/* The selected fill grows from the left rather than the button
          snapping between colours. */}
      {!unavailable && (
        <span
          aria-hidden="true"
          style={{
            transitionDelay: selected
              ? `${Math.min(rangeIndex * SWEEP_MS, SWEEP_MAX_MS)}ms`
              : "0ms",
          }}
          className={cn(
            "absolute inset-0 -z-10 origin-left bg-primary transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            selected ? "scale-x-100" : "scale-x-0",
          )}
        />
      )}
      <FiClock aria-hidden="true" className="h-3 w-3" />
      {formatHourRangeShort(hour, hour + 1)}
      {unavailable && <span className="sr-only"> (booked)</span>}
    </button>
  );
}
