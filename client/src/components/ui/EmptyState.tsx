import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: IconType;
  title: string;
  children?: ReactNode;
  /** Optional call to action, e.g. a LinkButton. */
  action?: ReactNode;
  className?: string;
}

/** Friendly placeholder for an empty list, with a next step. */
export function EmptyState({ icon: Icon, title, children, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "stagger-in flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-10 text-center",
        className,
      )}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-secondary/60 shadow-sm">
        <Icon aria-hidden="true" className="h-6 w-6" />
      </span>
      <p className="mt-3 font-semibold text-secondary">{title}</p>
      {children && <div className="mt-1 max-w-sm text-sm text-gray-500">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
