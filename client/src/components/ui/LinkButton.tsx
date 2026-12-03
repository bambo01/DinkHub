import { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import type { IconType } from "react-icons";
import { buttonClasses, type ButtonVariant } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface LinkButtonProps
  extends Omit<ComponentProps<typeof Link>, "className" | "onClick" | "children"> {
  variant?: ButtonVariant;
  icon?: IconType;
  children: ReactNode;
  /** Classes for the button styling (size, width, spacing). */
  className?: string;
  /** Extra classes for the link's layout in its parent (e.g. flex-1). */
  linkClassName?: string;
  onLinkClick?: () => void;
}

export function LinkButton({
  variant = "primary",
  icon: Icon,
  children,
  className,
  linkClassName,
  onLinkClick,
  ...linkProps
}: LinkButtonProps) {
  return (
    <Link
      {...linkProps}
      onClick={onLinkClick}
      className={cn(buttonClasses(variant, cn("gap-1.5", className)), linkClassName)}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </Link>
  );
}
