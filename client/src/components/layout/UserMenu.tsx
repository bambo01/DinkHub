"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiCalendar,
  FiChevronDown,
  FiClock,
  FiGift,
  FiLogOut,
  FiUser,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const menuItems = [
  { label: "View Profile", href: "/profile", icon: FiUser },
  { label: "Bookings", href: "/bookings/confirmation", icon: FiCalendar },
  { label: "History", href: "/bookings/history", icon: FiClock },
  { label: "Rewards", href: "/rewards", icon: FiGift },
];

export function UserMenu() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // While open, Escape closes the menu and puts focus back on its button.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      buttonRef.current?.focus();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!user) return null;

  function handleLogout() {
    logout();
    setIsOpen(false);
    router.push("/");
  }

  const displayName = user.fullName ?? user.email;

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className={cn(
          "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-secondary transition-colors hover:bg-secondary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          isOpen && "bg-secondary/5",
        )}
      >
        {user.avatarUrl ? (
          // Avatar URLs come from Supabase Storage's public bucket — a
          // plain <img> avoids needing that domain allow-listed for
          // next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.avatarUrl}
            alt=""
            className="h-7 w-7 rounded-full object-cover ring-2 ring-primary/50"
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-secondary">
            {displayName.charAt(0).toUpperCase()}
          </span>
        )}
        {displayName}
        <FiChevronDown
          aria-hidden="true"
          className={cn("h-4 w-4 transition-transform duration-200", isOpen && "rotate-180")}
        />
      </button>

      {isOpen && (
        <div
          id={panelId}
          className="absolute right-0 z-50 mt-2 w-56 origin-top-right animate-menu-in rounded-xl border border-gray-200 bg-white p-1 shadow-xl shadow-secondary/10"
        >
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-secondary transition-colors hover:bg-primary/10 focus-visible:bg-primary/10 focus-visible:outline-none"
            >
              <item.icon
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
              />
              {item.label}
            </Link>
          ))}
          <div className="my-1 border-t border-gray-100" />
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none"
          >
            <FiLogOut aria-hidden="true" className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
