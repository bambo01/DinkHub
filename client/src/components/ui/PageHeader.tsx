import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  icon: IconType;
  title: string;
  description?: ReactNode;
  className?: string;
}

/**
 * Title block for account pages: brand icon badge, heading and a one-line
 * description. The badge and text rise in one after the other (CSS only).
 */
export function PageHeader({ icon: Icon, title, description, className }: PageHeaderProps) {
  return (
    <div className={cn("stagger-in flex items-center gap-4", className)}>
      <span className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-primary/15 text-secondary shadow-sm shadow-primary/20">
        <Icon aria-hidden="true" className="h-7 w-7" />
      </span>
      <div>
        <h1 className="text-2xl font-bold text-secondary sm:text-3xl">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-gray-600">{description}</p>}
      </div>
    </div>
  );
}
